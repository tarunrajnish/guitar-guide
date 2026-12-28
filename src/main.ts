import './style.css'
import catalog from './videos.json'
import { focuses, isVideo, youtubeThumbnailUrl, youtubeUrl, type Video } from './catalog'

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('App container is missing')

const escape = (text: string) => text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)
const shuffleButton = (label = 'Shuffle video', extraClass = '') => `<button id="shuffle-button" class="shuffle-button ${extraClass}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3c5 0 7 10 12 10h3m-4-4 4 4-4 4M3 17h3c2 0 3.5-1.5 4.7-3M14 7h4l-3-3m3 3-3 3"/></svg><span>${label}</span></button>`
const thumbnailContent = (url: string, lazy = false) => `<img data-video-thumbnail src="${youtubeThumbnailUrl(url)}" alt=""${lazy ? ' loading="lazy"' : ''} decoding="async"><span class="thumbnail-fallback" hidden><span>Preview unavailable</span><strong>Watch on YouTube ↗</strong></span><span class="play-icon" aria-hidden="true">▶</span>`

app.addEventListener('error', (event) => {
  const image = event.target
  if (!(image instanceof HTMLImageElement) || !image.hasAttribute('data-video-thumbnail')) return
  image.hidden = true
  const fallback = image.parentElement?.querySelector<HTMLElement>('.thumbnail-fallback')
  const playIcon = image.parentElement?.querySelector<HTMLElement>('.play-icon')
  if (fallback) fallback.hidden = false
  if (playIcon) playIcon.hidden = true
}, true)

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
let lastShuffledUrl: string | null = null
const isWarmupPage = window.location.pathname.endsWith('/warmup.html')
const videoData: unknown[] = catalog
const catalogVideos: Video[] = videoData.filter(isVideo)
if (catalogVideos.length !== catalog.length) storageWarning = 'Some entries in src/videos.json are invalid and could not be displayed.'

app.innerHTML = `
  <div class="shell">
    <header class="topbar"><a class="brand" href="./" aria-label="T's Guitar Library home"><span class="brand-mark">T<span>.</span></span><span>T's Guitar Library</span></a><nav aria-label="Main navigation"><a href="./warmup.html"${isWarmupPage ? ' aria-current="page"' : ''}>Warmup</a></nav></header>
    <main>
      ${isWarmupPage ? '' : `<section class="shuffle-intro"><p>We gather guitar tutorials from <em>YouTube</em> and categorize them by what you want to work on.</p></section><section id="shuffle-section" class="shuffle-hero">${shuffleButton()}</section>`}
      ${isWarmupPage ? `<section class="category-home section" id="categories"><div class="guide-title"><h1>T'S GUITAR LIBRARY</h1><p><strong>WARM-UP</strong><strong>LIBRARY</strong><span>${catalogVideos.length} VIDEO LESSONS</span></p></div><div id="category-cards" class="category-grid"></div></section>` : ''}
      <section class="library section" id="videos"><div class="section-heading library-heading"><h2>${isWarmupPage ? 'Warmup' : 'All Videos'}</h2><button class="button button-dark" id="show-form" disabled title="Adding videos is temporarily unavailable">Add video <span>＋</span></button></div><div class="library-toolbar"><span id="video-count"></span></div><div id="video-list" class="video-grid"></div><form id="video-form" class="video-form" hidden><div class="form-heading"><div><span class="form-kicker">YOUR VIDEOS</span><h3>Add video</h3></div><button type="button" class="close-form" aria-label="Close form">×</button></div><p>Saved in this browser.</p><div class="form-grid"><label>Title<input name="title" required maxlength="160" placeholder="Video title"></label><label>Creator<input name="creator" required maxlength="100" placeholder="Channel name"></label><label class="wide">YouTube URL<input name="url" required type="url" placeholder="https://www.youtube.com/watch?v=..."></label><label>Focus<select name="focus">${focuses.map((focus) => `<option>${focus}</option>`).join('')}</select></label><label>Practice note <span>(optional)</span><input name="note" maxlength="160" placeholder="e.g. Finger independence"></label></div><p class="form-error" role="alert"></p><button class="button button-primary" type="submit">Save video <span>↗</span></button></form></section>
    </main><div id="storage-warning" role="status"></div>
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

const categoryCards = document.querySelector<HTMLDivElement>('#category-cards')
const shuffleSection = document.querySelector<HTMLElement>('#shuffle-section')
const videoList = get('#video-list')
const count = get('#video-count')
const form = get<HTMLFormElement>('#video-form')
function getVideos(): { video: Video; personal: boolean; index?: number }[] {
  return [...catalogVideos.map((video) => ({ video, personal: false })), ...personalVideos.map((video, index) => ({ video, personal: true, index }))]
}
function renderShuffleVideo() {
  const videos = getVideos()
  if (!videos.length || !shuffleSection) return
  const available = videos.filter(({ video }) => youtubeUrl(video.url) !== lastShuffledUrl)
  const pool = available.length ? available : videos
  const { video, personal } = pool[Math.floor(Math.random() * pool.length)]
  const url = youtubeUrl(video.url)!
  lastShuffledUrl = url
  shuffleSection.innerHTML = `<div class="shuffle-pick"><a class="shuffle-thumb" href="${escape(url)}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${escape(video.title)} on YouTube">${thumbnailContent(url)}</a><div class="shuffle-details"><span class="video-card-top">${personal ? '' : 'Warmup / '}${escape(video.focus)}</span><h1>${escape(video.title)}</h1><p class="creator">${escape(video.creator)}</p><a class="shuffle-watch" href="${escape(url)}" target="_blank" rel="noopener noreferrer">Watch video ↗</a>${shuffleButton('Shuffle again', 'shuffle-again')}</div></div>`
}
shuffleSection?.addEventListener('click', (event) => {
  if ((event.target as HTMLElement).closest('#shuffle-button')) renderShuffleVideo()
})
function renderVideos() {
  const videos = getVideos()
  if (categoryCards) {
    categoryCards.innerHTML = focuses.map((focus, index) => {
      const total = videos.filter(({ video }) => video.focus === focus).length
      return `<button class="category-card" data-category="${escape(focus)}" aria-pressed="${filter === focus}"><span class="category-index">0${index + 1}</span><span class="category-name">${escape(focus)}</span><span class="category-total">${total} ${total === 1 ? 'VIDEO' : 'VIDEOS'} <span aria-hidden="true">↗</span></span></button>`
    }).join('')
  }
  const visible = videos.filter(({ video }) => filter === 'All' || video.focus === filter)
  count.textContent = `${visible.length} ${visible.length === 1 ? 'VIDEO' : 'VIDEOS'}`
  if (!visible.length) {
    videoList.innerHTML = `<div class="empty-state"><h3>${videos.length ? 'No videos in this focus.' : 'No videos yet.'}</h3></div>`
    return
  }
  videoList.innerHTML = visible.map(({ video, personal, index }) => {
    const url = youtubeUrl(video.url)!
    return `<article class="video-card"><a class="video-thumb" href="${escape(url)}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${escape(video.title)} on YouTube">${thumbnailContent(url, true)}</a><div class="video-card-content"><div class="video-card-top"><span>${escape(video.focus)}</span></div><h3>${escape(video.title)}</h3><p class="creator">${escape(video.creator)}</p>${video.note ? `<p class="video-note">${escape(video.note)}</p>` : ''}<div class="video-card-bottom"><a href="${escape(url)}" target="_blank" rel="noopener noreferrer">WATCH ↗</a>${personal ? `<button data-remove="${index}" aria-label="Remove ${escape(video.title)}">REMOVE</button>` : ''}</div></div></article>`
  }).join('')
}
categoryCards?.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-category]')
  if (!button?.dataset.category) return
  const category = button.dataset.category
  filter = filter === category ? 'All' : category
  renderVideos()
  categoryCards.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((card) => {
    if (card.dataset.category === category) card.focus({ preventScroll: true })
  })
  if (filter !== 'All') get('#videos').scrollIntoView({ behavior: 'smooth' })
})
videoList.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-remove]')
  if (!button) return
  personalVideos.splice(Number(button.dataset.remove), 1)
  writeStorage('guitar-guide-videos', personalVideos)
  if (lastShuffledUrl && !getVideos().some(({ video }) => youtubeUrl(video.url) === lastShuffledUrl)) {
    lastShuffledUrl = null
    if (shuffleSection) shuffleSection.innerHTML = shuffleButton()
  }
  renderVideos()
  renderWarning()
})
get('#show-form').addEventListener('click', () => { form.hidden = false; form.querySelector('input')?.focus() })
get('.close-form').addEventListener('click', () => { form.hidden = true; get('#show-form').focus() })
form.addEventListener('submit', (event) => {
  event.preventDefault()
  if (get<HTMLButtonElement>('#show-form').disabled) return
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
