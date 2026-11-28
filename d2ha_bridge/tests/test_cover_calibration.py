from copy import deepcopy
import json
from pathlib import Path
import tempfile
import unittest

from dovit_bridge.device_editor import DeviceEditor
from dovit_bridge.cover_calibration import calibration_edit
from dovit_bridge.storage import load_cover_positions


class CoverCalibrationTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.path = Path(temporary.name) / 'devices.json'
        self.maps = dict(shutters={'20': dict(name='Private cover', statetype=1,
            command_statetype=0, custom='preserved'), '21': dict(name='Other', statetype=2,
            position_mode='legacy', travel_time_up=35)},
            lights={'19': dict(name='Private light', statetype=0)},
            alarms={'87': dict(name='Private alarm', state_statetype=0)},
            _unassigned_endpoints=['99:1'])
        self.path.write_text(json.dumps(self.maps))
        self.before = self.path.read_bytes()
        self.editor = DeviceEditor(self.path)
        self.raw = dict(operation='calibrate_cover', revision=self.editor.snapshot()['revision'],
            id='20', enable=True, measured=True, endpoint_confirmed=True,
            reference_position=100, travel_time_up=27.5, travel_time_down=24, confirm=True)

    def test_preview_is_identity_preserving_and_has_no_disk_effect(self):
        result = self.editor.request(self.raw)
        self.assertFalse(result['identity_changed'])
        self.assertFalse(result['pending'])
        self.assertEqual(self.path.read_bytes(), self.before)
        self.assertFalse(self.editor.pending.exists())
        updated = self.editor.validate(self.raw)['maps']
        expected = deepcopy(self.maps)
        expected['shutters']['20'].update(position_mode='timed', timed_position_enabled=True,
                                          travel_time_up=27.5, travel_time_down=24.0)
        self.assertEqual(updated, expected)

    def test_staged_restart_verifies_backup_and_preserves_other_devices(self):
        self.editor.request(self.raw, save=True)
        self.assertEqual(self.path.read_bytes(), self.before)
        self.assertTrue(self.editor.apply_pending())
        backups = list((self.path.parent / 'dovit_device_backups').glob('*.json'))
        self.assertEqual(len(backups), 1)
        self.assertEqual(backups[0].read_bytes(), self.before)
        actual = json.loads(self.path.read_bytes())
        for group in ('lights', 'alarms', '_unassigned_endpoints'):
            self.assertEqual(actual[group], self.maps[group])
        self.assertEqual(actual['shutters']['21'], self.maps['shutters']['21'])
        self.assertEqual(actual['shutters']['20']['statetype'], 1)
        self.assertEqual(actual['shutters']['20']['command_statetype'], 0)
        self.assertNotIn('reference_position', actual['shutters']['20'])
        self.assertFalse(self.editor.pending.exists())
        self.assertFalse(self.editor.apply_pending())

    def test_cancel_keeps_active_configuration(self):
        self.editor.request(self.raw, save=True)
        self.editor.cancel()
        self.assertFalse(self.editor.apply_pending())
        self.assertEqual(self.path.read_bytes(), self.before)

    def test_stale_pending_change_never_overwrites_external_edit(self):
        self.editor.request(self.raw, save=True)
        self.path.write_bytes(self.before + b'\n')
        with self.assertRaisesRegex(ValueError, 'edit_stale'):
            self.editor.apply_pending()
        self.assertEqual(self.path.read_bytes(), self.before + b'\n')
        self.assertTrue(self.editor.pending.exists())

    def test_one_pending_edit_cannot_be_overwritten(self):
        self.editor.request(self.raw, save=True)
        pending = self.editor.pending.read_bytes()
        for save in (False, True):
            with self.assertRaisesRegex(ValueError, 'edit_pending'):
                self.editor.request(dict(self.raw, id='21'), save=save)
        self.assertEqual(self.editor.pending.read_bytes(), pending)

    def test_missing_explicit_save_consent_is_rejected(self):
        with self.assertRaisesRegex(ValueError, 'edit_confirm'):
            self.editor.request(dict(self.raw, confirm=False), save=True)
        self.assertFalse(self.editor.pending.exists())

    def test_measurement_and_seen_endpoint_are_required(self):
        for change in (dict(enable='true'), dict(measured=False), dict(endpoint_confirmed=False),
                       dict(reference_position=50), dict(reference_position=True), dict(reference_position='100')):
            with self.subTest(change=change), self.assertRaisesRegex(ValueError, 'cover_calibration_confirm'):
                self.editor.request(dict(self.raw, **change))

    def test_invalid_nonfinite_boolean_or_implausible_times_rejected(self):
        for field in ('travel_time_up', 'travel_time_down'):
            for value in (0, -1, .9, 600.01, float('nan'), float('inf'), True, '27', None, []):
                with self.subTest(field=field, value=value), self.assertRaisesRegex(ValueError, 'cover_calibration_time'):
                    self.editor.request(dict(self.raw, **{field:value}))

    def test_valid_time_bounds_and_distinct_directions(self):
        actual, _ = calibration_edit(dict(self.raw, travel_time_up=1, travel_time_down=600), self.maps)
        self.assertEqual(actual['shutters']['20']['travel_time_up'], 1)
        self.assertEqual(actual['shutters']['20']['travel_time_down'], 600)

    def test_only_existing_canonical_cover_ids_allowed(self):
        for key in ('19', '99', '020', '-20', '٢٠', 20, None, []):
            with self.subTest(key=key), self.assertRaisesRegex(ValueError, 'cover_calibration_invalid'):
                self.editor.request(dict(self.raw, id=key))

    def test_disable_keeps_calibration_and_every_identity(self):
        calibrated, _ = calibration_edit(self.raw, self.maps)
        actual, summary = calibration_edit(dict(self.raw, enable=False, measured=False), calibrated)
        self.assertFalse(summary['enabled'])
        for field in ('name', 'statetype', 'command_statetype', 'custom', 'travel_time_up', 'travel_time_down'):
            self.assertEqual(actual['shutters']['20'][field], calibrated['shutters']['20'][field])
        self.assertEqual(actual['shutters']['20']['position_mode'], 'legacy')
        self.assertFalse(actual['shutters']['20']['timed_position_enabled'])

    def test_numeric_position_format_is_still_readable_by_original_loader(self):
        path = self.path.with_name('positions.json')
        original = b'{"20": 75, "21": 0}'
        path.write_bytes(original)
        self.editor.request(self.raw, save=True)
        self.editor.apply_pending()
        self.assertEqual(path.read_bytes(), original)
        self.assertEqual(load_cover_positions(path), {20:75, 21:0})
