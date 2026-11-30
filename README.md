# Buildsignal

Buildsignal is a manually curated startup bottleneck radar. The macro view separates dated management disclosures, observations from other organizations, evidence limits, and unvalidated product hypotheses. The signal index preserves earlier requests and programmes alongside the November cohort.

## Run locally

From the repository root, run `python3 -m http.server 4173 --directory site` and open `http://localhost:4173`. There is no build command, backend, or environment configuration.

## Deploy on Vercel

Import the repository with its root directory unchanged. `vercel.json` selects `site/` as the static output directory; the flow notes and repository metadata are not part of the site. Git-based redeploys require connecting the GitHub repository to the Vercel project. The source repository and the site's production visibility are separate settings.

## Update the editorial data

The macro evidence and theses live in `site/macro.js`. The base signal library is in `site/data.js`, the November trend window in `site/watch.js`, and later index additions in `site/expansion.js`. Keep source dates and record types distinct, and include a way to falsify each proposed product.

## Automatic news wire

The **Latest** view and the "Latest on this bottleneck" strip under each radar thesis read `site/feed.json`. A GitHub Action (`.github/workflows/update-feed.yml`) runs `scripts/update-feed.mjs` every six hours: it reads the RSS/Atom feeds listed in `scripts/feeds.mjs`, tags each item with radar topics by keyword, keeps 90 days of items, and commits the file when it changes, which triggers a Vercel redeploy. Run it by hand from the Actions tab ("Update news wire" → Run workflow) or locally with `node scripts/update-feed.mjs`.

To add a source, add an entry to `scripts/feeds.mjs` with a `region` (`fr`, `eu` or `intl`) and a `kind`: `"primary"` for an organization's own publications, `"press"` for coverage, `"search"` for a Google News query (items keep their real publisher). `filter: true` keeps only items that match a topic; an array such as `["earnings", "bottlenecks"]` keeps only those topics (used for company newsrooms). Topics are matched by English and French keywords; "Bottlenecks in earnings" is added when an item is both an earnings item and mentions a shortage or constraint. Wire items are not reviewed: promote anything worth keeping into the curated data files above.

## Brand assets

The Buildsignal mark and issue schematic are project artwork. Third-party marks in `site/assets/brands/` come from [Simple Icons 11.15.0](https://github.com/simple-icons/simple-icons/tree/11.15.0/icons) and identify the organizations discussed. Marks belong to their respective owners; their use does not imply affiliation or endorsement.
