export const sectionFocuses = {
  'Getting Started': ['First lesson', 'Guitar basics', 'First chords', 'First songs'],
  Warmup: ['Left hand', 'Right hand', 'Synchronization', 'Rhythm & technique'],
  'Scales & Chords': ['Scales', 'Scale practice', 'Chords', 'Chord progressions'],
} as const
export type Section = keyof typeof sectionFocuses
export const focuses = [...sectionFocuses['Getting Started'], ...sectionFocuses.Warmup, ...sectionFocuses['Scales & Chords']] as const
export type Focus = typeof focuses[number]
export const levels = ['Beginner', 'Intermediate', 'Advanced'] as const
export type Level = typeof levels[number]

export interface Video {
  title: string
  creator: string
  url: string
  focus: Focus
  note: string
  section?: Section
  level?: Level
  durationSeconds?: number | null
}

export function isLevel(value: unknown): value is Level {
  return levels.some((level) => level === value)
}

export function getVideoSection(video: Video): Section {
  return video.section ?? 'Warmup'
}

export function youtubeUrl(value: string): string | null {
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' || url.username || url.password) return null
    let id: string | null = null
    if (url.hostname === 'youtu.be') {
      id = url.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/)?.[1] ?? null
    } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname) && url.pathname === '/watch') {
      id = url.searchParams.get('v')
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube.com/watch?v=${id}` : null
  } catch {
    return null
  }
}

export function youtubeThumbnailUrl(value: string): string | null {
  const url = youtubeUrl(value)
  if (!url) return null
  const id = new URL(url).searchParams.get('v')
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null
}

export function formatDuration(seconds: number): string {
  if (!Number.isSafeInteger(seconds) || seconds <= 0) throw new RangeError('Video duration must be a positive whole number of seconds.')
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds % 3600 / 60)
  const remainder = String(seconds % 60).padStart(2, '0')
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${remainder}` : `${minutes}:${remainder}`
}

export function pickShuffleVideo(videos: readonly Video[], level: Level | null, previousUrl: string | null): Video | null {
  const eligible = videos.filter((video) => level === null || video.level === level)
  if (!eligible.length) return null
  const available = eligible.filter((video) => youtubeUrl(video.url) !== (previousUrl ? youtubeUrl(previousUrl) : null))
  const pool = available.length ? available : eligible
  return pool[Math.floor(Math.random() * pool.length)]
}

export function isVideo(value: unknown): value is Video {
  if (!value || typeof value !== 'object') return false
  const video = value as Record<string, unknown>
  return typeof video.title === 'string' && !!video.title.trim()
    && typeof video.creator === 'string' && !!video.creator.trim()
    && typeof video.url === 'string' && youtubeUrl(video.url) !== null
    && typeof video.focus === 'string' && focuses.some((focus) => focus === video.focus)
    && typeof video.note === 'string'
    && (video.level === undefined || isLevel(video.level))
    && (video.durationSeconds === undefined || video.durationSeconds === null
      || typeof video.durationSeconds === 'number' && Number.isSafeInteger(video.durationSeconds) && video.durationSeconds > 0)
    && (video.section === undefined
      ? sectionFocuses.Warmup.some((focus) => focus === video.focus)
      : (video.section === 'Getting Started' || video.section === 'Warmup' || video.section === 'Scales & Chords')
        && sectionFocuses[video.section].some((focus) => focus === video.focus))
}
