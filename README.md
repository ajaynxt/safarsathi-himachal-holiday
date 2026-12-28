# Safar Sathi website

Source for https://safarsathi.in. Every page is written in React and TypeScript, then saved as complete static HTML during the build. React runs in the browser only for the trip planner and the taxi fare finder.

## Commands

- `npm ci` then `npm run dev`: work locally
- `npm run build`: check types, build and write every page to `dist`
- `npm run test:plan`: test the trip planner with every combination of services (needs Node 22)
- `npm run check`: check the sitemap, links, headings, metadata and photos after a build
- `npm run dates`: after a build, give today's date to pages whose text really changed

For responsive photos, run `npm install --no-save sharp && node scripts/optimize-images.mjs` before the build. The deployment does this by itself.

## Where to change things

| Change | File |
|---|---|
| Phone numbers, address, package prices, taxi rates, vehicles, hotel photos | `src/data/site.ts` |
| Destinations and routes in the trip planner | `src/data/places.ts` |
| Day-wise route ideas, homepage questions | `src/data/plans.ts`, `src/data/faqs.ts` |
| Tour page text and Kashmir packages | `src/content/tours.json` |
| Titles, descriptions and structured data | `src/content/heads.json`, `src/server.tsx` |
| Page layouts | `src/pages.tsx`, shared parts in `src/ui.tsx` |
| Colours, type, spacing, glass | `src/styles.css` (tokens at the top) |

Prices also appear in the text of a few FAQ answers in `src/pages.tsx`. Search for the old amount after a price change.

## Deployment

A push to `main` publishes to GitHub Pages through `.github/workflows/deploy.yml`. The version before the December 2026 redesign is kept in the branch `backup/before-luxury-redesign`.

GitHub Pages must have its source set to "GitHub Actions" (Settings > Pages). Until then `_config.yml` stops a second, broken copy from being published, so a failed "pages build and deployment" run is expected.

`ajaynxt-social-analytics/` is a separate product and is not part of this website.

## Where to change things

- Festival wishes: `src/data/festivals.ts`. 50 festivals, India and world, with dates to the end of 2029, plus Christmas and New Year every year in `src/data/season.ts`. Each one shows by itself on its day. Add `?festival=diwali` (or any id in the file) to an address to see it early. After changing a date run `npm run test:festivals` (needs Node 22). Eid follows the moon, so check it close to the day
- Season and snowfall: `src/data/season.ts`
- Titles, descriptions, keywords and the "rates as listed on" date: `src/data/seo.ts`
- Prices, phone numbers and address: `src/data/site.ts`
- City and cab pages: `src/data/landing.ts`

- Travel guides: one Markdown file per guide in `content/blog`

### Add a trip or a new place

Every trip is one file in `content/trips`. Copy one, rename it (the file name becomes the address, `/trips/<name>/`) and change the lines at the top. The home page cards, moods, map, `/trips/` list, search data and sitemap update by themselves.

- `route: Chandigarh > 115 Shimla (2) > 16 Kufri` means kilometres from the stop before, the place, and the nights there. The nights must be one less than `days`.
- `rate:` stays empty for "Rate for your dates". Write a number only when the rate is confirmed, and say what it covers in `rateNote` and, for the card, `rateUnit`.
- Rajasthan tours come from `src/content/rajasthan.json`. The list `RAJ` in `src/trips.tsx` chooses which of them join the cards, moods and map.
- `image:` a photo of that same place, in `public/images`. It is required, and its credit goes in `public/media-licenses.html`.
- `moods:` the first one is the label on the home page card. The words are the keys of `MOODS` in `src/trips.tsx`, and `/trips/#honeymoon` opens the list with that mood chosen.
- `page:` makes a card for a page that already exists, without a new page.
- A state with several trips gets its own page from one line in `STATE_PAGES` in `src/trips.tsx`, once its guide in `src/data/states.ts` is complete.
- A place that the map does not know yet needs one line in `src/data/geo.ts`: its latitude and longitude.

The build stops with a clear message when a line is missing. The map land pictures come from `scripts/draw-relief.py`. No borders are drawn on purpose.

### State details, places and cities

Best months, days needed, how to reach, cost notes, questions and the list of places for each state are in `src/data/states.ts`. The home page, `/trips/` and the state pages all read it. A new state needs an entry there before its first trip.

A place gets a photo tile when `PLACE_PIC` in `src/trips.tsx` names a photo taken in that very place. Every other place stays a name with one line. Starting cities on `/trips/` are the `CITIES` list in the same file, and the map search reads `src/data/geo.ts`.

### Add a travel guide

Copy any file in `content/blog`, rename it (the file name becomes the address) and change the lines at the top. The blog list, topics, search, sitemap, structured data and related guides update by themselves. A guide dated in the future stays hidden until a build on or after that date. Keep a `## Sources` list and only write what someone has checked.

### Sitemap

Nobody edits the sitemap. Every build reads the finished pages and lists each one that search engines may index and whose canonical address is its own, so a new page is listed by itself. The check before publishing stops a deployment when a page is missing, listed twice, closed to search engines, on a wrong domain, almost a copy of another page, or has a broken link.

Dates come from the text, not from the deployment. After changing the text of a page run `npm run build && npm run dates` and commit `src/data/page-dates.json`. If that is forgotten the page simply has no date, never a false one. Guides use the `updated` line in their own file.

### Prove what is live

Actions > "Prove live website" > Run workflow opens every page of safarsathi.in in Chrome at five sizes, tests the forms and runs Lighthouse on the homepage, the main commercial pages and the blog. Tick "Tell Bing" to send the page list through IndexNow. Results and screenshots are saved with the run.

After each publish, "Check live website" opens every page, link and file on safarsathi.in.

## Going back to an earlier version

`backup/2026-12-24-1650-before-motion-seo` holds the site before the motion and search work (commit 43204f8), `backup/2026-12-24-before-blog` the site before the travel guides (commit 7088c11), and `backup/before-luxury-redesign` the original site. To go back, revert the merge commits on `main` in a pull request and merge it; the site publishes itself.
