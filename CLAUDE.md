# alkags.me: The Source

This folder holds the approved homepage design for alkags.me, Al Kags's personal site. `site/` is a working, dependency-free build of that homepage: plain HTML, one stylesheet, one small script, self-hosted fonts and optimised images. Your job is to take it to a live, fast, findable site without changing the design or the copy.

Open `design/desktop.png` and `design/mobile.png` before you change anything. They are the approved renders at 1440 and 390 pixels wide, and every change you make should still match them.

## Who the site is for

Al Kags is a Kenyan strategist, writer and social entrepreneur. The homepage exists so that boards, funders, founders, conference organisers and editors who hear his name can find him, understand his work in a minute, and book him. The spine of the page is his Chanzo Manifesto and the proverb at its centre: "Until the lion learns to write, every story will glorify the hunter."

## Rules that do not bend

1. Copy is final. Do not rewrite, shorten, add to or "improve" any sentence on the page. If a layout change seems to need new words, stop and ask Al.
2. British English everywhere, including alt text, meta tags, error messages and code comments a visitor could see ("organisation", "programme", "colour").
3. No emoji, icons, icon fonts or decorative symbols anywhere on the site. Use words.
4. Never say Al is in Nairobi or anywhere else. The site gives his time zone only ("East Africa Time").
5. No Swahili Coast, Kilifi or Malindi motifs in the design. The brand is built from his own signature logo, palette and photographs.
6. Do not add private ventures, unlaunched initiatives or partner organisations' unpublished data. If you are unsure whether something is public, leave it out and ask.
7. No default-looking components. Do not add a CSS framework, a component library, stock icons or a template theme. The fonts, colours and spacing in `site/css/style.css` are the design system.
8. Never use the straight-on, passport-style headshots from his photoshoot. The photos in `site/assets/img/` are the approved set.

## What is in the folder

```
site/
  index.html          the homepage, with title, description, canonical, Open Graph and schema.org Person data
  css/style.css       the whole design system: font faces, layout, the 900px mobile breakpoint
  js/main.js          live East Africa time beside the booking form and the date of the next Monday essay
  assets/fonts/       Zodiak (Regular, Italic, Light) and General Sans (Regular, Medium), from Fontshare, free licence
  assets/img/         six portraits at 800 and 1600 pixels (WebP and JPEG) and a 1200x630 sharing image
  assets/logos/       his signature logo in black and white, and the three fellowship logos recoloured to ink
design/
  desktop.png, mobile.png   approved full-page renders
```

Literata, the body serif, loads from Google Fonts. Self-host it as well if you want no third-party requests (download the variable font from Google Fonts and add a `@font-face` rule).

## Design tokens

| Role | Value |
|---|---|
| Ink (text, dark sections) | `#141414` |
| Paper (page background) | `#F7F4EC` |
| Hero yellow | `#EAAA17` |
| Sun (accents on dark) | `#F5C501` |
| Laterite (labels, years, offset block) | `#A8432A` |
| Deep Channel (Work with Al section) | `#0F3D4A` |
| Display type | Zodiak, weight 300 for headlines |
| Body type | Literata |
| Labels, buttons, navigation | General Sans 500, 12px labels tracked at 0.16em |

## Stack and hosting

Deploy `site/` as a static site on Cloudflare Pages, with alkags.me as the custom domain. There is no build step; the folder is the site.

The booking form posts to `/api/book`. Build that as a Cloudflare Pages Function that:

- validates name, email and message on the server
- rejects spam with Cloudflare Turnstile (invisible mode) and a hidden honeypot field
- emails the submission to Al through a transactional email API such as Resend
- answers with a short confirmation shown in place of the form, written in the same voice ("Thank you. Al will reply within two working days.") and confirmed with Al before launch

Do not add a database for bookings.

The Substack form sends a GET request to `https://akags.substack.com/subscribe` with the visitor's email, which opens Substack's own confirmation step. Keep it that way.

## Build order

1. Put `site/` in a Git repository and connect it to Cloudflare Pages. Check that the deployed page matches the two renders at 1440 and 390 pixels.
2. Build the `/api/book` function, Turnstile and the email delivery. Test it end to end.
3. Rebuild the Chanzo Manifesto at `/chanzo/` in this design system. The homepage links to `https://alkags.me/chanzo/` in four places, and that page exists today on the current WordPress site, so the address must keep working. Get the manifesto text from the live page and do not edit it.
4. List every URL on the current WordPress site at alkags.me and set up 301 redirects in a `_redirects` file so that no indexed page returns a 404. The current site's title tag reads "Fullpage Slider - Al Kags", which is one of the reasons for the rebuild.
5. Add a favicon set (32px, 180px Apple touch icon, SVG) cut from the signature logo in ink on the paper colour.
6. Add `robots.txt`, `sitemap.xml` and a `404.html` in the same design.
7. Turn on Cloudflare Web Analytics, which sets no cookies and needs no consent banner.
8. Point the guard domains (alkags.net, .org, .site, .website) at alkags.me with permanent redirects. Leave alkags.blog alone: it is reserved for the Substack custom domain on its www subdomain. Do not build pages for the other alkags domains yet; each will become its own site later.

## Quality bar before launch

- Lighthouse 95 or above for performance, accessibility, best practices and SEO, on mobile.
- Largest Contentful Paint under 2.5 seconds on a mid-range phone; the hero photo is already marked `fetchpriority="high"` and every other image loads lazily.
- No horizontal scrolling at any width from 320 to 1920 pixels.
- Every interactive element reachable and visible by keyboard; the skip link works; touch targets at least 44 pixels high.
- The schema.org Person data in `index.html` passes Google's Rich Results Test.
- The page still reads properly with JavaScript turned off. Only the clock and the essay date depend on the script: the clock line stays hidden without it, and the essay line falls back to "Monday".

## Confirm with Al before launch

These are on the page and have not been signed off:

- "Sixteen years" in the hero, and the four figures in the black band (16 years, 2011, 150,000+, 800+). The Imarika Sacco figures come from George Yongo's testimonial on his current public site.
- His social addresses: linkedin.com/in/alkags, x.com/alkags, instagram.com/itsalkags.
- Whether the Substack link should stay at akags.substack.com or move to the alkags.blog custom domain once that is set up.
- The email address that receives bookings, and the wording of the confirmation message.
- Use of the Ashoka, Mandela Washington Fellowship and Global Fund for Community Foundations logos. They are shown recoloured in ink. If any of those organisations requires its marks in their original colours, restore the originals and leave the layout as it is.
- The "On screen" tile reads "Good ideas, coming soon" and links nowhere. It stays that way until his video series is live.
