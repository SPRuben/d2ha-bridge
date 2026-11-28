"""Dimmer capabilities are persistent; brightness remains received, session-only state."""
import json
import logging
import math
from pathlib import Path

from .storage import _atomic_bytes

LOGGER = logging.getLogger(__name__)
LIGHT_MODES = ('auto', 'onoff', 'dimmer')


def brightness_value(raw):
    if isinstance(raw, bool) or not isinstance(raw, (str, int, float)):
        raise ValueError('light_brightness_invalid')
    try:
        value = float(raw)
    except (ValueError, TypeError, OverflowError):
        raise ValueError('light_brightness_invalid') from None
    if not math.isfinite(value) or not 0 <= value <= 100:
        raise ValueError('light_brightness_invalid')
    return value


def brightness_frame(dev_id, value):
    # Official DO.App C_Slider.SliderValueEnd: final value uses statetype 1.
    value = brightness_value(value)
    return (f'<hidv-state><device id="{int(dev_id)}"><statetype>1</statetype>'
            f'<statevalue>{value:.6f}</statevalue>'
            '<timefleeting>-32768</timefleeting><endvalue>-32768</endvalue>'
            '<speed>-32768</speed></device></hidv-state>')


class LightCapabilities:
    def __init__(self, path=None):
        self.path = Path(path) if path is not None else None
        self.endpoints = set()
        self.blocked = False
        if self.path is not None and self.path.exists():
            try:
                if self.path.stat().st_size > 100000:
                    raise ValueError()
                data = json.loads(self.path.read_bytes())
                entries = data['dimmers']
                if data['version'] != 1 or not isinstance(entries, list) or len(entries) > 2000:
                    raise ValueError()
                for key in entries:
                    parts = key.split(':')
                    if len(parts) != 2 or any(not p.isascii() or not p.isdigit() or str(int(p)) != p or int(p) > 2147483647 for p in parts):
                        raise ValueError()
                self.endpoints = set(entries)
            except (OSError, ValueError, TypeError, KeyError, AttributeError):
                self.blocked = True
                LOGGER.error('Light capability archive invalid; preserved, automatic persistence disabled')

    @staticmethod
    def key(dev_id, info):
        return f"{int(dev_id)}:{int(info['statetype'])}"

    def is_dimmer(self, dev_id, info):
        mode = info.get('light_mode', 'auto')
        return mode == 'dimmer' or (mode == 'auto' and self.key(dev_id, info) in self.endpoints)

    def observe(self, dev_id, info, value):
        value = brightness_value(value)
        if info.get('light_mode', 'auto') != 'auto' or value <= 1:
            return False
        key = self.key(dev_id, info)
        if key in self.endpoints or len(self.endpoints) >= 2000:
            return False
        self.endpoints.add(key)
        self.save()
        return True

    def reconcile(self, lights):
        current = {self.key(i, info) for i, info in lights.items() if info.get('light_mode', 'auto') == 'auto'}
        kept = self.endpoints & current
        if kept != self.endpoints:
            self.endpoints = kept
            self.save()

    def save(self):
        if self.path is None or self.blocked:
            return
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            _atomic_bytes(self.path, json.dumps({'version': 1, 'dimmers': sorted(self.endpoints)}).encode())
        except OSError:
            LOGGER.error('Light capabilities could not be saved; select Dimmer explicitly for restart persistence')
