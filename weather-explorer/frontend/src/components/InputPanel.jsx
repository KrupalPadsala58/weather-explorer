import { useState } from 'react'
import { storeWeatherData } from '../api'

export default function InputPanel({ onStored }) {
  const [form, setForm] = useState({
    latitude: '23.0225',
    longitude: '72.5714',
    startDate: '',
    endDate: '',
  })
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [message, setMessage] = useState('')

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus('loading')
    setMessage('')

    try {
      const result = await storeWeatherData({
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        startDate: form.startDate,
        endDate: form.endDate,
      })
      setStatus('success')
      setMessage(`Stored as ${result.file}`)
      onStored?.(result.file)
    } catch (err) {
      setStatus('error')
      setMessage(err.message)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-lg border border-slate-200 p-5 space-y-4"
    >
      <h2 className="text-sm font-semibold text-ink uppercase tracking-wide">
        Fetch weather data
      </h2>

      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm text-slate">
          Latitude
          <input
            type="number"
            step="any"
            required
            value={form.latitude}
            onChange={(e) => updateField('latitude', e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </label>
        <label className="text-sm text-slate">
          Longitude
          <input
            type="number"
            step="any"
            required
            value={form.longitude}
            onChange={(e) => updateField('longitude', e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </label>
        <label className="text-sm text-slate">
          Start date
          <input
            type="date"
            required
            value={form.startDate}
            onChange={(e) => updateField('startDate', e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </label>
        <label className="text-sm text-slate">
          End date
          <input
            type="date"
            required
            value={form.endDate}
            onChange={(e) => updateField('endDate', e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full rounded-md bg-accent text-white text-sm font-medium py-2.5 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {status === 'loading' ? 'Fetching…' : 'Fetch & store data'}
      </button>

      {status === 'success' && (
        <p className="text-sm text-emerald-600">{message}</p>
      )}
      {status === 'error' && (
        <p className="text-sm text-red-600">{message}</p>
      )}
    </form>
  )
}
