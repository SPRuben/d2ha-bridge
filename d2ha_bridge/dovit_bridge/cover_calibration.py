"""A single-cover, identity-preserving edit. No device transport lives here."""
from copy import deepcopy
import math


def calibration_edit(raw, maps):
    key = raw.get('id')
    if (not isinstance(key, str) or not key.isascii() or not key.isdigit()
            or str(int(key)) != key or key not in maps.get('shutters', {})):
        raise ValueError('cover_calibration_invalid')
    updated = deepcopy(maps)
    info = updated['shutters'][key]
    if raw.get('enable') is False:
        info.update(position_mode='legacy', timed_position_enabled=False)
        return updated, dict(category='shutters', device_id=key, enabled=False,
                             configuration=info)
    if (raw.get('enable') is not True or raw.get('measured') is not True
            or raw.get('endpoint_confirmed') is not True
            or type(raw.get('reference_position')) is not int
            or raw['reference_position'] not in (0, 100)):
        raise ValueError('cover_calibration_confirm')
    times = []
    for field in ('travel_time_up', 'travel_time_down'):
        value = raw.get(field)
        if (type(value) not in (int, float) or not math.isfinite(value)
                or not 1 <= value <= 600):
            raise ValueError('cover_calibration_time')
        times.append(float(value))
    # Keep names, IDs, state/command endpoints and all unrelated fields exactly.
    info.update(position_mode='timed', timed_position_enabled=True,
                travel_time_up=times[0], travel_time_down=times[1])
    return updated, dict(category='shutters', device_id=key, enabled=True,
        configuration=info, reference_required_after_restart=True)
