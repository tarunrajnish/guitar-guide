# T's Guitar Library

A warm-up video library for intermediate and advanced guitarists. Built with Vite, TypeScript, and vanilla browser APIs.

The homepage shows a shuffle button above the full catalog. **Warmup** opens category filters.

## Run locally

Requires Node.js 22.18 or newer.

```sh
npm install
npm run dev
```

Run `npm test` and `npm run build` to check the app. The production files are written to `dist/`.

## Video collection

`src/videos.json` is the reviewable catalog used by the app. It contains ten videos on left-hand work, picking, coordination, and rhythm. Titles and creators were confirmed against YouTube's public oEmbed metadata on 2026-12-28. Thumbnails load from YouTube, fit without cropping or zooming, and show a "Preview unavailable" link if loading fails. This applies to the video grid and shuffled picks.

Adding videos is temporarily disabled. Previously added videos remain in local storage on that device. Opening a video takes you to YouTube.

Thumbnail display permission and the applicability of YouTube's API rules to the oEmbed-sourced catalog remain unresolved. These display changes do not establish compliance with [YouTube's Terms](https://www.youtube.com/t/terms) or [API policies](https://developers.google.com/youtube/terms/developer-policies). Durations are omitted until verified from an appropriate source; times in titles are not verified video lengths.
