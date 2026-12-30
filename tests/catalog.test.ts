import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { formatDuration, getVideoSection, isVideo, pickShuffleVideo, sectionFocuses, youtubeThumbnailUrl, youtubeUrl, type Video } from '../src/catalog.ts'

test('accepts and normalizes direct YouTube video links', () => {
  assert.equal(youtubeUrl('https://youtu.be/abcdefghijk?t=42'), 'https://www.youtube.com/watch?v=abcdefghijk')
  assert.equal(youtubeUrl('https://www.youtube.com/watch?v=abcdefghijk&list=example'), 'https://www.youtube.com/watch?v=abcdefghijk')
})

test('rejects invalid and misleading links', () => {
  for (const url of ['http://youtube.com/watch?v=abcdefghijk', 'https://youtube.com.evil.test/watch?v=abcdefghijk', 'https://youtube.com/watch?v=short', 'https://youtu.be/abcdefghijk/extra', 'not a url']) {
    assert.equal(youtubeUrl(url), null)
  }
})

test('builds YouTube thumbnails only for valid video links', () => {
  assert.equal(youtubeThumbnailUrl('https://youtu.be/abcdefghijk'), 'https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg')
  assert.equal(youtubeThumbnailUrl('https://example.com/watch?v=abcdefghijk'), null)
})

test('validates catalog records', () => {
  const video = { title: 'Warm-up', creator: 'A teacher', url: 'https://youtu.be/abcdefghijk', focus: 'Left hand', note: '' }
  assert.equal(isVideo(video), true)
  assert.equal(isVideo({ ...video, focus: 'Unknown' }), false)
  assert.equal(isVideo({ ...video, title: ' ' }), false)
})

test('validates section-specific focuses while accepting legacy saved warmups', () => {
  const video = { title: 'First lesson', creator: 'A teacher', url: 'https://youtu.be/abcdefghijk', focus: 'First lesson', note: '', section: 'Getting Started' }
  assert.equal(isVideo(video), true)
  assert.equal(isVideo({ ...video, section: 'Warmup' }), false)
  assert.equal(isVideo({ ...video, section: 'Unknown' }), false)
  assert.equal(isVideo({ ...video, section: undefined }), false)
  assert.equal(isVideo({ ...video, focus: 'Left hand', section: undefined }), true)
  assert.equal(isVideo({ ...video, focus: 'Left hand', section: 'Getting Started' }), false)
  assert.equal(isVideo({ ...video, focus: 'Scales', section: 'Scales & Chords' }), true)
  assert.equal(isVideo({ ...video, focus: 'Chord progressions', section: 'Scales & Chords' }), true)
  assert.equal(isVideo({ ...video, focus: 'Scales', section: 'Warmup' }), false)
  assert.equal(isVideo({ ...video, focus: 'Left hand', section: 'Scales & Chords' }), false)
  assert.equal(isVideo({ ...video, focus: 'Chords', section: undefined }), false)
})

test('validates optional level and runtime metadata without dropping legacy videos', () => {
  const video = { title: 'Warm-up', creator: 'A teacher', url: 'https://youtu.be/abcdefghijk', focus: 'Left hand', note: '' }
  assert.equal(isVideo(video), true)
  assert.equal(isVideo({ ...video, level: 'Advanced', durationSeconds: 754 }), true)
  assert.equal(isVideo({ ...video, level: 'Beginner', durationSeconds: null }), true)
  assert.equal(isVideo({ ...video, level: 'Expert' }), false)
  for (const durationSeconds of [0, -1, 1.5, NaN, Infinity, '754', Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(isVideo({ ...video, durationSeconds }), false)
  }
})

test('formats verified runtimes including minute and hour boundaries', () => {
  assert.equal(formatDuration(59), '0:59')
  assert.equal(formatDuration(60), '1:00')
  assert.equal(formatDuration(754), '12:34')
  assert.equal(formatDuration(3599), '59:59')
  assert.equal(formatDuration(3600), '1:00:00')
  assert.equal(formatDuration(3661), '1:01:01')
  for (const duration of [0, -1, 1.5, NaN, Infinity]) assert.throws(() => formatDuration(duration), RangeError)
})

test('shuffle strictly matches the chosen level and avoids the previous normalized URL', (t) => {
  const base: Video = { title: 'Practice', creator: 'A teacher', url: 'https://www.youtube.com/watch?v=abcdefghijk', focus: 'Left hand', note: '' }
  const beginner: Video = { ...base, level: 'Beginner' }
  const intermediate: Video = { ...base, url: 'https://www.youtube.com/watch?v=bcdefghijkl', level: 'Intermediate' }
  const advanced: Video = { ...base, url: 'https://www.youtube.com/watch?v=cdefghijklm', level: 'Advanced' }
  const otherAdvanced: Video = { ...base, url: 'https://www.youtube.com/watch?v=defghijklmn', level: 'Advanced' }
  const unrated: Video = { ...base, url: 'https://www.youtube.com/watch?v=efghijklmno' }
  const videos = [beginner, intermediate, advanced, otherAdvanced, unrated]
  let random = 0
  t.mock.method(Math, 'random', () => random)
  for (random of [0, 0.5, 0.999]) {
    assert.equal(pickShuffleVideo(videos, 'Advanced', null)?.level, 'Advanced')
    assert.equal(pickShuffleVideo(videos, 'Beginner', null), beginner)
    assert.equal(pickShuffleVideo(videos, 'Intermediate', null), intermediate)
  }
  assert.equal(pickShuffleVideo(videos, 'Advanced', 'https://youtu.be/cdefghijklm'), otherAdvanced)
  assert.equal(pickShuffleVideo([beginner, intermediate, unrated], 'Advanced', null), null)
  assert.equal(pickShuffleVideo([advanced, beginner], 'Advanced', advanced.url), advanced)
  assert.equal(pickShuffleVideo([], null, null), null)
  random = 0
  assert.equal(pickShuffleVideo(videos, null, null), beginner)
  random = 0.999
  assert.equal(pickShuffleVideo(videos, null, null), unrated)
})

test('ships distinct lessons for all three sections and preserves the existing collections', () => {
  const videos = JSON.parse(readFileSync(new URL('../src/videos.json', import.meta.url), 'utf8')) as unknown[]
  assert.ok(videos.every(isVideo))
  assert.equal(videos.length, 40)
  assert.equal(new Set(videos.map((video) => youtubeUrl(video.url))).size, videos.length)
  for (const section of ['Getting Started', 'Warmup', 'Scales & Chords'] as const) {
    const lessons = videos.filter((video) => getVideoSection(video) === section)
    assert.equal(lessons.length, section === 'Scales & Chords' ? 20 : 10)
    assert.ok(lessons.every((video) => video.note.trim()))
    assert.deepEqual(new Set(lessons.map((video) => video.focus)), new Set(sectionFocuses[section]))
  }
})

test('beginner and scales/chords lessons include reviewable metadata and selection sources', () => {
  const videos = JSON.parse(readFileSync(new URL('../src/videos.json', import.meta.url), 'utf8')) as Record<string, unknown>[]
  const lessons = videos.filter((video) => video.section === 'Getting Started' || video.section === 'Scales & Chords')
  assert.equal(lessons.length, 30)
  for (const video of lessons) {
    const metadataSource = new URL(String(video.metadataSource))
    assert.equal(metadataSource.origin, 'https://www.youtube.com')
    assert.equal(metadataSource.pathname, '/oembed')
    assert.equal(metadataSource.searchParams.get('url'), video.url)
    assert.equal(new URL(String(video.selectionSource)).protocol, 'https:')
    assert.match(String(video.verifiedAt), /^\d{4}-\d{2}-\d{2}$/)
  }
})

test('every curated video has a suggested level and explicitly sourced or unknown duration', () => {
  const videos = JSON.parse(readFileSync(new URL('../src/videos.json', import.meta.url), 'utf8')) as Record<string, unknown>[]
  for (const video of videos) {
    assert.ok(isVideo(video))
    assert.ok(video.level)
    assert.ok(typeof video.levelBasis === 'string' && video.levelBasis.trim())
    assert.ok(video.durationSeconds === null || typeof video.durationSeconds === 'number')
    if (typeof video.durationSeconds === 'number') {
      assert.equal(new URL(String(video.durationSource)).protocol, 'https:')
      assert.match(String(video.durationVerifiedAt), /^\d{4}-\d{2}-\d{2}$/)
    }
  }
})
