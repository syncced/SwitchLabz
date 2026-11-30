# SwitchLab

- [x] Animated Switch-themed dashboard with slow opposing Joy-Con motion and sidebar navigation.
- [x] Organized guides: getting started, softmod vs hardware mod, compatibility, wireless setup, safety, FAQ.
- [x] Browser tools: RCM payload injector, theme wallpaper cropper, Emuiibo ZIP builder, release checker.
- [x] Local connection panels: HTTP file browser, relay toggles, stream and telemetry readings.
- [x] Serial number checker, risks section, prose guides, compatibility table.
- [ ] Test the USB injector with a real unpatched V1 in RCM; this cannot be verified here.
- [x] Use SwitchLab as the temporary name while the optional naming question is open.

## Explicit limitations

- Console boot, actual save restoration, and SysDVR gameplay cannot be validated without real compatible hardware.
- FTP and sys-botbase TCP connections require a separately running local relay; no relay or telemetry collector is bundled.
- The theme tool exports real 1280 × 720 wallpapers; `.nxtheme` compilation and installation use the external official tools.
- Official releases are checked live, but an automatically assembled firmware/signature-patch bundle is not included.

## Verification

- Eleven focused tests passed.
- Desktop and phone navigation, wallpaper export, and Emuiibo ZIP downloads passed browser checks.
- Real local HTTP browsing/upload and WebSocket command/telemetry flows passed against temporary local services, not a physical Switch.
- GitHub release checks succeeded, and the browser reported no runtime errors.
