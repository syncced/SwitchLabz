# SwitchLab

## Current improvements
- [x] Restore Joy-Con motion for publication without changing its background; named animation shorthands retain timing after production CSS optimization.
- [x] Refine the practice console and Hekate menus; fit the complete tablet and rail without sideways scrolling.
- [x] Verify the simulator workflow and animation across desktop and phone sizes (921×587, 1440×1000, 390×844); all 35 tests passed.

- [x] Animated Switch-themed dashboard with slow opposing Joy-Con motion and sidebar navigation.
- [x] Organized guides: getting started, softmod vs hardware mod, compatibility, wireless setup, safety, FAQ.
- [x] Browser tools: RCM payload injector, theme wallpaper cropper, Emuiibo ZIP builder, release checker.
- [x] Local connection panels: HTTP file browser, relay toggles, stream and telemetry readings.
- [x] Serial number checker, risks section, prose guides, compatibility table.
- [x] SD Card Pack Builder (live GitHub assets + hekate_ipl.ini/exosphere/hosts), RCM & Hekate simulator, Pro Modder Power Tools, Diagnostics & Boot Customisation.
- [ ] Test the USB injector with a real unpatched V1 in RCM; this cannot be verified here.
- [x] Use SwitchLab as the temporary name while the optional naming question is open.
- [x] Expand Emuiibo Builder to the full 932-entry official amiibo catalog with search and series filters.
- [x] Apply a polished dark theme and clearer explanations for every tool.
- [x] Refine smaller, realistic Joy-Cons with correct controls and smooth opposing motion.
- [x] Logo tile: restored the approved blue-left/red-right blur merge, with both halves the same size.
- [ ] Hide the Lovable badge; blocked because the current plan/editor role does not allow it.

## Explicit limitations

- Console boot, actual save restoration, and SysDVR gameplay cannot be validated without real compatible hardware.
- FTP and sys-botbase TCP connections require a separately running local relay; no relay or telemetry collector is bundled.
- The theme tool exports real 1280 × 720 wallpapers; `.nxtheme` compilation and installation use the external official tools.
- Official releases are checked live, but an automatically assembled firmware/signature-patch bundle is not included.

## Verification

- Twenty focused tests passed, including generation of one distinct folder for each of the 932 catalog entries.
- Desktop and phone layouts, opposing Joy-Con animation, all nine tool explainers, and Emuiibo ZIP/JSON downloads passed browser checks.
- The dark theme, emerald-only Get Started tint, and mobile overflow were checked in Chromium with no runtime errors.
- Real local HTTP browsing/upload and WebSocket command/telemetry flows passed against temporary local services, not a physical Switch.
- GitHub release checks succeeded previously; hardware payload delivery still requires a real unpatched V1.
- [ ] Logo: find what 'NOPE' objects to and fix it
- [ ] Connect GitHub (Project settings → Git), make the repo public, then set REPO_URL so the Overview icon links to it.

## Switch OS interactions
- [x] Add live status clock, Basic White/Black themes and sound controls.
- [x] Add synthesized tile, launch and close sounds plus circular system shortcuts.
- [x] Add three-press lock screen with keyboard, pointer and controller input; verify desktop/mobile.
- [x] Keep the existing blue/red background behind the Joy-Cons unchanged in both themes.

Switch OS verification: keyboard/click unlocking, simulated standard-controller A edges, actual Web Audio oscillator creation/muting, all five shortcuts and both themes passed in Chromium; a physical controller was not available. No mobile overflow or browser errors.
