# Launching alkags.me

Status on 4 December 2026: the code is at github.com/alkagske/alkags-me and Cloudflare deploys it as a Worker, alkags-me, at https://alkags-me.al-kags.workers.dev. `wrangler.jsonc` and `worker.js` tell Cloudflare to serve `site/` as static files and to send `/api/book` to the booking code in `functions/api/book.js`. Each push to main redeploys.

## What is in the build

| Path | What it is |
|---|---|
| `site/` | The whole site. Cloudflare Pages serves this folder as it is; there is no build step. |
| `site/index.html` | The approved homepage. The copy has not changed. The booking form gained a hidden spam trap, a place for Turnstile and a line for replies. |
| `site/chanzo/` | The Chanzo Manifesto, rebuilt in the new design. The text is taken word for word from the live WordPress page. |
| `site/404.html` | The page shown for any address that does not exist. |
| `site/_redirects` | 914 permanent redirects from the old WordPress addresses (generated, see below). |
| `site/_headers` | Security headers and long caching for fonts and images. |
| `site/robots.txt`, `site/sitemap.xml` | For search engines. |
| `site/favicon.ico`, `favicon.svg`, `apple-touch-icon.png` | Cut from the signature logo, in ink on paper. |
| `functions/api/book.js` | The booking form's server side: checks the fields, stops spam, emails the booking through Resend. Nothing is stored. |
| `migration/` | The list of all 417 old WordPress posts and the script that writes `site/_redirects`. |

Literata is now served from the site itself, so the pages make no requests to Google.

## Setting up Cloudflare Pages (account alkags@good.co.ke)

1. Put this folder in a GitHub repository (suggested name `alkags-me`, private).
2. In Cloudflare: Workers & Pages, Create, Pages, Connect to Git, and pick the repository.
3. Build settings: framework preset **None**, build command **empty**, build output directory **`site`**, root directory **empty** (the repository root, so that `functions/` is found).
4. Under the Worker's Settings, Variables and Secrets, add:
   - `RESEND_API_KEY` (secret), from resend.com, after verifying alkags.me as a sending domain there.
   - `BOOKING_TO`, the address that receives bookings.
   - `BOOKING_FROM`, for example `alkags.me <bookings@alkags.me>`.
   - `TURNSTILE_SECRET_KEY` (secret), from Cloudflare Turnstile. Then put the matching **site key** in `site/index.html`, in `data-turnstile-sitekey=""` on the booking form. Until both are set the form still works, protected by the hidden spam trap only.
5. Custom domains: add `alkags.me` and `www.alkags.me`.
6. Turn on Web Analytics for the Pages project (no cookies, no consent banner needed).
7. Guard domains (alkags.net, .org, .site, .website): add each to Cloudflare and create a Redirect Rule sending every request to `https://alkags.me` with a 301. Leave alkags.blog alone.

## Before switching alkags.me over

- **Old essays now go to Substack.** `_redirects` sends 410 of the 417 old WordPress posts to their imported posts on `https://akags.substack.com/p/...`. The 7 with no Substack match (listed in `NOT_ON_SUBSTACK` in `migration/build-redirects.py`), the poetry and other writing pages, and the old category, tag, author and upload addresses go to `https://akags.substack.com/archive`. If Substack moves to alkags.blog, change `SUBSTACK` there and run `python3 migration/build-redirects.py`.
- Sign off the facts listed under "Confirm with Al before launch" in `CLAUDE.md`, including the booking confirmation wording.
- Approve the new wording that the build needed: the 404 page ("This page is not here." / "It may have moved when this site was rebuilt.") and the form's error messages in `functions/api/book.js` and `site/js/main.js`.
- The live manifesto's colophon reads "© Al Kags · Nairobi · MMXXVI". The new page leaves out that line, because the brief says the site never names a city.

## Previewing locally

From the `site` folder run `python3 -m http.server`, then open http://localhost:8000. The booking form needs Cloudflare (`npx wrangler pages dev site` from the repository root) to send.
