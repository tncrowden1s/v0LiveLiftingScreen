"use client"

import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react"

type LiftSet = { reps: number; percent?: number }
type TimerPhase = "work" | "change" | "pause" | "complete"
type TimerState = { phase: TimerPhase; remaining: number; running: boolean; currentSet: number; currentRotation: number }
type Station = { name: string; sets: LiftSet[]; completedSets: boolean[] }
type WorkoutScreen = {
  id: number
  title: string
  workSeconds: number
  changeSeconds: number
  pauseAfterSeconds: number
  stations: Station[]
  timer: TimerState
}
type Catalog = Record<string, LiftSet[]>
type ProjectorSnapshot = {
  screen: WorkoutScreen
  colors: string[]
  screenIndex: number
  screenCount: number
  pauseSeconds: number
  totalSeconds: number
  remainingSeconds: number
}

const MAX_BOXES = 8
const boxPalette = [
  "var(--green)", "var(--blue)", "var(--amber)", "var(--purple)",
  "#f87171", "#a3e635", "#f472b6", "#e2e8f0",
]

function boxColor(index: number) {
  return boxPalette[index % boxPalette.length]
}

function stationLabel(index: number) {
  return `STATION ${index + 1}`
}

function isSupport(name: string) {
  return name === "Rest" || name === "Spotter"
}

function deriveScreenTitle(stations: Station[], fallbackTitle: string) {
  const activeLifts = stations.map((station) => station.name).filter((name) => !isSupport(name))
  if (!activeLifts.length) return stations.length ? "Rest / Recovery" : fallbackTitle
  return activeLifts.join(" / ")
}

function buildScreenColors(screens: WorkoutScreen[]) {
  return screens.map((screen) => screen.stations.map((_, index) => boxColor(index)))
}

function getRotatedStationColor(baseColors: string[], stationIndex: number, currentRotation: number, stationCount: number) {
  if (!stationCount) return boxColor(stationIndex)
  const shift = ((currentRotation - 1) % stationCount + stationCount) % stationCount
  const groupIndex = (stationIndex - shift + stationCount) % stationCount
  return baseColors[groupIndex] ?? boxColor(groupIndex)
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

function createScreen(
  id: number,
  fallbackTitle: string,
  names: string[],
  catalog: Catalog,
  workSeconds = 70,
  changeSeconds = 5,
  pauseAfterSeconds = 5,
): WorkoutScreen {
  const stations = names.map((name) => createStation(name, catalog))
  return {
    id,
    title: deriveScreenTitle(stations, fallbackTitle),
    workSeconds,
    changeSeconds,
    pauseAfterSeconds,
    stations,
    timer: createTimer(workSeconds),
  }
}

function initialScreens(catalog: Catalog): WorkoutScreen[] {
  return [
    createScreen(1, "Screen 1", ["Push Press", "Weighted Arm Swings", "Rest", "Spotter"], catalog, 70, 5, 5),
    createScreen(2, "Screen 2", ["Exercise 1", "Superset Move", "Exercise 3", "Exercise 4"], catalog, 70, 5, 5),
    createScreen(3, "Screen 3", ["Hang Clean", "Hang Clean", "Barbell Jump Squats", "Spotter"], catalog, 70, 5, 5),
    createScreen(4, "Screen 4", ["Bench Press", "Rest", "Pull Ups", "Spotter"], catalog, 70, 5, 5),
    createScreen(5, "Screen 5", ["Hanging Leg Raises", "Weighted Arm Swings", "Rest", "Spotter"], catalog, 70, 5, 5),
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

function formatShortPause(seconds: number) {
  if (seconds <= 0) return "Off"
  if (seconds >= 60) {
    const mins = Math.floor(seconds / 60)
    const rem = seconds % 60
    return rem ? `${mins}m ${rem}s` : `${mins}m`
  }
  return `${seconds}s`
}

function screenDuration(screen: WorkoutScreen) {
  return getSetCount(screen) * screen.stations.length * (screen.workSeconds + screen.changeSeconds)
}

function screenRemaining(screen: WorkoutScreen, hasNextScreen: boolean) {
  const timer = screen.timer
  const trailingPause = hasNextScreen ? Math.max(0, screen.pauseAfterSeconds) : 0
  if (timer.phase === "complete") return 0
  if (timer.phase === "pause") return timer.remaining
  const rotationsPerSet = screen.stations.length
  const allWorkIntervals = getSetCount(screen) * rotationsPerSet
  const completedIntervals = (timer.currentSet - 1) * rotationsPerSet + timer.currentRotation - 1
  const intervalsAfterCurrent = Math.max(0, allWorkIntervals - completedIntervals - 1)
  if (timer.phase === "work") {
    return timer.remaining + screen.changeSeconds + intervalsAfterCurrent * (screen.workSeconds + screen.changeSeconds) + trailingPause
  }
  return timer.remaining + screen.workSeconds + intervalsAfterCurrent * (screen.workSeconds + screen.changeSeconds) + trailingPause
}

function estimateTotal(screens: WorkoutScreen[]) {
  return screens.reduce((sum, screen, index) => {
    const pauseAfter = index < screens.length - 1 ? Math.max(0, screen.pauseAfterSeconds) : 0
    return sum + screenDuration(screen) + pauseAfter
  }, 0)
}

function estimateRemaining(screens: WorkoutScreen[], activeIndex: number) {
  const pending = screens.slice(activeIndex)
  if (!pending.length) return 0
  const current = screenRemaining(pending[0], pending.length > 1)
  const future = pending.slice(1).reduce((sum, screen, idx) => {
    const pauseAfter = idx < pending.length - 2 ? Math.max(0, screen.pauseAfterSeconds) : 0
    return sum + screenDuration(screen) + pauseAfter
  }, 0)
  return current + future
}

function phaseLabel(phase: TimerPhase) {
  if (phase === "change") return "WEIGHT CHANGE"
  if (phase === "pause") return "NEXT SCREEN"
  if (phase === "complete") return "SCREEN COMPLETE"
  return "WORK"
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

function playCountdownPip(secondsLeft: number) {
  primeBuzzer()
  if (!audioContext) return
  try {
    const context = audioContext
    const now = context.currentTime
    const master = context.createGain()
    master.gain.setValueAtTime(0.0001, now)
    master.gain.exponentialRampToValueAtTime(0.5, now + 0.012)
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
    master.connect(context.destination)

    const osc = context.createOscillator()
    osc.type = "sine"
    osc.frequency.setValueAtTime(secondsLeft === 1 ? 740 : 587.33, now)
    osc.connect(master)
    osc.start(now)
    osc.stop(now + 0.15)
  } catch {
    // Audio optional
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
    master.gain.exponentialRampToValueAtTime(0.85, now + 0.025)
    master.gain.setValueAtTime(0.85, now + 0.55)
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.95)
    master.connect(context.destination)
    for (const frequency of [146, 154, 292]) {
      const oscillator = context.createOscillator()
      const tone = context.createGain()
      oscillator.type = "sawtooth"
      oscillator.frequency.setValueAtTime(frequency, now)
      tone.gain.setValueAtTime(frequency === 292 ? 0.22 : 0.38, now)
      oscillator.connect(tone)
      tone.connect(master)
      oscillator.start(now)
      oscillator.stop(now + 0.96)
    }
  } catch {
    // Audio optional
  }
}

function playStartingDing() {
  primeBuzzer()
  if (!audioContext) return
  try {
    const context = audioContext
    const now = context.currentTime
    const master = context.createGain()
    master.gain.setValueAtTime(0.0001, now)
    master.gain.exponentialRampToValueAtTime(0.85, now + 0.015)
    master.gain.exponentialRampToValueAtTime(0.0001, now + 1.15)
    master.connect(context.destination)

    const harmonics = [
      { freq: 1046.5, amp: 0.55 },
      { freq: 1567.98, amp: 0.3 },
      { freq: 2093.0, amp: 0.22 },
    ]
    for (const { freq, amp } of harmonics) {
      const osc = context.createOscillator()
      const tone = context.createGain()
      osc.type = "sine"
      osc.frequency.setValueAtTime(freq, now)
      tone.gain.setValueAtTime(amp, now)
      osc.connect(tone)
      tone.connect(master)
      osc.start(now)
      osc.stop(now + 1.18)
    }
  } catch {
    // Audio optional
  }
}

function StationTile({
  station,
  index,
  stationCount,
  color,
  timer,
  editable,
  gridPlacement,
  onToggleSet,
  onSelectStation,
}: {
  station: Station
  index: number
  stationCount: number
  color: string
  timer: TimerState
  editable: boolean
  gridPlacement?: CSSProperties
  onToggleSet?: (setIndex: number) => void
  onSelectStation?: () => void
}) {
const label = stationLabel(index)
  const exercise = !isSupport(station.name)
  const clickable = Boolean(editable && onSelectStation)
  const badgeTopRight = stationCount === 4 ? index === 1 || index === 2 : index % 2 === 1
  const isWorkPhase = timer.phase === "work"
  const isWeightChange = timer.phase === "change"

  return (
    <article
      style={{
        ...colorStyle(color),
        ...gridPlacement,
        ...(clickable ? { cursor: "pointer" } : {}),
        overflow: "hidden",
        alignItems: "center",
        textAlign: "center",
      }}
      className={`projection-tile ${isWorkPhase ? "tile-work-active" : ""} ${isWeightChange ? "tile-change-pulse" : ""}`}
      onClick={clickable ? onSelectStation : undefined}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      aria-label={clickable ? `${label}: ${station.name}. Click to choose lift` : undefined}
      onKeyDown={clickable ? (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          onSelectStation?.()
        }
      } : undefined}
    >
      <div
        style={{
          display: "flex",
          justifyContent: badgeTopRight ? "flex-end" : "flex-start",
          alignSelf: "stretch",
          width: "100%",
        }}
      >
        <span
          className="tile-position"
          style={{
            position: "static",
            inset: "auto",
            margin: 0,
            alignSelf: badgeTopRight ? "flex-end" : "flex-start",
          }}
        >
          {label}
        </span>
      </div>

      <h2
        style={{
          textAlign: "center",
          alignSelf: "center",
          margin: "0 auto",
          width: "100%",
          maxWidth: "100%",
        }}
      >
        {station.name}
      </h2>

      {exercise ? (
        <div
          className="tile-sets"
          aria-label={`${station.name} sets`}
          style={{ gap: "0.55rem", marginTop: "0.35rem", justifyContent: "center", alignSelf: "center" }}
        >
          {station.sets.map((set, setIndex) => {
            const setNumber = setIndex + 1
            const isCompleteScreen = timer.phase === "complete"
            const current = !isCompleteScreen && timer.currentSet === setNumber
            const done = station.completedSets[setIndex] || isCompleteScreen || setNumber < timer.currentSet
            const contents = (
              <>
                <small style={{ fontSize: "0.82rem", fontWeight: 800, letterSpacing: "0.06em" }}>
                  SET {setNumber}
                </small>
                <b style={{ fontSize: "clamp(1.25rem, 1.85vw, 1.65rem)", fontWeight: 900, lineHeight: 1.15 }}>
                  {set.reps} Reps
                </b>
                {set.percent !== undefined ? (
                  <em style={{ fontSize: "clamp(0.98rem, 1.35vw, 1.22rem)", fontWeight: 800, fontStyle: "normal" }}>
                    {set.percent}% 1RM
                  </em>
                ) : null}
              </>
            )
            const setBoxStyle: CSSProperties = {
              padding: "0.75rem 0.7rem",
              minHeight: "4.8rem",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: "0.18rem",
              minWidth: 0,
            }
            return editable ? (
              <button
                type="button"
                className={`tile-set ${current ? "tile-set-current" : ""} ${done ? "tile-set-done" : ""}`}
                style={setBoxStyle}
                key={`${station.name}-${setIndex}`}
                onClick={(event) => {
                  event.stopPropagation()
                  onToggleSet?.(setIndex)
                }}
                aria-pressed={done}
                aria-label={`${station.name}, set ${setNumber}, ${set.reps} reps${set.percent !== undefined ? ` at ${set.percent}%` : ""}, ${done ? "complete" : "not complete"}`}
              >
                {contents}
              </button>
            ) : (
              <div
                className={`tile-set ${current ? "tile-set-current" : ""} ${done ? "tile-set-done" : ""}`}
                style={setBoxStyle}
                key={`${station.name}-${setIndex}`}
              >
                {contents}
              </div>
            )
          })}
        </div>
      ) : (
        <div
          className="tile-rest-label"
          style={{
            textAlign: "center",
            alignSelf: "center",
            color,
          }}
        >
          {station.name === "Rest" ? "REST & RESET" : "SPOT YOUR PARTNER"}
        </div>
      )}
    </article>
  )
}

function getClockwisePlacement(stationCount: number, index: number): CSSProperties | undefined {
  if (stationCount !== 4) return undefined
  if (index === 0) return { gridColumn: 1, gridRow: 1 }
  if (index === 1) return { gridColumn: 2, gridRow: 1 }
  if (index === 2) return { gridColumn: 2, gridRow: 2 }
  if (index === 3) return { gridColumn: 1, gridRow: 2 }
  return undefined
}

function ProjectionCanvas({
  screen,
  colors,
  screenIndex,
  screenCount,
  pauseSeconds,
  totalSeconds,
  remainingSeconds,
  editable,
  onToggleSet,
  onSelectStation,
  onSkipPause,
  compact = false,
}: {
  screen: WorkoutScreen
  colors: string[]
  screenIndex: number
  screenCount: number
  pauseSeconds: number
  totalSeconds: number
  remainingSeconds: number
  editable: boolean
  onToggleSet?: (stationIndex: number, setIndex: number) => void
  onSelectStation?: (stationIndex: number) => void
  onSkipPause?: () => void
  compact?: boolean
}) {
  const timer = screen.timer
  const nextTitle = screenIndex < screenCount - 1 ? `SCREEN ${screenIndex + 2}` : "WORKOUT COMPLETE"
  const stationCount = screen.stations.length

  return (
    <div
      className={`projection-canvas ${compact ? "projection-fullscreen" : ""}`}
      style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem 1.5rem",
          padding: "0.65rem 1rem",
          borderRadius: "12px",
          background: "rgba(255, 255, 255, 0.04)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <span style={{ fontSize: "clamp(1.1rem, 1.5vw, 1.45rem)", fontWeight: 900, letterSpacing: "0.06em" }}>
          SCREEN {screenIndex + 1} / {screenCount} · SET {timer.currentSet} · ROTATION {timer.currentRotation} / {stationCount}
        </span>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            fontSize: "clamp(1.05rem, 1.4vw, 1.35rem)",
            fontWeight: 700,
          }}
        >
          <span>EST. TOTAL <b style={{ fontWeight: 900 }}>{formatDuration(totalSeconds)}</b></span>
          <span style={{ opacity: 0.35 }}>|</span>
          <span>TIME REMAINING <b style={{ fontWeight: 900 }}>{formatDuration(remainingSeconds)}</b></span>
        </div>
      </div>

      <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        <div
          className={`projection-grid projection-grid-count-${stationCount}`}
          style={stationCount === 4 ? { gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gridTemplateRows: "repeat(2, minmax(0, 1fr))" } : undefined}
        >
          {screen.stations.map((station, index) => {
            const rotatedColor = getRotatedStationColor(colors, index, timer.currentRotation, stationCount)
            return (
              <StationTile
                key={`${screen.id}-${index}`}
                station={station}
                index={index}
                stationCount={stationCount}
                color={rotatedColor}
                timer={timer}
                editable={editable}
                gridPlacement={getClockwisePlacement(stationCount, index)}
                onToggleSet={(setIndex) => onToggleSet?.(index, setIndex)}
                onSelectStation={onSelectStation ? () => onSelectStation(index) : undefined}
              />
            )
          })}
        </div>

        <div className={`timer-orb orb-${timer.phase}`} aria-live="off">
          <strong style={{ fontSize: "clamp(2.2rem, 3.6vw, 3.3rem)" }}>{formatTime(timer.remaining)}</strong>
          <span className="orb-status" style={{ fontSize: "clamp(0.9rem, 1.2vw, 1.15rem)", fontWeight: 900 }}>
            {timer.phase === "complete" && screenIndex === screenCount - 1 ? "WORKOUT COMPLETE" : phaseLabel(timer.phase)}
            {timer.running ? " · LIVE" : " · PAUSED"}
          </span>
          {timer.phase === "pause" ? (
            <>
              <span className="orb-next">{pauseSeconds > 0 ? `${nextTitle} IN ${timer.remaining}s` : nextTitle}</span>
              {editable && onSkipPause ? (
                <button
                  type="button"
                  onClick={onSkipPause}
                  style={{
                    marginTop: "0.2rem",
                    padding: "0.28rem 0.65rem",
                    borderRadius: "999px",
                    border: "1px solid var(--amber, #ffbd46)",
                    background: "var(--amber, #ffbd46)",
                    color: "#111314",
                    fontSize: "0.72rem",
                    fontWeight: 900,
                    letterSpacing: "0.04em",
                    cursor: "pointer",
                  }}
                >
                  Skip Pause ›
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function BoxCountStepper({ count, onChange, label }: { count: number; onChange: (count: number) => void; label: string }) {
  return (
    <div className="box-stepper" role="group" aria-label={label}>
      <span>Stations on screen</span>
      <button type="button" onClick={() => onChange(count - 1)} disabled={count <= 1} aria-label="Remove a station">−</button>
      <output aria-live="polite">{count}</output>
      <button type="button" onClick={() => onChange(count + 1)} disabled={count >= MAX_BOXES} aria-label="Add a station">+</button>
    </div>
  )
}

function UsageChips({ uses, screenNumber }: { uses: LiftUse[]; screenNumber: number }) {
  if (!uses.length) return null
  return (
    <span className="usage-chips">
      {uses.map((use) => <i key={`${use.screen}-${use.box}`} style={colorStyle(boxColor(use.box))} className={use.screen === screenNumber ? "usage-chip-here" : undefined}>S{use.screen}·ST{use.box + 1}</i>)}
    </span>
  )
}

function LiftPickerDialog({
  screens,
  activeIndex,
  stations,
  position,
  liftNames,
  usage,
  screenNumber,
  newLiftName,
  onNewLiftNameChange,
  onAddLift,
  onChoose,
  onJump,
  onBoxCount,
  onReview,
  onClose,
}: {
  screens: WorkoutScreen[]
  activeIndex: number
  stations: Station[]
  position: number | null
  liftNames: string[]
  usage: Map<string, LiftUse[]>
  screenNumber: number
  newLiftName: string
  onNewLiftNameChange: (value: string) => void
  onAddLift: () => void
  onChoose: (name: string) => void
  onJump: (index: number) => void
  onBoxCount: (count: number) => void
  onReview: () => void
  onClose: () => void
}) {
  if (position === null || !stations[position]) return null
  const station = stations[position]

  const unusedLifts = liftNames.filter((name) => !isSupport(name) && (usage.get(name)?.length ?? 0) === 0)
  const usedLifts = liftNames.filter((name) => !isSupport(name) && (usage.get(name)?.length ?? 0) > 0)
  const choices = ["Rest", "Spotter", ...unusedLifts, ...usedLifts]

  const previousScreens = screens.slice(0, activeIndex)
  const isLast = position === stations.length - 1

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="set-editor lift-picker" role="dialog" aria-modal="true" aria-labelledby="lift-picker-title" style={{ ...colorStyle(boxColor(position)), maxHeight: "90vh", overflowY: "auto" }}>
        <div className="editor-heading">
          <div>
            <span className="kicker builder-kicker">BUILD SCREEN {screenNumber} · STATION {position + 1} OF {stations.length}</span>
            <h2 id="lift-picker-title">Pick a lift for Station {position + 1}</h2>
            <p>{isLast ? "Last station — picking a lift opens the review screen to edit sets, reps & %." : `Picking a lift automatically advances to Station ${position + 2}.`}</p>
          </div>
          <button type="button" className="close-button" onClick={onClose} aria-label="Close screen builder">×</button>
        </div>

        {previousScreens.length > 0 ? (
          <div
            style={{
              marginBottom: "0.75rem",
              padding: "0.6rem 0.75rem",
              borderRadius: "10px",
              background: "rgba(255, 255, 255, 0.04)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <div style={{ fontSize: "0.75rem", fontWeight: 800, letterSpacing: "0.07em", opacity: 0.75, marginBottom: "0.4rem" }}>
              PREVIOUS SCREENS STATION ORDER
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
              {previousScreens.map((prevScreen, prevIdx) => (
                <div
                  key={prevScreen.id}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "0.4rem",
                    fontSize: "0.82rem",
                  }}
                >
                  <strong style={{ minWidth: "3.1rem", opacity: 0.85 }}>Screen {prevIdx + 1}:</strong>
                  {prevScreen.stations.map((st, stIdx) => (
                    <span
                      key={stIdx}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        padding: "0.15rem 0.5rem",
                        borderRadius: "999px",
                        background: "rgba(255, 255, 255, 0.07)",
                        borderLeft: `3px solid ${boxColor(stIdx)}`,
                      }}
                    >
                      <b style={{ fontSize: "0.72rem", opacity: 0.8 }}>ST{stIdx + 1}</b>
                      <span>{st.name}</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <BoxCountStepper count={stations.length} onChange={onBoxCount} label={`Stations on screen ${screenNumber}`} />

        <ol className="builder-progress" aria-label="Stations on this screen">
          {stations.map((item, index) => <li key={index}>
            <button type="button" style={colorStyle(boxColor(index))} className={index === position ? "builder-step-current" : undefined} aria-current={index === position ? "step" : undefined} onClick={() => onJump(index)}>
              <b>{index + 1}</b><span>{item.name}</span>
            </button>
          </li>)}
        </ol>

        <div className="add-lift-row" style={{ margin: "0.75rem 0" }}>
          <label className="sr-only" htmlFor="modal-new-lift-name">Add a new lift to library</label>
          <input
            id="modal-new-lift-name"
            value={newLiftName}
            onChange={(event) => onNewLiftNameChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && newLiftName.trim()) {
                event.preventDefault()
                onAddLift()
              }
            }}
            placeholder="Add new lift to library..."
          />
          <button type="button" onClick={onAddLift} disabled={!newLiftName.trim()}>+ Add &amp; Assign</button>
        </div>

        <p className="lift-usage-summary">
          Rest &amp; Spotter first, followed by unused lifts · previously selected lifts move below with screen &amp; station tags (S = screen, ST = station)
        </p>
        <div className="lift-choice-grid">
          {choices.map((name) => {
            const uses = usage.get(name) ?? []
            const support = isSupport(name)
            const selected = station.name === name
            const detail = support ? (name === "Rest" ? "Recovery station" : "Partner support") : uses.length ? `Used ${uses.length} time${uses.length === 1 ? "" : "s"}: ${uses.map((use) => `screen ${use.screen} station ${use.box + 1}`).join(", ")}` : name
            return <button type="button" key={name} className={`lift-choice ${selected ? "lift-choice-active" : ""} ${uses.length && !support ? "lift-choice-used" : ""}`} aria-pressed={selected} aria-label={`${name}, ${detail}`} onClick={() => onChoose(name)}>
              <span className="lift-choice-icon" aria-hidden="true">{name === "Rest" ? "—" : name === "Spotter" ? "+" : name.slice(0, 1).toUpperCase()}</span>
              <span className="lift-choice-copy"><b>{name}</b>{support ? <small>{detail}</small> : <UsageChips uses={uses} screenNumber={screenNumber} />}</span>
              {selected ? <span className="lift-choice-selected">CURRENT</span> : null}
            </button>
          })}
        </div>

        <div className="editor-footer">
          <button type="button" className="add-set" onClick={() => position > 0 && onJump(position - 1)} disabled={position === 0}>‹ Previous station</button>
          <button type="button" className="save-editor" onClick={() => isLast ? onReview() : onJump(position + 1)}>
            {isLast ? "Review & edit sets ›" : `Skip to Station ${position + 2} ›`}
          </button>
        </div>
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
  onChangeSet,
  onAddSet,
  onRemoveSet,
  onNextScreen,
  onClose,
}: {
  open: boolean
  screen: WorkoutScreen
  screenNumber: number
  isLastScreen: boolean
  onEditBox: (index: number) => void
  onBoxCount: (count: number) => void
  onChangeSet: (stationIndex: number, setIndex: number, field: "reps" | "percent", value: number | undefined) => void
  onAddSet: (stationIndex: number) => void
  onRemoveSet: (stationIndex: number, setIndex: number) => void
  onNextScreen: () => void
  onClose: () => void
}) {
  if (!open) return null
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="set-editor screen-review" role="dialog" aria-modal="true" aria-labelledby="review-title" style={{ maxHeight: "88vh", overflowY: "auto" }}>
        <div className="editor-heading">
          <div>
            <span className="kicker">REVIEW &amp; EDIT SETS · SCREEN {screenNumber}</span>
            <h2 id="review-title">Screen {screenNumber} Review</h2>
            <p>Edit sets, reps, and % 1RM for each station below, or tap a station name to swap its lift.</p>
          </div>
          <button type="button" className="close-button" onClick={onClose} aria-label="Close review">×</button>
        </div>

        <BoxCountStepper count={screen.stations.length} onChange={onBoxCount} label={`Stations on screen ${screenNumber}`} />

        <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", marginTop: "0.75rem" }}>
          {screen.stations.map((station, index) => {
            const exercise = !isSupport(station.name)
            return (
              <div
                key={index}
                style={{
                  ...colorStyle(boxColor(index)),
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderLeft: `4px solid ${boxColor(index)}`,
                  borderRadius: "12px",
                  padding: "0.75rem 0.9rem",
                  background: "rgba(255,255,255,0.03)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
                  <button
                    type="button"
                    onClick={() => onEditBox(index)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.65rem",
                      background: "none",
                      border: "none",
                      color: "inherit",
                      cursor: "pointer",
                      padding: 0,
                      textAlign: "left",
                    }}
                    aria-label={`Change lift for station ${index + 1}, currently ${station.name}`}
                  >
                    <b style={{ color: boxColor(index), fontSize: "0.85rem", letterSpacing: "0.06em" }}>STATION {index + 1}</b>
                    <strong style={{ fontSize: "1.05rem" }}>{station.name}</strong>
                    <em style={{ fontSize: "0.8rem", opacity: 0.7, fontStyle: "normal" }}>(Change lift ›)</em>
                  </button>
                  {exercise ? (
                    <button type="button" className="add-set" onClick={() => onAddSet(index)}>＋ Add set</button>
                  ) : null}
                </div>

                {exercise ? (
                  <div style={{ marginTop: "0.6rem" }}>
                    <div className="editor-columns"><span>SET</span><span>REPS</span><span>% 1RM</span><span /></div>
                    <div className="editor-rows">
                      {station.sets.map((set, setIndex) => (
                        <div className="editor-row" key={setIndex}>
                          <b>SET {String(setIndex + 1).padStart(2, "0")}</b>
                          <label>
                            <span className="sr-only">Station {index + 1} Set {setIndex + 1} reps</span>
                            <input
                              type="number"
                              min="1"
                              max="999"
                              value={set.reps}
                              onChange={(event) => onChangeSet(index, setIndex, "reps", Math.max(1, Number(event.target.value) || 1))}
                            />
                          </label>
                          <label>
                            <span className="sr-only">Station {index + 1} Set {setIndex + 1} percent of 1RM</span>
                            <input
                              type="number"
                              min="0"
                              max="200"
                              placeholder="—"
                              value={set.percent ?? ""}
                              onChange={(event) => onChangeSet(index, setIndex, "percent", event.target.value === "" ? undefined : Math.max(0, Math.min(200, Number(event.target.value))))}
                            />
                          </label>
                          <button
                            type="button"
                            className="remove-set"
                            aria-label={`Remove set ${setIndex + 1} from station ${index + 1}`}
                            disabled={station.sets.length <= 1}
                            onClick={() => onRemoveSet(index, setIndex)}
                          >
                            −
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <small style={{ display: "block", marginTop: "0.35rem", opacity: 0.65 }}>Support station (no sets)</small>
                )}
              </div>
            )
          })}
        </div>

        <div className="editor-footer">
          <button type="button" className="add-set" onClick={onClose}>Done</button>
          <button type="button" className="save-editor" onClick={onNextScreen}>
            {isLastScreen ? "Build next screen ›" : `Build screen ${screenNumber + 1} ›`}
          </button>
        </div>
      </section>
    </div>
  )
}

export default function WorkoutProjector() {
  const [catalog, setCatalog] = useState<Catalog>(initialCatalog)
  const [screens, setScreens] = useState<WorkoutScreen[]>(() => initialScreens(initialCatalog))
  const [activeScreenId, setActiveScreenId] = useState(1)
  const [workoutTitle] = useState("Sprints / Hurdles Offseason Phase 2 Day 1 Lift")
  const [editingPauseForId, setEditingPauseForId] = useState<number | null>(null)
  const [newLiftName, setNewLiftName] = useState("")
  const [status, setStatus] = useState("Projector window not open")
  const [pickerPosition, setPickerPosition] = useState<number | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [draggedScreenIndex, setDraggedScreenIndex] = useState<number | null>(null)
  const [dragOverScreenIndex, setDragOverScreenIndex] = useState<number | null>(null)
  const [projectorScreenId, setProjectorScreenId] = useState<number | null>(null)
  const [projectorSnapshot, setProjectorSnapshot] = useState<ProjectorSnapshot | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const channelRef = useRef<BroadcastChannel | null>(null)
  const screensRef = useRef(screens)
  const activeScreenIdRef = useRef(activeScreenId)
  screensRef.current = screens
  activeScreenIdRef.current = activeScreenId

  const activeIndex = Math.max(0, screens.findIndex((screen) => screen.id === activeScreenId))
  const activeScreen = screens[activeIndex]
  const totalSeconds = useMemo(() => estimateTotal(screens), [screens])
  const remainingSeconds = useMemo(() => estimateRemaining(screens, activeIndex), [screens, activeIndex])
  const screenColors = useMemo(() => buildScreenColors(screens), [screens])
  const liftUsage = useMemo(() => buildLiftUsage(screens), [screens])
  const activeColors = screenColors[activeIndex] ?? []
  const runningKey = screens.filter((screen) => screen.timer.running).map((screen) => screen.id).join(",")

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
        if (screen) channel.postMessage({ type: "snapshot", screenId: screen.id, payload: makeProjectorSnapshot(screen, screensRef.current) })
      }
      if (event.data.type === "snapshot" && event.data.payload && event.data.screenId === projectorId) setProjectorSnapshot(event.data.payload)
    }
    if (projectorId > 0) channel.postMessage({ type: "request", screenId: projectorId })
    return () => {
      channel.close()
      channelRef.current = null
    }
  }, [])

  useEffect(() => {
    if (projectorScreenId !== null) return
    const channel = channelRef.current
    if (!channel) return
    screens.forEach((screen, index) => channel.postMessage({
      type: "snapshot",
      screenId: screen.id,
      payload: makeProjectorSnapshot(screen, screens, index),
    }))
  }, [screens, projectorScreenId])

  useEffect(() => {
    if (!runningKey || projectorScreenId !== null) return
    const intervalId = window.setInterval(() => {
      let shouldBuzz = false
      let shouldDing = false
      let countdownPipSeconds: number | null = null
      let nextActiveScreenId: number | null = null
      const currentScreens = screensRef.current
      const currentActiveId = activeScreenIdRef.current

      const nextScreens = currentScreens.map((screen, index): WorkoutScreen => {
        const timer = screen.timer
        if (!timer.running) return screen

        if (timer.remaining > 1) {
          const nextRemaining = timer.remaining - 1
          if (nextRemaining >= 1 && nextRemaining <= 3) {
            countdownPipSeconds = nextRemaining
          }
          return { ...screen, timer: { ...timer, remaining: nextRemaining } }
        }

        if (timer.phase === "work") {
          if (timer.currentRotation < screen.stations.length) {
            shouldBuzz = true
            return {
              ...screen,
              timer: {
                ...timer,
                phase: "change",
                remaining: screen.changeSeconds,
                currentRotation: timer.currentRotation + 1,
              },
            }
          }
          if (timer.currentSet < getSetCount(screen)) {
            shouldBuzz = true
            return {
              ...screen,
              timer: {
                ...timer,
                phase: "change",
                remaining: screen.changeSeconds,
                currentSet: timer.currentSet + 1,
                currentRotation: 1,
              },
            }
          }
          const pairingPause = Math.max(0, screen.pauseAfterSeconds)
          if (pairingPause > 0 && index < currentScreens.length - 1) {
            shouldBuzz = true
            return { ...screen, timer: { ...timer, phase: "pause", remaining: pairingPause } }
          }
          if (screen.id === currentActiveId) {
            nextActiveScreenId = index === currentScreens.length - 1 ? null : currentScreens[index + 1].id
          }
          if (nextActiveScreenId) shouldDing = true
          else shouldBuzz = true
          return { ...screen, timer: { ...timer, phase: "complete", remaining: 0, running: false } }
        }

        if (timer.phase === "change") {
          shouldDing = true
          return {
            ...screen,
            timer: {
              ...timer,
              phase: "work",
              remaining: screen.workSeconds,
            },
          }
        }

        if (timer.phase === "pause") {
          if (screen.id === currentActiveId) {
            nextActiveScreenId = index === currentScreens.length - 1 ? null : currentScreens[index + 1].id
          }
          if (nextActiveScreenId) shouldDing = true
          else shouldBuzz = true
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

      if (shouldBuzz) playBuzzer()
      else if (shouldDing) playStartingDing()
      else if (countdownPipSeconds !== null) playCountdownPip(countdownPipSeconds)
    }, 1000)
    return () => window.clearInterval(intervalId)
  }, [runningKey, projectorScreenId])

  useEffect(() => {
    const handleFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener("fullscreenchange", handleFullscreen)
    return () => document.removeEventListener("fullscreenchange", handleFullscreen)
  }, [])

  const updateActiveScreen = useCallback((updater: (screen: WorkoutScreen) => WorkoutScreen) => {
    setScreens((current) => current.map((screen) => screen.id === activeScreenId ? updater(screen) : screen))
  }, [activeScreenId])

  const updateScreenPause = (screenId: number, seconds: number) => {
    const safeSeconds = Math.max(0, Math.min(180, seconds))
    setScreens((current) => current.map((screen) => {
      if (screen.id !== screenId) return screen
      const updatedTimer = screen.timer.phase === "pause"
        ? { ...screen.timer, remaining: Math.min(screen.timer.remaining, safeSeconds) }
        : screen.timer
      return { ...screen, pauseAfterSeconds: safeSeconds, timer: updatedTimer }
    }))
  }

  const skipPause = () => {
    if (!activeScreen || activeScreen.timer.phase !== "pause") return
    primeBuzzer()
    playStartingDing()
    const currentScreens = screensRef.current
    const nextScreen = currentScreens[activeIndex + 1]
    const nextScreens = currentScreens.map((screen, index): WorkoutScreen => {
      if (index === activeIndex) {
        return { ...screen, timer: { ...screen.timer, phase: "complete", remaining: 0, running: false } }
      }
      if (nextScreen && index === activeIndex + 1) {
        return {
          ...screen,
          timer: { ...createTimer(screen.workSeconds), running: true },
          stations: screen.stations.map((station) => ({ ...station, completedSets: station.sets.map(() => false) })),
        }
      }
      return screen
    })
    screensRef.current = nextScreens
    setScreens(nextScreens)
    if (nextScreen) {
      setActiveScreenId(nextScreen.id)
      setStatus(`Skipped pause · started Screen ${activeIndex + 2}`)
    } else {
      setStatus("Skipped pause · screen complete")
    }
  }

  const updateStation = (stationIndex: number, updater: (station: Station) => Station) => updateActiveScreen((screen) => {
    const stations = screen.stations.map((station, index) => index === stationIndex ? updater(station) : station)
    return {
      ...screen,
      stations,
      title: deriveScreenTitle(stations, screen.title),
    }
  })

  const changeScreen = (screenId: number) => {
    setActiveScreenId(screenId)
    setStatus(`Screen ${Math.max(1, screens.findIndex((screen) => screen.id === screenId) + 1)} selected`)
  }

  const reorderScreens = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= screens.length || toIndex >= screens.length) return
    setScreens((current) => {
      const updated = [...current]
      const [moved] = updated.splice(fromIndex, 1)
      updated.splice(toIndex, 0, moved)
      return updated
    })
    setStatus(`Moved screen to position ${toIndex + 1}`)
  }

  const beginWorkout = () => {
    primeBuzzer()
    playStartingDing()
    updateActiveScreen((screen) => ({
      ...screen,
      timer: { ...createTimer(screen.workSeconds), running: true },
      stations: screen.stations.map((station) => ({ ...station, completedSets: station.sets.map(() => false) })),
    }))
    setStatus("Workout started · audio cues enabled")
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
    setStatus(`${name} assigned to station ${stationIndex + 1}`)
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
      const cleaned = stations.map((station) => ({ ...station, completedSets: station.sets.map(() => false) }))
      return {
        ...screen,
        stations: cleaned,
        title: deriveScreenTitle(cleaned, screen.title),
        timer: createTimer(screen.workSeconds),
      }
    })
    setPickerPosition((current) => current !== null && current >= nextCount ? nextCount - 1 : current)
    setStatus(`${nextCount} station${nextCount === 1 ? "" : "s"} on screen ${activeIndex + 1} · timer reset`)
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

  const addLiftInPicker = () => {
    const name = newLiftName.trim()
    if (!name) return
    const sets = [{ reps: 10 }, { reps: 10 }, { reps: 10 }]
    const nextCatalog = { ...catalog, [name]: sets }
    setCatalog(nextCatalog)
    setNewLiftName("")
    if (pickerPosition !== null) {
      updateStation(pickerPosition, () => ({ name, sets: cloneSets(sets), completedSets: sets.map(() => false) }))
      setStatus(`${name} added & assigned to station ${pickerPosition + 1}`)
      if (pickerPosition < activeScreen.stations.length - 1) {
        setPickerPosition(pickerPosition + 1)
      } else {
        setPickerPosition(null)
        setReviewOpen(true)
      }
    }
  }

  const addScreen = () => {
    const id = Math.max(0, ...screens.map((screen) => screen.id)) + 1
    const boxCount = activeScreen.stations.length
    const screen = createScreen(
      id,
      `New screen ${screens.length + 1}`,
      Array.from({ length: boxCount }, () => "Rest"),
      catalog,
      activeScreen.workSeconds,
      activeScreen.changeSeconds,
      activeScreen.pauseAfterSeconds,
    )
    setScreens((current) => [...current, screen])
    setActiveScreenId(id)
    setReviewOpen(false)
    setPickerPosition(0)
    setStatus(`Screen ${screens.length + 1} added · pick a lift for Station 1`)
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

          <section className="rail-section screen-picker" aria-label="Workout screens">
            <div className="rail-heading"><b>Screens &amp; Transition Pauses</b><span>{activeIndex + 1} of {screens.length}</span></div>
            <div className="screen-list" style={{ maxHeight: "265px" }}>
              {screens.map((screen, index) => {
                const hasNext = index < screens.length - 1
                const isEditingPause = editingPauseForId === screen.id
                return (
                  <div key={screen.id} style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                    <button
                      type="button"
                      draggable
                      onDragStart={(event) => {
                        setDraggedScreenIndex(index)
                        event.dataTransfer.effectAllowed = "move"
                      }}
                      onDragOver={(event) => {
                        event.preventDefault()
                        if (dragOverScreenIndex !== index) setDragOverScreenIndex(index)
                      }}
                      onDragLeave={() => {
                        if (dragOverScreenIndex === index) setDragOverScreenIndex(null)
                      }}
                      onDrop={(event) => {
                        event.preventDefault()
                        if (draggedScreenIndex !== null) reorderScreens(draggedScreenIndex, index)
                        setDraggedScreenIndex(null)
                        setDragOverScreenIndex(null)
                      }}
                      onDragEnd={() => {
                        setDraggedScreenIndex(null)
                        setDragOverScreenIndex(null)
                      }}
                      style={{
                        cursor: "grab",
                        opacity: draggedScreenIndex === index ? 0.5 : 1,
                        outline: dragOverScreenIndex === index && draggedScreenIndex !== index ? "2px dashed var(--green, #4ade80)" : undefined,
                      }}
                      className={`screen-choice ${screen.id === activeScreen.id ? "screen-choice-active" : ""}`}
                      onClick={() => changeScreen(screen.id)}
                      aria-current={screen.id === activeScreen.id ? "step" : undefined}
                    >
                      <span aria-hidden="true" style={{ opacity: 0.55, fontWeight: 900 }}>⋮⋮</span>
                      <b>{index + 1}</b>
                      <span className="screen-choice-title">{screen.title}</span>
                      <small className="screen-station-badge">{screen.stations.length} ST</small>
                    </button>

                    {hasNext ? (
                      <div
                        style={{
                          marginLeft: "0.75rem",
                          paddingLeft: "0.6rem",
                          borderLeft: "2px dashed rgba(255, 189, 70, 0.35)",
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.35rem",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setEditingPauseForId(isEditingPause ? null : screen.id)}
                          style={{
                            alignSelf: "flex-start",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.35rem",
                            padding: "0.18rem 0.5rem",
                            borderRadius: "999px",
                            border: "1px solid rgba(255, 189, 70, 0.35)",
                            background: isEditingPause ? "rgba(255, 189, 70, 0.18)" : "rgba(255, 255, 255, 0.04)",
                            color: screen.pauseAfterSeconds > 0 ? "var(--amber, #ffbd46)" : "#9aa5a8",
                            fontSize: "0.68rem",
                            fontWeight: 800,
                            cursor: "pointer",
                          }}
                          aria-expanded={isEditingPause}
                          aria-label={`Adjust pause between Screen ${index + 1} and Screen ${index + 2}`}
                        >
                          <span>⏸ {screen.pauseAfterSeconds > 0 ? `${formatShortPause(screen.pauseAfterSeconds)} pause` : "No pause"} → Screen {index + 2}</span>
                          <span style={{ opacity: 0.75 }}>{isEditingPause ? "▲" : "✎"}</span>
                        </button>

                        {isEditingPause ? (
                          <div
                            style={{
                              padding: "0.5rem 0.6rem",
                              borderRadius: "8px",
                              background: "#15191b",
                              border: "1px solid #374044",
                              display: "flex",
                              flexDirection: "column",
                              gap: "0.45rem",
                            }}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.72rem" }}>
                              <span style={{ color: "#cfd6d8", fontWeight: 700 }}>Screen {index + 1} → {index + 2} pause</span>
                              <b style={{ color: "var(--accent, #c7f13b)", fontFamily: "var(--font-mono)" }}>
                                {formatShortPause(screen.pauseAfterSeconds)}
                              </b>
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="120"
                              step="5"
                              value={screen.pauseAfterSeconds}
                              onChange={(event) => updateScreenPause(screen.id, Number(event.target.value))}
                              aria-label={`Pause duration between Screen ${index + 1} and Screen ${index + 2}`}
                              style={{ width: "100%", accentColor: "var(--amber, #ffbd46)", cursor: "pointer" }}
                            />
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem" }}>
                              {[0, 10, 15, 30, 45, 60].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => updateScreenPause(screen.id, preset)}
                                  style={{
                                    padding: "0.18rem 0.42rem",
                                    borderRadius: "5px",
                                    border: screen.pauseAfterSeconds === preset ? "1px solid var(--amber, #ffbd46)" : "1px solid #353d40",
                                    background: screen.pauseAfterSeconds === preset ? "rgba(255, 189, 70, 0.2)" : "#1c2123",
                                    color: screen.pauseAfterSeconds === preset ? "var(--amber, #ffbd46)" : "#cfd6d8",
                                    fontSize: "0.66rem",
                                    fontWeight: 800,
                                    cursor: "pointer",
                                  }}
                                >
                                  {preset === 0 ? "Off" : `${preset}s`}
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>
            <div className="screen-navigation"><button type="button" onClick={() => changeScreen(screens[Math.max(0, activeIndex - 1)].id)} disabled={activeIndex === 0}>‹ Prev Screen</button><button type="button" onClick={() => changeScreen(screens[Math.min(screens.length - 1, activeIndex + 1)].id)} disabled={activeIndex === screens.length - 1}>Next Screen ›</button></div>
            <div className="screen-actions"><button type="button" onClick={addScreen}>＋ Add Screen</button><button type="button" onClick={removeScreen} disabled={screens.length <= 1}>Remove Screen</button></div>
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

          <div className="workout-controls">
            <button type="button" className="begin-button" onClick={beginWorkout}>Begin Workout</button>
            <button type="button" className="play-button" onClick={toggleRun}>{activeScreen.timer.running ? "Ⅱ  Pause" : "▶  Play"}</button>
            {activeScreen.timer.phase === "pause" ? (
              <button
                type="button"
                className="pause-button"
                onClick={skipPause}
                style={{ background: "var(--amber, #ffbd46)", color: "#111314", fontWeight: 900 }}
              >
                Skip Pause ›
              </button>
            ) : (
              <button type="button" className="pause-button" onClick={toggleRun} disabled={!activeScreen.timer.running}>Pause</button>
            )}
            <button type="button" className="reset-button" onClick={resetScreen}>Reset</button>
            <button type="button" className="open-projector-button" onClick={openProjector}>Open Projector Window</button>
            <button type="button" className="fullscreen-button" onClick={toggleFullscreen}>{isFullscreen ? "Exit Fullscreen" : "Fullscreen in This Window"}</button>
            <span className="projection-status"><i />{status}</span>
          </div>
        </aside>

        <section className="projection-workspace" aria-label="Live workout projection">
          <div className="projection-heading">
            <span>LIVE PROJECTION · SCREEN {activeIndex + 1}/{screens.length}</span>
            <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
              {activeScreen.timer.phase === "pause" ? (
                <button
                  type="button"
                  onClick={skipPause}
                  style={{ background: "var(--amber, #ffbd46)", color: "#111314", borderColor: "var(--amber, #ffbd46)" }}
                >
                  Skip Pause ›
                </button>
              ) : null}
              <button type="button" onClick={() => setReviewOpen(true)}>✎ Edit Sets / Reps</button>
              <button type="button" onClick={openProjector}>↗ Open this screen</button>
            </div>
          </div>
          <ProjectionCanvas
            screen={activeScreen}
            colors={activeColors}
            screenIndex={activeIndex}
            screenCount={screens.length}
            pauseSeconds={activeScreen.pauseAfterSeconds}
            totalSeconds={totalSeconds}
            remainingSeconds={remainingSeconds}
            editable
            onToggleSet={toggleSet}
            onSelectStation={startBuilder}
            onSkipPause={skipPause}
          />
        </section>
      </div>

      <LiftPickerDialog
        screens={screens}
        activeIndex={activeIndex}
        stations={activeScreen.stations}
        position={pickerPosition}
        liftNames={Object.keys(catalog)}
        usage={liftUsage}
        screenNumber={activeIndex + 1}
        newLiftName={newLiftName}
        onNewLiftNameChange={setNewLiftName}
        onAddLift={addLiftInPicker}
        onChoose={(name) => pickerPosition !== null && assignLift(pickerPosition, name)}
        onJump={setPickerPosition}
        onBoxCount={setBoxCount}
        onReview={() => { setPickerPosition(null); setReviewOpen(true) }}
        onClose={() => setPickerPosition(null)}
      />
      <ScreenReviewDialog
        open={reviewOpen}
        screen={activeScreen}
        screenNumber={activeIndex + 1}
        isLastScreen={activeIndex === screens.length - 1}
        onEditBox={startBuilder}
        onBoxCount={setBoxCount}
        onChangeSet={updatePrescription}
        onAddSet={addPrescriptionSet}
        onRemoveSet={removePrescriptionSet}
        onNextScreen={buildNextScreen}
        onClose={() => setReviewOpen(false)}
      />
    </main>
  )
}

function makeProjectorSnapshot(screen: WorkoutScreen, screens: WorkoutScreen[], suppliedIndex?: number): ProjectorSnapshot {
  const index = suppliedIndex ?? screens.findIndex((item) => item.id === screen.id)
  return {
    screen,
    colors: buildScreenColors(screens)[Math.max(0, index)] ?? [],
    screenIndex: Math.max(0, index),
    screenCount: screens.length,
    pauseSeconds: Math.max(0, screen.pauseAfterSeconds),
    totalSeconds: estimateTotal(screens),
    remainingSeconds: estimateRemaining(screens, Math.max(0, index)),
  }
}

function ProjectorView({ snapshot }: { snapshot: ProjectorSnapshot }) {
  const { screen, colors, screenIndex, screenCount, pauseSeconds, totalSeconds, remainingSeconds } = snapshot
  return (
    <main className="projector-page">
      <header className="projector-topbar"><span className="school-emblem">J</span><b>JACKSON HIGH SCHOOL</b><span>WORKOUT SCREENS</span><i /> <strong>SCREEN {screenIndex + 1} / {screenCount}</strong></header>
      <ProjectionCanvas
        screen={screen}
        colors={colors ?? []}
        screenIndex={screenIndex}
        screenCount={screenCount}
        pauseSeconds={pauseSeconds}
        totalSeconds={totalSeconds}
        remainingSeconds={remainingSeconds}
        editable={false}
        compact
      />
    </main>
  )
}