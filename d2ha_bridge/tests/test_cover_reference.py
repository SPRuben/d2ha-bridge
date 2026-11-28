import asyncio
from dataclasses import replace
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import AsyncMock, Mock, patch

from dovit_bridge.bridge import DovitBridge
from dovit_bridge.config import Config


class CoverReferenceTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.directory = Path(temporary.name)
        self.path = self.directory / 'devices.json'
        self.positions = self.directory / 'positions.json'
        self.info = dict(name='Synthetic cover', statetype=1, command_statetype=0,
                         position_mode='timed', timed_position_enabled=True,
                         travel_time_up=27, travel_time_down=24)
        self.path.write_text(json.dumps(dict(shutters={'20':self.info})))
        self.cfg = Config(devices_file=self.path, cover_position_file=self.positions)
        self.b = self.make_bridge()
        self.b.set_dovit_connected(True)
        self.b.send_cover_frame = Mock()
        self.clock = patch('dovit_bridge.bridge.time')
        self.now = self.clock.start().monotonic
        self.now.return_value = 100

    def make_bridge(self):
        with patch('dovit_bridge.bridge.MqttWrapper') as factory:
            factory.return_value.connected = True
            factory.return_value.publish.return_value.rc = 0
            factory.return_value.mark_online.return_value = True
            factory.return_value.diagnostics.return_value = dict(state='connected')
            b = DovitBridge(self.cfg)
        b.loop = asyncio.get_running_loop()
        writer = Mock()
        writer.is_closing.return_value = False
        b.dovit.writer = writer
        return b

    async def asyncTearDown(self):
        self.b.reset_cover_motion()
        await asyncio.sleep(0)
        self.clock.stop()

    def confirm(self, endpoint=100, **changes):
        runtime = self.b.get_cover_runtime(20)
        return self.b.confirm_cover_reference(dict(id='20', position=endpoint,
            reference_revision=runtime.revision, confirm=True, **changes))

    def stopped_reference(self, endpoint=100):
        self.b.finish_cover_motion(20, self.info)
        self.confirm(endpoint)

    async def test_no_default_position_is_written_or_published(self):
        self.assertEqual(self.b.cover_positions, {})
        self.assertEqual(json.loads(self.positions.read_bytes()), {})
        self.b.mqtt.reset_mock()
        self.b.publish_cover_position(20, self.info)
        self.b.mqtt.publish.assert_any_call('dovit/cover/20/position', '', qos=1, retain=True)
        self.b.mqtt.publish.assert_any_call('dovit/cover/20/position/availability', 'offline', qos=1, retain=True)
        self.assertIsNone(self.b.cover_snapshot()[0]['position'])

    async def test_saved_position_is_not_a_live_reference_after_startup(self):
        self.positions.write_text('{"20": 75}')
        restarted = self.make_bridge()
        snapshot = restarted.cover_snapshot()[0]
        self.assertEqual(snapshot['stored_position'], 75)
        self.assertEqual(snapshot['provenance'], 'stored')
        self.assertIsNone(snapshot['position'])
        self.assertFalse(snapshot['reference_valid'])
        self.assertEqual(self.positions.read_text(), '{"20": 75}')

    async def test_unknown_intermediate_targets_are_rejected_but_full_commands_remain(self):
        for target in (25, 50, 75):
            self.b.handle_cover_target_position(20, target)
        self.b.send_cover_frame.assert_not_called()
        for action, value in (('OPEN','1.0'), ('STOP','0.0'), ('CLOSE','2.0')):
            self.b.finish_cover_motion(20, self.info)
            self.b.handle_cover_command(20, action)
            self.assertEqual(self.b.send_cover_frame.call_args.args[2], value)

    async def test_initial_stop_or_full_run_does_not_establish_endpoint(self):
        self.b.finish_cover_motion(20, self.info)
        self.assertFalse(self.b.get_cover_runtime(20).reference_valid)
        self.b.handle_cover_target_position(20, 0)
        self.b.start_cover_motion(20, self.info, 'closing')
        self.now.return_value = 160
        self.b.finish_cover_motion(20, self.info)
        self.assertFalse(self.b.get_cover_runtime(20).reference_valid)
        self.assertEqual(self.b.cover_positions, {})
        self.assertIsNone(self.b.get_cover_runtime(20).stop_task)

    async def test_explicit_stopped_endpoint_reference_is_persisted_in_old_format(self):
        self.stopped_reference(0)
        self.assertEqual(json.loads(self.positions.read_bytes()), {'20':0})
        runtime = self.b.get_cover_runtime(20)
        self.assertTrue(runtime.reference_valid)
        self.assertEqual(runtime.provenance, 'confirmed_endpoint')
        self.b.mqtt.publish.assert_any_call('dovit/cover/20/position', '0', qos=1, retain=True)
        self.b.mqtt.publish.assert_any_call('dovit/cover/20/position/availability', 'online', qos=1, retain=True)

    async def test_reference_requires_current_stop_and_connection(self):
        with self.assertRaisesRegex(ValueError, 'cover_reference_unavailable'):
            self.confirm()
        self.b.finish_cover_motion(20, self.info)
        self.b.set_dovit_connected(False)
        with self.assertRaisesRegex(ValueError, 'cover_reference_unavailable'):
            self.confirm()
        self.b.set_dovit_connected(True)
        with self.assertRaisesRegex(ValueError, 'cover_reference_unavailable'):
            self.confirm()

    async def test_reference_is_rejected_during_motion_or_pending_command(self):
        self.stopped_reference()
        self.b.handle_cover_target_position(20, 0)
        with self.assertRaisesRegex(ValueError, 'cover_reference_unavailable'):
            self.confirm()
        self.b.start_cover_motion(20, self.info, 'closing')
        with self.assertRaisesRegex(ValueError, 'cover_reference_unavailable'):
            self.confirm()

    async def test_reference_rejects_stale_review_and_duplicate_stop_does_not_invalidate_review(self):
        self.b.finish_cover_motion(20, self.info)
        revision = self.b.get_cover_runtime(20).revision
        self.b.finish_cover_motion(20, self.info)
        self.assertEqual(self.b.get_cover_runtime(20).revision, revision)
        self.confirm()
        with self.assertRaisesRegex(ValueError, 'cover_reference_stale'):
            self.b.confirm_cover_reference(dict(id='20', position=0, reference_revision=revision, confirm=True))

    async def test_missing_consent_and_nonendpoint_reference_are_rejected(self):
        self.b.finish_cover_motion(20, self.info)
        raw = dict(id='20', position=0, reference_revision=1, confirm=True)
        for changes in (dict(confirm=False), dict(position=True), dict(position=50), dict(id='020'),
                        dict(id=20), dict(reference_revision=True)):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                self.b.confirm_cover_reference(dict(raw, **changes))

    async def test_reference_write_failure_never_grants_reference(self):
        self.b.finish_cover_motion(20, self.info)
        with patch.object(self.b, 'persist_cover_positions', side_effect=OSError('fixture')):
            with self.assertRaises(OSError):
                self.confirm()
        self.assertFalse(self.b.get_cover_runtime(20).reference_valid)
        self.assertEqual(self.b.cover_positions, {})

    async def test_corrupt_position_file_is_preserved_and_not_granted_reference(self):
        self.positions.write_bytes(b'corrupt-original')
        self.b.finish_cover_motion(20, self.info)
        with self.assertRaises(ValueError):
            self.confirm()
        self.assertEqual(self.positions.read_bytes(), b'corrupt-original')
        self.assertEqual(self.b.cover_positions, {})
        self.assertFalse(self.b.get_cover_runtime(20).reference_valid)

    async def test_early_stop_freezes_estimate_instead_of_claiming_target(self):
        self.stopped_reference()
        self.b.handle_cover_target_position(20, 50)
        self.b.start_cover_motion(20, self.info, 'closing')
        self.now.return_value = 106
        self.assertEqual(self.b.finish_cover_motion(20, self.info), 75)
        self.assertEqual(self.b.cover_snapshot()[0]['position'], 75)
        self.assertEqual(self.b.cover_snapshot()[0]['provenance'], 'estimated')

    async def test_separate_up_and_down_times_apply_to_observed_external_movements(self):
        self.stopped_reference(0)
        self.b.start_cover_motion(20, self.info, 'opening')
        self.now.return_value = 113.5
        self.assertEqual(self.b.finish_cover_motion(20, self.info), 50)
        self.b.start_cover_motion(20, self.info, 'closing')
        self.now.return_value = 119.5
        self.assertEqual(self.b.finish_cover_motion(20, self.info), 25)

    async def test_disconnect_cancels_target_and_ticker_without_command_replay(self):
        self.stopped_reference()
        self.b.handle_cover_target_position(20, 50)
        self.b.start_cover_motion(20, self.info, 'closing')
        runtime = self.b.get_cover_runtime(20)
        timer, ticker = runtime.stop_task, runtime.ticker_task
        self.b.set_dovit_connected(False)
        self.b.set_dovit_connected(True)
        await asyncio.sleep(0)
        self.assertTrue(timer.done())
        self.assertTrue(ticker.done())
        self.assertIsNone(runtime.target_position)
        self.assertFalse(runtime.reference_valid)
        self.assertEqual(self.b.send_cover_frame.call_count, 1)
        self.b.handle_cover_target_position(20, 50)
        self.assertEqual(self.b.send_cover_frame.call_count, 1)

    async def test_per_cover_activation_does_not_enable_unselected_existing_calibration(self):
        self.assertTrue(self.b.cover_supports_position(20))
        other = dict(self.info)
        other.pop('timed_position_enabled')
        self.assertFalse(self.b.cover_supports_position(21, other))
        self.b.cfg = replace(self.cfg, cover_position_mode='timed')
        self.assertTrue(self.b.cover_supports_position(21, other))
        other['position_mode'] = 'legacy'
        other['timed_position_enabled'] = True
        self.assertFalse(self.b.cover_supports_position(21, other))

    async def test_timed_discovery_adds_evidence_without_changing_id_or_control_topics(self):
        self.b.cfg = replace(self.cfg, publish_discovery=True)
        self.b.publish_cover_discovery(20, self.info)
        topic, document = self.b.mqtt.publish.call_args.args
        payload = json.loads(document)
        self.assertEqual(topic, 'homeassistant/cover/dovit_cover_20/config')
        self.assertEqual(payload['unique_id'], 'dovit_cover_20')
        self.assertEqual(payload['device']['identifiers'], ['dovit_bridge'])
        for name, value in (('state_topic','dovit/cover/20/state'), ('command_topic','dovit/cover/20/set'),
                            ('position_topic','dovit/cover/20/position'), ('set_position_topic','dovit/cover/20/set_position')):
            self.assertEqual(payload[name], value)
        self.assertEqual(payload['availability'][-1]['topic'], 'dovit/cover/20/position/availability')

    async def test_mqtt_reconnect_waits_for_fresh_position_instead_of_replaying_estimate(self):
        self.stopped_reference()
        self.b.mqtt.reset_mock()
        self.b._republish_after_mqtt_connect()
        self.assertFalse(any(c.args[0]=='dovit/cover/20/position' for c in self.b.mqtt.publish.call_args_list))
        self.b.mqtt.publish.assert_any_call('dovit/cover/20/position/availability', 'offline', qos=1, retain=True)
        self.b.finish_cover_motion(20, self.info)
        self.b.mqtt.publish.assert_any_call('dovit/cover/20/position/availability', 'online', qos=1, retain=True)

    async def test_startup_clears_retained_availability_even_before_any_cover_telemetry(self):
        restarted = self.make_bridge()
        self.assertEqual(restarted.cover_runtime, {})
        restarted.mqtt.reset_mock()
        restarted._republish_after_mqtt_connect()
        restarted.mqtt.publish.assert_any_call('dovit/cover/20/position/availability', 'offline', qos=1, retain=True)
        runtime = restarted.get_cover_runtime(20)
        self.assertFalse(runtime.reference_valid)
        self.assertFalse(runtime.observed_stopped)
        self.assertFalse(any(c.args[0]=='dovit/cover/20/position' and c.args[1]
                             for c in restarted.mqtt.publish.call_args_list))

    async def test_received_protocol_stop_does_not_fabricate_reference(self):
        xml = b'<hidv-state><device id="20"><statetype>1</statetype><statevalue>0.0</statevalue></device></hidv-state>\0'
        self.b.dovit.read = AsyncMock(side_effect=[xml, b''])
        with self.assertRaises(RuntimeError):
            await self.b.dovit_read_loop()
        self.assertTrue(self.b.get_cover_runtime(20).observed_stopped)
        self.assertFalse(self.b.get_cover_runtime(20).reference_valid)
        self.assertIsNone(self.b.cover_snapshot()[0]['position'])

    async def test_unknown_movement_report_invalidates_reference_and_cancels_timer(self):
        self.stopped_reference()
        self.b.handle_cover_target_position(20, 50)
        self.b.start_cover_motion(20, self.info, 'closing')
        xml = b'<hidv-state><device id="20"><statetype>1</statetype><statevalue>9.0</statevalue></device></hidv-state>\0'
        self.b.dovit.read = AsyncMock(side_effect=[xml, b''])
        with self.assertRaises(RuntimeError):
            await self.b.dovit_read_loop()
        runtime = self.b.get_cover_runtime(20)
        self.assertFalse(runtime.reference_valid)
        self.assertFalse(runtime.observed_stopped)
        self.assertIsNone(runtime.stop_task)

    async def test_reference_http_thread_runs_on_bridge_loop_without_motor_command(self):
        self.b.finish_cover_motion(20, self.info)
        raw = dict(id='20', position=100, confirm=True,
                   reference_revision=self.b.get_cover_runtime(20).revision)
        result = await asyncio.to_thread(self.b.reference_request, raw)
        self.assertTrue(result['reference_valid'])
        self.b.send_cover_frame.assert_not_called()
