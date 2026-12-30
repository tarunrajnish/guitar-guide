# T's Guitar Library

A personal guitar lesson library, from first-time playing to technique warm-ups, scales, and chords. Built with Vite, TypeScript, and vanilla browser APIs.

The homepage shows a shuffle button above the full catalog. **Getting Started** is for absolute beginners, with filters for first lessons, guitar basics, first chords, and first songs. **Warmup** keeps the technique collection and its own focus filters. **Scales & Chords** adds scale shapes, scale practice, chord shapes, and chord progressions. The navigation lists Getting Started, Warmup, then Scales & Chords.

The shuffle-level selector offers All levels, Beginner, Intermediate, and Advanced, and remembers your choice in this browser. Choosing a level immediately picks a matching lesson; future shuffles stay within that level. Unrated legacy videos appear only under All levels. When a level has no matches, the app shows an explicit empty state.

Every catalog, including All Videos on the homepage, has an independent level filter. Section pages combine this with their compact focus filters. Focus counts reflect the selected level, and the result count shows how many lessons remain out of the whole collection. Select All levels and **All** focus to reset. Unrated saved lessons appear under All levels.

Each section banner pairs collection labels, a heading, and a short description with an image-led lesson picker on the right. Its preview uses a blurred thumbnail from the current collection, with a decorative brown backdrop when images are unavailable. The level selector and shuffle button stay in a slim footer beneath the preview or selected lesson. On smaller screens the picker stacks beneath the description. Section shuffle draws only from that page's collection and the selected shuffle level, independently of catalog focus and level filters. The homepage shuffle continues to use the entire library.

## Run locally

Requires Node.js 22.18 or newer.

```sh
npm install
npm run dev
```

Run `npm test` and `npm run build` to check the app. The production files are written to `dist/`.

## Security and deployment

GitHub Actions runs tests, the production build, a high/critical dependency audit,
CodeQL, and redacted Gitleaks scans of Git history, the working tree, and generated
files. Deployment runs only from `main` after those jobs succeed. Actions use
immutable commit pins and job-scoped permissions. Dependabot checks npm and
GitHub Actions dependencies weekly.

GitHub Pages must be enabled with GitHub Actions as its build source. The site
uses the `/guitar-guide/` Vite base path, including for local development:
`http://127.0.0.1:5173/guitar-guide/`. The four HTML entry points are built together.
Do not add secrets to the catalog, frontend, or generated site. CSP and font
self-hosting remain separate work requiring a review of external resources.

## Video collection

### Creator discovery and diversity

[`src/creators.json`](src/creators.json) is the reviewable discovery directory for
future lesson selection. It currently contains twenty creator candidates and six
follow-up leads across rock/metal, blues, jazz/fusion, acoustic/fingerstyle,
country/bluegrass, Americana/songwriting, and general guitar education.

Ben Eller is the user-supplied seed. Public discovery paths include the Woodshed
mentor roster, Guthrie Trapp's courses with Brett Papa, and Chris Buck's
collaborations with Paul Davids. Paul Davids' published interviews add Ariel Posen
and Madison Cunningham. Independent jazz, fingerstyle, and beginner educators
broaden coverage beyond that connected group.

Each entry records its sources, editorial genre lanes, research focus, channel
provenance, and discovery relationship. A shared roster establishes a discovery
lead; it does not imply a personal recommendation or a direct collaboration.
Fifteen channels are linked by creator sites, two are identified by public
oEmbed metadata from creator-published video references, and Ben Eller's channel
is user-provided. Two personal channel references remain unresolved: Chris Buck
and Madison Cunningham. Madison is specifically an educational guest lead;
her official-site video resolves to a VEVO publisher.

For each new collection, seek several independent creators and relevant genres.
Compare creator and publisher concentration before finalizing the selection,
including guest artists who appear on the same publishing channel. Record why
any concentration is necessary for the topic. Existing publishers remain useful
sources; their available catalogs should not determine the whole selection.
This is an editorial practice, with no automated ranking or fixed quota.

The directory was researched on 2026-12-30 using public creator websites,
collaborations, workshop rosters, and limited oEmbed metadata. No personalized
YouTube recommendations, watch pages, transcripts, or videos were scraped.
Individual lessons, popularity, and instructional quality remain unreviewed.
Unverified references stay explicit; the inspected Tommy Emmanuel homepage was
excluded from evidence because it contained unrelated gambling links.

The current forty-video catalog and the website UI remain unchanged. This first
directory is a research source in the repository, not a new website section.

### Current lessons

`src/videos.json` is the reviewable catalog used by the app. Each entry has a section, title, creator, direct YouTube URL, focus, practice note, and verification details. Getting Started and Warmup have ten videos each; Scales & Chords has twenty. Home and shuffle include all sections; each section page shows only its own videos.

Titles and creators were checked against YouTube's public oEmbed metadata on 2026-12-28. Beginner focus labels and notes are based on the creators' published beginner-course pages, linked in each entry's `selectionSource`. These lessons have not been independently watched and reviewed for instructional quality. Individual-video popularity has not been verified. The catalog distinguishes reported website or publisher reach from video-specific evidence in `popularityEvidence`; the selection is not a most-viewed ranking.

Scales & Chords adds twenty distinct lessons from JustinGuitar and Musora, with
titles and creators checked against oEmbed on 2026-12-30. Ten cover scales and
scale practice; ten cover chords and progressions. Each entry links to its
creator's lesson page. Eight new runtimes were verified from matching
creator-published metadata; twelve remain unavailable. The collection is a
curated selection, with no verified popularity ordering or independent
instructional-quality review. Difficulty labels are suggestions, with
provisional ratings identified in `levelBasis`.

Video cards and shuffled picks show a suggested level and runtime. All curated lessons have a Beginner, Intermediate, or Advanced label, with the editorial rationale in `levelBasis`. Several ratings are provisional and need review; these labels are not independently reviewed assessments.

Exact runtimes are recorded only when verified from creator-published metadata matched to the catalog's YouTube video ID. The `durationSeconds`, `durationSource`, and `durationVerifiedAt` fields remain reviewable in the catalog. Entries with `durationSeconds: null` display "Duration unavailable". Times in titles are not used as video lengths. Legacy saved videos without this metadata show "Level not set" and "Duration unavailable" without being removed.

Thumbnails load from YouTube, fit without cropping or zooming in video cards and shuffled picks, and show a "Preview unavailable" link if loading fails. The home shuffle teaser uses a blurred, darkened thumbnail as decoration and keeps its brown background when that image is unavailable.

Adding videos is temporarily disabled. Previously added videos remain in local storage on that device. Legacy saved videos without a section stay in Warmup, matching the original collection. Opening a video takes you to YouTube.

Thumbnail display permission and the applicability of YouTube's API rules to the oEmbed-sourced catalog remain unresolved. These display changes do not establish compliance with [YouTube's Terms](https://www.youtube.com/t/terms) or [API policies](https://developers.google.com/youtube/terms/developer-policies). No YouTube pages or transcripts were scraped to obtain runtimes.
