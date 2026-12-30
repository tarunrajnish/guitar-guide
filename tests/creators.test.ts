import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { youtubeUrl } from '../src/catalog.ts'

interface Creator {
  id: string
  name: string
  websiteUrl: string | null
  channelUrl: string | null
  channelEvidence: { status: string; sourceUrl: string; note: string }
  genres: string[]
  researchFocus: string
  sources: string[]
  discoveredVia: { fromCreatorId: string | null; kind: string; sourceUrl: string; evidence: string }
}
interface Directory {
  seedCreatorIds: string[]
  creators: Creator[]
  frontier: {
    name: string
    sourceUrl: string
    discoveredFromCreatorId: string
    discoverySourceUrl: string
    nextCheck: string
  }[]
}
const directory = JSON.parse(readFileSync(new URL('../src/creators.json', import.meta.url), 'utf8')) as Directory
const secureUrl = (value: string) => {
  const url = new URL(value)
  assert.equal(url.protocol, 'https:')
  assert.equal(url.username, '')
  assert.equal(url.password, '')
  return url
}

test('creator identities are distinct and channel references have explicit provenance', () => {
  const ids = new Set()
  const channels = new Set()
  for (const creator of directory.creators) {
    assert.match(creator.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.ok(!ids.has(creator.id), `Duplicate creator: ${creator.id}`)
    ids.add(creator.id)
    assert.ok(creator.name.trim())
    assert.ok(creator.sources.length && creator.researchFocus.trim())
    assert.ok(creator.genres.length && creator.genres.every((genre: string) => genre.trim()))
    if (creator.websiteUrl !== null) secureUrl(creator.websiteUrl)
    creator.sources.forEach(secureUrl)
    const evidence = creator.channelEvidence
    const source = secureUrl(evidence.sourceUrl)
    assert.ok(evidence.note.trim())
    if (['pending', 'guest-publisher-only'].includes(evidence.status)) {
      assert.equal(creator.channelUrl, null, 'Unestablished personal channels must remain null')
      continue
    }
    assert.ok(['user-provided', 'creator-site-link', 'oembed-author'].includes(evidence.status))
    assert.ok(creator.channelUrl)
    const channel = secureUrl(creator.channelUrl)
    assert.equal(channel.hostname, 'www.youtube.com')
    assert.equal(channel.search, '')
    assert.equal(channel.hash, '')
    assert.ok(!['/watch', '/embed'].some((path) => channel.pathname.startsWith(path)))
    assert.ok(!channels.has(channel.href.toLowerCase()), `Duplicate channel: ${creator.channelUrl}`)
    channels.add(channel.href.toLowerCase())
    if (evidence.status === 'creator-site-link') {
      assert.ok([creator.websiteUrl, ...creator.sources].includes(evidence.sourceUrl))
      assert.notEqual(source.hostname, 'www.youtube.com')
    } else if (evidence.status === 'oembed-author') {
      assert.equal(source.hostname, 'www.youtube.com')
      assert.equal(source.pathname, '/oembed')
      assert.ok(youtubeUrl(source.searchParams.get('url') ?? ''))
    } else {
      assert.ok(directory.seedCreatorIds.includes(creator.id))
    }
  }
})

test('discovery paths resolve to documented seeds or independent genre sources without cycles', () => {
  const creators = new Map(
    directory.creators.map((creator) => [creator.id, creator]),
  )
  for (const seed of directory.seedCreatorIds) assert.ok(creators.has(seed))
  for (const creator of directory.creators) {
    const seen = new Set<string>()
    let current: Creator | undefined = creator
    while (current) {
      assert.ok(!seen.has(current.id), `Discovery cycle at ${current.id}`)
      seen.add(current.id)
      const discovery = current.discoveredVia
      secureUrl(discovery.sourceUrl)
      assert.ok(discovery.evidence.trim())
      if (discovery.fromCreatorId === null) {
        if (discovery.kind === 'user-seed') assert.ok(directory.seedCreatorIds.includes(current.id))
        else assert.equal(discovery.kind, 'independent-genre-expansion')
        break
      }
      assert.ok(['shared-event-roster', 'curated-event-roster', 'collaboration', 'course-collaboration'].includes(discovery.kind))
      assert.ok(creators.has(discovery.fromCreatorId), `Missing source creator: ${discovery.fromCreatorId}`)
      current = creators.get(discovery.fromCreatorId)
    }
  }
})

test('unresolved discovery leads retain sources and an explicit next check', () => {
  const ids = new Set(directory.creators.map((creator) => creator.id))
  const names = new Set(directory.creators.map((creator) => creator.name.toLowerCase()))
  for (const lead of directory.frontier) {
    assert.ok(lead.name.trim() && lead.nextCheck.trim())
    assert.ok(!names.has(lead.name.toLowerCase()), `Duplicate discovery lead: ${lead.name}`)
    names.add(lead.name.toLowerCase())
    assert.ok(ids.has(lead.discoveredFromCreatorId))
    secureUrl(lead.sourceUrl)
    secureUrl(lead.discoverySourceUrl)
  }
})
