"""Bounded connection facts and a deliberately small, anonymous support export."""
from datetime import datetime, timezone
import platform
import threading

VERSION = '3.3.0'
LINK_STATES = frozenset(('connected', 'disconnected', 'connecting', 'unreachable',
                        'auth_rejected', 'rejected', 'stopped', 'unavailable', 'unknown'))


def utc_now():
    return datetime.now(timezone.utc).isoformat()


class ConnectionFacts:
    def __init__(self):
        self.lock = threading.Lock()
        self.connected = False
        self.connections = 0
        self.last_connected = None
        self.last_received = None
        self.received_chunks = 0

    def connection(self, connected):
        with self.lock:
            if connected and not self.connected:
                self.connections += 1
                self.last_connected = utc_now()
            self.connected = bool(connected)

    def received(self):
        with self.lock:
            self.last_received = utc_now()
            self.received_chunks += 1

    def snapshot(self):
        with self.lock:
            return dict(state='connected' if self.connected else 'disconnected',
                        connections=self.connections, reconnects=max(0, self.connections - 1),
                        last_connected=self.last_connected, last_received=self.last_received,
                        received_chunks=self.received_chunks)


def support_report(diagnostics):
    """Construct from scalar allowlists, never copy observations/configuration."""
    if not isinstance(diagnostics, dict):
        diagnostics = {}
    machine = platform.machine().lower()
    architecture = {'amd64': 'amd64', 'x86_64': 'amd64', 'arm64': 'aarch64',
                    'aarch64': 'aarch64'}.get(machine, 'unknown')
    result = dict(format_version=1, product='D2HA Bridge', version=VERSION,
                  architecture=architecture, connections={}, alarms={}, covers={})
    for name in ('dovit', 'mqtt'):
        source = diagnostics.get(name, {})
        source = source if isinstance(source, dict) else {}
        state = source.get('state')
        result['connections'][name] = dict(state=state if isinstance(state, str) and state in LINK_STATES else 'unknown')
        # No dates, free-form errors, reason strings, hostnames or config objects.
        for key in ('connections', 'reconnects', 'received_chunks', 'received_messages'):
            value = source.get(key)
            if type(value) is int and 0 <= value <= 2**63 - 1:
                result['connections'][name][key] = value
    for section, keys in (('alarms', ('configured', 'responses', 'missing')),
                          ('covers', ('configured', 'timed', 'referenced', 'uncertain'))):
        source = diagnostics.get(section, {})
        source = source if isinstance(source, dict) else {}
        for key in keys:
            value = source.get(key)
            if type(value) is int and 0 <= value <= 2147483647:
                result[section][key] = value
    alarms = diagnostics.get('alarms', {})
    for key in ('sync_requested', 'fresh'):
        if isinstance(alarms, dict) and type(alarms.get(key)) is bool:
            result['alarms'][key] = alarms[key]
    result['issues'] = []
    for name, connection in result['connections'].items():
        if connection['state'] != 'connected':
            result['issues'].append(name + '_' + connection['state'])
    if result['alarms'].get('missing', 0) > 0:
        result['issues'].append('alarm_responses_missing')
    if result['covers'].get('uncertain', 0) > 0:
        result['issues'].append('cover_reference_required')
    return result
