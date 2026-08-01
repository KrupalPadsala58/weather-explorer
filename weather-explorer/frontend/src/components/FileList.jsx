import { useEffect, useState, useCallback } from 'react'
import { listWeatherFiles } from '../api'

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function FileList({ selectedFile, onSelectFile, refreshKey }) {
  const [files, setFiles] = useState([])
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const data = await listWeatherFiles()
      setFiles(data.files || [])
      setStatus('success')
    } catch (err) {
      setError(err.message)
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load, refreshKey])

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-ink uppercase tracking-wide">
          Stored files
        </h2>
        <button
          onClick={load}
          className="text-xs text-accent hover:underline"
        >
          Refresh
        </button>
      </div>

      {status === 'loading' && (
        <p className="text-sm text-slate">Loading files…</p>
      )}
      {status === 'error' && <p className="text-sm text-red-600">{error}</p>}
      {status === 'success' && files.length === 0 && (
        <p className="text-sm text-slate">No files stored yet. Fetch some data to get started.</p>
      )}

      <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
        {files.map((file) => (
          <li key={file.name}>
            <button
              onClick={() => onSelectFile(file.name)}
              className={`w-full text-left py-2 px-2 rounded-md text-sm hover:bg-slate-50 transition ${
                selectedFile === file.name ? 'bg-blue-50 text-accent font-medium' : 'text-ink'
              }`}
            >
              <div className="truncate">{file.name}</div>
              <div className="text-xs text-slate">
                {formatBytes(file.size)} · {new Date(file.created_at).toLocaleString()}
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
