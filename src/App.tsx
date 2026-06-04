import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Camera,
  CarFront,
  CheckCircle2,
  ChevronDown,
  Download,
  Filter,
  Gauge,
  GitBranch,
  Map,
  Pause,
  Play,
  Radar,
  Route,
  ShieldCheck,
  SlidersHorizontal,
  Timer,
  Zap,
} from 'lucide-react'
import './App.css'

type DriveEvent = {
  time: string
  type: 'Brake' | 'Lane' | 'Lead' | 'Accel' | 'Assist'
  severity: 'Low' | 'Medium' | 'High'
  note: string
  x: number
  y: number
}

type Trip = {
  id: string
  title: string
  car: string
  route: string
  date: string
  miles: number
  duration: string
  score: number
  openpilot: number
  interventions: number
  disengagements: number
  hardBrakes: number
  laneKeeps: number
  avgSpeed: number
  energy: number
  weather: string
  risk: number[]
  speed: number[]
  confidence: number[]
  events: DriveEvent[]
}

const trips: Trip[] = [
  {
    id: 'sf-280',
    title: 'I-280 Evening Commute',
    car: '2021 Toyota Corolla Hybrid',
    route: 'San Jose to San Francisco',
    date: 'Jun 4, 2026',
    miles: 42.8,
    duration: '54m',
    score: 94,
    openpilot: 89,
    interventions: 2,
    disengagements: 1,
    hardBrakes: 3,
    laneKeeps: 212,
    avgSpeed: 51,
    energy: 3.2,
    weather: 'Clear, dry pavement',
    risk: [22, 18, 21, 29, 46, 38, 31, 24, 19, 16, 20, 28],
    speed: [36, 42, 55, 61, 58, 47, 39, 46, 53, 57, 52, 44],
    confidence: [91, 93, 96, 94, 86, 89, 92, 95, 97, 96, 94, 92],
    events: [
      {
        time: '00:11:24',
        type: 'Lead',
        severity: 'Medium',
        note: 'Cut-in from right lane, planner expanded gap in 1.2s',
        x: 58,
        y: 32,
      },
      {
        time: '00:23:08',
        type: 'Brake',
        severity: 'High',
        note: 'Hard brake near stopped traffic at CA-92 merge',
        x: 70,
        y: 51,
      },
      {
        time: '00:37:42',
        type: 'Assist',
        severity: 'Low',
        note: 'Driver torque override during construction taper',
        x: 43,
        y: 68,
      },
    ],
  },
  {
    id: 'oak-580',
    title: 'Urban Stop-and-Go',
    car: '2020 Honda Civic',
    route: 'Oakland loop via I-580',
    date: 'Jun 2, 2026',
    miles: 18.6,
    duration: '41m',
    score: 87,
    openpilot: 74,
    interventions: 5,
    disengagements: 3,
    hardBrakes: 6,
    laneKeeps: 97,
    avgSpeed: 27,
    energy: 4.8,
    weather: 'Light rain',
    risk: [28, 35, 43, 52, 58, 61, 49, 46, 39, 41, 36, 32],
    speed: [18, 24, 31, 28, 22, 19, 25, 34, 38, 30, 26, 23],
    confidence: [82, 81, 78, 74, 71, 76, 80, 83, 86, 85, 84, 82],
    events: [
      {
        time: '00:07:36',
        type: 'Lane',
        severity: 'Medium',
        note: 'Lane line confidence dipped under overpass glare',
        x: 34,
        y: 30,
      },
      {
        time: '00:19:13',
        type: 'Brake',
        severity: 'High',
        note: 'Lead vehicle stopped at stale yellow',
        x: 55,
        y: 52,
      },
      {
        time: '00:28:50',
        type: 'Accel',
        severity: 'Medium',
        note: 'High jerk leaving a congested ramp meter',
        x: 67,
        y: 66,
      },
    ],
  },
  {
    id: 'sc-17',
    title: 'Mountain Highway Validation',
    car: '2022 Hyundai Ioniq 5',
    route: 'Santa Cruz Hwy 17',
    date: 'May 31, 2026',
    miles: 31.4,
    duration: '48m',
    score: 91,
    openpilot: 81,
    interventions: 4,
    disengagements: 2,
    hardBrakes: 2,
    laneKeeps: 183,
    avgSpeed: 43,
    energy: 3.9,
    weather: 'Fog patches',
    risk: [31, 42, 49, 54, 47, 39, 33, 36, 44, 51, 43, 34],
    speed: [34, 39, 45, 49, 44, 37, 41, 46, 50, 48, 42, 36],
    confidence: [88, 85, 82, 80, 84, 89, 91, 90, 86, 83, 87, 90],
    events: [
      {
        time: '00:12:02',
        type: 'Lane',
        severity: 'High',
        note: 'Right lane edge occluded by fog and tight curvature',
        x: 28,
        y: 57,
      },
      {
        time: '00:26:44',
        type: 'Assist',
        severity: 'Medium',
        note: 'Manual assist through sharp downhill curve',
        x: 52,
        y: 38,
      },
      {
        time: '00:39:19',
        type: 'Lead',
        severity: 'Low',
        note: 'Stable lead tracking after motorcycle pass',
        x: 75,
        y: 63,
      },
    ],
  },
]

const tabs = ['Overview', 'Safety', 'Model QA'] as const
type Tab = (typeof tabs)[number]
type EventType = DriveEvent['type']
type EventFilter = 'All' | EventType

const eventFilters: EventFilter[] = ['All', 'Brake', 'Lane', 'Lead', 'Accel', 'Assist']
const replayPoints = [
  { x: 8, y: 69 },
  { x: 18, y: 60 },
  { x: 25, y: 33 },
  { x: 40, y: 32 },
  { x: 53, y: 69 },
  { x: 66, y: 56 },
  { x: 78, y: 41 },
  { x: 91, y: 30 },
]

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function Sparkline({
  values,
  color,
  label,
}: {
  values: number[]
  color: string
  label: string
}) {
  const max = Math.max(...values)
  const min = Math.min(...values)
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100
      const y = 42 - ((value - min) / Math.max(max - min, 1)) * 34
      return `${x},${y}`
    })
    .join(' ')

  return (
    <svg className="sparkline" viewBox="0 0 100 48" role="img" aria-label={label}>
      <polyline className="sparkline-grid" points="0,42 100,42" />
      <polyline fill="none" stroke={color} strokeWidth="3" points={points} />
    </svg>
  )
}

function ScoreRing({ value }: { value: number }) {
  const circumference = 2 * Math.PI * 42
  const offset = circumference - (value / 100) * circumference

  return (
    <div className="score-ring" aria-label={`Drive score ${value}`}>
      <svg viewBox="0 0 100 100" role="img">
        <circle className="ring-track" cx="50" cy="50" r="42" />
        <circle
          className="ring-value"
          cx="50"
          cy="50"
          r="42"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div>
        <strong>{value}</strong>
        <span>score</span>
      </div>
    </div>
  )
}

function App() {
  const [selectedTripId, setSelectedTripId] = useState(trips[0].id)
  const [tab, setTab] = useState<Tab>('Overview')
  const [assistEnabled, setAssistEnabled] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [replayIndex, setReplayIndex] = useState(0)
  const [eventFilter, setEventFilter] = useState<EventFilter>('All')
  const selectedTrip = trips.find((trip) => trip.id === selectedTripId) ?? trips[0]

  const fleetSummary = useMemo(() => {
    const miles = trips.reduce((sum, trip) => sum + trip.miles, 0)
    const openpilot = Math.round(average(trips.map((trip) => trip.openpilot)))
    const score = Math.round(average(trips.map((trip) => trip.score)))
    const interventions = trips.reduce((sum, trip) => sum + trip.interventions, 0)
    return { miles, openpilot, score, interventions }
  }, [])

  const highestRisk = Math.max(...selectedTrip.risk)
  const frameCount = selectedTrip.speed.length
  const currentIndex = Math.min(replayIndex, frameCount - 1)
  const currentSpeed = selectedTrip.speed[currentIndex]
  const currentRisk = selectedTrip.risk[currentIndex]
  const currentConfidence = selectedTrip.confidence[currentIndex]
  const routePoint =
    replayPoints[Math.round((currentIndex / (frameCount - 1)) * (replayPoints.length - 1))]
  const replayMinute = Math.round((currentIndex / (frameCount - 1)) * Number(selectedTrip.duration.replace('m', '')))
  const filteredEvents = selectedTrip.events.filter(
    (event) => eventFilter === 'All' || event.type === eventFilter,
  )
  const activeEvent = selectedTrip.events.reduce<DriveEvent | undefined>((closest, event) => {
    const eventDistance = Math.abs(event.x - routePoint.x) + Math.abs(event.y - routePoint.y)
    const closestDistance = closest
      ? Math.abs(closest.x - routePoint.x) + Math.abs(closest.y - routePoint.y)
      : Number.POSITIVE_INFINITY
    return eventDistance < closestDistance ? event : closest
  }, undefined)
  const clipQueue = selectedTrip.events
    .map((event) => ({
      ...event,
      priority:
        event.severity === 'High'
          ? 'Send to labeling'
          : event.severity === 'Medium'
            ? 'Needs reviewer'
            : 'Keep as baseline',
      confidenceDrop: Math.max(0, 94 - currentConfidence + (event.severity === 'High' ? 7 : 2)),
    }))
    .sort((a, b) => b.confidenceDrop - a.confidenceDrop)

  useEffect(() => {
    if (!isPlaying) return undefined

    const timer = window.setInterval(() => {
      setReplayIndex((index) => (index + 1) % frameCount)
    }, 900)

    return () => window.clearInterval(timer)
  }, [frameCount, isPlaying])

  const eventTone = {
    Low: 'event-low',
    Medium: 'event-medium',
    High: 'event-high',
  }

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Dashboard navigation">
        <div className="brand">
          <div className="brand-mark">
            <CarFront size={22} aria-hidden="true" />
          </div>
          <div>
            <strong>DriveLens</strong>
          </div>
        </div>

        <nav className="nav-list" aria-label="Primary">
          <a className="active" href="#overview">
            <BarChart3 size={18} aria-hidden="true" />
            <span>Overview</span>
          </a>
          <a href="#events">
            <AlertTriangle size={18} aria-hidden="true" />
            <span>Events</span>
          </a>
          <a href="#route">
            <Route size={18} aria-hidden="true" />
            <span>Route QA</span>
          </a>
          <a href="#model">
            <GitBranch size={18} aria-hidden="true" />
            <span>Model notes</span>
          </a>
        </nav>

        <div className="submission-card">
          <span>Review workflow</span>
          <p>
            Turns raw drives into reviewable safety, comfort, and autonomy
            signals for faster iteration.
          </p>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <span className="eyebrow">Driving analytics dashboard</span>
            <h1>Openpilot drive review console</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button" type="button" aria-label="Tune filters">
              <SlidersHorizontal size={18} aria-hidden="true" />
            </button>
            <button className="icon-button" type="button" aria-label="Export report">
              <Download size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        <section className="control-strip" id="overview" aria-label="Drive controls">
          <label className="select-wrap">
            <span>Drive</span>
            <select
              value={selectedTripId}
              onChange={(event) => {
                setSelectedTripId(event.target.value)
                setReplayIndex(0)
                setIsPlaying(false)
                setEventFilter('All')
              }}
            >
              {trips.map((trip) => (
                <option key={trip.id} value={trip.id}>
                  {trip.title}
                </option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>

          <div className="segmented" role="tablist" aria-label="Dashboard view">
            {tabs.map((item) => (
              <button
                key={item}
                className={tab === item ? 'selected' : ''}
                type="button"
                role="tab"
                aria-selected={tab === item}
                onClick={() => setTab(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <label className="toggle">
            <input
              type="checkbox"
              checked={assistEnabled}
              onChange={(event) => setAssistEnabled(event.target.checked)}
            />
            <span aria-hidden="true">{assistEnabled ? <Play size={14} /> : <Pause size={14} />}</span>
            Assist overlay
          </label>
        </section>

        <section className="replay-panel" aria-label="Trip replay controls">
          <button
            className="replay-button"
            type="button"
            onClick={() => setIsPlaying((playing) => !playing)}
            aria-label={isPlaying ? 'Pause trip replay' : 'Play trip replay'}
          >
            {isPlaying ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          </button>
          <div className="timeline">
            <div className="timeline-head">
              <strong>Trip replay</strong>
              <span>
                {String(replayMinute).padStart(2, '0')}m / {selectedTrip.duration}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={frameCount - 1}
              value={currentIndex}
              onChange={(event) => {
                setReplayIndex(Number(event.target.value))
                setIsPlaying(false)
              }}
              aria-label="Trip replay timeline"
            />
          </div>
          <div className="live-telemetry">
            <div>
              <span>Speed</span>
              <strong>{currentSpeed} mph</strong>
            </div>
            <div>
              <span>Risk</span>
              <strong>{currentRisk}</strong>
            </div>
            <div>
              <span>Confidence</span>
              <strong>{currentConfidence}%</strong>
            </div>
          </div>
        </section>

        <section className="metric-grid" aria-label="Fleet summary">
          <article className="metric-card score-card">
            <ScoreRing value={selectedTrip.score} />
            <div>
              <span>Selected drive</span>
              <strong>{selectedTrip.route}</strong>
              <small>
                {selectedTrip.date} · {selectedTrip.car}
              </small>
            </div>
          </article>
          <article className="metric-card">
            <Gauge size={19} aria-hidden="true" />
            <span>Avg speed</span>
            <strong>{selectedTrip.avgSpeed} mph</strong>
            <small>{selectedTrip.miles} mi over {selectedTrip.duration}</small>
          </article>
          <article className="metric-card">
            <ShieldCheck size={19} aria-hidden="true" />
            <span>Openpilot time</span>
            <strong>{selectedTrip.openpilot}%</strong>
            <small>{selectedTrip.disengagements} disengagements</small>
          </article>
          <article className="metric-card">
            <AlertTriangle size={19} aria-hidden="true" />
            <span>Interventions</span>
            <strong>{selectedTrip.interventions}</strong>
            <small>{selectedTrip.hardBrakes} hard brakes flagged</small>
          </article>
        </section>

        <section className="main-grid">
          <article className="panel route-panel" id="route">
            <div className="panel-header">
              <div>
                <span className="eyebrow">Route intelligence</span>
                <h2>{selectedTrip.title}</h2>
              </div>
              <span className="status-pill">
                <CheckCircle2 size={15} aria-hidden="true" />
                {selectedTrip.weather}
              </span>
            </div>

            <div className="map-visual" aria-label="Route map with event markers">
              <svg viewBox="0 0 680 360" role="img">
                <defs>
                  <pattern id="street-grid" width="42" height="42" patternUnits="userSpaceOnUse">
                    <path d="M 42 0 L 0 0 0 42" fill="none" stroke="rgba(17, 24, 39, .08)" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="680" height="360" rx="18" fill="url(#street-grid)" />
                <path className="arterial secondary" d="M40 285 C150 230 230 275 330 200 S520 88 636 124" />
                <path className="arterial" d="M48 244 C142 208 166 96 270 112 S390 258 494 198 S590 82 636 104" />
                <path className="route-line" d="M56 247 C145 214 170 103 270 116 S387 257 491 201 S586 91 626 107" />
                {assistEnabled && (
                  <path className="assist-line" d="M61 250 C149 219 174 109 270 121 S383 250 486 196 S580 96 621 112" />
                )}
                {selectedTrip.events.map((event) => (
                  <g key={`${event.time}-${event.type}`} className="event-marker">
                    <circle cx={(event.x / 100) * 680} cy={(event.y / 100) * 360} r="12" />
                    <circle cx={(event.x / 100) * 680} cy={(event.y / 100) * 360} r="4" />
                  </g>
                ))}
                <g className="replay-marker">
                  <circle cx={(routePoint.x / 100) * 680} cy={(routePoint.y / 100) * 360} r="16" />
                  <circle cx={(routePoint.x / 100) * 680} cy={(routePoint.y / 100) * 360} r="6" />
                </g>
              </svg>
              <div className="map-readout">
                <div>
                  <span>Current risk</span>
                  <strong>{currentRisk}</strong>
                </div>
                <div>
                  <span>Nearest event</span>
                  <strong>{activeEvent?.type ?? 'None'}</strong>
                </div>
                <div>
                  <span>Peak risk</span>
                  <strong>{highestRisk}</strong>
                </div>
              </div>
            </div>
          </article>

          <aside className="panel insights-panel" id="events">
            <div className="panel-header tight">
              <div>
                <span className="eyebrow">Event timeline</span>
                <h2>Review queue</h2>
              </div>
              <Radar size={20} aria-hidden="true" />
            </div>
            <div className="filter-row" aria-label="Event filters">
              <Filter size={16} aria-hidden="true" />
              {eventFilters.map((filter) => (
                <button
                  key={filter}
                  className={eventFilter === filter ? 'selected' : ''}
                  type="button"
                  onClick={() => setEventFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
            <div className="event-list">
              {filteredEvents.map((event) => (
                <article className="event-row" key={`${event.time}-${event.note}`}>
                  <div className={`event-dot ${eventTone[event.severity]}`} />
                  <div>
                    <div className="event-title">
                      <strong>{event.type}</strong>
                      <span>{event.time}</span>
                    </div>
                    <p>{event.note}</p>
                  </div>
                </article>
              ))}
            </div>
          </aside>
        </section>

        <section className="analytics-grid">
          <article className="panel">
            <div className="panel-header tight">
              <div>
                <span className="eyebrow">Signal quality</span>
                <h2>Speed, risk, confidence</h2>
              </div>
              <Activity size={20} aria-hidden="true" />
            </div>
            <div className="chart-stack">
              <div>
                <div className="chart-label">
                  <span>Speed profile</span>
                  <strong>{Math.round(average(selectedTrip.speed))} mph</strong>
                </div>
                <Sparkline values={selectedTrip.speed} color="#1c7c7d" label="Speed profile" />
              </div>
              <div>
                <div className="chart-label">
                  <span>Risk score</span>
                  <strong>{Math.round(average(selectedTrip.risk))}</strong>
                </div>
                <Sparkline values={selectedTrip.risk} color="#d05735" label="Risk score" />
              </div>
              <div>
                <div className="chart-label">
                  <span>Model confidence</span>
                  <strong>{Math.round(average(selectedTrip.confidence))}%</strong>
                </div>
                <Sparkline values={selectedTrip.confidence} color="#5d6fbd" label="Model confidence" />
              </div>
            </div>
          </article>

          <article className="panel" id="model">
            <div className="panel-header tight">
              <div>
                <span className="eyebrow">Model QA</span>
                <h2>{tab} notes</h2>
              </div>
              <Camera size={20} aria-hidden="true" />
            </div>
            <div className="qa-list">
              <div>
                <Zap size={17} aria-hidden="true" />
                <p>
                  Prioritize segments where risk spikes while confidence drops;
                  those clips become immediate labeling candidates.
                </p>
              </div>
              <div>
                <Map size={17} aria-hidden="true" />
                <p>
                  Compare assist overlay against actual route to expose torque
                  overrides, lane uncertainty, and disengagement clusters.
                </p>
              </div>
              <div>
                <Timer size={17} aria-hidden="true" />
                <p>
                  Summary metrics are computed from drive arrays, making the
                  dashboard ready for real comma route exports.
                </p>
              </div>
            </div>
          </article>

          <article className="panel fleet-panel">
            <div className="panel-header tight">
              <div>
                <span className="eyebrow">Portfolio</span>
                <h2>All drives</h2>
              </div>
              <strong>{fleetSummary.score}</strong>
            </div>
            <div className="fleet-bars">
              <div>
                <span>Miles reviewed</span>
                <strong>{fleetSummary.miles.toFixed(1)}</strong>
              </div>
              <div>
                <span>Openpilot coverage</span>
                <strong>{fleetSummary.openpilot}%</strong>
              </div>
              <div>
                <span>Total interventions</span>
                <strong>{fleetSummary.interventions}</strong>
              </div>
            </div>
          </article>
        </section>

        <section className="panel clip-panel" aria-label="Clip review queue">
          <div className="panel-header tight">
            <div>
              <span className="eyebrow">Clip review queue</span>
              <h2>Flagged moments ready for model QA</h2>
            </div>
            <span className="status-pill">
              <Camera size={15} aria-hidden="true" />
              {clipQueue.length} clips
            </span>
          </div>
          <div className="clip-table" role="table" aria-label="Flagged drive clips">
            <div className="clip-row clip-head" role="row">
              <span>Timestamp</span>
              <span>Trigger</span>
              <span>Severity</span>
              <span>Reviewer action</span>
              <span>Confidence gap</span>
            </div>
            {clipQueue.map((clip) => (
              <div className="clip-row" role="row" key={`${clip.time}-${clip.priority}`}>
                <strong>{clip.time}</strong>
                <span>{clip.type}</span>
                <span className={eventTone[clip.severity]}>{clip.severity}</span>
                <span>{clip.priority}</span>
                <strong>{clip.confidenceDrop} pts</strong>
              </div>
            ))}
          </div>
        </section>

        <footer className="app-footer">
          <span>© 2026 Prudhvi Nadh Yanamadala & DriveLens. All rights reserved.</span>
          <span>Driving analytics dashboard</span>
        </footer>
      </section>
    </main>
  )
}

export default App
