# SwitchLab

## Current improvements
- [ ] Add sign-in, sign-up, recovery and private username/profile editing.
- [ ] Create the requested username-only developer account securely (no password in source).
- [ ] Add a 24-hour guest skip; never interrupt an open simulator when it expires.
- [ ] Verify real account access, profile persistence, sign-out and guest expiry.
- [x] Expand startup to six seconds with controller pulses, palette changes and staged screen animations.
- [x] Reduce hidden animation work and polish motion without changing the overall design; verify desktop/mobile and reduced motion. Verified at 1308×587 and 390×844.
- [x] Add six themes and a tabbed settings icon next to Wi-Fi, with an elevated clock.
- [x] Refine motion and add a three-second interactive startup; settings, replay and mobile layouts browser-verified; all 47 tests pass. Preferences last for this visit only.
- [x] Prevent automatic simulator dismissal, including Escape and clicking outside; retain the explicit close icon. Browser-verified in all three modes.
- [x] Replace the Shell Customiser blobs with a proportioned Switch and detailed Joy-Cons; colour changes and JSON export verified.
- [x] Remove the A/Y/B controls while keeping tool filtering.
- [x] Expand practice into V1, hard-mod workbench and source-checked Switch 2 modes; all three paths verified end to end.
- [x] Add a playable Home Menu sandbox, homebrew mini-apps, wallpaper upload and practice Tesla overlay; every mini-app verified.
- [x] Add the Switch 2 guide with verified limitations, then test all new paths and screen sizes (921×587, 1440×1000, 390×844). Reference supports 23.0.1, not all lower firmware; research mode does not claim full CFW.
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
