# Schwab

- `fetch-mmf.mjs` / `parseMmf.mjs` — scrape Schwab money market fund 7-day yields from
  https://www.schwab.com/money-market-funds and write `misc/SchwabMmfYields.csv` to R2
  (read in Google Sheets via `IMPORTDATA`). Run daily 7:00am PT by `setup-task.ps1` / `run-mmf.cmd`.
- `ScrapeSchwabHoldings/` — SCHP holdings scraper (imported with history from the former repo).

Schwab blocks Google Apps Script's fetches, so the fetch runs locally.
