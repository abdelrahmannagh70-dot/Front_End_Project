export const CAMPUS_CENTER = {
  name: 'Main University Campus',
  lat: 30.0275,
  lng: 31.2089,
}

export const CAMPUS_PRESETS = [
  {
    id: 'eng-hall',
    label: 'Engineering Hall',
    lat: 30.0278,
    lng: 31.2094,
    note: 'Lecture Rooms 101–304',
  },
  {
    id: 'cs-building',
    label: 'Computing & AI Building',
    lat: 30.0269,
    lng: 31.2082,
    note: 'CS Labs & Faculty Offices',
  },
  {
    id: 'library',
    label: 'Central Library',
    lat: 30.0285,
    lng: 31.2102,
    note: 'Study & Exam Center',
  },
  {
    id: 'off-campus',
    label: 'Off-Campus Remote',
    lat: 30.0444,
    lng: 31.2357,
    note: 'Outside standard geofence',
  },
]

export function validateCoordinates(latRaw, lngRaw, radiusRaw = '250') {
  const errors = {}
  const latStr = String(latRaw).trim()
  const lngStr = String(lngRaw).trim()
  const radStr = String(radiusRaw).trim()

  const lat = Number(latStr)
  const lng = Number(lngStr)
  const radius = Number(radStr)

  if (latStr === '' || Number.isNaN(lat) || !Number.isFinite(lat)) {
    errors.lat = 'Enter a valid numeric latitude.'
  } else if (lat < -90 || lat > 90) {
    errors.lat = 'Latitude must be between -90 and 90 degrees.'
  }

  if (lngStr === '' || Number.isNaN(lng) || !Number.isFinite(lng)) {
    errors.lng = 'Enter a valid numeric longitude.'
  } else if (lng < -180 || lng > 180) {
    errors.lng = 'Longitude must be between -180 and 180 degrees.'
  }

  if (radStr === '' || Number.isNaN(radius) || !Number.isFinite(radius)) {
    errors.radius = 'Enter a valid numeric radius.'
  } else if (radius < 10 || radius > 50000) {
    errors.radius = 'Geofence radius must be between 10 m and 50,000 m.'
  }

  return { errors, lat, lng, radius }
}

export function haversineMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180
  const R = 6371000
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(R * c)
}

export function formatDms(decimal, isLat) {
  const abs = Math.abs(decimal)
  const deg = Math.floor(abs)
  const minFloat = (abs - deg) * 60
  const min = Math.floor(minFloat)
  const sec = ((minFloat - min) * 60).toFixed(1)
  const hemi = isLat ? (decimal >= 0 ? 'N' : 'S') : decimal >= 0 ? 'E' : 'W'
  return `${deg}° ${String(min).padStart(2, '0')}' ${sec.padStart(4, '0')}" ${hemi}`
}

export function formatDistance(meters) {
  if (meters < 1000) return `${meters} m`
  return `${(meters / 1000).toFixed(2)} km`
}
