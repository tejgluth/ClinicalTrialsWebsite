import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { profileSchema, STORAGE_KEY } from '../types'

const defaultValues = {
  age: '',
  primaryCancerType: '',
  country: 'United States',
  recruitingOnly: true,
  notes: '',
}

export default function SurveyPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(defaultValues)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = profileSchema.safeParse({
      age: form.age === '' ? undefined : Number(form.age),
      primaryCancerType: form.primaryCancerType.trim() || undefined,
      country: form.country.trim() || undefined,
      recruitingOnly: form.recruitingOnly,
      notes: form.notes.trim(),
    })
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {}
      parsed.error.flatten().fieldErrors &&
        Object.entries(parsed.error.flatten().fieldErrors).forEach(([k, v]) => {
          if (v?.[0]) fieldErrors[k] = v[0]
        })
      setErrors(fieldErrors)
      return
    }
    setErrors({})
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.data))
    navigate('/results')
  }

  return (
    <div>
      <h1>Brain Mets Trial Finder</h1>
      <p>Answer a few questions to find potential clinical trials.</p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 400 }}>
        <div>
          <label htmlFor="age">Age</label>
          <input
            id="age"
            type="number"
            min={1}
            max={120}
            value={form.age}
            onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}
            style={{ display: 'block', marginTop: 4, padding: 6 }}
          />
          {errors.age && <span style={{ color: 'crimson', fontSize: 14 }}>{errors.age}</span>}
        </div>
        <div>
          <label htmlFor="primaryCancerType">Primary cancer type</label>
          <input
            id="primaryCancerType"
            type="text"
            value={form.primaryCancerType}
            onChange={(e) => setForm((f) => ({ ...f, primaryCancerType: e.target.value }))}
            style={{ display: 'block', marginTop: 4, padding: 6, width: '100%' }}
          />
          {errors.primaryCancerType && <span style={{ color: 'crimson', fontSize: 14 }}>{errors.primaryCancerType}</span>}
        </div>
        <div>
          <label htmlFor="country">Country</label>
          <input
            id="country"
            type="text"
            value={form.country}
            onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
            style={{ display: 'block', marginTop: 4, padding: 6, width: '100%' }}
          />
          {errors.country && <span style={{ color: 'crimson', fontSize: 14 }}>{errors.country}</span>}
        </div>
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={form.recruitingOnly}
              onChange={(e) => setForm((f) => ({ ...f, recruitingOnly: e.target.checked }))}
            />
            Only show recruiting / not yet recruiting trials
          </label>
        </div>
        <div>
          <label htmlFor="notes">Notes / keywords</label>
          <textarea
            id="notes"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            rows={3}
            style={{ display: 'block', marginTop: 4, padding: 6, width: '100%', boxSizing: 'border-box' }}
          />
        </div>
        <button type="submit" style={{ padding: 8, cursor: 'pointer' }}>Find trials</button>
      </form>
    </div>
  )
}
