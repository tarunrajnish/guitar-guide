import './style.css'
import catalog from './videos.json'
import { formatDuration, getVideoSection, isLevel, isVideo, levels, pickShuffleVideo, sectionFocuses, youtubeThumbnailUrl, youtubeUrl, type Level, type Section, type Video } from './catalog'

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('App container is missing')

const escape = (text: string) => text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)
const shuffleButton = (label = 'Shuffle video', extraClass = '') => `<button id="shuffle-button" class="shuffle-button ${extraClass}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3c5 0 7 10 12 10h3m-4-4 4 4-4 4M3 17h3c2 0 3.5-1.5 4.7-3M14 7h4l-3-3m3 3-3 3"/></svg><span>${label}</span></button>`
const thumbnailContent = (url: string, lazy = false) => `<img data-video-thumbnail src="${youtubeThumbnailUrl(url)}" alt=""${lazy ? ' loading="lazy"' : ''} decoding="async"><span class="thumbnail-fallback" hidden><span>Preview unavailable</span><strong>Watch on YouTube ↗</strong></span><span class="play-icon" aria-hidden="true">▶</span>`
const videoMetadata = (video: Video) => `<div class="video-metadata"><span class="video-level" data-level="${video.level ?? ''}" title="${video.level ? 'Suggested difficulty level' : 'This saved video has no level assigned'}">${video.level ?? 'Level not set'}</span>${typeof video.durationSeconds === 'number' ? `<time class="video-duration" datetime="PT${video.durationSeconds}S" aria-label="Video duration ${formatDuration(video.durationSeconds)}">${formatDuration(video.durationSeconds)}</time>` : '<span class="video-duration video-duration--unknown">Duration unavailable</span>'}</div>`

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
const storedShuffleLevel = readStorage('guitar-guide-shuffle-level')
let shuffleLevel: Level | null = isLevel(storedShuffleLevel) ? storedShuffleLevel : null
if (storedShuffleLevel !== null && !isLevel(storedShuffleLevel)) storageWarning = 'Your saved shuffle level is invalid. Showing all levels until you choose a new one.'
let filter = 'All'
let libraryLevel: Level | null = null
let lastShuffledUrl: string | null = null
const pageSection: Section | null = window.location.pathname.endsWith('/getting-started.html')
  ? 'Getting Started'
  : window.location.pathname.endsWith('/warmup.html') ? 'Warmup'
    : window.location.pathname.endsWith('/scales-chords.html') ? 'Scales & Chords' : null
const pageFocuses = sectionFocuses[pageSection ?? 'Warmup']
const sectionCopy = {
  'Getting Started': {
    label: 'ABSOLUTE BEGINNERS',
    intro: 'Start with the basics, learn your first chords, and play your first songs. Choose one lesson and take it at your own pace.',
  },
  Warmup: {
    label: 'DAILY PRACTICE',
    intro: 'Ease into your practice with exercises for your fretting hand, picking hand, coordination, and rhythm.',
  },
  'Scales & Chords': {
    label: 'FRETBOARD & HARMONY',
    intro: 'Explore scale shapes, chord voicings, and progressions. Pick a focus, choose your level, and find a lesson to practice.',
  },
}
const videoData: unknown[] = catalog
const catalogVideos: Video[] = videoData.filter(isVideo)
if (catalogVideos.length !== catalog.length) storageWarning = 'Some entries in src/videos.json are invalid and could not be displayed.'
const teaserPool = catalogVideos.filter((video) => (pageSection === null || getVideoSection(video) === pageSection)
  && (shuffleLevel === null || video.level === shuffleLevel))
const teaserVideo = teaserPool.length ? teaserPool[Math.floor(Math.random() * teaserPool.length)] : null
const teaserThumbnailUrl = teaserVideo ? youtubeThumbnailUrl(teaserVideo.url) : null
const sectionShuffle = pageSection ? `
  <section id="shuffle-section" class="shuffle-hero shuffle-hero--compact shuffle-hero--teaser" aria-label="${escape(pageSection)} shuffle">
    <div class="shuffle-card-heading"><span>LESSON PICKER</span><span class="shuffle-card-hint">From this collection</span></div>
    <div id="shuffle-content" class="shuffle-content" aria-live="polite">
      ${teaserThumbnailUrl ? `<div class="shuffle-backdrop" aria-hidden="true"><img data-video-thumbnail src="${teaserThumbnailUrl}" alt="" decoding="async"></div>` : ''}
      <div class="shuffle-teaser"><h2>Find your next lesson.</h2><p>A random pick from ${escape(pageSection)}.</p></div>
    </div>
    <div class="shuffle-toolbar"><div><label for="shuffle-level">Level</label><select id="shuffle-level"><option value="">All levels</option>${levels.map((level) => `<option${shuffleLevel === level ? ' selected' : ''}>${level}</option>`).join('')}</select></div>${shuffleButton('Shuffle')}</div>
  </section>` : ''

app.innerHTML = `
  <div class="shell">
    <header class="topbar"><a class="brand" href="./" aria-label="T's Guitar Library home"><span class="brand-mark">T<span>.</span></span><span>T's Guitar Library</span></a><nav aria-label="Main navigation"><a href="./getting-started.html"${pageSection === 'Getting Started' ? ' aria-current="page"' : ''}>Getting Started</a><a href="./warmup.html"${pageSection === 'Warmup' ? ' aria-current="page"' : ''}>Warmup</a><a href="./scales-chords.html"${pageSection === 'Scales & Chords' ? ' aria-current="page"' : ''}>Scales &amp; Chords</a></nav></header>
    <main>
      ${pageSection ? '' : `<section class="shuffle-intro"><p>Your personalized practice portal and window to guitar YouTube.</p></section><section id="shuffle-section" class="shuffle-hero shuffle-hero--teaser"><div class="shuffle-toolbar"><label for="shuffle-level">Shuffle level</label><select id="shuffle-level"><option value="">All levels</option>${levels.map((level) => `<option${shuffleLevel === level ? ' selected' : ''}>${level}</option>`).join('')}</select></div><div id="shuffle-content" class="shuffle-content" aria-live="polite">${teaserThumbnailUrl ? `<div class="shuffle-backdrop" aria-hidden="true"><img data-video-thumbnail src="${teaserThumbnailUrl}" alt="" decoding="async"></div>` : ''}<div class="shuffle-teaser"><h1>Find your next lesson.</h1><p>A guitar lesson, picked at random.</p>${shuffleButton()}</div></div></section>`}
      ${pageSection ? `<section class="category-home section" id="categories"><div class="collection-copy"><div class="guide-title"><p><strong>${escape(sectionCopy[pageSection].label)}</strong><span>${getVideos().length} VIDEO LESSONS</span></p><h1>${escape(pageSection)}</h1></div><p class="collection-intro">${escape(sectionCopy[pageSection].intro)}</p></div>${sectionShuffle}</section>` : ''}
      <section class="library section" id="videos"><div class="section-heading library-heading"><h2>${pageSection === 'Getting Started' ? 'Beginner lessons' : pageSection ?? 'All Videos'}</h2><button class="button button-dark" id="show-form" disabled title="Adding videos is temporarily unavailable">Add video <span>＋</span></button></div><div class="library-toolbar">${pageSection ? '<div class="filter-group"><span class="filter-label" id="focus-label">Filter by focus</span><div id="focus-filters" class="focus-filters" role="group" aria-labelledby="focus-label"></div></div>' : ''}<span id="video-count" role="status" aria-atomic="true"></span></div><div id="video-list" class="video-grid"></div><form id="video-form" class="video-form" hidden><div class="form-heading"><div><span class="form-kicker">YOUR VIDEOS</span><h3>Add video</h3></div><button type="button" class="close-form" aria-label="Close form">×</button></div><p>Saved in this browser.</p><div class="form-grid"><label>Title<input name="title" required maxlength="160" placeholder="Video title"></label><label>Creator<input name="creator" required maxlength="100" placeholder="Channel name"></label><label class="wide">YouTube URL<input name="url" required type="url" placeholder="https://www.youtube.com/watch?v=..."></label><label>Focus<select name="focus">${pageFocuses.map((focus) => `<option>${focus}</option>`).join('')}</select></label><label>Practice note <span>(optional)</span><input name="note" maxlength="160" placeholder="e.g. Finger independence"></label></div><p class="form-error" role="alert"></p><button class="button button-primary" type="submit">Save video <span>↗</span></button></form></section>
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

const libraryToolbar = get('.library-toolbar')
const levelControl = document.createElement('label')
levelControl.className = 'library-level'
levelControl.htmlFor = 'library-level'
levelControl.innerHTML = `<span class="filter-label">Filter by level</span><select id="library-level" aria-controls="video-list"><option value="">All levels</option>${levels.map((level) => `<option>${level}</option>`).join('')}</select>`
const libraryControls = document.createElement('div')
libraryControls.className = 'library-controls'
libraryToolbar.append(libraryControls)
libraryControls.append(levelControl, get('#video-count'))
const libraryLevelSelect = get<HTMLSelectElement>('#library-level')
const focusFilters = document.querySelector<HTMLDivElement>('#focus-filters')
const shuffleSection = document.querySelector<HTMLElement>('#shuffle-section')
const shuffleContent = document.querySelector<HTMLDivElement>('#shuffle-content')
const shuffleLevelSelect = document.querySelector<HTMLSelectElement>('#shuffle-level')
const videoList = get('#video-list')
const count = get('#video-count')
const form = get<HTMLFormElement>('#video-form')
function getVideos(): { video: Video; personal: boolean; index?: number }[] {
  return [...catalogVideos.map((video) => ({ video, personal: false })), ...personalVideos.map((video, index) => ({ video, personal: true, index }))]
    .filter(({ video }) => pageSection === null || getVideoSection(video) === pageSection)
}
function renderShuffleVideo() {
  const videos = getVideos()
  if (!shuffleSection || !shuffleContent) return
  const video = pickShuffleVideo(videos.map(({ video }) => video), shuffleLevel, lastShuffledUrl)
  if (!video) {
    lastShuffledUrl = null
    shuffleSection.classList.add('shuffle-hero--teaser')
    const teaser = document.createElement('div')
    teaser.className = 'shuffle-teaser'
    const heading = document.createElement(pageSection ? 'h2' : 'h1')
    heading.textContent = `No ${shuffleLevel ? `${shuffleLevel.toLowerCase()} ` : ''}lessons available.`
    const message = document.createElement('p')
    message.textContent = shuffleLevel ? 'Choose another shuffle level to find a lesson.' : 'There are no videos in your library yet.'
    teaser.append(heading, message)
    shuffleContent.replaceChildren(teaser)
    return
  }
  const personal = personalVideos.includes(video)
  const url = youtubeUrl(video.url)!
  lastShuffledUrl = url
  shuffleSection.classList.remove('shuffle-hero--teaser')
  const headingTag = pageSection ? 'h2' : 'h1'
  shuffleContent.innerHTML = `<div class="shuffle-pick"><a class="shuffle-thumb" href="${escape(url)}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${escape(video.title)} on YouTube">${thumbnailContent(url)}</a><div class="shuffle-details"><span class="video-card-top">${personal || pageSection ? '' : `${getVideoSection(video)} / `}${escape(video.focus)}</span><${headingTag}>${escape(video.title)}</${headingTag}><p class="creator">${escape(video.creator)}</p>${videoMetadata(video)}<a class="shuffle-watch" href="${escape(url)}" target="_blank" rel="noopener noreferrer">Watch video ↗</a>${pageSection ? '' : shuffleButton('Shuffle again', 'shuffle-again')}</div></div>`
}
shuffleLevelSelect?.addEventListener('change', () => {
  const value = shuffleLevelSelect.value
  if (value !== '' && !isLevel(value)) throw new Error('Unsupported shuffle level')
  shuffleLevel = value === '' ? null : value
  writeStorage('guitar-guide-shuffle-level', shuffleLevel)
  renderShuffleVideo()
  renderWarning()
})
shuffleSection?.addEventListener('click', (event) => {
  if (!(event.target as HTMLElement).closest('#shuffle-button')) return
  renderShuffleVideo()
  shuffleSection.querySelector<HTMLButtonElement>('#shuffle-button')?.focus({ preventScroll: true })
})
libraryLevelSelect.addEventListener('change', () => {
  const value = libraryLevelSelect.value
  if (value !== '' && !isLevel(value)) throw new Error('Unsupported library level')
  libraryLevel = value === '' ? null : value
  renderVideos()
})
function renderVideos() {
  const videos = getVideos()
  const matchingLevel = videos.filter(({ video }) => libraryLevel === null || video.level === libraryLevel)
  if (focusFilters) {
    focusFilters.innerHTML = ['All', ...pageFocuses].map((focus) => {
      const total = focus === 'All' ? matchingLevel.length : matchingLevel.filter(({ video }) => video.focus === focus).length
      return `<button type="button" class="focus-filter" data-category="${escape(focus)}" aria-pressed="${filter === focus}" aria-controls="video-list"><span>${escape(focus)}</span><span class="filter-count" aria-label="${total} ${total === 1 ? 'video' : 'videos'}">${total}</span></button>`
    }).join('')
  }
  const visible = matchingLevel.filter(({ video }) => filter === 'All' || video.focus === filter)
  count.textContent = filter === 'All' && libraryLevel === null ? `${visible.length} ${visible.length === 1 ? 'VIDEO' : 'VIDEOS'}` : `${visible.length} OF ${videos.length} VIDEOS`
  if (!visible.length) {
    videoList.innerHTML = `<div class="empty-state"><h3>${videos.length ? 'No lessons match these filters.' : 'No videos yet.'}</h3>${videos.length ? '<p>Try another level or choose All to reset the focus.</p>' : ''}</div>`
    return
  }
  videoList.innerHTML = visible.map(({ video, personal, index }) => {
    const url = youtubeUrl(video.url)!
    return `<article class="video-card"><a class="video-thumb" href="${escape(url)}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${escape(video.title)} on YouTube">${thumbnailContent(url, true)}</a><div class="video-card-content">${videoMetadata(video)}<div class="video-card-top"><span>${pageSection || personal ? '' : `${getVideoSection(video)} / `}${escape(video.focus)}</span></div><h3>${escape(video.title)}</h3><p class="creator">${escape(video.creator)}</p>${video.note ? `<p class="video-note">${escape(video.note)}</p>` : ''}<div class="video-card-bottom"><a href="${escape(url)}" target="_blank" rel="noopener noreferrer">WATCH ↗</a>${personal ? `<button data-remove="${index}" aria-label="Remove ${escape(video.title)}">REMOVE</button>` : ''}</div></div></article>`
  }).join('')
}
focusFilters?.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-category]')
  if (!button?.dataset.category) return
  const category = button.dataset.category
  if (filter === category) return
  filter = category
  renderVideos()
  focusFilters.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((chip) => {
    if (chip.dataset.category === category) chip.focus({ preventScroll: true })
  })
})
videoList.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-remove]')
  if (!button) return
  personalVideos.splice(Number(button.dataset.remove), 1)
  writeStorage('guitar-guide-videos', personalVideos)
  if (lastShuffledUrl && !getVideos().some(({ video }) => youtubeUrl(video.url) === lastShuffledUrl)) {
    lastShuffledUrl = null
    renderShuffleVideo()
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
  const candidate = { title: String(data.get('title') ?? '').trim(), creator: String(data.get('creator') ?? '').trim(), url, focus: String(data.get('focus') ?? ''), note: String(data.get('note') ?? '').trim(), section: pageSection ?? 'Warmup' }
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
