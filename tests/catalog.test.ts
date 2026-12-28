import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { isVideo, youtubeThumbnailUrl, youtubeUrl } from '../src/catalog.ts'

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

test('ships ten distinct, valid videos with links and practice notes', () => {
  const videos = JSON.parse(readFileSync(new URL('../src/videos.json', import.meta.url), 'utf8')) as unknown[]
  assert.equal(videos.length, 10)
  assert.ok(videos.every(isVideo))
  assert.equal(new Set(videos.map((video) => (video as { url: string }).url)).size, 10)
})
