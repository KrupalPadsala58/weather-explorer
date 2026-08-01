const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

async function handleResponse(response) {
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const message = data?.message || `Request failed with status ${response.status}`
    throw new Error(message)
  }
  return data
}

export async function storeWeatherData({ latitude, longitude, startDate, endDate }) {
  const response = await fetch(`${API_BASE_URL}/store-weather-data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      latitude,
      longitude,
      start_date: startDate,
      end_date: endDate,
    }),
  })
  return handleResponse(response)
}

export async function listWeatherFiles() {
  const response = await fetch(`${API_BASE_URL}/list-weather-files`)
  return handleResponse(response)
}

export async function getWeatherFileContent(fileName) {
  const response = await fetch(
    `${API_BASE_URL}/weather-file-content/${encodeURIComponent(fileName)}`
  )
  return handleResponse(response)
}
