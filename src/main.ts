import './style.css'
import catalog from './videos.json'
import { focuses, isVideo, youtubeThumbnailUrl, youtubeUrl, type Video } from './catalog'

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('App container is missing')

const escape = (text: string) => text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)

let storageWarning = ''
function readStorage(key: string): unknown {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : null
  } catch {
    storageWarning = 'Browser storage is unavailable or contains invalid data. Changes may not persist.'
    return null
  }
}
function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    storageWarning = 'Could not save your changes in this browser.'
  }
}

const storedVideos = readStorage('guitar-guide-videos')
let personalVideos: Video[] = Array.isArray(storedVideos) ? storedVideos.filter(isVideo) : []
let filter = 'All'
const videoData: unknown[] = catalog
const catalogVideos: Video[] = videoData.filter(isVideo)
if (catalogVideos.length !== catalog.length) storageWarning = 'Some entries in src/videos.json are invalid and could not be displayed.'

app.innerHTML = `
  <div class="shell">
    <header class="topbar"><a class="brand" href="#" aria-label="Guitar Guide home"><span class="brand-mark">g<span>.</span></span><span>guitar guide<small>WARM-UP LIBRARY</small></span></a><nav aria-label="Main navigation"><a href="#videos">Videos</a></nav><span class="top-note">${catalogVideos.length} VIDEOS</span></header>
    <main>
      <section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="line"></span> GUITAR PRACTICE</div><h1>Guitar<br><em>warm-ups.</em></h1><p>${catalogVideos.length} videos for picking, fingerwork, rhythm, and coordination.</p><div class="hero-actions"><a class="button button-primary" href="#videos">Browse videos <span>↗</span></a></div><div class="hero-foot"><span>LEFT + RIGHT HAND</span><span>${catalogVideos.length} VIDEOS</span></div></div><div class="hero-art" aria-hidden="true"><div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><div class="art-disc"><div class="disc-label">GUITAR GUIDE<br><strong>WARM-UP<br>LIBRARY</strong><span>${catalogVideos.length} VIDEO LESSONS</span></div><div class="disc-hole"></div></div><div class="art-stamp">${catalogVideos.length}<br>VIDEOS<span>✳</span></div><div class="art-caption">FINGERWORK<br>+ PICKING</div></div></section>
      <section class="library section" id="videos"><div class="section-heading library-heading"><div><div class="eyebrow"><span class="line"></span> VIDEO LIBRARY</div><h2>Warm-up<br><em>videos.</em></h2></div><button class="button button-dark" id="show-form">Add video <span>＋</span></button></div><div class="library-toolbar"><div id="filters" class="filters" aria-label="Filter videos"></div><span id="video-count"></span></div><div id="video-list" class="video-grid"></div><form id="video-form" class="video-form" hidden><div class="form-heading"><div><span class="form-kicker">YOUR VIDEOS</span><h3>Add video</h3></div><button type="button" class="close-form" aria-label="Close form">×</button></div><p>Saved in this browser.</p><div class="form-grid"><label>Title<input name="title" required maxlength="160" placeholder="Video title"></label><label>Creator<input name="creator" required maxlength="100" placeholder="Channel name"></label><label class="wide">YouTube URL<input name="url" required type="url" placeholder="https://www.youtube.com/watch?v=..."></label><label>Focus<select name="focus">${focuses.map((focus) => `<option>${focus}</option>`).join('')}</select></label><label>Practice note <span>(optional)</span><input name="note" maxlength="160" placeholder="e.g. Finger independence"></label></div><p class="form-error" role="alert"></p><button class="button button-primary" type="submit">Save video <span>↗</span></button></form></section>
    </main><footer><div class="footer-brand">g<span>.</span> <strong>guitar guide</strong></div><span>${catalogVideos.length} WARM-UP VIDEOS</span></footer><div id="storage-warning" role="status"></div>
  </div>`

const get = <T extends HTMLElement>(selector: string): T => {
  const element = document.querySelector<T>(selector)
  if (!element) throw new Error(`Missing element: ${selector}`)
  return element
}
const warning = get('#storage-warning')
function renderWarning() {
  warning.textContent = storageWarning
  warning.hidden = !storageWarning
}

const filters = get('#filters')
const videoList = get('#video-list')
const count = get('#video-count')
const form = get<HTMLFormElement>('#video-form')
function renderVideos() {
  filters.innerHTML = ['All', ...focuses].map((focus) => `<button data-filter="${focus}" class="${filter === focus ? 'active' : ''}" aria-pressed="${filter === focus}">${focus}</button>`).join('')
  const videos: { video: Video; personal: boolean; index?: number }[] = [...catalogVideos.map((video) => ({ video, personal: false })), ...personalVideos.map((video, index) => ({ video, personal: true, index }))]
  const visible = videos.filter(({ video }) => filter === 'All' || video.focus === filter)
  count.textContent = `${visible.length} ${visible.length === 1 ? 'VIDEO' : 'VIDEOS'}`
  if (!visible.length) {
    videoList.innerHTML = `<div class="empty-state"><h3>${videos.length ? 'No videos in this focus.' : 'No videos yet.'}</h3>${videos.length ? '' : '<button class="text-link" data-empty-add>Add a video ↗</button>'}</div>`
    return
  }
  videoList.innerHTML = visible.map(({ video, personal, index }) => {
    const url = youtubeUrl(video.url)!
    const thumbnail = youtubeThumbnailUrl(url)
    return `<article class="video-card"><a class="video-thumb" href="${escape(url)}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${escape(video.title)} on YouTube"><img src="${thumbnail}" alt="" loading="lazy" decoding="async"><span class="play-icon" aria-hidden="true">▶</span></a><div class="video-card-content"><div class="video-card-top"><span>${escape(video.focus)}</span></div><h3>${escape(video.title)}</h3><p class="creator">${escape(video.creator)}</p>${video.note ? `<p class="video-note">${escape(video.note)}</p>` : ''}<div class="video-card-bottom"><a href="${escape(url)}" target="_blank" rel="noopener noreferrer">WATCH ↗</a>${personal ? `<button data-remove="${index}" aria-label="Remove ${escape(video.title)}">REMOVE</button>` : ''}</div></div></article>`
  }).join('')
}
filters.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-filter]')
  if (button?.dataset.filter) { filter = button.dataset.filter; renderVideos() }
})
videoList.addEventListener('click', (event) => {
  if ((event.target as HTMLElement).closest('[data-empty-add]')) {
    form.hidden = false
    form.querySelector('input')?.focus()
  }
})
videoList.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-remove]')
  if (!button) return
  personalVideos.splice(Number(button.dataset.remove), 1)
  writeStorage('guitar-guide-videos', personalVideos)
  renderVideos()
  renderWarning()
})
get('#show-form').addEventListener('click', () => { form.hidden = false; form.querySelector('input')?.focus() })
get('.close-form').addEventListener('click', () => { form.hidden = true; get('#show-form').focus() })
form.addEventListener('submit', (event) => {
  event.preventDefault()
  const data = new FormData(form)
  const url = youtubeUrl(String(data.get('url') ?? ''))
  const candidate = { title: String(data.get('title') ?? '').trim(), creator: String(data.get('creator') ?? '').trim(), url, focus: String(data.get('focus') ?? ''), note: String(data.get('note') ?? '').trim() }
  const error = get('.form-error')
  if (!isVideo(candidate)) {
    error.textContent = 'Enter a title, creator, and a direct YouTube video link.'
    return
  }
  if ([...catalogVideos, ...personalVideos].some((video) => youtubeUrl(video.url) === url)) {
    error.textContent = 'This video is already in your collection.'
    return
  }
  personalVideos.push(candidate)
  writeStorage('guitar-guide-videos', personalVideos)
  filter = 'All'
  form.reset()
  form.hidden = true
  error.textContent = ''
  renderVideos()
  renderWarning()
  get('#show-form').focus()
})
renderVideos()
renderWarning()
