# PDUFA Watchlist 2026

**Live tracker:** https://gunjanohri.github.io/pdufa-watchlist-2026/

![PDUFA Watchlist thumbnail](./social-thumbnail.png)

A month-by-month tracker of 66 FDA PDUFA target action dates from May to December 2026. Each entry shows the company, ticker, therapy, indication and date type, with a link to the company disclosure (often an SEC filing) that the date came from.

Compiled by Gunjan Ohri using FDA Tracker calendar data and linked company disclosures. The web presentation was built with AI-assisted coding (OpenAI Codex).

## Why it is useful

PDUFA dates are binary catalysts for biotech companies and their investors. The tracker puts upcoming decisions in one place, sorted by month, so you can see which approvals cluster when and check each date against its primary source.

## Features

- Month navigation from May through December 2026
- Client-side filtering
- Source link on every entry for verification

## Files

- `index.html`: landing page and tracker interface
- `pdufa-data.js`: the dataset (date, month, ticker, company, date type, therapy, indication, source URL)
- `pdufa-tracker.js`: filtering and month navigation
- `pdufa-tracker.css`: styles
- `social-thumbnail.png`: social preview image

## Notes

- PDUFA dates can change. Check the latest company disclosure through each entry's source link.
- Static site hosted on GitHub Pages; no build step needed.
