# Guitar Guide

A focused daily warm-up space for intermediate and advanced guitarists. Built with Vite, TypeScript, and vanilla browser APIs.

## Run locally

Requires Node.js 22.18 or newer.

```sh
npm install
npm run dev
```

Run `npm test` and `npm run build` to check the app. The production files are written to `dist/`.

## Video collection

`src/videos.json` is the reviewable, version-controlled catalog used by the app. It contains ten guitar warm-up and technique videos spanning left hand, right hand, synchronization, rhythm, and technique. Titles and creator names were confirmed against YouTube's public oEmbed metadata on 2026-12-28; the notes summarize the corresponding YouTube search listing and chapter topics. Links are direct YouTube watch URLs.

You can also add videos in the app. Those entries and your daily checkmarks are saved in your browser's local storage on that device, not in the repository. Opening a video takes you to YouTube.

The suggested routine is a flexible starting point, not medical advice. Play slowly, stay relaxed, and stop if you feel pain.
