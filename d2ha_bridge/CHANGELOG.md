# Changelog

## 3.3.0 — local experimental dimmer update

- Adds MQTT brightness control and feedback on a 0–100 scale for Dovit dimmers. Final value commands use statetype 1, matching the official app slider.
- Light type is selectable as Automatic, On/off or Dimmer in the existing staged device editor. Automatic mode learns only from mapped, finite received values greater than 1 and at most 100; 0 and 1 alone are ambiguous.
- Learned endpoint capabilities survive restarts in a separate light-capability archive. Current brightness is never inferred from an old archive. Existing mappings, MQTT unique IDs, binary wire commands and alarm/cover controls are retained.
- Retained, malformed, out-of-range, unmapped and stale-session brightness commands are rejected. State remains based on Dovit feedback. HA uses one brightness command when turning on with a level.
- No public release is implied. Physical dimmer acceptance on another user's system is outstanding.

## 3.2.0 — experimental test release

- Add connection/reconnection and initial alarm-synchronization diagnostics, plus an anonymous, allowlisted support-report download.
- Add a per-cover calibration assistant with separately measured opening/closing times, explicit review and staged application at the next manual restart. No automatic movements or restarts.
- Require a visible endpoint reference in the current connected session before intermediate percentage commands. Stored positions remain compatible estimates; startup/disconnection invalidates the reference and cancels old stop tasks.
- Timed covers advertise an additional position-availability topic so HA/Apple Home cannot present a stale estimate as available. Existing identities, command/state topics, mappings and all legacy covers remain intact.

Percentage positions are time estimates, not measured heights. This candidate requires a separately authorized, observed hardware pilot before release. No physical cover accuracy, new-user HA installation or ARM hardware acceptance is claimed by software tests.

## 3.1.1 — experimental test release

- Present D2HA Bridge 3.1 as the current app, with clear installation, configuration and backup instructions.
- State the experimental status, possible errors, use at own risk and unknown compatibility across server/firmware versions.
- Fix missing alarm state after startup/reconnection by requesting current states with the official app’s read-only initial synchronization. Keep fresh-partition availability checks; never automatically operate an alarm or substitute a stored state as current.
- Preserve device control, mappings, configuration paths, MQTT topics/identities and HomeKit links. The HA app slug remains `d2ha_bridge`; the only protocol addition is the read-only initial synchronization when alarms are mapped.
- Retain Python/Node, configuration/privacy and amd64/aarch64 container checks, versioned GHCR images and the empty public seed.

The maintainer reports the existing installation works. Read-only startup and reconnection on the affected server supplied both fresh alarm partition states through the corrected runtime without operating the alarm. Other server versions, new-user installation, physical commands, automations and HomeKit operation are not comprehensively verified. ARM container tests use emulation.
