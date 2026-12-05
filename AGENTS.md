<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application rules

- Keep console integrations in browser-safe helpers and require explicit user connection; console USB and LAN access must happen on the visitor's device, not on the hosted server.
- Show unsupported protocols and hardware requirements explicitly; never simulate a successful console connection, payload injection, file transfer, or live reading.
- Keep the dashboard and its in-page guide sections at `/`, with reusable tools outside the route module; this preserves a single browsable workstation.
- Serial patch-status ranges live in src/lib/serial-check.ts with tests; why: one source for the checker and its rules.
- Workbench tools live in src/components/lab/ with logic in src/lib/sd-pack.ts and src/lib/pro-tools.ts (tested in src/test/pro-tools.test.ts); why: keeps the route module small.
- GitHub release assets for the SD pack go through /api/release-asset, which only serves repos listed in packComponents; why: GitHub downloads lack CORS, and the whitelist stops it becoming an open proxy.
- The SD pack uses fflate, not JSZip; why: fflate is already bundled for amiibo ZIPs.
- Hero Joy-Cons are baked from inline SVG into images on mount and animated as HTML layers; why: moving live SVG flickered and stuttered.
- Give each Joy-Con its complete named animation shorthand; why: production CSS optimization collapses the nameless shorthand to `none`, losing its timing.
- The practice simulator renders its native-coordinate display inside a measured, proportionally scaled tablet; why: Nyx menus retain their proportions and the right rail fits narrow viewports without sideways scrolling.
- Keep the simulator's boot and payload prerequisites in browser-safe, tested helpers in `src/lib/rcm-simulator.ts`; why: practice behavior remains independent of real console transports.
- Register multi-console practice through `simulator-workstation.tsx`, with separate hardware, research and sandbox views; why: the V1 bootloader does not acquire unrelated board or userland state.
- Keep board coordinates, diode readings and heat thresholds explicitly illustrative in hardware practice; why: a browser schematic must never serve as a real soldering map or diagnostic guarantee.
- Gate Switch 2 research practice on source-documented compatibility and keep its sandbox separate from original-Switch CFW apps; why: a filesystem research session must not be presented as full kernel CFW.
- Keep sandbox saves, pairing, clocks and firmware operations virtual and session-only; why: the training environment must never imply a real connection or modify console data.
- Render the shell colour preview through `shell-console-art.tsx`; why: complete console geometry and asymmetric controls remain reusable independently of colour inputs.
- Every tool opens from a home-menu tile into a Dialog overlay with its standard close icon; lab tools are registered in labTools in src/components/lab/lab-sections.tsx; why: keeps the page a tile grid instead of stacked forms.
- Tool rows on / render through src/components/tile-row.tsx (TileRow) for both toolkit and workbench; why: one carousel, cover art and filter implementation.
- GitHub repo URL for the Overview icon lives in src/lib/site.ts (REPO_URL); why: one place to set it once the repo exists.

- Switch OS controls live in src/components/switch-os.tsx with browser-only audio and tested unlock/input logic in src/lib/switch-os.ts; why: keeps console interactions reusable and SSR-safe.
- Theme switches use root semantic token overrides for both page and portal dialogs; why: Basic White and Basic Black must stay consistent across tools.
- Workspace preferences are session-only React state defined in workspace-settings.ts, with settings and startup in reusable components; why: personalization never needs an account or changes console data.
- Startup completes on a tested six-second timer independently of interactions; why: opening animation cannot trap visitors or prolong itself.
- Decorative motion suspends offscreen, behind overlays and in hidden browser tabs; pointer parallax uses one requestAnimationFrame write per frame; why: retain visible motion without spending rendering work on hidden content.
- Auth state has one root provider/subscriber; profiles use owner-only RLS and roles use a service-written separate table; why: session freshness must not expose other users or permit privilege escalation.
- Guest postponement is a browser-only prompt preference, never an authorization token; defer expiry prompts behind active tools; why: public tools remain usable and simulator sessions must never auto-close.
