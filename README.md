![D2HA Bridge](docs/assets/branding/readme-logo.png)

# D2HA Bridge 3.3.0

D2HA Bridge connects a compatible home-automation TCP/XML server to MQTT and Home Assistant. It provides device mapping, German/French configuration and diagnostics, and a web interface through Home Assistant Ingress. Apple Home can use the resulting entities through Home Assistant's optional HomeKit Bridge integration.

**Experimental test release. It may contain errors. Use at your own risk. Compatibility with every Dovit server/firmware version is unknown. Verify your own installation and keep a restorable Home Assistant backup.**

**Experimentelle Testversion:** Fehler sind möglich. Die Nutzung erfolgt auf eigene Gefahr. Wir wissen nicht, ob die Bridge mit jeder Dovit-Serverversion funktioniert. Sichere Home Assistant und deine privaten Einstellungen vor der Installation oder einem Update.

## Dimmable lights

D2HA exposes supported Dovit dimmers in Home Assistant with 0–100% brightness control and feedback. In the device editor, choose **Automatic**, **On/off** or **Dimmer**. Automatic mode recognizes a dimmer after it receives a brightness value above 1 and up to 100 from the mapped endpoint. Select **Dimmer** manually when the endpoint has only reported 0 or 1. The bridge saves detected capabilities across restarts and keeps existing entity IDs.

## Timed roller shutters

In **Diagnostics → Roller shutters**, select one existing cover, enter separately measured full opening/closing times, review and explicitly stage the change. Restart manually, then confirm the visible stopped endpoint. No motor commands are sent by this assistant. Other covers keep their existing mode.

Intermediate percentages are estimates. After each restart or server disconnection, timed covers remain unavailable in HA/Apple Home until a new endpoint reference is confirmed; ordinary commands remain possible through the original server/app. Existing numeric position files and MQTT identities are preserved. Keep a private backup and complete an observed single-cover pilot before relying on percentage control.

## Install in Home Assistant

Requires Home Assistant OS with Supervisor and administrator access, `amd64` or `aarch64`, a compatible TCP/XML endpoint and an MQTT broker connected to HA's MQTT integration.

1. Open **Settings → Apps → App store → ⋮ → Repositories**.
2. Add `https://github.com/SPRuben/d2ha-bridge` and refresh the store.
3. Install **D2HA Bridge**. Home Assistant downloads the versioned GHCR image for your architecture.
4. Enter your own server address/port and MQTT settings. `127.0.0.1` is an unconfigured server default; MQTT credentials are empty.
5. Start manually and choose **Open Web UI**. If the mapping is missing or invalid, restricted recovery starts without server/MQTT connections. Initialize an empty mapping only for a genuinely new installation; otherwise restore your own mapping.
6. Identify and map your own devices, review changes and restart when requested. Keep automatic discovery off initially. Publish checked known mappings with `publish_discovery: true` and verify the resulting entities in HA before using them in automations or HomeKit.

[Installation and configuration](d2ha_bridge/DOCS.md) · [German manual](docs/USER_DE.md) · [French manual](docs/USER_FR.md)

## Existing installations

Keep your HA repository entry, installation source, MQTT/HA identities and private data. Do not reinstall or re-pair HomeKit to change the displayed product name. Changing the HA app identity creates separate private storage: read [existing installations and safe transfer](docs/EXISTING_INSTALLATIONS.md) before replacing an app. Never run two bridges against the same home or copy an empty seed over an existing mapping.

The distributed `dovit_devices.json` contains only empty categories. No household mapping, credentials, private options or backups are supplied. Technical configuration keys, file paths and MQTT identifiers stay compatible with existing installations.

## Alarm state after restart

With mapped alarm partitions, the bridge requests current states after every new TCP connection using the read-only startup synchronization used by the official app. Both configured partition readings were verified on the affected installation without operating the alarm. Availability still requires fresh server readings; stored values are never substituted as current. Compatibility with other server versions is unknown. See [alarm diagnostics](docs/ALARM_STARTUP.md).

## Network and support

Port 8099 is internal to HA Ingress, with no host networking or published host port. Server and MQTT connections use your configured endpoints.

Report the app/server versions, HA installation type, architecture and relevant errors in [GitHub Issues](https://github.com/SPRuben/d2ha-bridge/issues). Remove passwords, alarm codes, private addresses and household data before posting logs or files. Tests on one installation do not establish compatibility with other servers or firmware.

## License

Licensed under the [MIT License](LICENSE). Copyright (c) 2026 SPRuben. D2HA Bridge is an independent, unofficial community project.

[Current changelog](d2ha_bridge/CHANGELOG.md) · [Artwork](docs/BRANDING.md) · [Release checks](docs/RELEASING.md)
