import { useState } from 'react'
import InputPanel from './components/InputPanel'
import FileList from './components/FileList'
import WeatherView from './components/WeatherView'

export default function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  function handleStored(fileName) {
    setRefreshKey((k) => k + 1)
    setSelectedFile(fileName)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <h1 className="text-lg font-semibold text-ink">Weather Explorer</h1>
          <p className="text-sm text-slate">
            Fetch historical weather data, store it, and visualize it.
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <InputPanel onStored={handleStored} />
          <FileList
            selectedFile={selectedFile}
            onSelectFile={setSelectedFile}
            refreshKey={refreshKey}
          />
        </div>

        <div className="lg:col-span-2">
          <WeatherView fileName={selectedFile} />
        </div>
      </main>
    </div>
  )
}
