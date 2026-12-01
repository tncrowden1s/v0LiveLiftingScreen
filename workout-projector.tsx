"use client"

import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react"

type LiftSet = { reps: number; percent?: number }
type TimerPhase = "work" | "change" | "pause" | "complete"
type TimerState = { phase: TimerPhase; remaining: number; running: boolean; currentSet: number; currentRotation: number }
type Station = { name: string; sets: LiftSet[]; completedSets: boolean[] }
type WorkoutScreen = { id: number; title: string; workSeconds: number; changeSeconds: number; stations: Station[]; timer: TimerState }
type Catalog = Record<string, LiftSet[]>
type ProjectorSnapshot = { screen: WorkoutScreen; colors: string[]; screenIndex: number; screenCount: number; pauseEnabled: boolean; pauseSeconds: number; totalSeconds: number; remainingSeconds: number }

const MAX_BOXES = 8
const boxPalette = [
  "var(--green)", "var(--blue)", "var(--amber)", "var(--purple)",
  "#f87171", "#a3e635", "#f472b6", "#e2e8f0",
]

function boxColor(index: number) {
  return boxPalette[index % boxPalette.length]
}

function boxLabel(index: number) {
  return `BOX ${index + 1}`
}

function isSupport(name: string) {
  return name === "Rest" || name === "Spotter"
}

function buildScreenColors(screens: WorkoutScreen[]) {
  return screens.map((screen) => screen.stations.map((_, index) => boxColor(index)))
}

type LiftUse = { screen: number; box: number }

function buildLiftUsage(screens: WorkoutScreen[]) {
  const usage = new Map<string, LiftUse[]>()
  screens.forEach((screen, screenIndex) => {
    screen.stations.forEach((station, boxIndex) => {
      const list = usage.get(station.name) ?? []
      list.push({ screen: screenIndex + 1, box: boxIndex })
      usage.set(station.name, list)
    })
  })
  return usage
}

function colorStyle(color: string) {
  return { "--tile-color": color } as CSSProperties
}
const initialCatalog: Catalog = {
  "Push Press": [{ reps: 5, percent: 75 }, { reps: 5, percent: 81 }, { reps: 5, percent: 87 }],
  "Weighted Arm Swings": [{ reps: 30 }, { reps: 30 }, { reps: 30 }],
  "Hang Clean": [{ reps: 4, percent: 75 }, { reps: 4, percent: 80 }, { reps: 4, percent: 85 }],
  "Barbell Jump Squats": [{ reps: 4 }, { reps: 4 }, { reps: 4 }],
  "Bench Press": [{ reps: 6, percent: 73 }, { reps: 6, percent: 79 }, { reps: 6, percent: 85 }],
  "Pull Ups": [{ reps: 8 }, { reps: 8 }, { reps: 8 }],
  "Hanging Leg Raises": [{ reps: 10 }, { reps: 10 }, { reps: 10 }],
  "Exercise 1": [{ reps: 5 }, { reps: 5 }, { reps: 5 }],
  "Superset Move": [{ reps: 10 }, { reps: 10 }, { reps: 10 }],
  "Exercise 3": [{ reps: 10 }, { reps: 10 }, { reps: 10 }],
  "Exercise 4": [{ reps: 10 }, { reps: 10 }, { reps: 10 }],
}

const defaultImport = `Title: Offseason Phase 2 · Day 1 Lift
Work: 70
Change: 5
Push Press: 5@75, 5@81, 5@87
Weighted Arm Swings: 3x30
Hang Clean: 4@75, 4@80, 4@85
Barbell Jump Squats: 3x4
Bench Press: 6@73, 6@79, 6@85
Pull Ups: 3x8
Hanging Leg Raises: 3x10`

function cloneSets(sets: LiftSet[]) {
  return sets.map((set) => ({ ...set }))
}

function createTimer(workSeconds = 70): TimerState {
  return { phase: "work", remaining: workSeconds, running: false, currentSet: 1, currentRotation: 1 }
}

function createStation(name: string, catalog: Catalog): Station {
  const sets = name === "Rest" || name === "Spotter" ? [] : cloneSets(catalog[name] ?? [{ reps: 10 }, { reps: 10 }, { reps: 10 }])
  return { name, sets, completedSets: sets.map(() => false) }
}

function createScreen(id: number, title: string, names: string[], catalog: Catalog, workSeconds = 70, changeSeconds = 5): WorkoutScreen {
  return {
    id,
    title,
    workSeconds,
    changeSeconds,
    stations: names.map((name) => createStation(name, catalog)),
    timer: createTimer(workSeconds),
  }
}

function initialScreens(catalog: Catalog): WorkoutScreen[] {
  return [
    createScreen(1, "Push Press / Weighted Arm Swings", ["Push Press", "Weighted Arm Swings", "Rest", "Spotter"], catalog),
    createScreen(2, "Exercise 1 / Superset Move / Exercise 3 / Exercise 4", ["Exercise 1", "Superset Move", "Exercise 3", "Exercise 4"], catalog),
    createScreen(3, "Hang Clean / Hang Clean / Barbell Jump Squats", ["Hang Clean", "Hang Clean", "Barbell Jump Squats", "Spotter"], catalog),
    createScreen(4, "Bench Press / Pull Ups", ["Bench Press", "Rest", "Pull Ups", "Spotter"], catalog),
    createScreen(5, "Hanging Leg Raises / Weighted Arm Swings", ["Hanging Leg Raises", "Weighted Arm Swings", "Rest", "Spotter"], catalog),
  ]
}

function getSetCount(screen: WorkoutScreen) {
  return Math.max(1, ...screen.stations.map((station) => station.sets.length))
}

function formatTime(totalSeconds: number) {
  const safe = Math.max(0, Math.ceil(totalSeconds))
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`
}

function formatDuration(totalSeconds: number) {
  const safe = Math.max(0, Math.ceil(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60
  return hours > 0 ? `${hours}h ${String(minutes).padStart(2, "0")}m` : `${minutes}m ${String(seconds).padStart(2, "0")}s`
}

function screenDuration(screen: WorkoutScreen) {
  return getSetCount(screen) * screen.stations.length * (screen.workSeconds + screen.changeSeconds)
}

function screenRemaining(screen: WorkoutScreen) {
  const timer = screen.timer
  if (timer.phase === "complete") return 0
  if (timer.phase === "pause") return timer.remaining
  const rotationsPerSet = screen.stations.length
  const allWorkIntervals = getSetCount(screen) * rotationsPerSet
  const completedIntervals = (timer.currentSet - 1) * rotationsPerSet + timer.currentRotation - 1
  const intervalsAfterCurrent = Math.max(0, allWorkIntervals - completedIntervals - 1)
  if (timer.phase === "work") return timer.remaining + screen.changeSeconds + intervalsAfterCurrent * (screen.workSeconds + screen.changeSeconds)
  return timer.remaining + intervalsAfterCurrent * (screen.workSeconds + screen.changeSeconds)
}

function estimateTotal(screens: WorkoutScreen[], pauseEnabled: boolean, pauseSeconds: number) {
  return screens.reduce((sum, screen) => sum + screenDuration(screen), 0) + (pauseEnabled ? Math.max(0, screens.length - 1) * pauseSeconds : 0)
}

function estimateRemaining(screens: WorkoutScreen[], activeIndex: number, pauseEnabled: boolean, pauseSeconds: number) {
  const pending = screens.slice(activeIndex)
  if (!pending.length) return 0
  const current = screenRemaining(pending[0])
  const future = pending.slice(1).reduce((sum, screen) => sum + screenDuration(screen), 0)
  const pauses = pauseEnabled ? Math.max(0, pending.length - 1) * pauseSeconds : 0
  return current + future + pauses
}

function phaseLabel(phase: TimerPhase) {
  if (phase === "change") return "WEIGHT CHANGE"
  if (phase === "pause") return "NEXT SCREEN"
  if (phase === "complete") return "SCREEN COMPLETE"
  return "WORK"
}

function readImport(text: string, previous: Catalog) {
  const catalog = { ...previous }
  let title: string | undefined
  let workSeconds: number | undefined
  let changeSeconds: number | undefined
  let importedCount = 0

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    const [rawName, ...rest] = line.split(":")
    const name = rawName.trim()
    const value = rest.join(":").trim()
    if (/^title$/i.test(name)) { title = value; continue }
    if (/^work$/i.test(name)) { const parsed = Number.parseInt(value, 10); if (Number.isFinite(parsed)) workSeconds = Math.max(5, Math.min(300, parsed)); continue }
    if (/^change$/i.test(name)) { const parsed = Number.parseInt(value, 10); if (Number.isFinite(parsed)) changeSeconds = Math.max(3, Math.min(60, parsed)); continue }
    if (!rest.length || !name || /^(sets?|reps?|percent|intensity)$/i.test(name)) continue

    const sets: LiftSet[] = []
    const percentMatches = [...value.matchAll(/(\d+)\s*@\s*(\d+(?:\.\d+)?)\s*%?/g)]
    if (percentMatches.length) {
      for (const match of percentMatches) sets.push({ reps: Number(match[1]), percent: Number(match[2]) })
    } else {
      const volumeMatch = value.match(/(\d+)\s*[x×]\s*(\d+)/i)
      if (volumeMatch) {
        const numberOfSets = Math.max(1, Math.min(12, Number(volumeMatch[1])))
        const reps = Math.max(1, Number(volumeMatch[2]))
        for (let index = 0; index < numberOfSets; index += 1) sets.push({ reps })
      } else {
        const repsMatch = value.match(/(\d+)\s*(?:reps?)?/i)
        if (repsMatch) sets.push({ reps: Math.max(1, Number(repsMatch[1])) })
      }
    }
    catalog[name] = sets.length ? sets : cloneSets(catalog[name] ?? [{ reps: 10 }, { reps: 10 }, { reps: 10 }])
    importedCount += 1
  }

  return { catalog, title, workSeconds, changeSeconds, importedCount }
}

let audioContext: AudioContext | null = null
function primeBuzzer() {
  if (typeof window === "undefined" || !("AudioContext" in window)) return
  try {
    audioContext ??= new AudioContext()
    if (audioContext.state === "suspended") void audioContext.resume()
  } catch {
    audioContext = null
  }
}

function playBuzzer() {
  primeBuzzer()
  if (!audioContext) return
  try {
    const context = audioContext
    const now = context.currentTime
    const master = context.createGain()
    master.gain.setValueAtTime(0.0001, now)
    master.gain.exponentialRampToValueAtTime(0.82, now + 0.025)
    master.gain.setValueAtTime(0.82, now + 0.52)
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.92)
    master.connect(context.destination)
    for (const frequency of [152, 160, 304]) {
      const oscillator = context.createOscillator()
      const tone = context.createGain()
      oscillator.type = "square"
      oscillator.frequency.setValueAtTime(frequency, now)
      tone.gain.setValueAtTime(frequency === 304 ? 0.18 : 0.35, now)
      oscillator.connect(tone)
      tone.connect(master)
      oscillator.start(now)
      oscillator.stop(now + 0.94)
    }
  } catch {
    // Audio is optional; timers continue if a browser blocks sound output.
  }
}

function StationTile({
  station,
  index,
  color,
  timer,
  editable,
  onToggleSet,
}: {
  station: Station
  index: number
  color: string
  timer: TimerState
  editable: boolean
  onToggleSet?: (setIndex: number) => void
}) {
  const label = boxLabel(index)
  const exercise = !isSupport(station.name)
  return (
    <article style={colorStyle(color)} className={`projection-tile ${timer.currentRotation === index + 1 && timer.phase !== "complete" ? "tile-current" : ""}`}>
      <span className="tile-position">{label}</span>
      <h2>{station.name}</h2>
      {exercise ? (
        <div className="tile-sets" aria-label={`${station.name} sets`}>
          {station.sets.map((set, setIndex) => {
            const current = timer.currentSet === setIndex + 1
            const done = station.completedSets[setIndex]
            const contents = <><small>SET {setIndex + 1}</small><b>{set.reps} Reps</b>{set.percent !== undefined ? <em>{set.percent}% 1RM</em> : null}</>
            return editable ? (
              <button type="button" className={`tile-set ${current ? "tile-set-current" : ""} ${done ? "tile-set-done" : ""}`} key={`${station.name}-${setIndex}`} onClick={() => onToggleSet?.(setIndex)} aria-pressed={done} aria-label={`${station.name}, set ${setIndex + 1}, ${set.reps} reps${set.percent !== undefined ? ` at ${set.percent}%` : ""}, ${done ? "complete" : "not complete"}`}>
                {contents}
              </button>
            ) : <div className={`tile-set ${current ? "tile-set-current" : ""} ${done ? "tile-set-done" : ""}`} key={`${station.name}-${setIndex}`}>{contents}</div>
          })}
        </div>
      ) : <div className="tile-rest-label">{station.name === "Rest" ? "REST & RESET" : "SPOT YOUR PARTNER"}</div>}
    </article>
  )
}

function ProjectionCanvas({
  screen,
  colors,
  screenIndex,
  screenCount,
  pauseEnabled,
  pauseSeconds,
  totalSeconds,
  remainingSeconds,
  editable,
  onToggleSet,
  compact = false,
}: {
  screen: WorkoutScreen
  colors: string[]
  screenIndex: number
  screenCount: number
  pauseEnabled: boolean
  pauseSeconds: number
  totalSeconds: number
  remainingSeconds: number
  editable: boolean
  onToggleSet?: (stationIndex: number, setIndex: number) => void
  compact?: boolean
}) {
  const timer = screen.timer
  const nextTitle = screenIndex < screenCount - 1 ? "NEXT SCREEN" : "WORKOUT COMPLETE"
  return (
    <div className={`projection-canvas ${compact ? "projection-fullscreen" : ""}`}>
      <div className={`projection-grid projection-grid-count-${screen.stations.length}`}>
        {screen.stations.map((station, index) => <StationTile key={`${screen.id}-${index}`} station={station} index={index} color={colors[index] ?? boxColor(index)} timer={timer} editable={editable} onToggleSet={(setIndex) => onToggleSet?.(index, setIndex)} />)}
      </div>
      <div className={`timer-orb orb-${timer.phase}`} aria-live="off">
        <span className="orb-context">SCREEN {screenIndex + 1}/{screenCount} · SET {timer.currentSet} · STATION {timer.currentRotation}/{screen.stations.length}</span>
        <strong>{formatTime(timer.remaining)}</strong>
        <span className="orb-status">{timer.phase === "complete" && screenIndex === screenCount - 1 ? "WORKOUT COMPLETE" : phaseLabel(timer.phase)}{timer.running ? " · LIVE" : " · PAUSED"}</span>
        {timer.phase === "pause" ? <span className="orb-next">{pauseEnabled ? `${nextTitle} IN ${timer.remaining}s` : nextTitle}</span> : null}
      </div>
      <div className="estimate-strip"><span>EST. TOTAL <b>{formatDuration(totalSeconds)}</b></span><i /><span>TIME REMAINING <b>{formatDuration(remainingSeconds)}</b></span></div>
    </div>
  )
}

function BoxCountStepper({ count, onChange, label }: { count: number; onChange: (count: number) => void; label: string }) {
  return (
    <div className="box-stepper" role="group" aria-label={label}>
      <span>Boxes on screen</span>
      <button type="button" onClick={() => onChange(count - 1)} disabled={count <= 1} aria-label="Remove a box">−</button>
      <output aria-live="polite">{count}</output>
      <button type="button" onClick={() => onChange(count + 1)} disabled={count >= MAX_BOXES} aria-label="Add a box">+</button>
    </div>
  )
}

function UsageChips({ uses, screenNumber }: { uses: LiftUse[]; screenNumber: number }) {
  if (!uses.length) return <small>Not used yet</small>
  return (
    <span className="usage-chips">
      {uses.map((use) => <i key={`${use.screen}-${use.box}`} style={colorStyle(boxColor(use.box))} className={use.screen === screenNumber ? "usage-chip-here" : undefined}>S{use.screen}·B{use.box + 1}</i>)}
    </span>
  )
}

function LiftPickerDialog({
  stations,
  position,
  liftNames,
  usage,
  screenNumber,
  onChoose,
  onJump,
  onReview,
  onClose,
}: {
  stations: Station[]
  position: number | null
  liftNames: string[]
  usage: Map<string, LiftUse[]>
  screenNumber: number
  onChoose: (name: string) => void
  onJump: (index: number) => void
  onReview: () => void
  onClose: () => void
}) {
  if (position === null || !stations[position]) return null
  const station = stations[position]
  const choices = [...liftNames, "Rest", "Spotter"]
  const isLast = position === stations.length - 1
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="set-editor lift-picker" role="dialog" aria-modal="true" aria-labelledby="lift-picker-title" style={colorStyle(boxColor(position))}>
        <div className="editor-heading"><div><span className="kicker builder-kicker">BUILD SCREEN {screenNumber} · BOX {position + 1} OF {stations.length}</span><h2 id="lift-picker-title">Pick a lift for Box {position + 1}</h2><p>{isLast ? "Last box — choosing a lift opens the screen review." : `Choosing a lift moves you to Box ${position + 2}.`}</p></div><button type="button" className="close-button" onClick={onClose} aria-label="Close screen builder">×</button></div>
        <ol className="builder-progress" aria-label="Boxes on this screen">
          {stations.map((item, index) => <li key={index}>
            <button type="button" style={colorStyle(boxColor(index))} className={index === position ? "builder-step-current" : undefined} aria-current={index === position ? "step" : undefined} onClick={() => onJump(index)}>
              <b>{index + 1}</b><span>{item.name}</span>
            </button>
          </li>)}
        </ol>
        <p className="lift-usage-summary">Lift list · chips show where each lift is already programmed (S = screen, B = box)</p>
        <div className="lift-choice-grid">
          {choices.map((name) => {
            const uses = usage.get(name) ?? []
            const support = isSupport(name)
            const selected = station.name === name
            const detail = support ? (name === "Rest" ? "Recovery station" : "Partner support") : uses.length ? `Used ${uses.length} time${uses.length === 1 ? "" : "s"}: ${uses.map((use) => `screen ${use.screen} box ${use.box + 1}`).join(", ")}` : "Not used yet"
            return <button type="button" key={name} className={`lift-choice ${selected ? "lift-choice-active" : ""} ${uses.length && !support ? "lift-choice-used" : ""}`} aria-pressed={selected} aria-label={`${name}, ${detail}`} onClick={() => onChoose(name)}>
              <span className="lift-choice-icon" aria-hidden="true">{name === "Rest" ? "—" : name === "Spotter" ? "+" : name.slice(0, 1).toUpperCase()}</span>
              <span className="lift-choice-copy"><b>{name}</b>{support ? <small>{detail}</small> : <UsageChips uses={uses} screenNumber={screenNumber} />}</span>
              {selected ? <span className="lift-choice-selected">CURRENT</span> : null}
            </button>
          })}
        </div>
        <div className="editor-footer"><button type="button" className="add-set" onClick={() => position > 0 && onJump(position - 1)} disabled={position === 0}>‹ Previous box</button><button type="button" className="save-editor" onClick={() => isLast ? onReview() : onJump(position + 1)}>{isLast ? "Review screen" : `Skip to Box ${position + 2} ›`}</button></div>
      </section>
    </div>
  )
}

function ScreenReviewDialog({
  open,
  screen,
  screenNumber,
  isLastScreen,
  onEditBox,
  onBoxCount,
  onNextScreen,
  onClose,
}: {
  open: boolean
  screen: WorkoutScreen
  screenNumber: number
  isLastScreen: boolean
  onEditBox: (index: number) => void
  onBoxCount: (count: number) => void
  onNextScreen: () => void
  onClose: () => void
}) {
  if (!open) return null
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="set-editor screen-review" role="dialog" aria-modal="true" aria-labelledby="review-title">
        <div className="editor-heading"><div><span className="kicker">REVIEW · SCREEN {screenNumber}</span><h2 id="review-title">Screen {screenNumber} is built</h2><p>Check each box, tap one to change it, then move on.</p></div><button type="button" className="close-button" onClick={onClose} aria-label="Close review">×</button></div>
        <BoxCountStepper count={screen.stations.length} onChange={onBoxCount} label={`Boxes on screen ${screenNumber}`} />
        <ul className="review-list">
          {screen.stations.map((station, index) => <li key={index}>
            <button type="button" style={colorStyle(boxColor(index))} onClick={() => onEditBox(index)} aria-label={`Change box ${index + 1}, currently ${station.name}`}>
              <b>{index + 1}</b>
              <span><strong>{station.name}</strong><small>{isSupport(station.name) ? "Support station" : `${station.sets.length} sets · ${station.sets.map((set) => set.reps).join(" / ")} reps`}</small></span>
              <em>Change</em>
            </button>
          </li>)}
        </ul>
        <div className="editor-footer"><button type="button" className="add-set" onClick={onClose}>Done for now</button><button type="button" className="save-editor" onClick={onNextScreen}>{isLastScreen ? "Build next screen ›" : `Build screen ${screenNumber + 1} ›`}</button></div>
      </section>
    </div>
  )
}

function SetEditorDialog({
  station,
  position,
  onClose,
  onChangeSet,
  onAddSet,
  onRemoveSet,
}: {
  station: Station | null
  position: number
  onClose: () => void
  onChangeSet: (setIndex: number, field: "reps" | "percent", value: number | undefined) => void
  onAddSet: () => void
  onRemoveSet: (setIndex: number) => void
}) {
  if (!station) return null
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="set-editor" role="dialog" aria-modal="true" aria-labelledby="editor-title">
        <div className="editor-heading"><div><span className="kicker">SCREEN STATION · {boxLabel(position)}</span><h2 id="editor-title">{station.name}</h2><p>Edit each set, reps, and % of one-rep max.</p></div><button type="button" className="close-button" onClick={onClose} aria-label="Close set editor">×</button></div>
        <div className="editor-columns"><span>SET</span><span>REPS</span><span>% 1RM</span><span /></div>
        <div className="editor-rows">
          {station.sets.map((set, setIndex) => <div className="editor-row" key={setIndex}>
            <b>SET {String(setIndex + 1).padStart(2, "0")}</b>
            <label><span className="sr-only">Set {setIndex + 1} reps</span><input type="number" min="1" max="999" value={set.reps} onChange={(event) => onChangeSet(setIndex, "reps", Math.max(1, Number(event.target.value) || 1))} /></label>
            <label><span className="sr-only">Set {setIndex + 1} percent of 1RM</span><input type="number" min="0" max="200" placeholder="—" value={set.percent ?? ""} onChange={(event) => onChangeSet(setIndex, "percent", event.target.value === "" ? undefined : Math.max(0, Math.min(200, Number(event.target.value))))} /></label>
            <button type="button" className="remove-set" aria-label={`Remove set ${setIndex + 1}`} disabled={station.sets.length <= 1} onClick={() => onRemoveSet(setIndex)}>−</button>
          </div>)}
        </div>
        <div className="editor-footer"><button type="button" className="add-set" onClick={onAddSet}>＋ Add set</button><button type="button" className="save-editor" onClick={onClose}>Done</button></div>
      </section>
    </div>
  )
}

export default function WorkoutProjector() {
  const [catalog, setCatalog] = useState<Catalog>(initialCatalog)
  const [screens, setScreens] = useState<WorkoutScreen[]>(() => initialScreens(initialCatalog))
  const [activeScreenId, setActiveScreenId] = useState(2)
  const [workoutTitle, setWorkoutTitle] = useState("Sprints / Hurdles Offseason Phase 2 Day 1 Lift")
  const [pauseEnabled, setPauseEnabled] = useState(true)
  const [pauseSeconds, setPauseSeconds] = useState(5)
  const [importText, setImportText] = useState(defaultImport)
  const [newLiftName, setNewLiftName] = useState("")
  const [status, setStatus] = useState("Projector window not open")
  const [editorPosition, setEditorPosition] = useState<number | null>(null)
  const [pickerPosition, setPickerPosition] = useState<number | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [projectorScreenId, setProjectorScreenId] = useState<number | null>(null)
  const [projectorSnapshot, setProjectorSnapshot] = useState<ProjectorSnapshot | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const channelRef = useRef<BroadcastChannel | null>(null)
  const screensRef = useRef(screens)
  const activeScreenIdRef = useRef(activeScreenId)
  const playBuzzerRef = useRef(playBuzzer)
  screensRef.current = screens
  activeScreenIdRef.current = activeScreenId

  const activeIndex = Math.max(0, screens.findIndex((screen) => screen.id === activeScreenId))
  const activeScreen = screens[activeIndex]
  const totalSeconds = useMemo(() => estimateTotal(screens, pauseEnabled, pauseSeconds), [screens, pauseEnabled, pauseSeconds])
  const remainingSeconds = useMemo(() => estimateRemaining(screens, activeIndex, pauseEnabled, pauseSeconds), [screens, activeIndex, pauseEnabled, pauseSeconds])
  const screenColors = useMemo(() => buildScreenColors(screens), [screens])
  const liftUsage = useMemo(() => buildLiftUsage(screens), [screens])
  const activeColors = screenColors[activeIndex] ?? []
  const runningKey = screens.filter((screen) => screen.timer.running).map((screen) => screen.id).join(",")
  const currentEditor = editorPosition === null ? null : activeScreen.stations[editorPosition] ?? null

  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    const projectorId = Number(query.get("projector"))
    if (projectorId > 0) setProjectorScreenId(projectorId)
    if (typeof BroadcastChannel === "undefined") return
    const channel = new BroadcastChannel("livelifting-projectors")
    channelRef.current = channel
    channel.onmessage = (event: MessageEvent<{ type: string; screenId?: number; payload?: ProjectorSnapshot }>) => {
      if (event.data.type === "request" && event.data.screenId) {
        const screen = screensRef.current.find((item) => item.id === event.data.screenId)
        if (screen) channel.postMessage({ type: "snapshot", screenId: screen.id, payload: makeProjectorSnapshot(screen, screensRef.current, pauseEnabled, pauseSeconds) })
      }
      if (event.data.type === "snapshot" && event.data.payload && event.data.screenId === projectorId) setProjectorSnapshot(event.data.payload)
    }
    if (projectorId > 0) channel.postMessage({ type: "request", screenId: projectorId })
    return () => {
      channel.close()
      channelRef.current = null
    }
  }, [pauseEnabled, pauseSeconds])

  useEffect(() => {
    if (projectorScreenId !== null) return
    const channel = channelRef.current
    if (!channel) return
    screens.forEach((screen, index) => channel.postMessage({
      type: "snapshot",
      screenId: screen.id,
      payload: makeProjectorSnapshot(screen, screens, pauseEnabled, pauseSeconds, index),
    }))
  }, [screens, pauseEnabled, pauseSeconds, projectorScreenId])

  useEffect(() => {
    if (!runningKey || projectorScreenId !== null) return
    const intervalId = window.setInterval(() => {
      let transitionCount = 0
      let nextActiveScreenId: number | null = null
      const currentScreens = screensRef.current
      const currentActiveId = activeScreenIdRef.current
      const nextScreens = currentScreens.map((screen, index): WorkoutScreen => {
        const timer = screen.timer
        if (!timer.running) return screen
        if (timer.remaining > 1) return { ...screen, timer: { ...timer, remaining: timer.remaining - 1 } }
        transitionCount += 1

        if (timer.phase === "work") return { ...screen, timer: { ...timer, phase: "change", remaining: screen.changeSeconds } }
        if (timer.phase === "change") {
          if (timer.currentRotation < screen.stations.length) return { ...screen, timer: { ...timer, phase: "work", remaining: screen.workSeconds, currentRotation: timer.currentRotation + 1 } }
          if (timer.currentSet < getSetCount(screen)) return { ...screen, timer: { ...timer, phase: "work", remaining: screen.workSeconds, currentSet: timer.currentSet + 1, currentRotation: 1 } }
          if (pauseEnabled && pauseSeconds > 0 && index < currentScreens.length - 1) return { ...screen, timer: { ...timer, phase: "pause", remaining: pauseSeconds } }
          if (screen.id === currentActiveId) nextActiveScreenId = index === currentScreens.length - 1 ? null : currentScreens[index + 1].id
          return { ...screen, timer: { ...timer, phase: "complete", remaining: 0, running: false } }
        }
        if (timer.phase === "pause") {
          if (screen.id === currentActiveId) nextActiveScreenId = index === currentScreens.length - 1 ? null : currentScreens[index + 1].id
          return { ...screen, timer: { ...timer, phase: "complete", remaining: 0, running: false } }
        }
        return { ...screen, timer: { ...timer, running: false } }
      })
      if (nextActiveScreenId) {
        const nextIndex = nextScreens.findIndex((screen) => screen.id === nextActiveScreenId)
        const nextScreen = nextScreens[nextIndex]
        if (nextScreen && !nextScreen.timer.running) {
          nextScreens[nextIndex] = {
            ...nextScreen,
            timer: { ...createTimer(nextScreen.workSeconds), running: true },
            stations: nextScreen.stations.map((station) => ({ ...station, completedSets: station.sets.map(() => false) })),
          }
        }
      }
      screensRef.current = nextScreens
      setScreens(nextScreens)
      if (nextActiveScreenId) setActiveScreenId(nextActiveScreenId)
      if (transitionCount) playBuzzerRef.current()
    }, 1000)
    return () => window.clearInterval(intervalId)
  }, [runningKey, pauseEnabled, pauseSeconds, projectorScreenId])

  useEffect(() => {
    const handleFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener("fullscreenchange", handleFullscreen)
    return () => document.removeEventListener("fullscreenchange", handleFullscreen)
  }, [])

  const updateActiveScreen = useCallback((updater: (screen: WorkoutScreen) => WorkoutScreen) => {
    setScreens((current) => current.map((screen) => screen.id === activeScreenId ? updater(screen) : screen))
  }, [activeScreenId])

  const updateStation = (stationIndex: number, updater: (station: Station) => Station) => updateActiveScreen((screen) => ({
    ...screen,
    stations: screen.stations.map((station, index) => index === stationIndex ? updater(station) : station),
  }))

  const changeScreen = (screenId: number) => {
    setActiveScreenId(screenId)
    setStatus(`Screen ${Math.max(1, screens.findIndex((screen) => screen.id === screenId) + 1)} selected`)
  }

  const beginWorkout = () => {
    primeBuzzer()
    updateActiveScreen((screen) => ({
      ...screen,
      timer: { ...createTimer(screen.workSeconds), running: true },
      stations: screen.stations.map((station) => ({ ...station, completedSets: station.sets.map(() => false) })),
    }))
    setStatus("Workout started · buzzer enabled")
  }

  const toggleRun = () => {
    if (!activeScreen.timer.running) primeBuzzer()
    updateActiveScreen((screen) => {
      if (screen.timer.phase === "complete") return { ...screen, timer: { ...createTimer(screen.workSeconds), running: true } }
      return { ...screen, timer: { ...screen.timer, running: !screen.timer.running } }
    })
    setStatus(activeScreen.timer.running ? "Screen paused" : "Screen timer running")
  }

  const resetScreen = () => {
    updateActiveScreen((screen) => ({
      ...screen,
      timer: createTimer(screen.workSeconds),
      stations: screen.stations.map((station) => ({ ...station, completedSets: station.sets.map(() => false) })),
    }))
    setStatus("Current screen reset")
  }

  const updateTiming = (field: "workSeconds" | "changeSeconds", value: number) => {
    const nextValue = field === "workSeconds" ? Math.max(5, Math.min(180, value)) : Math.max(3, Math.min(60, value))
    updateActiveScreen((screen) => {
      const nextScreen = { ...screen, [field]: nextValue }
      const nextPhaseDuration = screen.timer.phase === "work" && field === "workSeconds" ? nextValue : screen.timer.phase === "change" && field === "changeSeconds" ? nextValue : screen.timer.remaining
      return { ...nextScreen, timer: { ...screen.timer, remaining: nextPhaseDuration } }
    })
  }

  const assignLift = (stationIndex: number, name: string) => {
    updateStation(stationIndex, () => createStation(name, catalog))
    setStatus(`${name} assigned to box ${stationIndex + 1}`)
    if (stationIndex < activeScreen.stations.length - 1) {
      setPickerPosition(stationIndex + 1)
    } else {
      setPickerPosition(null)
      setReviewOpen(true)
    }
  }

  const startBuilder = (index = 0) => {
    setReviewOpen(false)
    setPickerPosition(index)
  }

  const setBoxCount = (count: number) => {
    const nextCount = Math.max(1, Math.min(MAX_BOXES, count))
    if (nextCount === activeScreen.stations.length) return
    updateActiveScreen((screen) => {
      const stations = nextCount > screen.stations.length
        ? [...screen.stations, ...Array.from({ length: nextCount - screen.stations.length }, () => createStation("Rest", catalog))]
        : screen.stations.slice(0, nextCount)
      return { ...screen, stations: stations.map((station) => ({ ...station, completedSets: station.sets.map(() => false) })), timer: createTimer(screen.workSeconds) }
    })
    setPickerPosition((current) => current !== null && current >= nextCount ? nextCount - 1 : current)
    setStatus(`${nextCount} box${nextCount === 1 ? "" : "es"} on screen ${activeIndex + 1} · timer reset`)
  }

  const buildNextScreen = () => {
    setReviewOpen(false)
    if (activeIndex < screens.length - 1) {
      setActiveScreenId(screens[activeIndex + 1].id)
      setPickerPosition(0)
      setStatus(`Building screen ${activeIndex + 2}`)
    } else {
      addScreen()
    }
  }

  const toggleSet = (stationIndex: number, setIndex: number) => updateStation(stationIndex, (station) => ({
    ...station,
    completedSets: station.completedSets.map((isDone, index) => index === setIndex ? !isDone : isDone),
  }))

  const updatePrescription = (stationIndex: number, setIndex: number, field: "reps" | "percent", value: number | undefined) => updateStation(stationIndex, (station) => ({
    ...station,
    sets: station.sets.map((set, index) => index === setIndex ? { ...set, [field]: value } : set),
  }))

  const addPrescriptionSet = (stationIndex: number) => updateStation(stationIndex, (station) => {
    const previous = station.sets.at(-1) ?? { reps: 10 }
    const sets = [...station.sets, { ...previous }]
    return { ...station, sets, completedSets: [...station.completedSets, false] }
  })

  const removePrescriptionSet = (stationIndex: number, setIndex: number) => updateStation(stationIndex, (station) => {
    if (station.sets.length <= 1) return station
    return { ...station, sets: station.sets.filter((_, index) => index !== setIndex), completedSets: station.completedSets.filter((_, index) => index !== setIndex) }
  })

  const importWorkout = () => {
    const result = readImport(importText, catalog)
    setCatalog(result.catalog)
    if (result.title) setWorkoutTitle(result.title)
    setScreens((current) => current.map((screen) => ({
      ...screen,
      workSeconds: result.workSeconds ?? screen.workSeconds,
      changeSeconds: result.changeSeconds ?? screen.changeSeconds,
      timer: {
        ...screen.timer,
        remaining: screen.timer.phase === "work" && result.workSeconds !== undefined ? result.workSeconds
          : screen.timer.phase === "change" && result.changeSeconds !== undefined ? result.changeSeconds
            : screen.timer.remaining,
      },
      stations: screen.stations.map((station) => result.catalog[station.name] ? { ...station, sets: cloneSets(result.catalog[station.name]), completedSets: result.catalog[station.name].map(() => false) } : station),
    })))
    setStatus(`${result.importedCount} lifts loaded into every station list`)
  }

  const addLift = () => {
    const name = newLiftName.trim()
    if (!name) return
    const sets = [{ reps: 10 }, { reps: 10 }, { reps: 10 }]
    setCatalog((current) => ({ ...current, [name]: sets }))
    updateStation(0, () => ({ name, sets: cloneSets(sets), completedSets: sets.map(() => false) }))
    setNewLiftName("")
    setStatus(`${name} added · customize sets, reps, and intensity`)
  }

  const addScreen = () => {
    const id = Math.max(0, ...screens.map((screen) => screen.id)) + 1
    const boxCount = activeScreen.stations.length
    const screen = createScreen(id, `New screen ${screens.length + 1}`, Array.from({ length: boxCount }, () => "Rest"), catalog, activeScreen.workSeconds, activeScreen.changeSeconds)
    setScreens((current) => [...current, screen])
    setActiveScreenId(id)
    setReviewOpen(false)
    setPickerPosition(0)
    setStatus(`Screen ${screens.length + 1} added · pick a lift for Box 1`)
  }

  const removeScreen = () => {
    if (screens.length <= 1) return
    const next = screens.filter((screen) => screen.id !== activeScreenId)
    const nextActive = next[Math.min(activeIndex, next.length - 1)]
    setScreens(next)
    setActiveScreenId(nextActive.id)
    setStatus("Screen removed")
  }

  const openProjector = () => {
    const target = `livelifting-${activeScreen.id}-${Date.now()}`
    const popup = window.open(`${window.location.pathname}?projector=${activeScreen.id}`, target, "popup,width=1440,height=900")
    if (popup) setStatus(`Projecting screen ${activeIndex + 1} in its own window`)
    else setStatus("Allow pop-ups to open this screen")
  }

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen?.()
  }

  if (projectorScreenId !== null) {
    const incoming = projectorSnapshot
    if (!incoming) return <main className="projector-loading"><span className="school-emblem">J</span><p>Connecting to coach screen {projectorScreenId}…</p></main>
    return <ProjectorView snapshot={incoming} />
  }

  if (!activeScreen) return null

  const openStationEditor = (index: number) => setEditorPosition(index)

  return (
    <main className="app-shell">
      <header className="topbar">
        <a href="/" className="school-brand" aria-label="Jackson High School workout screens">
          <span className="school-emblem">J</span>
          <span className="brand-copy"><b>JACKSON HIGH SCHOOL</b><small>WORKOUT SCREENS</small></span>
        </a>
        <nav className="top-nav" aria-label="School navigation">
          <a href="#coach"><span>A</span><small>ADMIN</small></a><a href="#coach"><span>C</span><small>CLASSES</small></a><a href="#coach"><span>S</span><small>SCHOOL</small></a><a href="#coach"><span>K</span><small>KPIs</small></a><a href="#coach"><span>C</span><small>COMPETE</small></a>
        </nav>
        <button className="settings-button" type="button" aria-label="Settings">⚙</button>
      </header>

      <div className="session-bar"><button type="button" className="calendar-button" onClick={() => setStatus("Workout calendar")}>← <span>Calendar</span></button><strong>{workoutTitle} · 2026-11-30</strong></div>

      <div className="dashboard-layout">
        <aside className="coach-rail" id="coach" aria-label="Coach dashboard controls">
          <h1>Coach Dashboard</h1>
          <details className="import-workout">
            <summary><span>›</span> Import Workout</summary>
            <label htmlFor="workout-import">Paste workout lines; each lift and its sets will be added to every station list.</label>
            <textarea id="workout-import" value={importText} onChange={(event) => setImportText(event.target.value)} />
            <button type="button" className="import-button" onClick={importWorkout}>Load workout &amp; lifts</button>
          </details>

          <section className="rail-section screen-picker" aria-label="Workout screens">
            <div className="rail-heading"><b>Screens</b><span>{activeIndex + 1} of {screens.length}</span></div>
            <div className="screen-list">
              {screens.map((screen, index) => <button type="button" key={screen.id} className={`screen-choice ${screen.id === activeScreen.id ? "screen-choice-active" : ""}`} onClick={() => changeScreen(screen.id)} aria-current={screen.id === activeScreen.id ? "step" : undefined}>
                <b>{index + 1}</b><span>{screen.title}</span>
                <span className="screen-swatches" aria-label={`Stations: ${screen.stations.map((station) => station.name).join(", ")}`}>
                  {screen.stations.map((station, stationIndex) => <i key={stationIndex} title={station.name} style={{ background: screenColors[index]?.[stationIndex] }} className={isSupport(station.name) ? "swatch-support" : undefined} />)}
                </span>
              </button>)}
            </div>
            <div className="screen-navigation"><button type="button" onClick={() => changeScreen(screens[Math.max(0, activeIndex - 1)].id)} disabled={activeIndex === 0}>‹ Prev Screen</button><button type="button" onClick={() => changeScreen(screens[Math.min(screens.length - 1, activeIndex + 1)].id)} disabled={activeIndex === screens.length - 1}>Next Screen ›</button></div>
            <div className="screen-actions"><button type="button" onClick={addScreen}>＋ Add Screen</button><button type="button" onClick={removeScreen} disabled={screens.length <= 1}>Remove Screen</button></div>
            <label className="pause-toggle"><input type="checkbox" checked={pauseEnabled} onChange={(event) => setPauseEnabled(event.target.checked)} /><span>Pause before each new screen</span></label>
            {pauseEnabled ? <label className="pause-duration"><span>Screen pause</span><b>{pauseSeconds >= 60 ? `${Math.floor(pauseSeconds / 60)}m ${pauseSeconds % 60 ? `${pauseSeconds % 60}s` : ""}` : `${pauseSeconds}s`}</b><input type="range" min="0" max="120" step="5" value={pauseSeconds} onChange={(event) => setPauseSeconds(Number(event.target.value))} aria-label="Pause before next screen, up to 2 minutes" /></label> : null}
          </section>

          <section className="estimate-card" aria-live="polite">
            <div><small>ESTIMATED WORKOUT</small><b>{formatDuration(totalSeconds)}</b></div>
            <i />
            <div><small>TIME REMAINING</small><b>{formatDuration(remainingSeconds)}</b></div>
          </section>

          <section className="rail-section timing-controls" aria-label="Selected screen timing">
            <div className="rail-heading"><b>Screen timing</b><span>SCREEN {activeIndex + 1}</span></div>
            <label><span>Work Time</span><b>{activeScreen.workSeconds}s</b><input type="range" min="5" max="180" step="5" value={activeScreen.workSeconds} onChange={(event) => updateTiming("workSeconds", Number(event.target.value))} aria-label={`Work time for screen ${activeIndex + 1}`} /></label>
            <label><span>Change Time</span><b>{activeScreen.changeSeconds}s</b><input type="range" min="3" max="60" step="1" value={activeScreen.changeSeconds} onChange={(event) => updateTiming("changeSeconds", Number(event.target.value))} aria-label={`Change time for screen ${activeIndex + 1}`} /></label>
          </section>

          <section className="rail-section station-settings" aria-label="Screen stations">
            <div className="rail-heading"><b>Screen boxes</b><span>SCREEN {activeIndex + 1}</span></div>
            <BoxCountStepper count={activeScreen.stations.length} onChange={setBoxCount} label={`Boxes on screen ${activeIndex + 1}`} />
            <button type="button" className="build-screen-button" onClick={() => startBuilder(0)}>Build screen {activeIndex + 1} box by box ›</button>
            <div className="station-picker-grid">
              {activeScreen.stations.map((station, index) => {
                const position = boxLabel(index)
                const exercise = !isSupport(station.name)
                const otherScreens = [...new Set((liftUsage.get(station.name) ?? []).filter((use) => use.screen !== activeIndex + 1).map((use) => use.screen))]
                const prescription = exercise ? `${station.sets.length} sets · ${station.sets.map((set) => set.reps).join(" / ")} reps${otherScreens.length ? ` · also S${otherScreens.join(", S")}` : ""}` : "Support station"
                return <div className="station-setting" style={colorStyle(activeColors[index] ?? boxColor(index))} key={`${activeScreen.id}-${index}`}>
                  <button type="button" className="station-picker-button" onClick={() => startBuilder(index)} aria-label={`Choose lift for ${position}, currently ${station.name}`}>
                    <span className="station-number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="station-picker-copy"><small>{position}</small><b>{station.name}</b><em>{prescription}</em></span>
                    <span className="station-chevron" aria-hidden="true">›</span>
                  </button>
                  {exercise ? <button type="button" className="edit-sets" onClick={() => openStationEditor(index)}>Edit sets / reps / % 1RM</button> : null}
                </div>
              })}
            </div>
            <div className="add-lift-row"><label className="sr-only" htmlFor="new-lift-name">Add a new lift</label><input id="new-lift-name" value={newLiftName} onChange={(event) => setNewLiftName(event.target.value)} placeholder="New lift name" /><button type="button" onClick={addLift} disabled={!newLiftName.trim()}>+ Add lift</button></div>
          </section>

          <div className="workout-controls">
            <button type="button" className="begin-button" onClick={beginWorkout}>Begin Workout</button>
            <button type="button" className="play-button" onClick={toggleRun}>{activeScreen.timer.running ? "Ⅱ  Pause" : "▶  Play"}</button>
            <button type="button" className="pause-button" onClick={toggleRun} disabled={!activeScreen.timer.running}>Pause</button>
            <button type="button" className="reset-button" onClick={resetScreen}>Reset</button>
            <button type="button" className="open-projector-button" onClick={openProjector}>Open Projector Window</button>
            <button type="button" className="fullscreen-button" onClick={toggleFullscreen}>{isFullscreen ? "Exit Fullscreen" : "Fullscreen in This Window"}</button>
            <span className="projection-status"><i />{status}</span>
          </div>
        </aside>

        <section className="projection-workspace" aria-label="Live workout projection">
          <div className="projection-heading"><span>LIVE PROJECTION · SCREEN {activeIndex + 1}/{screens.length}</span><button type="button" onClick={openProjector}>↗ Open this screen</button></div>
          <ProjectionCanvas screen={activeScreen} colors={activeColors} screenIndex={activeIndex} screenCount={screens.length} pauseEnabled={pauseEnabled} pauseSeconds={pauseSeconds} totalSeconds={totalSeconds} remainingSeconds={remainingSeconds} editable onToggleSet={toggleSet} />
        </section>
      </div>

      <LiftPickerDialog stations={activeScreen.stations} position={pickerPosition} liftNames={Object.keys(catalog)} usage={liftUsage} screenNumber={activeIndex + 1} onChoose={(name) => pickerPosition !== null && assignLift(pickerPosition, name)} onJump={setPickerPosition} onReview={() => { setPickerPosition(null); setReviewOpen(true) }} onClose={() => setPickerPosition(null)} />
      <ScreenReviewDialog open={reviewOpen} screen={activeScreen} screenNumber={activeIndex + 1} isLastScreen={activeIndex === screens.length - 1} onEditBox={startBuilder} onBoxCount={setBoxCount} onNextScreen={buildNextScreen} onClose={() => setReviewOpen(false)} />
      <SetEditorDialog station={currentEditor} position={editorPosition ?? 0} onClose={() => setEditorPosition(null)} onChangeSet={(setIndex, field, value) => editorPosition !== null && updatePrescription(editorPosition, setIndex, field, value)} onAddSet={() => editorPosition !== null && addPrescriptionSet(editorPosition)} onRemoveSet={(setIndex) => editorPosition !== null && removePrescriptionSet(editorPosition, setIndex)} />
    </main>
  )
}

function makeProjectorSnapshot(screen: WorkoutScreen, screens: WorkoutScreen[], pauseEnabled: boolean, pauseSeconds: number, suppliedIndex?: number): ProjectorSnapshot {
  const index = suppliedIndex ?? screens.findIndex((item) => item.id === screen.id)
  return {
    screen,
    colors: buildScreenColors(screens)[Math.max(0, index)] ?? [],
    screenIndex: Math.max(0, index),
    screenCount: screens.length,
    pauseEnabled,
    pauseSeconds,
    totalSeconds: estimateTotal(screens, pauseEnabled, pauseSeconds),
    remainingSeconds: estimateRemaining(screens, Math.max(0, index), pauseEnabled, pauseSeconds),
  }
}

function ProjectorView({ snapshot }: { snapshot: ProjectorSnapshot }) {
  const { screen, colors, screenIndex, screenCount, pauseEnabled, pauseSeconds, totalSeconds, remainingSeconds } = snapshot
  return (
    <main className="projector-page">
      <header className="projector-topbar"><span className="school-emblem">J</span><b>JACKSON HIGH SCHOOL</b><span>WORKOUT SCREENS</span><i /> <strong>SCREEN {screenIndex + 1} / {screenCount}</strong></header>
      <ProjectionCanvas screen={screen} colors={colors ?? []} screenIndex={screenIndex} screenCount={screenCount} pauseEnabled={pauseEnabled} pauseSeconds={pauseSeconds} totalSeconds={totalSeconds} remainingSeconds={remainingSeconds} editable={false} compact />
    </main>
  )
}
