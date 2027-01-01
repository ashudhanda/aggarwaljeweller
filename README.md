# Aggarwal Jewellers

Single-page marketing site for Aggarwal Jewellers — gold, diamond and
1-gram gold jewellery showrooms in Sector 20, Panchkula and The Mall, Solan.

Live site: https://ashudhanda.github.io/aggarwaljeweller/

## What is on the page

- Hero with WhatsApp enquiry links
- Collections grid (necklaces, earrings, bangles, rings, 1-gram gold,
  lab-grown diamonds)
- Featured pieces with per-product WhatsApp enquiry links
- Gold-rate cards (indicative rates as of 12 December 2026 — 22K ₹11,875/g,
  24K ₹12,953/g, silver ₹170/g — not a live feed; update the three `.v`
  values in `index.html` and the as-of date in the rate paragraph whenever
  the rates move, and keep the "confirm the day's rate before you buy" line;
  gold and silver from Goodreturns Delhi retail rates)
- About, Instagram reels strip, testimonials, showroom addresses and footer

## Files

- `index.html` — the whole page (sections in order: hero, trust strip,
  collections, featured, gold rate, about, reels, testimonials, visit, footer)
- `style.css` — all styling, including the mobile layout under 900px/520px
- No inline `style=""` attributes remain — hero padding, rate `/g` sizing
  and the visit lede colour all live in `style.css`
- `script.js` — mobile hamburger menu toggle: a `.menu.open` class (not
  inline styles, so resizing to desktop never strands the menu as an
  overlay); closes on nav-link click (a modified/middle click opens a
  new tab and leaves the menu open here — the same exception applies
  to a modified/middle click on an outside link), outside tap, Escape (Escape returns
  focus to the button), keyboard focus leaving the menu, or focus landing
  anywhere outside the menu and button (tabbing forward from the button
  never enters the menu — it sits earlier in DOM order — so a focusin
  guard covers that path too), hash navigation (browser Back/Forward
  or an in-page jump while the menu is open), or the viewport leaving
  the 900px mobile breakpoint (the `matchMedia` listener is guarded,
  so browsers without it keep a working menu and lose only that
  close);
  keeps `aria-expanded` and the button's `aria-label` ("Open"/"Close
  navigation menu") in sync; an Escape that cancels an IME
  composition does not close it, and a back/forward-cache restore
  starts with it closed. The same file marks the nav link for the
  section crossing the middle of the viewport with
  `aria-current="location"` (IntersectionObserver; sections without a
  nav link clear the marker, a bare `#` link is never marked,
  duplicate links to one section are all marked, and the id map is
  null-prototype so an id like `constructor` cannot throw) and keeps the footer copyright year
  current (the year is in the markup as the no-JS fallback)
- `robots.txt` + `sitemap.xml` — crawler allow-all and the single-page
  sitemap (lastmod tracks the latest rate refresh)
- `*.png` — hero, category, product and showroom images

## Accessibility

- The page language is `en-IN`, matching the `en_IN` Open Graph locale,
  and the showroom addresses use `<address>` elements (styled upright,
  cancelling the browser's italic default)
- Skip-to-content link (first Tab stop) jumps to the hero, the start of the
  main content; every nav-target section (`#hero`, `#collections`,
  `#featured`, `#rate`, `#about`, `#visit`) carries `tabindex="-1"` so
  focus moves with the anchor jump instead of staying on the link,
  and `section[id]` scroll-margin clears the 76px sticky header
- Page content sits inside a `<main>` landmark; footer social links
  (IG/WA) carry `aria-label` names instead of bare abbreviations
- Open Graph/Twitter meta uses absolute URLs (`og:url`, `og:image`,
  `twitter:image`) so link previews render; a canonical link points at the
  GitHub Pages URL; an inline SVG favicon
  (gold diamond on dark tile) is linked in `<head>`
- The header shop name links back to the top (`#hero`); under 900px the
  header WhatsApp CTA is hidden so brand + hamburger fit narrow phones
  (the floating WhatsApp button stays)
- Visible `:focus-visible` outline on links and buttons (the map
  iframe's ring is drawn inside its clipped wrapper, and forced-colors
  mode switches the ring to the system Highlight colour);
  `prefers-reduced-motion`
  disables smooth scrolling, the WhatsApp pulse and hover lifts
- Mobile menu works without JavaScript: a noscript fallback shows the menu
  and hides the hamburger below 900px
- The hero image is preloaded (`fetchpriority="high"`) so the stylesheet
  does not delay discovery of the largest above-the-fold image; the map
  embed queries the full SCO 285 address, matching the JSON-LD `hasMap`
  link, instead of generic Sector 20
- Category tiles are links to a per-category WhatsApp enquiry (same pattern
  as the product cards); decorative glyphs (✨ ▶ ☎ ✓ •) are hidden from
  screen readers; every `target="_blank"` link (collection tiles, featured
  enquiries, reel links, showroom/footer WhatsApp, socials, floating
  button) is labelled with its destination and that it opens in a new tab
- Anchored sections carry `scroll-margin-top: 92px` so a nav/skip-link jump
  clears the 76px sticky header instead of hiding the heading under it
- Mobile menu links have vertical padding so each tap target is ~38px tall
  (WCAG minimum is 24px) and stretch across the full row, in the
  no-JS fallback menu too; `scroll-padding-bottom` keeps a focused
  footer link clear of the floating WhatsApp button
- Print stylesheet: screen chrome (top bar, nav, floating WhatsApp
  button, map) is hidden and the dark sections print with dark text,
  since browsers drop backgrounds by default; category labels print
  dark instead of white-on-white and the tap-only enquiry buttons are
  left out; cards do not split across pages. Windows forced-colors mode gets real borders on
  buttons/cards and system-colour hamburger bars, which would
  otherwise vanish when backgrounds are stripped
- JewelryStore JSON-LD in `<head>` (image, areaServed, both showroom
  addresses, hours, Instagram,
  `hasMap` links for both showrooms) and `og:image` width/height/alt for link
  previews; the `*.png` files actually hold JPEG data, so
  `og:image:type` says `image/jpeg`

## Updating the gold rates

The rate cards are static text, not a live feed. When the rates move:

1. In `index.html`, replace the three `.v` values in the gold-rate
   section (22K, 24K, silver).
2. Update the as-of date in the same paragraph: both the visible text
   and the `<time datetime="...">` attribute must move together.
3. Keep the "confirm the day's rate before you buy" line — the rates
   are indicative only.
4. Mirror the new figures and date in the "Gold-rate cards" bullet
   under "What is on the page" above.
5. Bump `<lastmod>` in `sitemap.xml` to the refresh date.

## Deploy

The live site is served by GitHub Pages from the default branch — push to
the branch and the site updates automatically. No build step.

## Preview locally

Open `index.html` in a browser, or serve the directory:

```sh
python3 -m http.server 8000
```

## Note

The WhatsApp (`wa.me`) and telephone links currently carry placeholder
numbers — replace them with the showrooms' real numbers before publishing.
