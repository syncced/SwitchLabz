import { SwitchLogo } from '@/components/switch-logo';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { TileRow } from '@/components/tile-row';
import { SwitchStatus, SwitchSystemRow, SwitchLockScreen } from '@/components/switch-os';
import { SwitchAudio, type UiSound } from '@/lib/switch-os';
import { WorkspaceSettingsDialog } from '@/components/workspace-settings';
import { StartupSplash } from '@/components/startup-splash';
import { defaultSettings, formatWorkspaceClock } from '@/lib/workspace-settings';
import { useWorkspaceMotion } from '@/hooks/use-workspace-motion';
import { AccountWorkspace } from '@/components/account-workspace';
import { Github, Search } from 'lucide-react';
import { REPO_URL } from '@/lib/site';
import { ArrowDownToLine, ArrowRight, BookOpen, Box, Cable, ChevronRight, CircleCheck, CircleHelp, Code2, Download, ExternalLink, FileArchive, FolderOpen, Gamepad2, HardDrive, Heart, House, Image, Info, ScanSearch, TriangleAlert, Menu, MonitorPlay,  Radio, Rocket, ShieldCheck, SlidersHorizontal, Sparkles, Usb, Wifi, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { JoyconArt } from '@/components/joycon-art';
import { ToolDialog, type ToolId } from '@/components/tool-dialog';
import { LabDrawer, LabTiles, labTools } from '@/components/lab/lab-sections';
import { Switch2Guide } from '@/components/lab/switch2-guide';
import { releaseProjects, type ReleaseInfo } from '@/lib/console-tools';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'SwitchLab — Your Switch, unlocked' },
    { name: 'description', content: 'Your Nintendo Switch homebrew workspace. Explore clear modding guides, a WebUSB payload injector, theme tools, local file transfers, and official release checks.' },
    { property: 'og:title', content: 'SwitchLab — Your Switch, unlocked' },
    { property: 'og:description', content: 'One home for Nintendo Switch modding guides, browser tools, and your next homebrew adventure.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});

const tools = [
  { id: 'payload', title: 'RCM Payload Injector', description: 'Boot into new possibilities. Send a trusted payload to your unpatched V1, right from your browser.', icon: Usb, tone: 'green', badge: 'WEBUSB', meta: 'USB CONNECTION', action: 'Launch injector' },
  { id: 'files', title: 'Wireless File Hub', description: 'Your screenshots, themes, and homebrew. Access your console’s HTTP files without removing the SD card.', icon: FolderOpen, tone: 'blue', badge: 'WI-FI', meta: 'LOCAL NETWORK', action: 'Open file hub' },
  { id: 'cheats', title: 'Cheat & Mod Bridge', description: 'Connect your local relay to sys-botbase. Send your own game-specific commands over your home network.', icon: SlidersHorizontal, tone: 'violet', badge: 'RELAY NEEDED', meta: 'SYS-BOTBASE', action: 'Open bridge' },
  { id: 'themes', title: 'NXTheme Studio', description: 'Make your Switch feel like you. Preview and crop a wallpaper for your next custom home screen.', icon: Image, tone: 'rose', badge: 'BROWSER TOOL', meta: '1280 × 720', action: 'Create a theme' },
  { id: 'amiibo', title: 'Emuiibo Builder', description: 'Build your virtual collection. Search all 932 official amiibo and generate ready-to-extract Emuiibo folders without retail dumps.', icon: Box, tone: 'amber', badge: 'BROWSER TOOL', meta: '932 AMIIBO', action: 'Build amiibo' },
  { id: 'monitor', title: 'Live Screen & Telemetry', description: 'Bring the big picture to your browser. Open a compatible gameplay stream from your SysDVR relay.', icon: MonitorPlay, tone: 'cyan', badge: 'RELAY NEEDED', meta: 'SYSDVR', action: 'Open monitor' },
  { id: 'backups', title: 'Save Backup Vault', description: 'Keep your progress close. Browse and download your exported JKSV saves from a local HTTP server.', icon: HardDrive, tone: 'blue', badge: 'WI-FI', meta: 'JKSV BACKUPS', action: 'Browse backups' },
  { id: 'serial', title: 'Serial Number Checker', description: 'Is your Switch patched? Type your serial and find out in seconds, privately in your browser.', icon: ScanSearch, tone: 'amber', badge: 'BROWSER TOOL', meta: 'PATCH STATUS', action: 'Check my serial' },
  { id: 'updates', title: 'Firmware Updates', description: 'Stay in the know. Check official Atmosphère, Hekate, and NXThemes releases before your next update.', icon: ArrowDownToLine, tone: 'green', badge: 'GITHUB', meta: 'OFFICIAL RELEASES', action: 'Check updates' },
] as const;

function Index() {
  useWorkspaceMotion();
  const [tool, setTool] = useState<ToolId | null>(null);
  const [lab, setLab] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const [active, setActive] = useState('overview');
  const [releases, setReleases] = useState<Record<string, ReleaseInfo>>({});
  const [filter, setFilter] = useState('');
  const [clock, setClock] = useState('');
  const [settings, setSettings] = useState({ ...defaultSettings });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [startup, setStartup] = useState(true);
  const [startupKey, setStartupKey] = useState(0);
  const muted = settings.muted;
  const [online, setOnline] = useState(false);
  const [locked, setLocked] = useState(false);
  const audio = useRef<SwitchAudio | null>(null);
  function play(kind: UiSound) { if (kind === 'hover' && !settings.hoverSounds) return; audio.current ??= new SwitchAudio(); void audio.current.play(kind, muted, settings.volume); }
  function changeTool(next: ToolId | null) { play(next ? 'launch' : 'close'); setTool(next); }
  function changeLab(next: string | null) { play(next ? 'launch' : 'close'); setLab(next); }
  useEffect(() => {
    const root = document.documentElement;
    root.dataset['switchTheme'] = settings.theme;
    root.dataset['motion'] = settings.reducedMotion ? 'reduced' : 'full';
    root.dataset['ambient'] = String(settings.ambient);
    root.dataset['glow'] = String(settings.selectionGlow);
    root.dataset['compact'] = String(settings.compact);
    root.classList.toggle('dark', settings.theme !== 'white' && settings.theme !== 'mint');
    return () => { for (const key of ['switchTheme', 'motion', 'ambient', 'glow', 'compact']) delete root.dataset[key]; root.classList.remove('dark'); };
  }, [settings]);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync(); window.addEventListener('online', sync); window.addEventListener('offline', sync);
    return () => { window.removeEventListener('online', sync); window.removeEventListener('offline', sync); };
  }, []);
  useEffect(() => () => audio.current?.dispose(), []);
  useEffect(() => {
    const hover = (event: PointerEvent) => {
      const tile = event.target instanceof Element ? event.target.closest('.game-tile') : null;
      if (tile && !(event.relatedTarget instanceof Node && tile.contains(event.relatedTarget))) play('hover');
    };
    const focus = (event: FocusEvent) => { if (event.target instanceof Element && event.target.matches('.game-tile')) play('hover'); };
    document.addEventListener('pointerover', hover); document.addEventListener('focusin', focus);
    return () => { document.removeEventListener('pointerover', hover); document.removeEventListener('focusin', focus); };
  }, [muted, settings.hoverSounds, settings.volume]);
  useEffect(() => { const tick = () => setClock(formatWorkspaceClock(new Date(), settings)); tick(); const t = setInterval(tick, 1000); return () => clearInterval(t); }, [settings.hour12, settings.seconds]);
  function jump(id: string) { setActive(id); setMenuOpen(false); }
  return <div className="app-shell" id="overview" data-background-paused={startup || settingsOpen || accountOpen || locked || tool !== null || lab !== null}>
    <div className="workspace-ambient" aria-hidden="true" />
    {menuOpen && <div className="sidebar-shade" onClick={() => setMenuOpen(false)} />}
    <aside inert={startup} className={`sidebar ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
      <a href="#overview" className="brand" onClick={() => jump('overview')} aria-label="SwitchLab home"><div className="brand-symbol"><SwitchLogo size={26} /></div><div><div className="brand-name">Switch<span>Lab</span></div><div className="brand-sub">YOUR SWITCH. YOUR WAY.</div></div></a>
      <div className="sidebar-content">
        <a href="#getting-started" className="nav-link get-started" onClick={() => jump('getting-started')}><Rocket />How to Get Started<ArrowRight className="nav-arrow" /></a>
        <a href="#overview" className={`nav-link ${active === 'overview' ? 'selected' : ''}`} onClick={() => jump('overview')}><House />Overview</a>
        <div className="nav-label">YOUR TOOLKIT</div>
        {tools.map((item) => <a key={item.id} href={`#${item.id}`} onClick={(e) => { e.preventDefault(); jump(item.id); changeTool(item.id); }} className={`nav-link ${active === item.id ? 'selected' : ''}`}><item.icon />{item.title}</a>)}
        <div className="nav-label">WORKBENCH</div>
        {labTools.map((l) => <a key={l.id} href={`#${l.id}`} onClick={(e) => { e.preventDefault(); jump(l.id); changeLab(l.id); }} className={`nav-link ${active === l.id ? 'selected' : ''}`}><l.icon />{l.title}</a>)}
        <div className="nav-separator" />
        <div className="nav-label">THE KNOW-HOW</div>
        <a href="#modding-guides" className="nav-link" onClick={() => jump('modding-guides')}><BookOpen />Modding guides</a>
        <a href="#compatibility" className="nav-link" onClick={() => jump('compatibility')}><Gamepad2 />Console compatibility</a>
        <a href="#switch2-guide" className="nav-link" onClick={() => jump('switch2-guide')}><CpuGuideIcon />Switch 2 / ns2jb</a>
        <a href="#risks" className="nav-link" onClick={() => jump('risks')}><TriangleAlert />Risks explained</a>
        <a href="#safety" className="nav-link" onClick={() => jump('safety')}><ShieldCheck />Safety & best practices</a>
        <a href="#faq" className="nav-link" onClick={() => jump('faq')}><CircleHelp />FAQs</a>
      </div>
      <div className="sidebar-bottom"><a className="community-link" href="https://github.com/switchbrew" target="_blank" rel="noreferrer"><Code2 size={16} />Built for the community<ExternalLink size={12} className="ml-auto" /></a><div className="sidebar-footline"><span>SwitchLab v1.1</span><span className="flex items-center gap-1.5"><span className="status-dot" />LOCAL FIRST</span></div></div>
    </aside>
    <div className="workspace" inert={startup}>
      <header className="topbar">
        <Button size="icon" variant="ghost" className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</Button>
        <div className="breadcrumb"><House /><span>Workspace</span><ChevronRight /><strong>Overview</strong>{REPO_URL ? <a href={REPO_URL} target="_blank" rel="noreferrer" className="repo-link" aria-label="View SwitchLab source on GitHub" title="View source on GitHub"><Github size={16} /></a> : <span className="repo-link is-pending" title="GitHub repository coming soon" aria-label="GitHub repository coming soon"><Github size={16} /></span>}</div>
        <div className="topbar-right"><SwitchStatus clock={clock} muted={muted} online={online} onSettings={() => { play('launch'); setSettingsOpen(true); }} onMute={() => { if (muted) { audio.current ??= new SwitchAudio(); void audio.current.play('launch', false, settings.volume); } setSettings({ ...settings, muted: !muted }); }} /><AccountWorkspace busy={startup || settingsOpen || locked || tool !== null || lab !== null} onOpenChange={setAccountOpen} /><span className="local-label"><span className={`status-dot ${connected ? '' : 'offline'}`} />{connected ? 'HTTP server reached' : 'No console connected'}</span><Button variant="outline" className="connect-button" onClick={() => changeTool('connect')}><Cable />Connect Switch</Button><a href="#faq" aria-label="Help and frequently asked questions" className="hidden sm:block text-muted-foreground"><CircleHelp size={17} /></a></div>
      </header>
      <main className="main-content">
        <section className="hero lock-hero" aria-label="Welcome to SwitchLab">
          <div className="hero-copy"><div className="lock-clock" aria-hidden="true">{clock || '\u00a0'}</div><div className="hero-kicker"><span className="status-dot" />WELCOME TO SWITCHLAB</div><h2>Your Switch.<br /><span>New possibilities.</span></h2><p>A home for homebrew. Explore, personalize, and get more from the console you already love.</p><div className="hero-actions"><Button asChild className="hero-cta"><a href="#getting-started" onClick={() => jump('getting-started')}>Let’s get started<ArrowRight /></a></Button><a href="#toolkit" className="hero-link">Explore the toolkit<ChevronRight /></a></div></div>
          <div className="hero-art"><JoyconArt /></div>
          <span className="hero-caption">A LITTLE FREEDOM GOES A LONG WAY.</span>
        </section>
        <div className="trust-strip"><span><ShieldCheck />Your files stay yours</span><span><Usb />Browser-based tools</span><span><Code2 />Powered by homebrew</span><span><Heart />Made for the community</span></div>
        <div className="tool-filter-row"><label className="tool-filter"><Search size={16} /><input value={filter} onChange={(e) => setFilter(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setFilter(''); }} placeholder="Filter tools…" aria-label="Filter tools" /></label>{filter && <Button variant="ghost" size="icon" onClick={() => setFilter('')} aria-label="Clear tool filter"><X /></Button>}</div>
        <TileRow id="toolkit" heading="A toolkit for your Switch" sub="Less setup. More time doing what you love." items={tools.map((t) => ({ id: t.id, title: t.title, blurb: t.description, badge: t.badge, icon: t.icon }))} onOpen={(id) => changeTool(id as ToolId)} filter={filter} />
        <SwitchSystemRow onOpen={(id) => { if (id === 'lock') { play('close'); setLocked(true); } else if (id === 'updates' || id === 'serial') changeTool(id); else changeLab(id); }} />
        <LabTiles onOpen={changeLab} filter={filter} />
        <div className="bottom-row">
          <section aria-label="Homebrew releases"><div className="mini-heading"><h2><Radio />On the radar</h2><Button variant="ghost" className="text-link h-auto p-0" onClick={() => changeTool('updates')}>Official releases<ArrowRight /></Button></div><div className="release-list">{releaseProjects.map((project) => <div className="release-row" key={project.name}><span className={`release-letter tone-${project.tone}`}>{project.letter}</span><strong>{project.name}</strong>{' '}<span className="release-version">{releases[project.name]?.tag ?? 'Check latest'}</span><a href={releases[project.name]?.url ?? `https://github.com/${project.repo}/releases/latest`} target="_blank" rel="noreferrer" aria-label={`Open ${project.name} releases`}><ExternalLink /></a></div>)}</div></section>
          <section aria-label="Beginner guide"><div className="mini-heading"><h2><BookOpen />A good place to start</h2><span className="text-link">BEGINNER FRIENDLY</span></div><div className="guide-teaser"><div className="eyebrow">KNOW YOUR CONSOLE</div><h3>Not every Switch is the same.</h3><p>Unpatched V1, patched V1, V2, Lite, or OLED? Find your path before taking the first step.</p><button type="button" className="text-link-btn" onClick={() => changeTool('serial')}>Check your serial number<ArrowRight /></button></div></section>
        </div>
        <footer className="page-footer"><span><ShieldCheck />Your console. Your responsibility. Always back up first.</span><span>Independent project. Not affiliated with Nintendo.</span></footer>
        <Guides />
      </main>
    </div>
    <LabDrawer id={lab} onClose={() => changeLab(null)} />
    {locked && <SwitchLockScreen clock={clock} play={play} onUnlock={() => setLocked(false)} />}
    <ToolDialog tool={tool} onChange={changeTool} onConnected={setConnected} releases={releases} onReleases={setReleases} />
    <WorkspaceSettingsDialog open={settingsOpen} onOpenChange={(open) => { setSettingsOpen(open); if (!open) play('close'); }} settings={settings} onChange={setSettings} onSound={() => play('launch')} onReplay={() => { setSettingsOpen(false); setStartupKey((key) => key + 1); setStartup(true); }} />
    {startup && <StartupSplash key={startupKey} onComplete={() => setStartup(false)} />}
  </div>;
}

function Guides() {
  return <>
    <section className="guide-section" id="getting-started"><div className="eyebrow">01 / THE FIRST STEP</div><h2>How to Get Started</h2>
      <div className="guide-prose">
        <p>Start with the console, not the software. Before you download anything, work out exactly which Switch you own, choose the path that matches it, and make a full backup before you change a single file. A little preparation now protects your games, your saves, and the console itself.</p>
        <h3><span className="chapter-number">01</span>Identify your Switch</h3>
        <p>Look at the model number on the back of the console and find the serial number in System Settings under System, then Serial Information. An original HAC-001 might be unpatched, but the model alone is not proof, because later V1 units were patched at the factory. Run the serial through SwitchLab Serial Number Checker and, if the result is “possibly patched”, treat it as unconfirmed until the console actually responds in recovery mode. The <a href="https://switch.hacks.guide/" target="_blank" rel="noreferrer">Switch homebrew guide</a> keeps the most current references.</p>
        <h3><span className="chapter-number">02</span>Gather the essentials</h3>
        <p>An unpatched V1 needs a reliable microSD card of at least 64 GB, a card reader, a USB-C cable that carries data rather than just power, a purpose-made RCM jig, and a computer or Android phone running a Chromium-based browser. Test the card’s real capacity before trusting it and format it as FAT32. Keep the console charged, and download Hekate and Atmosphère only from their official GitHub releases, which the Firmware Updates tool links to directly.</p>
        <h3><span className="chapter-number">03</span>Prepare and back up</h3>
        <p>Copy the homebrew files to the SD card as the guide directs. With the console off, slide the jig into the right rail, hold Volume Up and press Power; a black screen means you are in recovery mode. Plug the console in and send Hekate with RCM Payload Injector. Before you install anything else, use Hekate to back up BOOT0, BOOT1 and the full eMMC, then copy those files off the SD card to two private places. They are unique to your console and cannot be replaced.</p>
        <h3><span className="chapter-number">04</span>Build a safer daily setup</h3>
        <p>Create an emuMMC so modified software runs on a separate copy of the system, and apply the guide’s recommended network blocking before you boot it. This reduces risk but never guarantees protection from a ban. Export your saves with JKSV, then add one homebrew app or system module at a time, testing each before adding the next, so a problem always has one obvious cause.</p>
      </div>
      <div className="notice">Before you begin: modding carries a real risk of data loss, hardware damage, voided warranty and online bans. No setup is ban-proof. Read the risks section below before you commit.</div>
    </section>
    <section className="guide-section" id="modding-guides"><div className="eyebrow">02 / CHOOSE YOUR PATH</div><h2>Soft-Modding and Hard-Modding</h2>
      <div className="guide-prose">
        <p>For original-generation Switch consoles, the deciding question is whether the unit can accept the original recovery-mode exploit. Firmware version does not change that answer, and updating a patched console will never make it unpatched. An unpatched V1 has the soft-mod path; patched original-generation units generally use a hardware modchip. Switch 2 has a separate, limited research path covered below.</p>
        <h3><Usb size={18} />Soft-Modding an unpatched V1</h3>
        <p>Early V1 consoles carry a flaw in their boot ROM, known as Fusée Gelée, that Nintendo cannot fix with an update. A jig puts the console into recovery mode, and a phone or computer sends a small program over USB that starts the Hekate bootloader, which in turn launches Atmosphère from the SD card. Nothing is opened and nothing is soldered, so the console looks and works exactly as before when you boot it normally.</p>
        <p>The trade-off is that a full shutdown returns the console to stock, so you repeat the jig-and-payload step each time you power on from cold. Sleep mode keeps custom firmware running. AutoRCM can skip the jig, but it changes how the console boots and makes a flat battery confusing to recover from, so learn the recovery steps first.</p>
        <h3><Cable size={18} />Hard-Modding patched, Lite and OLED consoles</h3>
        <p>Patched V1, V2, Lite and OLED models need a glitching modchip. The chip is soldered to tiny points on the processor and briefly disturbs its power at boot, which lets a custom bootloader start. It cannot be done through a USB cable and there is no software-only alternative for current firmware.</p>
        <p>The work needs a model-specific chip and flex cable, a microscope, a temperature-controlled fine-tip iron, flux, fine wire, a multimeter and real microsoldering experience. The battery is disconnected, the board exposed, and every joint checked for shorts and insulated before reassembly. OLED boards are especially delicate. If you have not done this kind of work before, use a reputable installer.</p>
      </div>
    </section>
    <section className="guide-section" id="risks"><div className="eyebrow">03 / KNOW WHAT YOU RISK</div><h2>The risks of soft-modding and hard-modding</h2>
      <div className="guide-prose">
        <h3><Usb size={18} />Soft-mod risks</h3>
        <p>A soft mod cannot physically damage the console on its own, but the software it runs can. The biggest danger is an online ban: Nintendo logs telemetry from the system, and playing online, using cheats online or installing pirated titles on the main system can get the console permanently blocked from its online services. Deleting or corrupting system files without an eMMC backup can leave a console unable to boot. A cheap or badly made jig can bend the rail pins, and AutoRCM with a dead battery can look like a bricked console. Updating the system before Atmosphère supports the new firmware can also leave custom firmware unusable until an update arrives.</p>
        <h3><Cable size={18} />Hard-mod risks</h3>
        <p>A hard mod adds every soft-mod risk plus physical ones. Too much heat can lift pads on the processor or the memory chip, a stray solder ball can short a power line, and a slipped tool can tear a ribbon cable. Damage to those pads is usually unrepairable and turns the console into a parts unit. Opening the console voids the warranty, and Nintendo repair centres generally refuse modified units.</p>
        <h3><TriangleAlert size={18} />The hidden risks when it does turn on</h3>
        <p>A console that boots after the mod is not automatically safe. A weak or cold solder joint can work for weeks and then fail as the board heats and cools, causing random boot failures or a chip that stops glitching. A tiny leak or partial short can drain the battery while the console is off, or run a component hotter than designed, shortening its life. Poorly insulated wires can be pinched when the shield is refitted and fail later. Some chips also write to the eMMC during setup, so always keep your own backup. On the software side, the console may still be sending telemetry, so a working mod with network access can still lead to a ban long after installation.</p>
      </div>
    </section>
    <section className="guide-section" id="compatibility"><div className="eyebrow">04 / KNOW YOUR HARDWARE</div><h2>Console compatibility</h2>
      <table className="compat-table"><thead><tr><th>Console</th><th>Model</th><th>Serial starts</th><th>Path</th></tr></thead><tbody>
        <tr><td>Original Switch (early)</td><td>HAC-001</td><td>XAW1, XAW4, XAW7, XAJ1, XAJ4, XAJ7</td><td>Soft-mod if unpatched</td></tr>
        <tr><td>Original Switch (late, refurbished, Korea)</td><td>HAC-001</td><td>XAW9, XAK, late XAW/XAJ</td><td>Modchip</td></tr>
        <tr><td>Switch V2 (better battery)</td><td>HAC-001(-01)</td><td>XKW, XKJ, XKK</td><td>Modchip</td></tr>
        <tr><td>Switch Lite</td><td>HDH-001</td><td>XJW, XJJ, XWW</td><td>Modchip</td></tr>
        <tr><td>Switch OLED</td><td>HEG-001</td><td>XTW, XTJ, XTK</td><td>Modchip</td></tr>
        <tr><td>Switch 2</td><td>BEE-001</td><td>—</td><td>ns2jb research: documented 23.0.1 + SmileBASIC 4.4.9; OS escape reportedly patched in 23.5.0. No full kernel CFW.</td></tr>
      </tbody></table>
      <div className="guide-prose"><p>Original-generation modded consoles can use the wireless tools, themes and amiibo builder when their matching homebrew is installed. These tools are not a promise of Switch 2 compatibility. RCM Payload Injector is limited to unpatched V1 units. Serial ranges are community-reported; repaired or board-swapped consoles may not match. Never post your full serial number publicly.</p></div>
    </section>
    <section className="guide-section" id="wireless-setup"><div className="eyebrow">05 / GO WIRELESS</div><h2>Connect your homebrew, not your accounts</h2><div className="guide-chapters"><article className="guide-chapter"><h3>Files, themes & save backups</h3><p>Run a trusted local file server on your modded Switch and keep both devices on the same private network. FTPD uses FTP, which modern browsers cannot speak directly. An HTTP server can expose downloads, but integrated browsing needs CORS support and permission from the browser to reach a local device. Uploads require an upload-capable server or relay. A hosted HTTPS page may block insecure HTTP, so the server’s own local page is often the simplest fallback.</p><p>Export saves using JKSV before copying them, and install .nxtheme packages with NXThemes Installer after transferring them to the themes folder. Merely copying a theme does not install it. Do not replace homebrew files while an app is using them, and do not interrupt a file write or system update.</p></article><article className="guide-chapter"><h3>Commands, gameplay & telemetry</h3><p>sys-botbase uses a TCP socket, so a web dashboard needs a local WebSocket-to-TCP relay, with authentication and an allowed-origin check. Game commands and memory addresses depend on the exact game build; a universal “infinite everything” switch would be misleading and unsafe. Use offline and back up your saves.</p><p>SysDVR streams supported games over USB or TCP, not a native browser video format. A separate local client must relay or transcode it to a browser-playable stream. CPU/GPU temperatures and battery data need a separate telemetry collector; SysDVR alone does not supply those readings. This site does not bundle these companion services or claim a connection when none exists.</p></article></div></section>
    <section className="guide-section" id="safety"><div className="eyebrow">06 / KEEP YOUR CONSOLE HEALTHY</div><h2>Safety & best practices</h2><div className="guide-chapters"><article className="guide-chapter"><h3><ShieldCheck size={18} />Backups are not optional</h3><p>Keep eMMC and BOOT backups in at least two private places off the console, and maintain separate JKSV exports for saves you care about. Test your SD card before trusting it. Never restore another console’s eMMC backup. Never share keys, device certificates, or personal console dumps. A microSD copy is useful, but it is not the same as a recovery backup.</p></article><article className="guide-chapter"><h3><RefreshIcon />Update intentionally</h3><p>Check Atmosphère and Hekate release notes for your exact firmware before updating the Switch system software. Keep matching payloads and supporting tools together. Disable incompatible custom themes or modules before a major system update. Avoid mystery all-in-one packs and unverified signature patches. Homebrew is not a guarantee of online safety, and pirated content is not required for any tool here.</p></article></div></section>
    <section className="guide-section" id="faq"><div className="eyebrow">07 / A FEW THINGS WORTH KNOWING</div><h2>Frequently asked questions</h2><div className="guide-chapters"><article className="guide-chapter"><h3>Does this website mod my Switch by itself?</h3><p>No. The USB tool sends a user-selected payload to a compatible console already in RCM. The console still needs the correct SD card setup, and patched consoles still need their own supported hardware route. This site never downloads a payload or changes your console without your action.</p></article><article className="guide-chapter"><h3>Can I do this from my phone?</h3><p>WebUSB payload injection can work in a compatible Android Chromium browser with a USB data cable and host support. Safari on iPhone and iPad does not provide WebUSB. File downloads and local tools can work on more devices, but wireless features still depend on the console server, browser permissions, and your network.</p></article><article className="guide-chapter"><h3>Where are my files uploaded?</h3><p>Wallpaper processing and amiibo ZIP creation happen locally in your browser. USB data goes to the console you select. File-server and relay connections go to the address you enter. Update checks contact GitHub. SwitchLab does not provide cloud storage or require your Nintendo login.</p></article><article className="guide-chapter"><h3>Why do some tools need a relay?</h3><p>Websites cannot directly speak FTP, arbitrary TCP, or native SysDVR video. A local relay translates those protocols into ones the browser understands. The dashboard labels these requirements instead of showing invented files, temperatures, or successful commands.</p></article></div><div className="notice">Keep learning from the maintainers: <a className="underline" href="https://switch.hacks.guide/" target="_blank" rel="noreferrer">Switch homebrew guide</a> · <a className="underline" href="https://github.com/Atmosphere-NX/Atmosphere" target="_blank" rel="noreferrer">Atmosphère</a> · <a className="underline" href="https://github.com/CTCaer/hekate" target="_blank" rel="noreferrer">Hekate</a>. Nintendo Switch, Joy-Con, and amiibo are trademarks of Nintendo. SwitchLab is an independent community project.</div></section>
    <Switch2Guide />
  </>;
}
function RefreshIcon() { return <Download size={18} />; }
function CpuGuideIcon() { return <Code2 size={18} />; }
