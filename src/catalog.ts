export const focuses = ['Left hand', 'Right hand', 'Synchronization', 'Rhythm & technique'] as const
export type Focus = typeof focuses[number]

export interface Video {
  title: string
  creator: string
  url: string
  focus: Focus
  note: string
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

export function isVideo(value: unknown): value is Video {
  if (!value || typeof value !== 'object') return false
  const video = value as Record<string, unknown>
  return typeof video.title === 'string' && !!video.title.trim()
    && typeof video.creator === 'string' && !!video.creator.trim()
    && typeof video.url === 'string' && youtubeUrl(video.url) !== null
    && typeof video.focus === 'string' && focuses.some((focus) => focus === video.focus)
    && typeof video.note === 'string'
}
