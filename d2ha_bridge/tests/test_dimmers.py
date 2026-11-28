import asyncio
import json
from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import AsyncMock, Mock
import xml.etree.ElementTree as ET

from dovit_bridge.bridge import DovitBridge
from dovit_bridge.dimmer import LightCapabilities, brightness_value, brightness_frame
from dovit_bridge.mqtt_discovery import light_payload
from dovit_bridge.web_monitor import Monitor
from dovit_bridge.mapping_drafts import validate_draft
from dovit_bridge.json_editor import validate_document
from dovit_bridge.recovery import validate_recovery_document


class CapabilitiesTests(unittest.TestCase):
    def test_bounds_and_invalid_values(self):
        for value in (0, 1, 45, 90, 100, .1, '45.5'):
            self.assertEqual(brightness_value(value), float(value))
        for value in (-1, 101, True, None, [], 'NaN', 'inf', '-Infinity', '1e999', '<x/>', ''):
            with self.subTest(value=value), self.assertRaises(ValueError):
                brightness_value(value)

    def test_official_final_command_statetype(self):
        for value in (0, 1, 45, 90, 100, .1):
            frame = ET.fromstring(brightness_frame(4, value)).find('device')
            self.assertEqual(frame.attrib['id'], '4')
            self.assertEqual(frame.findtext('statetype'), '1')
            self.assertEqual(float(frame.findtext('statevalue')), value)
            for field in ('timefleeting', 'endvalue', 'speed'):
                self.assertEqual(frame.findtext(field), '-32768')

    def test_learning_persistence_override_and_endpoint_removal(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'capabilities.json'
            c = LightCapabilities(path)
            info = {'statetype': 1}
            for value in (0, 1):
                self.assertFalse(c.observe(4, info, value))
                self.assertFalse(c.is_dimmer(4, info))
            self.assertFalse(path.exists())
            self.assertTrue(c.observe(4, info, 45))
            self.assertFalse(c.observe(4, info, 90))
            c = LightCapabilities(path)
            self.assertTrue(c.is_dimmer(4, info))
            self.assertFalse(c.is_dimmer(4, dict(info, light_mode='onoff')))
            self.assertFalse(c.is_dimmer(4, {'statetype': 0}))
            self.assertTrue(c.is_dimmer(7, dict(info, light_mode='dimmer')))
            c.reconcile({4: dict(info, light_mode='onoff')})
            self.assertFalse(LightCapabilities(path).is_dimmer(4, info))

    def test_corrupt_archive_preserved(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'capabilities.json'
            for raw in (b'bad', b'{"version":1,"dimmers":[null]}', b'{"version":1,"dimmers":["-1:1"]}'):
                path.write_bytes(raw)
                c = LightCapabilities(path)
                self.assertTrue(c.blocked)
                c.observe(4, {'statetype': 1}, 45)
                self.assertEqual(path.read_bytes(), raw)

    def test_discovery_keeps_identity_and_avoids_duplicate_on(self):
        binary = light_payload('bridge', 4, 'Spots')
        dimmer = light_payload('bridge', 4, 'Spots', dimmable=True)
        for key, value in binary.items():
            self.assertEqual(dimmer[key], value)
        self.assertEqual(dimmer['brightness_scale'], 100)
        self.assertEqual(dimmer['on_command_type'], 'brightness')
        self.assertFalse(dimmer['optimistic'])
        self.assertNotIn('brightness_scale', binary)

    def test_mapping_graphical_json_and_recovery(self):
        for mode in ('auto', 'onoff', 'dimmer'):
            draft = validate_draft(dict(category='lights', id=4, statetype=1, name='Spots', light_mode=mode), Monitor())
            document = {'lights': {'4': draft['configuration']}}
            self.assertEqual(validate_document(json.dumps(document), {'lights': {}})[0], document)
            self.assertEqual(validate_recovery_document(json.dumps(document).encode()), document)
        for mode in (True, None, 'unknown', {}, []):
            with self.assertRaises(ValueError):
                validate_draft(dict(category='lights', id=4, statetype=1, name='Spots', light_mode=mode), Monitor())


class DimmerBridgeTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        b = self.b = DovitBridge.__new__(DovitBridge)
        b.loop = asyncio.get_running_loop()
        b.cfg = SimpleNamespace(frame_sep=b'\0', enable_discovery=False, publish_discovery=True,
                                discovery_prefix='homeassistant', discovery_node_id='bridge')
        self.writer = Mock()
        self.writer.is_closing.return_value = False
        b.dovit = SimpleNamespace(writer=self.writer, send=AsyncMock())
        b.mqtt = Mock()
        b.monitor = Monitor()
        b.light_capabilities = LightCapabilities()
        b.lights = {4: {'statetype': 1, 'name': 'Spots'}, 5: {'statetype': 0, 'name': 'Binary', 'light_mode': 'onoff'}}
        b.switches, b.shutters, b.thermostats, b.alarms, b.motions, b.contacts = {}, {}, {}, {}, {}, {}
        b.seen_unknown, b.shutter_candidate_values = set(), {}
        b.refresh_monitor_routes()

    async def receive(self, values, dev_id=4, st=1):
        chunks = iter([(f'<hidv-state><device id="{dev_id}"><statetype>{st}</statetype>'
                        f'<statevalue>{v}</statevalue></device></hidv-state>').encode()+b'\0' for v in values])
        async def read(_):
            return next(chunks, b'')
        self.b.dovit.read = read
        with self.assertRaisesRegex(RuntimeError, 'closed by server'):
            await self.b.dovit_read_loop()

    def publications(self, topic):
        return [c.args[1] for c in self.b.mqtt.publish.call_args_list if c.args[0] == topic]

    async def flush(self):
        for _ in range(4):
            await asyncio.sleep(0)

    def command(self, value, *, retain=False, dev_id=4):
        self.b.on_message(None, None, SimpleNamespace(topic=f'dovit/light/{dev_id}/brightness/set', payload=value, retain=retain))

    async def test_received_examples_and_low_brightness(self):
        await self.receive([0, 1, 90, 45, 1, .1, 0])
        self.assertEqual(self.publications('dovit/light/4/state'), ['OFF', 'ON', 'ON', 'ON', 'ON', 'ON', 'OFF'])
        self.assertEqual([float(v) for v in self.publications('dovit/light/4/brightness')], [90, 45, 1, .1, 0])
        configs = self.publications('homeassistant/light/dovit_light_4/config')
        self.assertEqual(len(configs), 1)
        self.assertEqual(json.loads(configs[0])['brightness_scale'], 100)
        self.b.dovit.send.assert_not_called()

    async def test_invalid_or_unmapped_feedback_never_learns(self):
        await self.receive([-1, 101, 'nan', 'inf'])
        await self.receive([45], st=2)
        self.assertFalse(self.b.light_is_dimmer(4))
        self.assertEqual(self.publications('dovit/light/4/brightness'), [])

    async def test_binary_and_unknown_brightness_commands_rejected(self):
        for dev_id in (4, 5, 999):
            self.command(b'45', dev_id=dev_id)
        await self.flush()
        self.b.dovit.send.assert_not_called()
        await self.b.send_light(5, 'ON')
        frame = ET.fromstring(self.b.dovit.send.call_args.args[0].rstrip(b'\0')).find('device')
        self.assertEqual(frame.findtext('statetype'), '0')
        self.assertEqual(frame.findtext('statevalue'), '1.0')

    async def test_valid_brightness_and_binary_actions(self):
        self.b.lights[4]['light_mode'] = 'dimmer'
        for value in (0, 1, 45, 90, 100):
            self.command(str(value).encode())
            await self.flush()
            frame = ET.fromstring(self.b.dovit.send.call_args.args[0].rstrip(b'\0')).find('device')
            self.assertEqual(float(frame.findtext('statevalue')), value)
            self.assertEqual(frame.findtext('statetype'), '1')
            self.assertIs(self.b.dovit.send.call_args.kwargs['expected_writer'], self.writer)
        for action, expected in (('ON', 100), ('OFF', 0)):
            await self.b.send_light(4, action)
            frame = ET.fromstring(self.b.dovit.send.call_args.args[0].rstrip(b'\0')).find('device')
            self.assertEqual(float(frame.findtext('statevalue')), expected)
        self.b.mqtt.publish.assert_not_called()  # no optimistic state

    async def test_retained_invalid_and_reconnected_commands_rejected(self):
        self.b.lights[4]['light_mode'] = 'dimmer'
        self.command(b'45', retain=True)
        for value in (b'-1', b'101', b'nan', b'inf', b'\xff', b'ON'):
            self.command(value)
        await self.flush()
        self.b.dovit.send.assert_not_called()
        self.command(b'45')
        self.b.dovit.writer = Mock()
        await self.flush()
        self.b.dovit.send.assert_not_called()

    async def test_brightness_routes_and_fresh_session_replay(self):
        self.b.lights[4]['light_mode'] = 'dimmer'
        self.b._session_initialized = True
        self.b._dovit_connected = True
        self.b._state_cache = {}
        self.b._publish_session_diagnostic = Mock()
        self.b._publish_received_state('dovit/light/4/brightness', '45', 4, 1)
        self.assertIn('dovit/light/4/brightness', self.b._state_cache)
        self.b.lights[4]['light_mode'] = 'onoff'
        self.b._prune_state_cache()
        self.assertNotIn('dovit/light/4/brightness', self.b._state_cache)
