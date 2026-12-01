import { createFileRoute } from '@tanstack/react-router';
import { findPackComponent } from '@/lib/sd-pack';

const MAX_BYTES = 40 * 1024 * 1024;

// Proxies only whitelisted official GitHub release assets; GitHub downloads lack CORS headers.
export const Route = createFileRoute('/api/release-asset')({
  server: { handlers: { GET: async ({ request }) => {
    const key = new URL(request.url).searchParams.get('component') ?? '';
    const component = findPackComponent(key);
    if (!component) return new Response('Unknown component', { status: 400 });
    const headers = { 'User-Agent': 'SwitchLab-SD-Pack', Accept: 'application/vnd.github+json' };
    const release = await fetch(`https://api.github.com/repos/${component.repo}/releases/latest`, { headers });
    if (!release.ok) return new Response(`GitHub returned ${release.status}`, { status: 502 });
    const data: unknown = await release.json();
    const assets = data && typeof data === 'object' && 'assets' in data && Array.isArray(data.assets) ? data.assets as { name?: unknown; size?: unknown; browser_download_url?: unknown }[] : [];
    const tag = data && typeof data === 'object' && 'tag_name' in data && typeof data.tag_name === 'string' ? data.tag_name : 'unknown';
    const asset = assets.find((a) => typeof a.name === 'string' && component.asset.test(a.name));
    if (!asset || typeof asset.browser_download_url !== 'string' || typeof asset.name !== 'string') return new Response('Matching asset not found in the latest release', { status: 404 });
    if (typeof asset.size === 'number' && asset.size > MAX_BYTES) return new Response('Asset too large', { status: 413 });
    const file = await fetch(asset.browser_download_url, { headers: { 'User-Agent': 'SwitchLab-SD-Pack' } });
    if (!file.ok || !file.body) return new Response(`Download failed (${file.status})`, { status: 502 });
    return new Response(file.body, { headers: { 'Content-Type': 'application/octet-stream', 'X-Asset-Name': asset.name, 'X-Release-Tag': tag, 'Cache-Control': 'public, max-age=900' } });
  } } },
});
