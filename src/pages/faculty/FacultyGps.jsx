import { useEffect, useState } from 'react'
import {
  MapPin,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  Crosshair,
  RotateCcw,
  Trash2,
  ExternalLink,
  Compass,
  Clock,
} from 'lucide-react'
import { useFaculty } from '../../hooks/useFaculty'
import {
  CAMPUS_CENTER,
  CAMPUS_PRESETS,
  formatDistance,
  formatDms,
  haversineMeters,
  validateCoordinates,
} from '../../utils/gps'
import FormField from '../../components/FormField'
import StatCard from '../../components/StatCard'
import { facultyInput, facultyPrimaryBtn, ghostBtn, iconBtn } from '../../components/admin/formStyles'

const STORAGE_KEY = 'uni-portal-faculty-gps-log'

function loadHistory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

function LocationPreview({ lat, lng, radius, distanceMeters, insideGeofence, courseLabel }) {
  // Map offset from campus center into a 240x240 SVG radar viewport (radius scaled to 70px).
  const VIEW = 240
  const CENTER = VIEW / 2
  const GEOFENCE_PX = 70
  const MAX_OFFSET_PX = 100

  const dLatMeters = (lat - CAMPUS_CENTER.lat) * 111320
  const dLngMeters =
    (lng - CAMPUS_CENTER.lng) * 111320 * Math.cos((CAMPUS_CENTER.lat * Math.PI) / 180)

  const scale = GEOFENCE_PX / Math.max(radius, 1)
  let rawX = CENTER + dLngMeters * scale
  let rawY = CENTER - dLatMeters * scale

  const dx = rawX - CENTER
  const dy = rawY - CENTER
  const distPx = Math.hypot(dx, dy)
  const clamped = distPx > MAX_OFFSET_PX
  if (clamped) {
    rawX = CENTER + (dx / distPx) * MAX_OFFSET_PX
    rawY = CENTER + (dy / distPx) * MAX_OFFSET_PX
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            Location preview
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Geofence radar relative to {CAMPUS_CENTER.name} ({courseLabel})
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
            insideGeofence
              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800'
              : 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800'
          }`}
        >
          {insideGeofence ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <AlertTriangle className="h-3.5 w-3.5" />
          )}
          {insideGeofence ? 'Inside Campus Geofence' : 'Outside Campus Geofence'}
        </span>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-2 md:items-center">
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          <svg
            viewBox={`0 0 ${VIEW} ${VIEW}`}
            className="h-56 w-56"
            role="img"
            aria-label="Campus GPS geofence preview"
          >
            {/* Grid rings */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={100}
              className="fill-none stroke-slate-200 dark:stroke-slate-800"
              strokeDasharray="4 4"
            />
            <circle
              cx={CENTER}
              cy={CENTER}
              r={GEOFENCE_PX}
              className={
                insideGeofence
                  ? 'fill-emerald-500/10 stroke-emerald-500'
                  : 'fill-amber-500/10 stroke-amber-500'
              }
              strokeWidth="1.5"
              strokeDasharray="5 3"
            />
            <circle
              cx={CENTER}
              cy={CENTER}
              r={35}
              className="fill-none stroke-slate-200 dark:stroke-slate-800"
            />

            {/* Crosshairs */}
            <line
              x1={CENTER}
              y1={12}
              x2={CENTER}
              y2={VIEW - 12}
              className="stroke-slate-200 dark:stroke-slate-800"
            />
            <line
              x1={12}
              y1={CENTER}
              x2={VIEW - 12}
              y2={CENTER}
              className="stroke-slate-200 dark:stroke-slate-800"
            />

            {/* Compass directions */}
            <text x={CENTER} y={10} textAnchor="middle" className="fill-slate-400 text-[9px] font-semibold">
              N
            </text>
            <text x={CENTER} y={VIEW - 3} textAnchor="middle" className="fill-slate-400 text-[9px] font-semibold">
              S
            </text>
            <text x={VIEW - 6} y={CENTER + 3} textAnchor="middle" className="fill-slate-400 text-[9px] font-semibold">
              E
            </text>
            <text x={6} y={CENTER + 3} textAnchor="middle" className="fill-slate-400 text-[9px] font-semibold">
              W
            </text>

            {/* Line from center to simulated point */}
            <line
              x1={CENTER}
              y1={CENTER}
              x2={rawX}
              y2={rawY}
              className="stroke-slate-400 dark:stroke-slate-500"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />

            {/* Campus center marker */}
            <circle cx={CENTER} cy={CENTER} r={4.5} className="fill-sis" />

            {/* Simulated position pulse & marker */}
            <circle
              cx={rawX}
              cy={rawY}
              r={11}
              className={insideGeofence ? 'fill-emerald-500/25' : 'fill-amber-500/25'}
            />
            <circle
              cx={rawX}
              cy={rawY}
              r={5.5}
              className={
                insideGeofence
                  ? 'fill-lms stroke-white dark:stroke-slate-900'
                  : 'fill-amber-600 stroke-white dark:stroke-slate-900'
              }
              strokeWidth="1.5"
            />
          </svg>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sis" />
              Campus center
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  insideGeofence ? 'bg-lms' : 'bg-amber-600'
                }`}
              />
              Simulated point{clamped ? ' (edge clamped)' : ''}
            </span>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Decimal Coordinates
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">
              {lat.toFixed(6)}, {lng.toFixed(6)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              DMS Format
            </p>
            <p className="mt-1 font-mono text-xs text-slate-700 dark:text-slate-300">
              {formatDms(lat, true)} · {formatDms(lng, false)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-xs text-slate-500 dark:text-slate-400">Distance</p>
              <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                {formatDistance(distanceMeters)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-xs text-slate-500 dark:text-slate-400">Geofence Radius</p>
              <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                {radius} m
              </p>
            </div>
          </div>

          <a
            href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Inspect coordinates on OpenStreetMap
          </a>
        </div>
      </div>
    </div>
  )
}

export default function FacultyGps() {
  const { courses } = useFaculty()

  const [courseCode, setCourseCode] = useState(courses[0]?.code ?? 'CAMPUS')
  const [latInput, setLatInput] = useState(String(CAMPUS_CENTER.lat))
  const [lngInput, setLngInput] = useState(String(CAMPUS_CENTER.lng))
  const [radiusInput, setRadiusInput] = useState('250')
  const [errors, setErrors] = useState({})
  const [geoNotice, setGeoNotice] = useState('')
  const [activeCoords, setActiveCoords] = useState({
    lat: CAMPUS_CENTER.lat,
    lng: CAMPUS_CENTER.lng,
    radius: 250,
    courseCode: courses[0]?.code ?? 'CAMPUS',
  })
  const [history, setHistory] = useState(loadHistory)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    } catch {
      // Ignore storage error
    }
  }, [history])

  const distanceMeters = haversineMeters(
    activeCoords.lat,
    activeCoords.lng,
    CAMPUS_CENTER.lat,
    CAMPUS_CENTER.lng
  )
  const insideGeofence = distanceMeters <= activeCoords.radius

  function handleSimulate(e) {
    e.preventDefault()
    setGeoNotice('')
    const { errors: found, lat, lng, radius } = validateCoordinates(latInput, lngInput, radiusInput)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const next = { lat, lng, radius, courseCode }
    setActiveCoords(next)

    const dist = haversineMeters(lat, lng, CAMPUS_CENTER.lat, CAMPUS_CENTER.lng)
    const entry = {
      id: `gps-${Date.now()}`,
      courseCode,
      lat,
      lng,
      radius,
      distanceMeters: dist,
      inside: dist <= radius,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    }
    setHistory((prev) => [entry, ...prev].slice(0, 12))
  }

  function applyPreset(preset) {
    setErrors({})
    setGeoNotice('')
    setLatInput(String(preset.lat))
    setLngInput(String(preset.lng))
    const radius = Number(radiusInput) >= 10 ? Number(radiusInput) : 250
    setActiveCoords({ lat: preset.lat, lng: preset.lng, radius, courseCode })
  }

  function useBrowserLocation() {
    setGeoNotice('')
    if (!navigator.geolocation) {
      setGeoNotice('Browser geolocation is not supported in this environment.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6))
        const lng = Number(pos.coords.longitude.toFixed(6))
        setErrors({})
        setLatInput(String(lat))
        setLngInput(String(lng))
        const radius = Number(radiusInput) >= 10 ? Number(radiusInput) : 250
        setActiveCoords({ lat, lng, radius, courseCode })
        setGeoNotice('Loaded current device coordinates.')
      },
      () => {
        setGeoNotice('Location permission denied or unavailable. Enter coordinates manually or choose a preset.')
      },
      { timeout: 6000 }
    )
  }

  function handleReset() {
    setErrors({})
    setGeoNotice('')
    setLatInput(String(CAMPUS_CENTER.lat))
    setLngInput(String(CAMPUS_CENTER.lng))
    setRadiusInput('250')
    setActiveCoords({
      lat: CAMPUS_CENTER.lat,
      lng: CAMPUS_CENTER.lng,
      radius: 250,
      courseCode: courses[0]?.code ?? 'CAMPUS',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">GPS Simulator</h2>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Simulate latitude and longitude coordinates with range validation and campus geofence preview.
          </p>
        </div>
        <button type="button" onClick={useBrowserLocation} className={ghostBtn}>
          <Crosshair className="h-4 w-4 text-lms" />
          Use device GPS
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Simulated latitude"
          value={activeCoords.lat.toFixed(4)}
          hint={formatDms(activeCoords.lat, true)}
          platform="sis"
          icon={Compass}
        />
        <StatCard
          label="Simulated longitude"
          value={activeCoords.lng.toFixed(4)}
          hint={formatDms(activeCoords.lng, false)}
          platform="lms"
          icon={MapPin}
        />
        <StatCard
          label="Distance from campus"
          value={formatDistance(distanceMeters)}
          hint={insideGeofence ? 'Within geofence boundary' : 'Outside geofence boundary'}
          platform="admissions"
          icon={Navigation}
        />
      </div>

      {geoNotice && (
        <div
          role="status"
          className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800 ring-1 ring-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:ring-blue-800"
        >
          {geoNotice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <form
          onSubmit={handleSimulate}
          noValidate
          className="h-fit space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 lg:col-span-2"
        >
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            Coordinate parameters
          </h3>

          <FormField label="Target course / zone" htmlFor="gps-course">
            <select
              id="gps-course"
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              className={facultyInput()}
            >
              {courses.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
              <option value="CAMPUS">General Campus Zone</option>
            </select>
          </FormField>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormField
              label="Latitude (-90 to 90)"
              htmlFor="gps-lat"
              error={errors.lat}
            >
              <input
                id="gps-lat"
                type="text"
                inputMode="decimal"
                value={latInput}
                onChange={(e) => {
                  setLatInput(e.target.value)
                  if (errors.lat) setErrors({ ...errors, lat: undefined })
                }}
                placeholder="30.0275"
                className={facultyInput(errors.lat)}
              />
            </FormField>

            <FormField
              label="Longitude (-180 to 180)"
              htmlFor="gps-lng"
              error={errors.lng}
            >
              <input
                id="gps-lng"
                type="text"
                inputMode="decimal"
                value={lngInput}
                onChange={(e) => {
                  setLngInput(e.target.value)
                  if (errors.lng) setErrors({ ...errors, lng: undefined })
                }}
                placeholder="31.2089"
                className={facultyInput(errors.lng)}
              />
            </FormField>
          </div>

          <FormField
            label="Geofence radius (meters)"
            htmlFor="gps-radius"
            error={errors.radius}
            hint="Valid range: 10 m – 50,000 m"
          >
            <input
              id="gps-radius"
              type="number"
              min="10"
              max="50000"
              value={radiusInput}
              onChange={(e) => {
                setRadiusInput(e.target.value)
                if (errors.radius) setErrors({ ...errors, radius: undefined })
              }}
              className={facultyInput(errors.radius)}
            />
          </FormField>

          <div className="flex flex-wrap gap-2 pt-1">
            <button type="submit" className={`${facultyPrimaryBtn} flex-1`}>
              <Navigation className="h-4 w-4" />
              Simulate location
            </button>
            <button type="button" onClick={handleReset} className={ghostBtn} title="Reset coordinates">
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>

          <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Campus presets
            </p>
            <div className="grid grid-cols-2 gap-2">
              {CAMPUS_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left transition hover:border-lms hover:bg-emerald-50/60 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/40"
                >
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {preset.label}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {preset.note}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </form>

        <div className="space-y-6 lg:col-span-3">
          <LocationPreview
            lat={activeCoords.lat}
            lng={activeCoords.lng}
            radius={activeCoords.radius}
            distanceMeters={distanceMeters}
            insideGeofence={insideGeofence}
            courseLabel={activeCoords.courseCode}
          />

          <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-400" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Simulation checkpoints
                </h3>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className={`${iconBtn} inline-flex items-center gap-1 text-xs`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Submit coordinates to log a GPS simulation checkpoint.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Zone</th>
                      <th className="px-4 py-2.5 font-medium">Coordinates</th>
                      <th className="px-4 py-2.5 font-medium">Distance</th>
                      <th className="px-4 py-2.5 font-medium">Status</th>
                      <th className="px-4 py-2.5 text-right font-medium">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {history.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      >
                        <td className="px-4 py-2.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {item.courseCode}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                          {item.lat.toFixed(4)}, {item.lng.toFixed(4)}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">
                          {formatDistance(item.distanceMeters)}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                              item.inside
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800'
                                : 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800'
                            }`}
                          >
                            {item.inside ? 'Inside' : 'Outside'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right text-xs text-slate-500 dark:text-slate-400">
                          {item.timestamp}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
