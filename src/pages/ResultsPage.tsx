import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { STORAGE_KEY, type TrialProfile } from '../types'

export type TrialItem = {
  nctId: string
  title: string
  status?: string
  url: string
}

type ApiResponse = {
  totalCount: number
  items: TrialItem[]
}

export default function ResultsPage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<TrialProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<ApiResponse | null>(null)

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      navigate('/', { replace: true })
      return
    }
    let parsed: TrialProfile
    try {
      parsed = JSON.parse(raw) as TrialProfile
    } catch {
      navigate('/', { replace: true })
      return
    }
    setProfile(parsed)

    const fetchTrials = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch('/api/trials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(parsed),
        })
        if (!res.ok) {
          const text = await res.text()
          throw new Error(text || `Request failed: ${res.status}`)
        }
        const json = (await res.json()) as ApiResponse
        setData(json)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load trials')
      } finally {
        setLoading(false)
      }
    }

    fetchTrials()
  }, [navigate])

  if (profile === null) return null

  return (
    <div>
      <h1>Trial matches</h1>
      <p style={{ color: '#666', marginBottom: '1rem' }}>
        These are potential matches. Always confirm eligibility on ClinicalTrials.gov and with your oncology team.
      </p>
      {loading && <p>Finding trials...</p>}
      {error && (
        <p style={{ color: 'crimson' }}>
          {error}
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ marginLeft: 8, padding: 4 }}
          >
            Retry
          </button>
        </p>
      )}
      {!loading && !error && data && (
        <>
          <p>{data.totalCount} trial(s) found.</p>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {data.items.map((trial) => (
              <li
                key={trial.nctId}
                style={{
                  border: '1px solid #eee',
                  borderRadius: 8,
                  padding: '1rem',
                  marginBottom: '0.75rem',
                }}
              >
                <strong>{trial.title}</strong>
                <div style={{ marginTop: 4, fontSize: 14 }}>
                  <span style={{ color: '#666' }}>{trial.nctId}</span>
                  {trial.status && (
                    <span style={{ marginLeft: 8, color: '#666' }}>({trial.status})</span>
                  )}
                </div>
                <a href={trial.url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: 8 }}>
                  View on ClinicalTrials.gov →
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
