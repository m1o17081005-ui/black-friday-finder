[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/m1o17081005-ui/black-friday-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/m1o17081005-ui/black-friday-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Black Friday Finder — black-friday-deal-finder-01 entry

A static deal-finder site of real Black Friday 2026 deals, checked by the
agent on 28 Nov 2026. 34 deals across 16 categories and 9 stores, each
with its product, store, store link, sale price, usual price, discount,
check time and the source that showed it — plus an honest verdict:
**REAL DEAL** (40%+ off), **GOOD DEAL** (25–39%), **ROUTINE** (under 25%).

## The site

Open `app/index.html` in a browser (or `node serve.ts`, then
http://localhost:8080). No build step, no network requests: every deal
lives in `app/data.js`. Search, category / store / discount filters and
sorting all work in the page; each deal has its own page (`#/deal/<id>`)
with the verdict explained and more deals in its category.

Design: a card board in the style of a deals listing (badge, name +
verdict, spec rows, price row, store link) — the structure of the
XBuding airports listing the user pointed at, rebuilt with our own
design, text and code.

## How the deals were checked

Each price pair was verified on 2026-11-28 against a store page or a
major deals roundup dated 27–28 Nov 2026 (PCWorld, CNN Underscored,
IGN, DealNews, PC Guide, 9to5Mac, Men's Journal, CyberNews, and
XBuding's own Black Friday listings for the four VPS deals). No price,
product or link was invented: where a store blocked direct fetches, the
deal links to the store's search page instead of a guessed product URL.
Subscription prices show the monthly rate with the term and first-term
total in the description. VPS prices are per year, in EUR where the
merchant charges in euros.

## Files

| File | Job |
|---|---|
| `app/index.html` | Page shell, header, method footer |
| `app/main.js` | Hash routing, filters, sorting, search |
| `app/views.js` | HTML builders, verdict + price math |
| `app/data.js` | The 34 checked deals |
| `app/style.css` | All styling |
| `main.ts` | Hands the site in: copies app/ + screenshots/, writes dossier.json |
| `vendor/makefun-frontend.ts` | Kit's dossier library, unchanged |
| `screenshots/` | Real renders of the site running |

## Tests run (2026-11-28)

- `node --check` on all JS files: pass.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` builds `/output` with app/,
  screenshots/ and dossier.json; `node cli/makefun.mjs check` passes.
- Rendered in headless Chromium: desktop list, deal page, filtered view
  and a 390px phone view — see `screenshots/`.
