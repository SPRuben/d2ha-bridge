import json
import threading
import unittest
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from unittest.mock import Mock, patch

from dovit_bridge.diagnostics import ConnectionFacts, support_report
from dovit_bridge.mqtt_client import MqttWrapper
from dovit_bridge.web_monitor import Monitor, make_server


class SupportReportTests(unittest.TestCase):
    def test_allowlist_excludes_synthetic_household_and_secret_data(self):
        marker = 'private-household-marker'
        facts = dict(dovit=dict(state='connected', connections=2, reconnects=1,
                               host='192.168.1.42', password=marker, last_received=marker),
                     mqtt=dict(state='auth_rejected', received_messages=4, user=marker,
                               reason_code=marker, token=marker),
                     alarms=dict(configured=2, responses=1, missing=1, fresh=False,
                                 sync_requested=True, state=marker, partition_id=marker),
                     covers=dict(configured=3, timed=1, referenced=0, uncertain=1, names=[marker]),
                     cover_details=[dict(id=20, name=marker, position=75)],
                     session=marker, draft_token=marker, config=marker,
                     raw_xml=marker, errors=[marker])
        report = support_report(facts)
        text = json.dumps(report)
        for private in (marker, '192.168.1.42', 'raw_xml', 'cover_details', 'partition_id', 'last_received', 'draft_token'):
            self.assertNotIn(private, text)
        self.assertEqual(set(report), {'format_version','product','version','architecture','connections','alarms','covers','issues'})
        self.assertEqual(report['issues'], ['mqtt_auth_rejected', 'alarm_responses_missing', 'cover_reference_required'])
        self.assertEqual(report['connections']['dovit'], dict(state='connected', connections=2, reconnects=1))
        self.assertEqual(report['alarms'], dict(configured=2, responses=1, missing=1, sync_requested=True, fresh=False))

    def test_unknown_architecture_never_exposes_machine_name(self):
        with patch('dovit_bridge.diagnostics.platform.machine', return_value='private-computer-name'):
            report = support_report({})
        self.assertEqual(report['architecture'], 'unknown')
        self.assertNotIn('private-computer-name', json.dumps(report))

    def test_untrusted_types_or_free_form_status_cannot_enter_report(self):
        for value in ('private-marker', [], {}, True, -1, float('inf'), 2**64):
            with self.subTest(value=value):
                report = support_report(dict(dovit=dict(state=value, connections=value),
                                             alarms=dict(configured=value), covers=dict(timed=value)))
                self.assertEqual(report['connections']['dovit']['state'], 'unknown')
                self.assertNotIn('connections', report['connections']['dovit'])
                self.assertNotIn('configured', report['alarms'])
                self.assertNotIn('timed', report['covers'])
        self.assertEqual(support_report(None)['connections']['dovit']['state'], 'unknown')

    def test_connection_facts_count_transitions_and_rx_without_payloads(self):
        facts = ConnectionFacts()
        facts.connection(False)
        facts.connection(True)
        facts.connection(True)
        facts.received()
        facts.connection(False)
        facts.connection(True)
        facts.received()
        snapshot = facts.snapshot()
        self.assertEqual(snapshot['connections'], 2)
        self.assertEqual(snapshot['reconnects'], 1)
        self.assertEqual(snapshot['received_chunks'], 2)
        self.assertIsNotNone(snapshot['last_connected'])
        self.assertIsNotNone(snapshot['last_received'])
        snapshot['connections'] = -10
        self.assertEqual(facts.snapshot()['connections'], 2)

    def test_mqtt_callbacks_count_successful_connections_and_rx_only(self):
        with patch('dovit_bridge.mqtt_client.mqtt.Client'):
            wrapper = MqttWrapper('private-host', 1883, 'private-user', 'private-password')
        wrapper.client.publish.return_value.rc = 0
        wrapper._on_connect(None, None, {}, 135)
        self.assertEqual(wrapper.diagnostics()['connections'], 0)
        wrapper._on_connect(None, None, {}, 0)
        wrapper._on_message(None, None, Mock(payload=b'private-frame'))
        wrapper._on_disconnect(None, None, {}, 128)
        wrapper._on_connect(None, None, {}, 0)
        snapshot = wrapper.diagnostics()
        self.assertEqual(snapshot['connections'], 2)
        self.assertEqual(snapshot['reconnects'], 1)
        self.assertEqual(snapshot['received_messages'], 1)
        self.assertNotIn('private-', json.dumps(snapshot))

    def serve(self, monitor, peer='127.0.0.1'):
        server = make_server(monitor, host='127.0.0.1', port=0, allowed_peer=peer)
        worker = threading.Thread(target=server.serve_forever)
        worker.start()
        def close():
            server.shutdown()
            server.server_close()
            worker.join(timeout=3)
        self.addCleanup(close)
        return 'http://127.0.0.1:' + str(server.server_port)

    def test_support_download_is_attachment_and_never_exports_snapshot(self):
        monitor = Monitor()
        monitor.configure({'lights':{'19':{'name':'Private-name','statetype':1}}})
        monitor.observe(19, 1, 'Private-state')
        monitor.runtime_diagnostics = lambda: dict(dovit=dict(state='connected', connections=1),
                                                  cover_details=[dict(name='Private-name')])
        base = self.serve(monitor)
        with urlopen(base + '/api/support', timeout=2) as response:
            self.assertIn('attachment', response.headers['Content-Disposition'])
            self.assertEqual(response.headers['Cache-Control'], 'no-store')
            body = response.read().decode()
        for private in ('Private-name', 'Private-state', monitor.session):
            self.assertNotIn(private, body)

    def test_support_download_keeps_ingress_tcp_peer_guard(self):
        base = self.serve(Monitor(), peer='192.0.2.2')
        request = Request(base + '/api/support', headers={'X-Forwarded-For':'192.0.2.2'})
        with self.assertRaises(HTTPError) as error:
            urlopen(request, timeout=2)
        self.assertEqual(error.exception.code, 403)

    def test_reference_route_requires_token_and_explicit_service(self):
        monitor = Monitor()
        base = self.serve(monitor)
        request = Request(base + '/api/covers/reference', data=b'{"confirm":true}',
                          headers={'Content-Type':'application/json'})
        with self.assertRaises(HTTPError) as error:
            urlopen(request, timeout=2)
        self.assertEqual(error.exception.code, 403)
        request.add_header('X-Dovit-Token', monitor.session)
        with self.assertRaises(HTTPError) as error:
            urlopen(request, timeout=2)
        self.assertEqual(error.exception.code, 400)
        self.assertEqual(json.load(error.exception)['error'], 'cover_reference_unavailable')

    def test_recovery_does_not_offer_support_or_reference_runtime(self):
        monitor = Monitor()
        monitor.recovery = Mock()
        base = self.serve(monitor)
        with self.assertRaises(HTTPError) as error:
            urlopen(base + '/api/support', timeout=2)
        self.assertEqual(error.exception.code, 503)

    def test_new_assets_use_same_csp_and_no_inline_scripts(self):
        base = self.serve(Monitor())
        for asset in ('cover-tools.js', 'cover-tools.css'):
            with urlopen(base + '/' + asset, timeout=2) as response:
                self.assertIn("script-src 'self'", response.headers['Content-Security-Policy'])
                self.assertNotIn('unsafe-inline', response.headers['Content-Security-Policy'])
