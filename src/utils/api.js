export const API_BASE = 'http://localhost:5000/api'
export const SERVER_ORIGIN = API_BASE.replace(/\/api$/, '') // for resolving /uploads/... image paths

export async function apiFetch(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong')
  }

  return data
}

// For requests that include a file (e.g. camp image upload). Takes a FormData
// body directly — don't set Content-Type manually, the browser adds the
// correct multipart boundary automatically.
export async function apiUpload(path, { method = 'POST', formData, token } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: formData,
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong')
  }

  return data
}

// Resolves a camp's imageUrl (e.g. '/uploads/xyz.jpg') to a full URL.
export function resolveImageUrl(imageUrl) {
  if (!imageUrl) return null
  return `${SERVER_ORIGIN}${imageUrl}`
}