import { useEffect, useMemo, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { getWeatherFileContent } from '../api'

const PAGE_SIZE_OPTIONS = [10, 20, 50]

export default function WeatherView({ fileName }) {
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  useEffect(() => {
    if (!fileName) return
    setStatus('loading')
    setError('')
    setPage(1)
    getWeatherFileContent(fileName)
      .then((json) => {
        setData(json)
        setStatus('success')
      })
      .catch((err) => {
        setError(err.message)
        setStatus('error')
      })
  }, [fileName])

  const rows = useMemo(() => {
    if (!data?.daily?.time) return []
    const { time, temperature_2m_max, temperature_2m_min, apparent_temperature_max, apparent_temperature_min } =
      data.daily
    return time.map((date, i) => ({
      date,
      max: temperature_2m_max?.[i],
      min: temperature_2m_min?.[i],
      apparentMax: apparent_temperature_max?.[i],
      apparentMin: apparent_temperature_min?.[i],
    }))
  }, [data])

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const pagedRows = rows.slice((page - 1) * pageSize, page * pageSize)

  if (!fileName) {
    return (
      <div className="bg-white rounded-lg border border-slate-200 p-8 text-center text-sm text-slate">
        Select a stored file to view its chart and data.
      </div>
    )
  }

  if (status === 'loading') {
    return (
      <div className="bg-white rounded-lg border border-slate-200 p-8 text-center text-sm text-slate">
        Loading {fileName}…
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="bg-white rounded-lg border border-red-200 p-8 text-center text-sm text-red-600">
        {error}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg border border-slate-200 p-5">
        <h2 className="text-sm font-semibold text-ink uppercase tracking-wide mb-4">
          Daily temperature ({fileName})
        </h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} unit="°C" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="max" name="Max temp" stroke="#2563EB" dot={false} />
              <Line type="monotone" dataKey="min" name="Min temp" stroke="#F59E0B" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-ink uppercase tracking-wide">
            Daily data
          </h2>
          <label className="text-xs text-slate flex items-center gap-2">
            Rows per page
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setPage(1)
              }}
              className="border border-slate-300 rounded-md text-xs px-2 py-1"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate uppercase border-b border-slate-200">
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Max °C</th>
                <th className="py-2 pr-3">Min °C</th>
                <th className="py-2 pr-3">Apparent max °C</th>
                <th className="py-2 pr-3">Apparent min °C</th>
              </tr>
            </thead>
            <tbody>
              {pagedRows.map((row) => (
                <tr key={row.date} className="border-b border-slate-100">
                  <td className="py-2 pr-3">{row.date}</td>
                  <td className="py-2 pr-3">{row.max ?? '—'}</td>
                  <td className="py-2 pr-3">{row.min ?? '—'}</td>
                  <td className="py-2 pr-3">{row.apparentMax ?? '—'}</td>
                  <td className="py-2 pr-3">{row.apparentMin ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between mt-3 text-xs text-slate">
          <span>
            Page {page} of {totalPages} · {rows.length} rows
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-2 py-1 border border-slate-300 rounded-md disabled:opacity-40"
            >
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-2 py-1 border border-slate-300 rounded-md disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
