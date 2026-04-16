const KEY = 'applitrack_applications'

export function loadApplications() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveApplications(apps) {
  localStorage.setItem(KEY, JSON.stringify(apps))
}

export function exportApplications(apps) {
  const blob = new Blob([JSON.stringify(apps, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `applitrack-export-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function importApplications(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => {
      try {
        const data = JSON.parse(e.target.result)
        if (!Array.isArray(data)) throw new Error('Invalid file format.')
        resolve(data)
      } catch {
        reject(new Error('Could not parse file. Make sure it is a valid AppliTrack export.'))
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file.'))
    reader.readAsText(file)
  })
}

export function newId() {
  return crypto.randomUUID()
}

export function todayStr() {
  return new Date().toISOString().split('T')[0]
}
