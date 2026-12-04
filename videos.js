/*
 * The "On screen" videos on the homepage.
 * Each visit to / gets four videos picked at random from Al's YouTube playlist "My Updates".
 * The list comes from YouTube's public feed for that playlist and is cached for an hour,
 * so a video added to the playlist appears on the site within the hour without any change here.
 */
const FEED = 'https://www.youtube.com/feeds/videos.xml?playlist_id=PLCHznjhgQ-N8';
const SHOW = 4;
// Never show these, whatever the feed says.
const EXCLUDE = new Set(['KioZhwjxHEU']);
// Used if YouTube cannot be reached.
const FALLBACK = [
  ['1ttPPOW6GsQ', 'What does the future look like?'],
  ['jJZvJyfHjV8', 'Theft by Staff: How staff steal from their employees'],
  ['2b0ZkFRyg1U', 'GenZ! "The task doesn\'t vibe with me"'],
  ['7y9-NH98aLY', 'How do Businesspeople Cope with theft by staff?'],
  ['IBlC266HkeM', "What if NGOs didn't exist?"],
  ['8kjmxSSU6JY', 'What if we eliminated NGOs?'],
  ['Iu0n9rf1T-I', 'Al Kags: What gives me hope?'],
  ['d0lYCQ9DB5U', 'Development Finance Observatory Launched'],
];

const decode = s => s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clean = t => decode(t).replace(/(^|\s)#[\p{L}\p{N}_]+/gu, '').replace(/\s+/g, ' ').trim();

async function list(ctx) {
  const cache = caches.default;
  const key = new Request('https://alkags.me/__cache/my-updates-v1');
  const hit = await cache.match(key);
  if (hit) return hit.json();
  let items = [];
  try {
    const r = await fetch(FEED, { cf: { cacheTtl: 3600 } });
    if (r.ok) {
      const xml = await r.text();
      for (const m of xml.matchAll(/<entry>[\s\S]*?<yt:videoId>([\w-]{11})<\/yt:videoId>[\s\S]*?<title>([^<]*)<\/title>/g)) {
        const t = clean(m[2]);
        if (!EXCLUDE.has(m[1]) && t) items.push([m[1], t]);
      }
    }
  } catch (e) { /* fall back below */ }
  if (items.length < SHOW) return FALLBACK;
  ctx.waitUntil(cache.put(key, new Response(JSON.stringify(items), { headers: { 'Cache-Control': 'max-age=3600' } })));
  return items;
}

function pick(items) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, SHOW);
}

export function card([id, title]) {
  return `<li><a class="reel" href="https://www.youtube.com/shorts/${id}" data-yt="${id}"><img src="https://i.ytimg.com/vi/${id}/oar2.jpg" width="300" height="533" loading="lazy" decoding="async" alt=""><span class="reel-t">${escape(title)}</span><span class="reel-w">Watch on YouTube</span></a></li>`;
}

export async function homepage(request, env, ctx) {
  const page = await env.ASSETS.fetch(request);
  const type = page.headers.get('Content-Type') || '';
  if (!page.ok || !type.includes('text/html')) return page;
  const chosen = pick(await list(ctx));
  const out = new HTMLRewriter()
    .on('ul.reels', { element(el) { el.setInnerContent(chosen.map(card).join('\n'), { html: true }); } })
    .transform(page);
  const res = new Response(out.body, out);
  res.headers.set('Cache-Control', 'private, no-cache');
  return res;
}

// The speaking page shows the whole "My Updates" playlist, newest first, as YouTube lists it in the feed.
export async function speaking(request, env, ctx) {
  const page = await env.ASSETS.fetch(request);
  const type = page.headers.get('Content-Type') || '';
  if (!page.ok || !type.includes('text/html')) return page;
  const all = await list(ctx);
  const out = new HTMLRewriter()
    .on('ul.reels-all', { element(el) { el.setInnerContent(all.map(card).join('\n'), { html: true }); } })
    .transform(page);
  const res = new Response(out.body, out);
  res.headers.set('Cache-Control', 'public, max-age=300');
  return res;
}
