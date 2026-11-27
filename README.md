# DealVerdict — Black Friday & Cyber Monday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/slarkand/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/slarkand/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal-finder site of **real Black Friday and Cyber Monday deals**, found and checked by an agent on Black Friday itself (27 Nov 2026). 26 deals from Amazon, Walmart, Best Buy and Target — each with its product, store, store link, sale price, usual price, and the time its price was checked.

Every deal carries a verdict — **True Low**, **Strong Price** or **Routine Sale** — with the evidence behind it, so a shopper can tell a genuine bargain from a routine markdown. The site is searchable and filterable by category, store and discount, sortable by discount, saving or price, and shows the same product compared across stores where it is sold in more than one place.

## Run it

The site is plain static files under `app/` — no build step, no network request.

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

Open `app/index.html` in a desktop browser or on a phone. Routes:

- `#/` — the deal list, with search and filters
- `#/deal/<id>` — one deal, with its verdict, evidence and cross-store comparison

## Hand it in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How the deals were checked

Each deal's price was read on 27 Nov 2026 in a deals publication that names the store (Mashable, 9to5Toys, TechBargains, DealNews, the stores' own Black Friday pages and verified deal roundups). The "usual price" is the store's list price the source reported. Prices change and stock runs out — the site says so and tells shoppers to confirm the price at the store before paying.
