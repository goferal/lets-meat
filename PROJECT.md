# Let’s Meat

Updated December 16, 2026

Let’s Meat is an independent field guide to Upper Midwest meat raffles. The people, places and food belong together. A reader can find a raffle, meet a local club, look through a newspaper archive or figure out what to cook. Give each a permanent place in the same navigation.

## Where work lives

- [GitHub](https://github.com/goferal/lets-meat) holds the source, this brief and the decisions that should outlast a chat. Start new work here. Keep one thread per assignment.
- [The public site](https://www.lets-meat.com/) runs on Vercel. At the start of this redesign the deployed main commit was [1a4121e](https://github.com/goferal/lets-meat/commit/1a4121ec20b2db5ddcd5039e704ca800dfc90dbf).
- Use the draft pull request and its Vercel preview to review the design. The existing GitHub Pages workflow is separate. Check Vercel for production status. Keep production changes out of preview work.
- The original prototype is preserved in Git history. Its classic URL redirects home. The practice wheel links to recipes. The directory map uses Leaflet and OpenStreetMap with approximate town centers. Add new towns in src/guide/TownMap.jsx.

## What’s in this edition

- **Raffles** uses individual Central time dates in [events.json](src/guide/events.json). The first edition has 21 sourced sessions at 19 venues. Dates disappear at closing time or after the start if the end is unknown. Bookmarks stay in the current browser. See [updating the schedule](docs/SCHEDULE.md).
- **Stories** has three sourced pieces. For future visits, ask the caller, a regular and the beneficiary how they got involved. Ask permission for quotes, names and photographs. Record the venue and the date. Keep interview notes and permissions private.
- **History** links the reader to the evidence. Distinguish accounts of early raffles from claims about the first raffle. Link to archival materials unless reproduction rights are clear.
- **Meat Library** has nine original recipes. The linked temperature chart supports the safety guidance. The recipes need kitchen testing. **About** explains the editorial approach and credits the imagery.

## Next editorial pass

1. Call organizers near Stillwater and Hudson. Start with Washington County Star Trail and the White Bear Lake Area Hockey Association. A single organizer may have several weekly locations. Confirm exact dates, start times, holiday changes and the end of the season.
2. Review the calendar weekly. The first edition runs through January 8, 2027. Never infer future dates from the word “weekly.” Keep prospective leads separate from the published schedule.
3. Try the first field interview at Carbone’s. Find out who grooms the trails and what a night around the wheel makes possible. Pair a portrait with a short reported piece and a recipe based on the prize.
4. Refresh listings, review credits and test mobile navigation before each release.

## Starting another conversation

> Continue Let’s Meat in goferal/lets-meat. Read PROJECT.md and check the open pull request and latest Vercel deployment. Keep the existing domain and hosting. Work on a branch, test the change, update the project notes and share the preview for review.


## Private editorial inbox

Apply supabase/migrations/20261217010000_submissions.sql only in a new dedicated Let’s Meat project. Check anonymous insert works and read, update and delete are denied. Set VITE_SUBMISSIONS_URL (project URL without trailing slash) and VITE_SUBMISSIONS_PUBLISHABLE_KEY (sb_publishable_ key only) in Vercel and rebuild. Until configured, the Stories and Raffles forms stay hidden. Review submissions in the Supabase table editor. No automatic publication or email. Obtain permission before sharing a story. Monitor spam because the insert endpoint is public.
