import './style.css'
import catalog from './videos.json'
import { focuses, isVideo, youtubeUrl, type Video } from './catalog'

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('App container is missing')

const routine = [
  { title: 'Find your touch', focus: 'LEFT HAND', time: '3 MIN', description: 'Move a relaxed chromatic pattern across the strings. Keep each finger close to the fretboard.' },
  { title: 'Wake up the picking hand', focus: 'RIGHT HAND', time: '3 MIN', description: 'Alternate pick on one string, then cross strings slowly. Listen for an even attack.' },
  { title: 'Bring the hands together', focus: 'COORDINATION', time: '4 MIN', description: 'Play a familiar scale in small groups. Let the fretting and picking land together.' },
  { title: 'Settle into the pocket', focus: 'RHYTHM & CONTROL', time: '5 MIN', description: 'Choose a groove and play with a metronome. Explore dynamics without adding tension.' },
]

const escape = (text: string) => text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)
const today = () => {
  const date = new Date()
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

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
const storedProgress = readStorage('guitar-guide-progress')
let progressDate = today()
let completed: number[] = storedProgress && typeof storedProgress === 'object' && 'date' in storedProgress && storedProgress.date === progressDate && 'completed' in storedProgress && Array.isArray(storedProgress.completed)
  ? storedProgress.completed.filter((item: unknown): item is number => Number.isInteger(item) && Number(item) >= 0 && Number(item) < routine.length)
  : []
let filter = 'All'
let remaining = 180
let endTime: number | null = null
let timerId: number | undefined
const videoData: unknown[] = catalog
const catalogVideos: Video[] = videoData.filter(isVideo)
if (catalogVideos.length !== catalog.length) storageWarning = 'Some entries in src/videos.json are invalid and could not be displayed.'

app.innerHTML = `
  <div class="shell">
    <header class="topbar"><a class="brand" href="#" aria-label="Guitar Guide home"><span class="brand-mark">g<span>.</span></span><span>guitar guide<small>THE DAILY PRACTICE</small></span></a><nav aria-label="Main navigation"><a href="#routine">The routine</a><a href="#videos">Video library</a></nav><span class="top-note"><span class="status-dot"></span> A LITTLE EVERY DAY</span></header>
    <main>
      <section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="line"></span> YOUR PRACTICE SPACE <span class="eyebrow-index">VOL. 01 / WARM-UPS</span></div><h1>Better playing<br>starts <em>here.</em></h1><p>A little intention goes a long way. Warm up your hands, find your rhythm, and make space for the music.</p><div class="hero-actions"><a class="button button-primary" href="#routine">Start your warm-up <span>↗</span></a><a class="text-link" href="#videos">Explore the library <span>↗</span></a></div><div class="hero-foot"><span>MADE FOR THE PROCESS</span><span>01 — 04</span></div></div><div class="hero-art" aria-hidden="true"><div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><div class="art-disc"><div class="disc-label">GUITAR GUIDE<br><strong>THE DAILY<br>WARM-UP</strong><span>33⅓ RPM &nbsp; / &nbsp; SIDE A</span></div><div class="disc-hole"></div></div><div class="art-stamp">SHOW UP.<br>PLAY ON.<span>✳</span></div><div class="art-caption">A GOOD DAY<br>TO PLAY <span>↗</span></div></div></section>
      <section class="intro-strip"><div><span class="strip-number">01</span><span>WARM UP WITH PURPOSE</span></div><p>Less tension. More intention. Just you and your guitar.</p><span class="strip-star">✳</span></section>
      <section class="practice section" id="routine"><div class="section-heading"><div><div class="eyebrow"><span class="line"></span> THE DAILY RITUAL</div><h2>Make time<br>to <em>play.</em></h2></div><p>Start slow, stay relaxed, and build from there. This simple routine gives both hands some attention before you dive in.</p></div><div class="practice-layout"><div class="routine-list"><div class="list-label"><span>YOUR 15-MINUTE WARM-UP</span><span id="progress-label"></span></div><div id="routine-list"></div></div><aside class="timer-card"><div class="timer-top"><span>THE PRACTICE TIMER</span><span>✳</span></div><div class="timer-center"><div class="timer-ring"><div><small>TAKE YOUR TIME</small><strong id="timer-display" aria-live="off">03:00</strong><span>MINUTES : SECONDS</span></div></div><p>Good practice isn't a race.<br>Give each movement room.</p><div class="timer-controls"><button class="timer-button" id="timer-toggle">Start timer <span>↗</span></button><button class="timer-reset" id="timer-reset" aria-label="Reset timer">↺</button></div><div class="timer-presets" aria-label="Timer duration"><button data-minutes="3" class="selected" aria-pressed="true">3 MIN</button><button data-minutes="4" aria-pressed="false">4 MIN</button><button data-minutes="5" aria-pressed="false">5 MIN</button></div></div><div class="timer-bottom">A MOMENT FOR YOUR MUSIC <span>✳</span></div></aside></div><p class="safety">A gentle reminder: ease in, keep your hands relaxed, and stop if you feel pain.</p></section>
      <section class="library section" id="videos"><div class="section-heading library-heading"><div><div class="eyebrow"><span class="line"></span> THE VIDEO LIBRARY</div><h2>Learn something<br><em>new.</em></h2></div><div><p>Keep the lessons you want to return to in one place. Filter by focus and open any video on YouTube.</p><button class="button button-dark" id="show-form">Add a video <span>＋</span></button></div></div><div class="library-toolbar"><div id="filters" class="filters" aria-label="Filter videos"></div><span id="video-count"></span></div><div id="video-list" class="video-grid"></div><form id="video-form" class="video-form" hidden><div class="form-heading"><div><span class="form-kicker">YOUR COLLECTION</span><h3>Add a video</h3></div><button type="button" class="close-form" aria-label="Close form">×</button></div><p>Saved in this browser on this device.</p><div class="form-grid"><label>Video title<input name="title" required maxlength="160" placeholder="e.g. Picking warm-up"></label><label>Creator<input name="creator" required maxlength="100" placeholder="e.g. Creator name"></label><label class="wide">YouTube video URL<input name="url" required type="url" placeholder="https://www.youtube.com/watch?v=..."></label><label>Practice focus<select name="focus">${focuses.map((focus) => `<option>${focus}</option>`).join('')}</select></label><label>Practice note <span>(optional)</span><input name="note" maxlength="160" placeholder="What will you work on?"></label></div><p class="form-error" role="alert"></p><button class="button button-primary" type="submit">Save video <span>↗</span></button></form></section>
      <section class="closing"><div><span>THE BEST PRACTICE IS THE ONE YOU COME BACK TO.</span><h2>See you <em>tomorrow.</em></h2></div><a href="#top" aria-label="Back to top">↑</a></section>
    </main><footer><div class="footer-brand">g<span>.</span> <strong>guitar guide</strong></div><p>MADE FOR THE JOY OF GETTING BETTER.</p><span>KEEP PLAYING ✳</span></footer><div id="storage-warning" role="status"></div>
  </div>`

const get = <T extends HTMLElement>(selector: string): T => {
  const element = document.querySelector<T>(selector)
  if (!element) throw new Error(`Missing element: ${selector}`)
  return element
}
const progressLabel = get('#progress-label')
const routineList = get('#routine-list')
const warning = get('#storage-warning')
function renderWarning() {
  warning.textContent = storageWarning
  warning.hidden = !storageWarning
}
function renderRoutine() {
  progressLabel.textContent = `${completed.length} / ${routine.length} COMPLETE`
  routineList.innerHTML = routine.map((step, index) => `<div class="routine-item"><button class="check ${completed.includes(index) ? 'checked' : ''}" data-step="${index}" aria-label="${completed.includes(index) ? 'Mark incomplete:' : 'Mark complete:'} ${step.title}" aria-pressed="${completed.includes(index)}">${completed.includes(index) ? '✓' : ''}</button><div class="routine-copy"><div class="routine-meta">${step.focus}<span>${step.time}</span></div><h3>${step.title}</h3><p>${step.description}</p></div><span class="routine-index">0${index + 1}</span></div>`).join('')
}
routineList.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-step]')
  if (!button) return
  if (progressDate !== today()) { progressDate = today(); completed = [] }
  const index = Number(button.dataset.step)
  completed = completed.includes(index) ? completed.filter((item) => item !== index) : [...completed, index]
  writeStorage('guitar-guide-progress', { date: progressDate, completed })
  renderRoutine()
  renderWarning()
})

const timerDisplay = get('#timer-display')
const timerToggle = get<HTMLButtonElement>('#timer-toggle')
let selectedMinutes = 3
function renderTimer() {
  timerDisplay.textContent = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`
  timerToggle.innerHTML = endTime === null ? 'Start timer <span>↗</span>' : 'Pause timer <span>Ⅱ</span>'
  document.querySelectorAll<HTMLButtonElement>('[data-minutes]').forEach((button) => {
    const selected = Number(button.dataset.minutes) === selectedMinutes
    button.classList.toggle('selected', selected)
    button.setAttribute('aria-pressed', String(selected))
  })
}
function stopTimer() {
  if (timerId !== undefined) window.clearInterval(timerId)
  timerId = undefined
  endTime = null
}
function tick() {
  if (endTime === null) return
  remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000))
  if (remaining === 0) stopTimer()
  renderTimer()
}
timerToggle.addEventListener('click', () => {
  if (endTime !== null) {
    tick()
    stopTimer()
  } else {
    if (remaining === 0) remaining = selectedMinutes * 60
    endTime = Date.now() + remaining * 1000
    timerId = window.setInterval(tick, 250)
  }
  renderTimer()
})
get('#timer-reset').addEventListener('click', () => { stopTimer(); remaining = selectedMinutes * 60; renderTimer() })
document.querySelectorAll<HTMLButtonElement>('[data-minutes]').forEach((button) => button.addEventListener('click', () => {
  stopTimer()
  selectedMinutes = Number(button.dataset.minutes)
  remaining = selectedMinutes * 60
  renderTimer()
}))

const filters = get('#filters')
const videoList = get('#video-list')
const count = get('#video-count')
function renderVideos() {
  filters.innerHTML = ['All', ...focuses].map((focus) => `<button data-filter="${focus}" class="${filter === focus ? 'active' : ''}" aria-pressed="${filter === focus}">${focus}</button>`).join('')
  const videos: { video: Video; personal: boolean; index?: number }[] = [...catalogVideos.map((video) => ({ video, personal: false })), ...personalVideos.map((video, index) => ({ video, personal: true, index }))]
  const visible = videos.filter(({ video }) => filter === 'All' || video.focus === filter)
  count.textContent = `${visible.length} ${visible.length === 1 ? 'VIDEO' : 'VIDEOS'}`
  if (!visible.length) {
    videoList.innerHTML = `<div class="empty-state"><span>✳</span><div><h3>${videos.length ? 'Nothing in this focus yet.' : 'Your collection starts here.'}</h3><p>${videos.length ? 'Try another focus or add a video of your own.' : 'The curated catalog is awaiting verified videos. Add a YouTube lesson you love to start your collection.'}</p></div></div>`
    return
  }
  videoList.innerHTML = visible.map(({ video, personal, index }) => `<article class="video-card"><div class="video-card-top"><span>${escape(video.focus)}</span><span>↗</span></div><h3>${escape(video.title)}</h3><p class="creator">${escape(video.creator)}</p><p class="video-note">${escape(video.note || 'A lesson for your next practice session.')}</p><div class="video-card-bottom"><a href="${escape(youtubeUrl(video.url)!)}" target="_blank" rel="noopener noreferrer">WATCH ON YOUTUBE ↗</a>${personal ? `<button data-remove="${index}" aria-label="Remove ${escape(video.title)}">REMOVE</button>` : ''}</div></article>`).join('')
}
filters.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-filter]')
  if (button?.dataset.filter) { filter = button.dataset.filter; renderVideos() }
})
videoList.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-remove]')
  if (!button) return
  personalVideos.splice(Number(button.dataset.remove), 1)
  writeStorage('guitar-guide-videos', personalVideos)
  renderVideos()
  renderWarning()
})
const form = get<HTMLFormElement>('#video-form')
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
renderRoutine()
renderTimer()
renderVideos()
renderWarning()
