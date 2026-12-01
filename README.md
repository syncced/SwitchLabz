<div align="center">

# SwitchLab

**A Nintendo Switch–style homebrew workstation in the browser.**
Guides, an SD card pack builder, an RCM & Hekate practice simulator and diagnostic tools — all running on your own device.

[Live site](https://switchlabz.lovable.app) · [Report a bug](../../issues/new?template=bug_report.md) · [Request a feature](../../issues/new?template=feature_request.md)

![License: All rights reserved](https://img.shields.io/badge/license-all%20rights%20reserved-red)
![Built with TanStack Start](https://img.shields.io/badge/TanStack-Start-00c3e3)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)

</div>

> **Source-available, not open source.** You're welcome to read the code, but copying, reusing or re-hosting it is not allowed. See [LICENSE](LICENSE).

## Features

- **Guides** — getting started, softmod vs hardmod, risks, compatibility (V1/V2/Lite/OLED/Switch 2), FAQ.
- **Toolkit** — WebUSB RCM payload injector, wireless file hub, NXTheme studio, Emuiibo builder (932 amiibo), serial number checker, CFW update checker.
- **Workbench** — SD Card Pack Builder (latest official GitHub releases), RCM & Hekate simulator, Joy-Con diagnostics, sys-clk profiles, ban-protection auditor, bootlogo studio, crash doctor, JKSV save organiser, SD speed benchmark.

Everything that touches a console runs locally in your browser and asks for permission first. Nothing is faked.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | TanStack Start, React 19, TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui, lucide-react |
| Zip handling | fflate |
| Tests | Vitest + Testing Library |

## Project structure

```text
src/
  routes/          pages (index.tsx = dashboard) and /api/release-asset proxy
  components/      UI, tile rows, tool dialogs
  components/lab/  workbench tools
  lib/             tool logic (sd-pack, pro-tools, serial-check, console-tools)
  test/            unit tests
```

## Credits

Built on the work of the Switch homebrew community: Atmosphère, Hekate, fusée, sys-clk, JKSV, emuiibo, SysDVR, sys-botbase and AmiiboAPI. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Disclaimer

SwitchLab is not affiliated with Nintendo. Modding can void warranties and risk bans; read the risks section first. Only use legally owned games and hardware.
