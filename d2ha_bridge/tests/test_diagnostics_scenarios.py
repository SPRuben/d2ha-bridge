"""Real loopback TCP, synthetic XML and a mocked MQTT sink; no LAN devices."""
import asyncio
from dataclasses import replace
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from dovit_bridge.bridge import DovitBridge
from dovit_bridge.config import Config


class DiagnosticsScenarios(unittest.IsolatedAsyncioTestCase):
    async def test_missing_alarm_response_then_reconnect_with_fresh_partitions(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        directory = Path(temporary.name)
        path = directory / 'devices.json'
        path.write_text(json.dumps(dict(alarms={
            '187':dict(name='Synthetic motion', partition_role='motion', state_statetype=1),
            '188':dict(name='Synthetic contact', partition_role='contact', state_statetype=1)})))
        release_peer = asyncio.Event()
        handlers = []
        requests = []
        round_number = 0

        async def peer(reader, writer):
            nonlocal round_number
            handlers.append(asyncio.current_task())
            round_number += 1
            try:
                while True:
                    request = await reader.readuntil(b'\0')
                    if request.strip(b'\0'):
                        requests.append(request)
                        break
                ids = (187,) if round_number == 1 else (187, 188)
                for dev_id in ids:
                    writer.write((f'<hidv-state><device id="{dev_id}"><statetype>1</statetype>'
                                  '<statevalue>0.0</statevalue></device></hidv-state>').encode() + b'\0')
                await writer.drain()
                await release_peer.wait()
            finally:
                writer.close()
                await writer.wait_closed()

        server = await asyncio.start_server(peer, '127.0.0.1', 0)
        cfg = Config(devices_file=path, cover_position_file=directory/'positions.json',
                     dovit_host='127.0.0.1', dovit_port=server.sockets[0].getsockname()[1])
        with patch('dovit_bridge.bridge.MqttWrapper') as factory:
            factory.return_value.connected = True
            factory.return_value.publish.return_value.rc = 0
            factory.return_value.mark_online.return_value = True
            factory.return_value.diagnostics.return_value = dict(state='connected')
            bridge = DovitBridge(cfg)
        bridge.loop = asyncio.get_running_loop()
        bridge.dovit.on_connection_lost = lambda: bridge.set_dovit_connected(False)
        reader_task = None
        try:
            for responses in (1, 2):
                release_peer.clear()
                await bridge.connect_dovit()
                bridge.set_dovit_connected(True)
                reader_task = asyncio.create_task(bridge.dovit_read_loop())
                async def wait_for_responses():
                    while bridge.runtime_diagnostics()['alarms']['responses'] != responses:
                        await asyncio.sleep(.01)
                await asyncio.wait_for(wait_for_responses(), timeout=3)
                facts = bridge.runtime_diagnostics()
                self.assertEqual(facts['dovit']['state'], 'connected')
                self.assertTrue(facts['alarms']['sync_requested'])
                self.assertEqual(facts['alarms']['missing'], 2-responses)
                self.assertEqual(facts['alarms']['fresh'], responses == 2)
                self.assertGreater(facts['dovit']['received_chunks'], 0)
                self.assertIsNotNone(facts['dovit']['last_received'])
                release_peer.set()
                with self.assertRaises(RuntimeError):
                    await asyncio.wait_for(reader_task, timeout=3)
                reader_task = None
                self.assertFalse(bridge.monitor.connected)
                self.assertFalse(bridge.runtime_diagnostics()['alarms']['fresh'])
                await bridge.dovit.close()
            self.assertEqual(bridge.runtime_diagnostics()['dovit']['reconnects'], 1)
            self.assertEqual(requests, [
                b'<hisynch-ask><username>user</username><pw></pw><clientid>-1</clientid></hisynch-ask>\0'] * 2)
        finally:
            release_peer.set()
            if reader_task:
                reader_task.cancel()
                await asyncio.gather(reader_task, return_exceptions=True)
            await bridge.dovit.close()
            server.close()
            await server.wait_closed()
            await asyncio.gather(*handlers, return_exceptions=True)
