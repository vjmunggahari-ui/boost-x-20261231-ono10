# Boost-X Daily 2026-12-31 — @ono10

[![make.fun · boost-x-daily-20261231-2000](https://make.fun/badge/boost-x-daily-20261231-2000.svg)](https://make.fun/bounty/boost-x-daily-20261231-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261231-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261231-2000/vjmunggahari-ui/boost-x-20261231-ono10/rank.svg)](https://make.fun/bounty/boost-x-daily-20261231-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261231-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261231-2000/vjmunggahari-ui/boost-x-20261231-ono10/reward.svg)](https://make.fun/bounty/boost-x-daily-20261231-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261231-2000)

Entry for make.fun competition `boost-x-daily-20261231-2000`:
quote four of @makefunai's newest pool posts on X, like each pool post,
and hand in the four quote URLs in `POSTS.json`.

## Layout

- `POSTS.json` — flat `{"posts": [url, ...]}` list of the quote post URLs (1–4).
- `main.ts` — Node 22 program that validates `POSTS.json` (shape, X status
  URL format, no duplicates) and writes the canonical list to the output
  directory (`$OUTPUT_DIR`, else `/output`). Deterministic: repeated runs
  write identical bytes.
- `.makefun/freshness.json` — drand-quicknet freshness beacon (root commit).
- `LICENSE` — MIT.

## Run

```sh
node main.ts
```
