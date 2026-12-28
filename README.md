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

`src/videos.json` is the reviewable, version-controlled video catalog used by the app. It is currently empty: access to YouTube and external discovery sources was unavailable during setup, so no titles or URLs were invented. Add verified entries using the fields described in `src/catalog.ts`. Each URL must be a direct YouTube watch or short link.

You can also add videos in the app. Those entries and your daily checkmarks are saved in your browser's local storage on that device, not in the repository. Opening a video takes you to YouTube.

The suggested routine is a flexible starting point, not medical advice. Play slowly, stay relaxed, and stop if you feel pain.
