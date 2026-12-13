/*
 * The Blog page lists Al's latest Substack posts.
 * The list comes from the Substack RSS feed and is cached for an hour; the static list in
 * site/blog/index.html is shown if Substack cannot be reached.
 */
const FEED = 'https://akags.substack.com/feed';
const SHOW = 12;

const decode = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#8217;/g, '’').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`)); return m ? decode(m[1]) : ''; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

async function posts(ctx) {
  const cache = caches.default;
  const key = new Request('https://alkags.me/__cache/substack-posts-v1');
  const hit = await cache.match(key);
  if (hit) return hit.json();
  const items = [];
  try {
    const r = await fetch(FEED, { headers: { 'User-Agent': 'alkags.me' }, cf: { cacheTtl: 3600 } });
    if (r.ok) {
      const xml = await r.text();
      for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
        const it = m[1];
        // Skip audio and video recordings: the page lists essays.
        if (/<enclosure[^>]+type="(audio|video)\//.test(it)) continue;
        const link = tag(it, 'link');
        const title = tag(it, 'title');
        const date = new Date(tag(it, 'pubDate'));
        if (!/^https:\/\/akags\.substack\.com\/p\//.test(link) || !title || isNaN(date)) continue;
        items.push({ link, title, sub: tag(it, 'description').replace(/<[^>]+>/g, ''), date: date.toISOString().slice(0, 10) });
        if (items.length >= SHOW) break;
      }
    }
  } catch (e) { /* fall back to the static list */ }
  if (!items.length) return null;
  ctx.waitUntil(cache.put(key, new Response(JSON.stringify(items), { headers: { 'Cache-Control': 'max-age=3600' } })));
  return items;
}

function item(p) {
  const [y, mo, d] = p.date.split('-').map(Number);
  const sub = p.sub ? `<span class="post-s">${escape(p.sub)}</span>` : '';
  return `<li class="post"><a href="${escape(p.link)}"><time class="lbl c-lat" datetime="${p.date}">${d} ${MONTHS[mo - 1]} ${y}</time><span class="post-t">${escape(p.title)}</span>${sub}</a></li>`;
}

export async function blog(request, env, ctx) {
  const page = await env.ASSETS.fetch(request);
  const type = page.headers.get('Content-Type') || '';
  if (!page.ok || !type.includes('text/html')) return page;
  const list = await posts(ctx);
  if (!list) return page;
  const out = new HTMLRewriter()
    .on('ol[data-posts]', { element(el) { el.setInnerContent(list.map(item).join('\n'), { html: true }); } })
    .transform(page);
  const res = new Response(out.body, out);
  res.headers.set('Cache-Control', 'public, max-age=300');
  return res;
}
