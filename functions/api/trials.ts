interface ProfileBody {
  age?: number
  primaryCancerType?: string
  country?: string
  recruitingOnly?: boolean
  notes?: string
}

interface ApiStudy {
  protocolSection?: {
    identificationModule?: { nctId?: string; briefTitle?: string; officialTitle?: string }
    statusModule?: { overallStatus?: string; lastKnownStatus?: string }
  }
}

interface ApiResponse {
  studies?: ApiStudy[]
  totalCount?: number
}

const RECRUITING_STATUSES = new Set(['RECRUITING', 'NOT_YET_RECRUITING'])
const CACHE_MAX_AGE = 600

function buildQueryCond(primaryCancerType?: string): string {
  let cond = 'brain metastases'
  if (primaryCancerType?.trim()) {
    const words = primaryCancerType.trim().split(/\s+/).filter(Boolean)
    if (words.length > 0) cond += ' ' + words.slice(0, 5).join(' ')
  }
  return cond
}

function normalizeStudies(studies: ApiStudy[], recruitingOnly: boolean): { nctId: string; title: string; status?: string; url: string }[] {
  const items: { nctId: string; title: string; status?: string; url: string }[] = []
  for (const s of studies) {
    const id = s.protocolSection?.identificationModule?.nctId
    if (!id) continue
    const status = s.protocolSection?.statusModule?.overallStatus ?? s.protocolSection?.statusModule?.lastKnownStatus
    if (recruitingOnly && status && !RECRUITING_STATUSES.has(status)) continue
    const title = s.protocolSection?.identificationModule?.briefTitle ?? s.protocolSection?.identificationModule?.officialTitle ?? ''
    items.push({
      nctId: id,
      title,
      status,
      url: `https://clinicaltrials.gov/study/${id}`,
    })
  }
  return items
}

type PagesContext = {
  request: Request
  env: unknown
  waitUntil: (p: Promise<unknown>) => void
}

export const onRequest = async (context: PagesContext) => {
  if (context.request.method !== 'POST') {
    return new Response(null, { status: 405 })
  }

  let body: ProfileBody
  try {
    body = (await context.request.json()) as ProfileBody
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const recruitingOnly = body.recruitingOnly !== false
  const cond = buildQueryCond(body.primaryCancerType)
  const params = new URLSearchParams({
    'query.cond': cond,
    pageSize: '50',
    format: 'json',
  })
  const apiUrl = `https://clinicaltrials.gov/api/v2/studies?${params.toString()}`

  let raw: ApiResponse
  const cache = caches.default
  const cached = await cache.match(apiUrl)
  if (cached) {
    try {
      raw = (await cached.json()) as ApiResponse
    } catch {
      raw = { studies: [] }
    }
  } else {
    try {
      const res = await fetch(apiUrl)
      if (!res.ok) {
        return new Response(JSON.stringify({ error: 'Upstream request failed' }), {
          status: 502,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      const text = await res.text()
      try {
        raw = JSON.parse(text) as ApiResponse
      } catch {
        raw = { studies: [] }
      }
      const toCache = new Response(text, {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': `max-age=${CACHE_MAX_AGE}` },
      })
      context.waitUntil(cache.put(apiUrl, toCache.clone()))
    } catch {
      return new Response(JSON.stringify({ error: 'Failed to fetch trials' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      })
    }
  }

  const studies = raw?.studies ?? []
  const items = normalizeStudies(studies, recruitingOnly)
  const totalCount = raw?.totalCount ?? items.length

  return new Response(
    JSON.stringify({ totalCount, items }),
    { headers: { 'Content-Type': 'application/json' } }
  )
}
