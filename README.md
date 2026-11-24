# Buildsignal

Buildsignal is a manually curated startup bottleneck radar. The macro view separates dated management disclosures, observations from other organizations, evidence limits, and unvalidated product hypotheses. The signal index preserves earlier requests and programmes alongside the November cohort.

## Run locally

From the repository root, run `python3 -m http.server 4173 --directory site` and open `http://localhost:4173`. There is no build command, backend, or environment configuration.

## Deploy on Vercel

Import the repository with its root directory unchanged. `vercel.json` selects `site/` as the static output directory; the flow notes and repository metadata are not part of the site. Git-based redeploys require connecting the GitHub repository to the Vercel project. The source repository and the site's production visibility are separate settings.

## Update the editorial data

The macro evidence and theses live in `site/macro.js`. The base signal library is in `site/data.js`, the November trend window in `site/watch.js`, and later index additions in `site/expansion.js`. Keep source dates and record types distinct, and include a way to falsify each proposed product.

## Brand assets

The Buildsignal mark and issue schematic are project artwork. Third-party marks in `site/assets/brands/` come from [Simple Icons 11.15.0](https://github.com/simple-icons/simple-icons/tree/11.15.0/icons) and identify the organizations discussed. Marks belong to their respective owners; their use does not imply affiliation or endorsement.
