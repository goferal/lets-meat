# Updating the raffle schedule

Work on a branch with a clean copy of `src/guide/events.json`. Run these commands from the repository root. Node is the only requirement.

```sh
node scripts/schedule.mjs check
node scripts/schedule.mjs export ../schedule-review.csv
```

Export creates a new CSV and refuses to overwrite an existing file. Open it as UTF-8 with **all columns set to plain text** so your spreadsheet preserves dates, times, ZIP codes and untrusted text. Keep the header names and all columns. Keep contact lists and private notes outside the file.

## Review each date

1. Check the sponsoring organization’s announcement and confirm any changes with the venue. Record the source URL, publisher, kind and date checked. Use public venue phone numbers only.
2. Use one row per session. Enter `date` and `checked` as `YYYY-MM-DD`. Use 24-hour `HH:MM` in America/Chicago. A known end must follow the start on the same day. Leave unknown `end`, `zip`, `phone`, `price` or `additional` values blank.
3. Verify holiday dates, seasonal breaks, postponements and cancellations individually. Keep unconfirmed tips as `pending`. Mark expired or canceled rows accordingly. Only the exact status `listed` is imported. Keep the review sheet for your next pass.

## Apply the reviewed sheet

**Import replaces the entire schedule.** Include every event you want to keep. The importer checks the file before writing and rejects an empty selection. Saving the sheet as CSV does not publish it.

```sh
node scripts/schedule.mjs import ../schedule-review.csv
node scripts/schedule.mjs check
git diff -- src/guide/events.json
npm run build
```

Review the imported and skipped counts, inspect removals and preview the next dates on a phone before merging. The checker validates formatting and duplicates. It cannot confirm what a source says or whether a listing is still current.
