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

`src/videos.json` is the reviewable catalog used by the app. It contains ten videos on left-hand work, picking, coordination, and rhythm. Titles and creators were confirmed against YouTube's public oEmbed metadata on 2026-12-28. Thumbnails load from YouTube.

Adding videos is temporarily disabled. Previously added videos remain in local storage on that device. Opening a video takes you to YouTube.
