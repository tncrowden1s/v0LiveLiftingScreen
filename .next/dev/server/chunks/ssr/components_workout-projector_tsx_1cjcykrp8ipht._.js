module.exports = [
"[project]/components/workout-projector.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>WorkoutProjector
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
"use client";
;
;
const MAX_BOXES = 8;
const boxPalette = [
    "var(--green)",
    "var(--blue)",
    "var(--amber)",
    "var(--purple)",
    "#f87171",
    "#a3e635",
    "#f472b6",
    "#e2e8f0"
];
function boxColor(index) {
    return boxPalette[index % boxPalette.length];
}
function stationLabel(index) {
    return `STATION ${index + 1}`;
}
function isSupport(name) {
    return name === "Rest" || name === "Spotter";
}
function deriveScreenTitle(stations, fallbackTitle) {
    const activeLifts = stations.map((station)=>station.name).filter((name)=>!isSupport(name));
    if (!activeLifts.length) return stations.length ? "Rest / Recovery" : fallbackTitle;
    return activeLifts.join(" / ");
}
function buildScreenColors(screens) {
    return screens.map((screen)=>screen.stations.map((_, index)=>boxColor(index)));
}
function getRotatedStationColor(baseColors, stationIndex, currentRotation, stationCount) {
    if (!stationCount) return boxColor(stationIndex);
    const shift = ((currentRotation - 1) % stationCount + stationCount) % stationCount;
    const groupIndex = (stationIndex - shift + stationCount) % stationCount;
    return baseColors[groupIndex] ?? boxColor(groupIndex);
}
function buildLiftUsage(screens) {
    const usage = new Map();
    screens.forEach((screen, screenIndex)=>{
        screen.stations.forEach((station, boxIndex)=>{
            const list = usage.get(station.name) ?? [];
            list.push({
                screen: screenIndex + 1,
                box: boxIndex
            });
            usage.set(station.name, list);
        });
    });
    return usage;
}
function colorStyle(color) {
    return {
        "--tile-color": color
    };
}
const initialCatalog = {
    "Push Press": [
        {
            reps: 5,
            percent: 75
        },
        {
            reps: 5,
            percent: 81
        },
        {
            reps: 5,
            percent: 87
        }
    ],
    "Weighted Arm Swings": [
        {
            reps: 30
        },
        {
            reps: 30
        },
        {
            reps: 30
        }
    ],
    "Hang Clean": [
        {
            reps: 4,
            percent: 75
        },
        {
            reps: 4,
            percent: 80
        },
        {
            reps: 4,
            percent: 85
        }
    ],
    "Barbell Jump Squats": [
        {
            reps: 4
        },
        {
            reps: 4
        },
        {
            reps: 4
        }
    ],
    "Bench Press": [
        {
            reps: 6,
            percent: 73
        },
        {
            reps: 6,
            percent: 79
        },
        {
            reps: 6,
            percent: 85
        }
    ],
    "Pull Ups": [
        {
            reps: 8
        },
        {
            reps: 8
        },
        {
            reps: 8
        }
    ],
    "Hanging Leg Raises": [
        {
            reps: 10
        },
        {
            reps: 10
        },
        {
            reps: 10
        }
    ],
    "Exercise 1": [
        {
            reps: 5
        },
        {
            reps: 5
        },
        {
            reps: 5
        }
    ],
    "Superset Move": [
        {
            reps: 10
        },
        {
            reps: 10
        },
        {
            reps: 10
        }
    ],
    "Exercise 3": [
        {
            reps: 10
        },
        {
            reps: 10
        },
        {
            reps: 10
        }
    ],
    "Exercise 4": [
        {
            reps: 10
        },
        {
            reps: 10
        },
        {
            reps: 10
        }
    ]
};
function cloneSets(sets) {
    return sets.map((set)=>({
            ...set
        }));
}
function createTimer(workSeconds = 70) {
    return {
        phase: "work",
        remaining: workSeconds,
        running: false,
        currentSet: 1,
        currentRotation: 1
    };
}
function createStation(name, catalog) {
    const sets = name === "Rest" || name === "Spotter" ? [] : cloneSets(catalog[name] ?? [
        {
            reps: 10
        },
        {
            reps: 10
        },
        {
            reps: 10
        }
    ]);
    return {
        name,
        sets,
        completedSets: sets.map(()=>false)
    };
}
function createScreen(id, fallbackTitle, names, catalog, workSeconds = 70, changeSeconds = 5, pauseAfterSeconds = 5) {
    const stations = names.map((name)=>createStation(name, catalog));
    return {
        id,
        title: deriveScreenTitle(stations, fallbackTitle),
        workSeconds,
        changeSeconds,
        pauseAfterSeconds,
        stations,
        timer: createTimer(workSeconds)
    };
}
function initialScreens(catalog) {
    return [
        createScreen(1, "Screen 1", [
            "Push Press",
            "Weighted Arm Swings",
            "Rest",
            "Spotter"
        ], catalog, 70, 5, 5),
        createScreen(2, "Screen 2", [
            "Exercise 1",
            "Superset Move",
            "Exercise 3",
            "Exercise 4"
        ], catalog, 70, 5, 5),
        createScreen(3, "Screen 3", [
            "Hang Clean",
            "Hang Clean",
            "Barbell Jump Squats",
            "Spotter"
        ], catalog, 70, 5, 5),
        createScreen(4, "Screen 4", [
            "Bench Press",
            "Rest",
            "Pull Ups",
            "Spotter"
        ], catalog, 70, 5, 5),
        createScreen(5, "Screen 5", [
            "Hanging Leg Raises",
            "Weighted Arm Swings",
            "Rest",
            "Spotter"
        ], catalog, 70, 5, 5)
    ];
}
function getSetCount(screen) {
    return Math.max(1, ...screen.stations.map((station)=>station.sets.length));
}
function formatTime(totalSeconds) {
    const safe = Math.max(0, Math.ceil(totalSeconds));
    return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}
function formatDuration(totalSeconds) {
    const safe = Math.max(0, Math.ceil(totalSeconds));
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor(safe % 3600 / 60);
    const seconds = safe % 60;
    return hours > 0 ? `${hours}h ${String(minutes).padStart(2, "0")}m` : `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}
function formatShortPause(seconds) {
    if (seconds <= 0) return "Off";
    if (seconds >= 60) {
        const mins = Math.floor(seconds / 60);
        const rem = seconds % 60;
        return rem ? `${mins}m ${rem}s` : `${mins}m`;
    }
    return `${seconds}s`;
}
function screenDuration(screen) {
    return getSetCount(screen) * screen.stations.length * (screen.workSeconds + screen.changeSeconds);
}
function screenRemaining(screen, hasNextScreen) {
    const timer = screen.timer;
    const trailingPause = hasNextScreen ? Math.max(0, screen.pauseAfterSeconds) : 0;
    if (timer.phase === "complete") return 0;
    if (timer.phase === "pause") return timer.remaining;
    const rotationsPerSet = screen.stations.length;
    const allWorkIntervals = getSetCount(screen) * rotationsPerSet;
    const completedIntervals = (timer.currentSet - 1) * rotationsPerSet + timer.currentRotation - 1;
    const intervalsAfterCurrent = Math.max(0, allWorkIntervals - completedIntervals - 1);
    if (timer.phase === "work") {
        return timer.remaining + screen.changeSeconds + intervalsAfterCurrent * (screen.workSeconds + screen.changeSeconds) + trailingPause;
    }
    return timer.remaining + screen.workSeconds + intervalsAfterCurrent * (screen.workSeconds + screen.changeSeconds) + trailingPause;
}
function estimateTotal(screens) {
    return screens.reduce((sum, screen, index)=>{
        const pauseAfter = index < screens.length - 1 ? Math.max(0, screen.pauseAfterSeconds) : 0;
        return sum + screenDuration(screen) + pauseAfter;
    }, 0);
}
function estimateRemaining(screens, activeIndex) {
    const pending = screens.slice(activeIndex);
    if (!pending.length) return 0;
    const current = screenRemaining(pending[0], pending.length > 1);
    const future = pending.slice(1).reduce((sum, screen, idx)=>{
        const pauseAfter = idx < pending.length - 2 ? Math.max(0, screen.pauseAfterSeconds) : 0;
        return sum + screenDuration(screen) + pauseAfter;
    }, 0);
    return current + future;
}
function phaseLabel(phase) {
    if (phase === "change") return "WEIGHT CHANGE";
    if (phase === "pause") return "NEXT SCREEN";
    if (phase === "complete") return "SCREEN COMPLETE";
    return "WORK";
}
let audioContext = null;
function primeBuzzer() {
    if ("TURBOPACK compile-time truthy", 1) return;
    //TURBOPACK unreachable
    ;
}
function playCountdownPip(secondsLeft) {
    primeBuzzer();
    if (!audioContext) return;
    try {
        const context = audioContext;
        const now = context.currentTime;
        const master = context.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.gain.exponentialRampToValueAtTime(0.5, now + 0.012);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        master.connect(context.destination);
        const osc = context.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(secondsLeft === 1 ? 740 : 587.33, now);
        osc.connect(master);
        osc.start(now);
        osc.stop(now + 0.15);
    } catch  {
    // Audio optional
    }
}
function playBuzzer() {
    primeBuzzer();
    if (!audioContext) return;
    try {
        const context = audioContext;
        const now = context.currentTime;
        const master = context.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.gain.exponentialRampToValueAtTime(0.85, now + 0.025);
        master.gain.setValueAtTime(0.85, now + 0.55);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
        master.connect(context.destination);
        for (const frequency of [
            146,
            154,
            292
        ]){
            const oscillator = context.createOscillator();
            const tone = context.createGain();
            oscillator.type = "sawtooth";
            oscillator.frequency.setValueAtTime(frequency, now);
            tone.gain.setValueAtTime(frequency === 292 ? 0.22 : 0.38, now);
            oscillator.connect(tone);
            tone.connect(master);
            oscillator.start(now);
            oscillator.stop(now + 0.96);
        }
    } catch  {
    // Audio optional
    }
}
function playStartingDing() {
    primeBuzzer();
    if (!audioContext) return;
    try {
        const context = audioContext;
        const now = context.currentTime;
        const master = context.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.gain.exponentialRampToValueAtTime(0.85, now + 0.015);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
        master.connect(context.destination);
        const harmonics = [
            {
                freq: 1046.5,
                amp: 0.55
            },
            {
                freq: 1567.98,
                amp: 0.3
            },
            {
                freq: 2093.0,
                amp: 0.22
            }
        ];
        for (const { freq, amp } of harmonics){
            const osc = context.createOscillator();
            const tone = context.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, now);
            tone.gain.setValueAtTime(amp, now);
            osc.connect(tone);
            tone.connect(master);
            osc.start(now);
            osc.stop(now + 1.18);
        }
    } catch  {
    // Audio optional
    }
}
function StationTile({ station, index, stationCount, color, timer, editable, gridPlacement, onToggleSet, onSelectStation }) {
    const label = stationLabel(index);
    const exercise = !isSupport(station.name);
    const clickable = Boolean(editable && onSelectStation);
    const badgeTopRight = stationCount === 4 ? index === 1 || index === 2 : index % 2 === 1;
    const isWorkPhase = timer.phase === "work";
    const isWeightChange = timer.phase === "change";
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
        style: {
            ...colorStyle(color),
            ...gridPlacement,
            ...clickable ? {
                cursor: "pointer"
            } : {},
            overflow: "hidden",
            alignItems: "center",
            textAlign: "center"
        },
        className: `projection-tile ${isWorkPhase ? "tile-work-active" : ""} ${isWeightChange ? "tile-change-pulse" : ""}`,
        onClick: clickable ? onSelectStation : undefined,
        role: clickable ? "button" : undefined,
        tabIndex: clickable ? 0 : undefined,
        "aria-label": clickable ? `${label}: ${station.name}. Click to choose lift` : undefined,
        onKeyDown: clickable ? (event)=>{
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelectStation?.();
            }
        } : undefined,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    display: "flex",
                    justifyContent: badgeTopRight ? "flex-end" : "flex-start",
                    alignSelf: "stretch",
                    width: "100%"
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "tile-position",
                    style: {
                        position: "static",
                        inset: "auto",
                        margin: 0,
                        alignSelf: badgeTopRight ? "flex-end" : "flex-start"
                    },
                    children: label
                }, void 0, false, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 364,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 356,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                style: {
                    textAlign: "center",
                    alignSelf: "center",
                    margin: "0 auto",
                    width: "100%",
                    maxWidth: "100%"
                },
                children: station.name
            }, void 0, false, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 377,
                columnNumber: 7
            }, this),
            exercise ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "tile-sets",
                "aria-label": `${station.name} sets`,
                style: {
                    gap: "0.55rem",
                    marginTop: "0.35rem",
                    justifyContent: "center",
                    alignSelf: "center"
                },
                children: station.sets.map((set, setIndex)=>{
                    const setNumber = setIndex + 1;
                    const isCompleteScreen = timer.phase === "complete";
                    const current = !isCompleteScreen && timer.currentSet === setNumber;
                    const done = station.completedSets[setIndex] || isCompleteScreen || setNumber < timer.currentSet;
                    const contents = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                style: {
                                    fontSize: "0.82rem",
                                    fontWeight: 800,
                                    letterSpacing: "0.06em"
                                },
                                children: [
                                    "SET ",
                                    setNumber
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 402,
                                columnNumber: 17
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                style: {
                                    fontSize: "clamp(1.25rem, 1.85vw, 1.65rem)",
                                    fontWeight: 900,
                                    lineHeight: 1.15
                                },
                                children: [
                                    set.reps,
                                    " Reps"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 405,
                                columnNumber: 17
                            }, this),
                            set.percent !== undefined ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("em", {
                                style: {
                                    fontSize: "clamp(0.98rem, 1.35vw, 1.22rem)",
                                    fontWeight: 800,
                                    fontStyle: "normal"
                                },
                                children: [
                                    set.percent,
                                    "% 1RM"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 409,
                                columnNumber: 19
                            }, this) : null
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 401,
                        columnNumber: 15
                    }, this);
                    const setBoxStyle = {
                        padding: "0.75rem 0.7rem",
                        minHeight: "4.8rem",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: "0.18rem",
                        minWidth: 0
                    };
                    return editable ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: `tile-set ${current ? "tile-set-current" : ""} ${done ? "tile-set-done" : ""}`,
                        style: setBoxStyle,
                        onClick: (event)=>{
                            event.stopPropagation();
                            onToggleSet?.(setIndex);
                        },
                        "aria-pressed": done,
                        "aria-label": `${station.name}, set ${setNumber}, ${set.reps} reps${set.percent !== undefined ? ` at ${set.percent}%` : ""}, ${done ? "complete" : "not complete"}`,
                        children: contents
                    }, `${station.name}-${setIndex}`, false, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 426,
                        columnNumber: 15
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: `tile-set ${current ? "tile-set-current" : ""} ${done ? "tile-set-done" : ""}`,
                        style: setBoxStyle,
                        children: contents
                    }, `${station.name}-${setIndex}`, false, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 441,
                        columnNumber: 15
                    }, this);
                })
            }, void 0, false, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 390,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "tile-rest-label",
                style: {
                    textAlign: "center",
                    alignSelf: "center",
                    color
                },
                children: station.name === "Rest" ? "REST & RESET" : "SPOT YOUR PARTNER"
            }, void 0, false, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 452,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workout-projector.tsx",
        lineNumber: 335,
        columnNumber: 5
    }, this);
}
function getClockwisePlacement(stationCount, index) {
    if (stationCount !== 4) return undefined;
    if (index === 0) return {
        gridColumn: 1,
        gridRow: 1
    };
    if (index === 1) return {
        gridColumn: 2,
        gridRow: 1
    };
    if (index === 2) return {
        gridColumn: 2,
        gridRow: 2
    };
    if (index === 3) return {
        gridColumn: 1,
        gridRow: 2
    };
    return undefined;
}
function ProjectionCanvas({ screen, colors, screenIndex, screenCount, pauseSeconds, totalSeconds, remainingSeconds, editable, onToggleSet, onSelectStation, onSkipPause, compact = false }) {
    const timer = screen.timer;
    const nextTitle = screenIndex < screenCount - 1 ? `SCREEN ${screenIndex + 2}` : "WORKOUT COMPLETE";
    const stationCount = screen.stations.length;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `projection-canvas ${compact ? "projection-fullscreen" : ""}`,
        style: {
            display: "flex",
            flexDirection: "column",
            gap: "0.85rem"
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem 1.5rem",
                    padding: "0.65rem 1rem",
                    borderRadius: "12px",
                    background: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid rgba(255, 255, 255, 0.08)"
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        style: {
                            fontSize: "clamp(1.1rem, 1.5vw, 1.45rem)",
                            fontWeight: 900,
                            letterSpacing: "0.06em"
                        },
                        children: [
                            "SCREEN ",
                            screenIndex + 1,
                            " / ",
                            screenCount,
                            " · SET ",
                            timer.currentSet,
                            " · ROTATION ",
                            timer.currentRotation,
                            " / ",
                            stationCount
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 525,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            display: "flex",
                            alignItems: "center",
                            gap: "1rem",
                            fontSize: "clamp(1.05rem, 1.4vw, 1.35rem)",
                            fontWeight: 700
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: [
                                    "EST. TOTAL ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        style: {
                                            fontWeight: 900
                                        },
                                        children: formatDuration(totalSeconds)
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 537,
                                        columnNumber: 28
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 537,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                style: {
                                    opacity: 0.35
                                },
                                children: "|"
                            }, void 0, false, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 538,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: [
                                    "TIME REMAINING ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        style: {
                                            fontWeight: 900
                                        },
                                        children: formatDuration(remainingSeconds)
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 539,
                                        columnNumber: 32
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 539,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 528,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 512,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    position: "relative",
                    flex: 1,
                    minHeight: 0,
                    display: "flex",
                    flexDirection: "column"
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: `projection-grid projection-grid-count-${stationCount}`,
                        style: stationCount === 4 ? {
                            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                            gridTemplateRows: "repeat(2, minmax(0, 1fr))"
                        } : undefined,
                        children: screen.stations.map((station, index)=>{
                            const rotatedColor = getRotatedStationColor(colors, index, timer.currentRotation, stationCount);
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(StationTile, {
                                station: station,
                                index: index,
                                stationCount: stationCount,
                                color: rotatedColor,
                                timer: timer,
                                editable: editable,
                                gridPlacement: getClockwisePlacement(stationCount, index),
                                onToggleSet: (setIndex)=>onToggleSet?.(index, setIndex),
                                onSelectStation: onSelectStation ? ()=>onSelectStation(index) : undefined
                            }, `${screen.id}-${index}`, false, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 551,
                                columnNumber: 15
                            }, this);
                        })
                    }, void 0, false, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 544,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: `timer-orb orb-${timer.phase}`,
                        "aria-live": "off",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                style: {
                                    fontSize: "clamp(2.2rem, 3.6vw, 3.3rem)"
                                },
                                children: formatTime(timer.remaining)
                            }, void 0, false, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 568,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "orb-status",
                                style: {
                                    fontSize: "clamp(0.9rem, 1.2vw, 1.15rem)",
                                    fontWeight: 900
                                },
                                children: [
                                    timer.phase === "complete" && screenIndex === screenCount - 1 ? "WORKOUT COMPLETE" : phaseLabel(timer.phase),
                                    timer.running ? " · LIVE" : " · PAUSED"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 569,
                                columnNumber: 11
                            }, this),
                            timer.phase === "pause" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "orb-next",
                                        children: pauseSeconds > 0 ? `${nextTitle} IN ${timer.remaining}s` : nextTitle
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 575,
                                        columnNumber: 15
                                    }, this),
                                    editable && onSkipPause ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: onSkipPause,
                                        style: {
                                            marginTop: "0.2rem",
                                            padding: "0.28rem 0.65rem",
                                            borderRadius: "999px",
                                            border: "1px solid var(--amber, #ffbd46)",
                                            background: "var(--amber, #ffbd46)",
                                            color: "#111314",
                                            fontSize: "0.72rem",
                                            fontWeight: 900,
                                            letterSpacing: "0.04em",
                                            cursor: "pointer"
                                        },
                                        children: "Skip Pause ›"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 577,
                                        columnNumber: 17
                                    }, this) : null
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 574,
                                columnNumber: 13
                            }, this) : null
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 567,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 543,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workout-projector.tsx",
        lineNumber: 508,
        columnNumber: 5
    }, this);
}
function BoxCountStepper({ count, onChange, label }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "box-stepper",
        role: "group",
        "aria-label": label,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                children: "Stations on screen"
            }, void 0, false, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 607,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                onClick: ()=>onChange(count - 1),
                disabled: count <= 1,
                "aria-label": "Remove a station",
                children: "−"
            }, void 0, false, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 608,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("output", {
                "aria-live": "polite",
                children: count
            }, void 0, false, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 609,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                onClick: ()=>onChange(count + 1),
                disabled: count >= MAX_BOXES,
                "aria-label": "Add a station",
                children: "+"
            }, void 0, false, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 610,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workout-projector.tsx",
        lineNumber: 606,
        columnNumber: 5
    }, this);
}
function UsageChips({ uses, screenNumber }) {
    if (!uses.length) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: "usage-chips",
        children: uses.map((use)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("i", {
                style: colorStyle(boxColor(use.box)),
                className: use.screen === screenNumber ? "usage-chip-here" : undefined,
                children: [
                    "S",
                    use.screen,
                    "·ST",
                    use.box + 1
                ]
            }, `${use.screen}-${use.box}`, true, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 619,
                columnNumber: 26
            }, this))
    }, void 0, false, {
        fileName: "[project]/components/workout-projector.tsx",
        lineNumber: 618,
        columnNumber: 5
    }, this);
}
function LiftPickerDialog({ screens, activeIndex, stations, position, liftNames, usage, screenNumber, newLiftName, onNewLiftNameChange, onAddLift, onChoose, onJump, onBoxCount, onReview, onClose }) {
    if (position === null || !stations[position]) return null;
    const station = stations[position];
    const unusedLifts = liftNames.filter((name)=>!isSupport(name) && (usage.get(name)?.length ?? 0) === 0);
    const usedLifts = liftNames.filter((name)=>!isSupport(name) && (usage.get(name)?.length ?? 0) > 0);
    const choices = [
        "Rest",
        "Spotter",
        ...unusedLifts,
        ...usedLifts
    ];
    const previousScreens = screens.slice(0, activeIndex);
    const isLast = position === stations.length - 1;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "dialog-backdrop",
        role: "presentation",
        onMouseDown: (event)=>{
            if (event.target === event.currentTarget) onClose();
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
            className: "set-editor lift-picker",
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "lift-picker-title",
            style: {
                ...colorStyle(boxColor(position)),
                maxHeight: "90vh",
                overflowY: "auto"
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "editor-heading",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "kicker builder-kicker",
                                    children: [
                                        "BUILD SCREEN ",
                                        screenNumber,
                                        " · STATION ",
                                        position + 1,
                                        " OF ",
                                        stations.length
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 672,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                    id: "lift-picker-title",
                                    children: [
                                        "Pick a lift for Station ",
                                        position + 1
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 673,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: isLast ? "Last station — picking a lift opens the review screen to edit sets, reps & %." : `Picking a lift automatically advances to Station ${position + 2}.`
                                }, void 0, false, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 674,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 671,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            className: "close-button",
                            onClick: onClose,
                            "aria-label": "Close screen builder",
                            children: "×"
                        }, void 0, false, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 676,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 670,
                    columnNumber: 9
                }, this),
                previousScreens.length > 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    style: {
                        marginBottom: "0.75rem",
                        padding: "0.6rem 0.75rem",
                        borderRadius: "10px",
                        background: "rgba(255, 255, 255, 0.04)",
                        border: "1px solid rgba(255, 255, 255, 0.1)"
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            style: {
                                fontSize: "0.75rem",
                                fontWeight: 800,
                                letterSpacing: "0.07em",
                                opacity: 0.75,
                                marginBottom: "0.4rem"
                            },
                            children: "PREVIOUS SCREENS STATION ORDER"
                        }, void 0, false, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 689,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            style: {
                                display: "flex",
                                flexDirection: "column",
                                gap: "0.35rem"
                            },
                            children: previousScreens.map((prevScreen, prevIdx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    style: {
                                        display: "flex",
                                        flexWrap: "wrap",
                                        alignItems: "center",
                                        gap: "0.4rem",
                                        fontSize: "0.82rem"
                                    },
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            style: {
                                                minWidth: "3.1rem",
                                                opacity: 0.85
                                            },
                                            children: [
                                                "Screen ",
                                                prevIdx + 1,
                                                ":"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workout-projector.tsx",
                                            lineNumber: 704,
                                            columnNumber: 19
                                        }, this),
                                        prevScreen.stations.map((st, stIdx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                style: {
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    gap: "0.3rem",
                                                    padding: "0.15rem 0.5rem",
                                                    borderRadius: "999px",
                                                    background: "rgba(255, 255, 255, 0.07)",
                                                    borderLeft: `3px solid ${boxColor(stIdx)}`
                                                },
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        style: {
                                                            fontSize: "0.72rem",
                                                            opacity: 0.8
                                                        },
                                                        children: [
                                                            "ST",
                                                            stIdx + 1
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workout-projector.tsx",
                                                        lineNumber: 718,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: st.name
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workout-projector.tsx",
                                                        lineNumber: 719,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, stIdx, true, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 706,
                                                columnNumber: 21
                                            }, this))
                                    ]
                                }, prevScreen.id, true, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 694,
                                    columnNumber: 17
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 692,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 680,
                    columnNumber: 11
                }, this) : null,
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(BoxCountStepper, {
                    count: stations.length,
                    onChange: onBoxCount,
                    label: `Stations on screen ${screenNumber}`
                }, void 0, false, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 728,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                    className: "builder-progress",
                    "aria-label": "Stations on this screen",
                    children: stations.map((item, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                style: colorStyle(boxColor(index)),
                                className: index === position ? "builder-step-current" : undefined,
                                "aria-current": index === position ? "step" : undefined,
                                onClick: ()=>onJump(index),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        children: index + 1
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 733,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: item.name
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 733,
                                        columnNumber: 33
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 732,
                                columnNumber: 13
                            }, this)
                        }, index, false, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 731,
                            columnNumber: 42
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 730,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "add-lift-row",
                    style: {
                        margin: "0.75rem 0"
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "sr-only",
                            htmlFor: "modal-new-lift-name",
                            children: "Add a new lift to library"
                        }, void 0, false, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 739,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                            id: "modal-new-lift-name",
                            value: newLiftName,
                            onChange: (event)=>onNewLiftNameChange(event.target.value),
                            onKeyDown: (event)=>{
                                if (event.key === "Enter" && newLiftName.trim()) {
                                    event.preventDefault();
                                    onAddLift();
                                }
                            },
                            placeholder: "Add new lift to library..."
                        }, void 0, false, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 740,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: onAddLift,
                            disabled: !newLiftName.trim(),
                            children: "+ Add & Assign"
                        }, void 0, false, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 752,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 738,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "lift-usage-summary",
                    children: "Rest & Spotter first, followed by unused lifts · previously selected lifts move below with screen & station tags (S = screen, ST = station)"
                }, void 0, false, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 755,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "lift-choice-grid",
                    children: choices.map((name)=>{
                        const uses = usage.get(name) ?? [];
                        const support = isSupport(name);
                        const selected = station.name === name;
                        const detail = support ? name === "Rest" ? "Recovery station" : "Partner support" : uses.length ? `Used ${uses.length} time${uses.length === 1 ? "" : "s"}: ${uses.map((use)=>`screen ${use.screen} station ${use.box + 1}`).join(", ")}` : name;
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            className: `lift-choice ${selected ? "lift-choice-active" : ""} ${uses.length && !support ? "lift-choice-used" : ""}`,
                            "aria-pressed": selected,
                            "aria-label": `${name}, ${detail}`,
                            onClick: ()=>onChoose(name),
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "lift-choice-icon",
                                    "aria-hidden": "true",
                                    children: name === "Rest" ? "—" : name === "Spotter" ? "+" : name.slice(0, 1).toUpperCase()
                                }, void 0, false, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 765,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "lift-choice-copy",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                            children: name
                                        }, void 0, false, {
                                            fileName: "[project]/components/workout-projector.tsx",
                                            lineNumber: 766,
                                            columnNumber: 50
                                        }, this),
                                        support ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                            children: detail
                                        }, void 0, false, {
                                            fileName: "[project]/components/workout-projector.tsx",
                                            lineNumber: 766,
                                            columnNumber: 74
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(UsageChips, {
                                            uses: uses,
                                            screenNumber: screenNumber
                                        }, void 0, false, {
                                            fileName: "[project]/components/workout-projector.tsx",
                                            lineNumber: 766,
                                            columnNumber: 100
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 766,
                                    columnNumber: 15
                                }, this),
                                selected ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "lift-choice-selected",
                                    children: "CURRENT"
                                }, void 0, false, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 767,
                                    columnNumber: 27
                                }, this) : null
                            ]
                        }, name, true, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 764,
                            columnNumber: 20
                        }, this);
                    })
                }, void 0, false, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 758,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "editor-footer",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            className: "add-set",
                            onClick: ()=>position > 0 && onJump(position - 1),
                            disabled: position === 0,
                            children: "‹ Previous station"
                        }, void 0, false, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 773,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            className: "save-editor",
                            onClick: ()=>isLast ? onReview() : onJump(position + 1),
                            children: isLast ? "Review & edit sets ›" : `Skip to Station ${position + 2} ›`
                        }, void 0, false, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 774,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 772,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/workout-projector.tsx",
            lineNumber: 669,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/workout-projector.tsx",
        lineNumber: 668,
        columnNumber: 5
    }, this);
}
function ScreenReviewDialog({ open, screen, screenNumber, isLastScreen, onEditBox, onBoxCount, onChangeSet, onAddSet, onRemoveSet, onNextScreen, onClose }) {
    if (!open) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "dialog-backdrop",
        role: "presentation",
        onMouseDown: (event)=>{
            if (event.target === event.currentTarget) onClose();
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
            className: "set-editor screen-review",
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "review-title",
            style: {
                maxHeight: "88vh",
                overflowY: "auto"
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "editor-heading",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "kicker",
                                    children: [
                                        "REVIEW & EDIT SETS · SCREEN ",
                                        screenNumber
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 814,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                    id: "review-title",
                                    children: [
                                        "Screen ",
                                        screenNumber,
                                        " Review"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 815,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: "Edit sets, reps, and % 1RM for each station below, or tap a station name to swap its lift."
                                }, void 0, false, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 816,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 813,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            className: "close-button",
                            onClick: onClose,
                            "aria-label": "Close review",
                            children: "×"
                        }, void 0, false, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 818,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 812,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(BoxCountStepper, {
                    count: screen.stations.length,
                    onChange: onBoxCount,
                    label: `Stations on screen ${screenNumber}`
                }, void 0, false, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 821,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    style: {
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.85rem",
                        marginTop: "0.75rem"
                    },
                    children: screen.stations.map((station, index)=>{
                        const exercise = !isSupport(station.name);
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            style: {
                                ...colorStyle(boxColor(index)),
                                border: "1px solid rgba(255,255,255,0.12)",
                                borderLeft: `4px solid ${boxColor(index)}`,
                                borderRadius: "12px",
                                padding: "0.75rem 0.9rem",
                                background: "rgba(255,255,255,0.03)"
                            },
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    style: {
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "0.75rem"
                                    },
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>onEditBox(index),
                                            style: {
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "0.65rem",
                                                background: "none",
                                                border: "none",
                                                color: "inherit",
                                                cursor: "pointer",
                                                padding: 0,
                                                textAlign: "left"
                                            },
                                            "aria-label": `Change lift for station ${index + 1}, currently ${station.name}`,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                    style: {
                                                        color: boxColor(index),
                                                        fontSize: "0.85rem",
                                                        letterSpacing: "0.06em"
                                                    },
                                                    children: [
                                                        "STATION ",
                                                        index + 1
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workout-projector.tsx",
                                                    lineNumber: 855,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                    style: {
                                                        fontSize: "1.05rem"
                                                    },
                                                    children: station.name
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workout-projector.tsx",
                                                    lineNumber: 856,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("em", {
                                                    style: {
                                                        fontSize: "0.8rem",
                                                        opacity: 0.7,
                                                        fontStyle: "normal"
                                                    },
                                                    children: "(Change lift ›)"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workout-projector.tsx",
                                                    lineNumber: 857,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workout-projector.tsx",
                                            lineNumber: 839,
                                            columnNumber: 19
                                        }, this),
                                        exercise ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            className: "add-set",
                                            onClick: ()=>onAddSet(index),
                                            children: "＋ Add set"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workout-projector.tsx",
                                            lineNumber: 860,
                                            columnNumber: 21
                                        }, this) : null
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 838,
                                    columnNumber: 17
                                }, this),
                                exercise ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    style: {
                                        marginTop: "0.6rem"
                                    },
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "editor-columns",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "SET"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workout-projector.tsx",
                                                    lineNumber: 866,
                                                    columnNumber: 53
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "REPS"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workout-projector.tsx",
                                                    lineNumber: 866,
                                                    columnNumber: 69
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "% 1RM"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workout-projector.tsx",
                                                    lineNumber: 866,
                                                    columnNumber: 86
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {}, void 0, false, {
                                                    fileName: "[project]/components/workout-projector.tsx",
                                                    lineNumber: 866,
                                                    columnNumber: 104
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workout-projector.tsx",
                                            lineNumber: 866,
                                            columnNumber: 21
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "editor-rows",
                                            children: station.sets.map((set, setIndex)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "editor-row",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                            children: [
                                                                "SET ",
                                                                String(setIndex + 1).padStart(2, "0")
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workout-projector.tsx",
                                                            lineNumber: 870,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "sr-only",
                                                                    children: [
                                                                        "Station ",
                                                                        index + 1,
                                                                        " Set ",
                                                                        setIndex + 1,
                                                                        " reps"
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/components/workout-projector.tsx",
                                                                    lineNumber: 872,
                                                                    columnNumber: 29
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                    type: "number",
                                                                    min: "1",
                                                                    max: "999",
                                                                    value: set.reps,
                                                                    onChange: (event)=>onChangeSet(index, setIndex, "reps", Math.max(1, Number(event.target.value) || 1))
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workout-projector.tsx",
                                                                    lineNumber: 873,
                                                                    columnNumber: 29
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workout-projector.tsx",
                                                            lineNumber: 871,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "sr-only",
                                                                    children: [
                                                                        "Station ",
                                                                        index + 1,
                                                                        " Set ",
                                                                        setIndex + 1,
                                                                        " percent of 1RM"
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/components/workout-projector.tsx",
                                                                    lineNumber: 882,
                                                                    columnNumber: 29
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                    type: "number",
                                                                    min: "0",
                                                                    max: "200",
                                                                    placeholder: "—",
                                                                    value: set.percent ?? "",
                                                                    onChange: (event)=>onChangeSet(index, setIndex, "percent", event.target.value === "" ? undefined : Math.max(0, Math.min(200, Number(event.target.value))))
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workout-projector.tsx",
                                                                    lineNumber: 883,
                                                                    columnNumber: 29
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workout-projector.tsx",
                                                            lineNumber: 881,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            type: "button",
                                                            className: "remove-set",
                                                            "aria-label": `Remove set ${setIndex + 1} from station ${index + 1}`,
                                                            disabled: station.sets.length <= 1,
                                                            onClick: ()=>onRemoveSet(index, setIndex),
                                                            children: "−"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workout-projector.tsx",
                                                            lineNumber: 892,
                                                            columnNumber: 27
                                                        }, this)
                                                    ]
                                                }, setIndex, true, {
                                                    fileName: "[project]/components/workout-projector.tsx",
                                                    lineNumber: 869,
                                                    columnNumber: 25
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/components/workout-projector.tsx",
                                            lineNumber: 867,
                                            columnNumber: 21
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 865,
                                    columnNumber: 19
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                    style: {
                                        display: "block",
                                        marginTop: "0.35rem",
                                        opacity: 0.65
                                    },
                                    children: "Support station (no sets)"
                                }, void 0, false, {
                                    fileName: "[project]/components/workout-projector.tsx",
                                    lineNumber: 906,
                                    columnNumber: 19
                                }, this)
                            ]
                        }, index, true, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 827,
                            columnNumber: 15
                        }, this);
                    })
                }, void 0, false, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 823,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "editor-footer",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            className: "add-set",
                            onClick: onClose,
                            children: "Done"
                        }, void 0, false, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 914,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            className: "save-editor",
                            onClick: onNextScreen,
                            children: isLastScreen ? "Build next screen ›" : `Build screen ${screenNumber + 1} ›`
                        }, void 0, false, {
                            fileName: "[project]/components/workout-projector.tsx",
                            lineNumber: 915,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 913,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/workout-projector.tsx",
            lineNumber: 811,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/workout-projector.tsx",
        lineNumber: 810,
        columnNumber: 5
    }, this);
}
function WorkoutProjector() {
    const [catalog, setCatalog] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(initialCatalog);
    const [screens, setScreens] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(()=>initialScreens(initialCatalog));
    const [activeScreenId, setActiveScreenId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(1);
    const [workoutTitle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("Sprints / Hurdles Offseason Phase 2 Day 1 Lift");
    const [editingPauseForId, setEditingPauseForId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [newLiftName, setNewLiftName] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [status, setStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("Projector window not open");
    const [pickerPosition, setPickerPosition] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [reviewOpen, setReviewOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [draggedScreenIndex, setDraggedScreenIndex] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [dragOverScreenIndex, setDragOverScreenIndex] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [projectorScreenId, setProjectorScreenId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [projectorSnapshot, setProjectorSnapshot] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isFullscreen, setIsFullscreen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const channelRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const screensRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(screens);
    const activeScreenIdRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(activeScreenId);
    screensRef.current = screens;
    activeScreenIdRef.current = activeScreenId;
    const activeIndex = Math.max(0, screens.findIndex((screen)=>screen.id === activeScreenId));
    const activeScreen = screens[activeIndex];
    const totalSeconds = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>estimateTotal(screens), [
        screens
    ]);
    const remainingSeconds = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>estimateRemaining(screens, activeIndex), [
        screens,
        activeIndex
    ]);
    const screenColors = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>buildScreenColors(screens), [
        screens
    ]);
    const liftUsage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>buildLiftUsage(screens), [
        screens
    ]);
    const activeColors = screenColors[activeIndex] ?? [];
    const runningKey = screens.filter((screen)=>screen.timer.running).map((screen)=>screen.id).join(",");
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const query = new URLSearchParams(window.location.search);
        const projectorId = Number(query.get("projector"));
        if (projectorId > 0) setProjectorScreenId(projectorId);
        if (typeof BroadcastChannel === "undefined") return;
        const channel = new BroadcastChannel("livelifting-projectors");
        channelRef.current = channel;
        channel.onmessage = (event)=>{
            if (event.data.type === "request" && event.data.screenId) {
                const screen = screensRef.current.find((item)=>item.id === event.data.screenId);
                if (screen) channel.postMessage({
                    type: "snapshot",
                    screenId: screen.id,
                    payload: makeProjectorSnapshot(screen, screensRef.current)
                });
            }
            if (event.data.type === "snapshot" && event.data.payload && event.data.screenId === projectorId) setProjectorSnapshot(event.data.payload);
        };
        if (projectorId > 0) channel.postMessage({
            type: "request",
            screenId: projectorId
        });
        return ()=>{
            channel.close();
            channelRef.current = null;
        };
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (projectorScreenId !== null) return;
        const channel = channelRef.current;
        if (!channel) return;
        screens.forEach((screen, index)=>channel.postMessage({
                type: "snapshot",
                screenId: screen.id,
                payload: makeProjectorSnapshot(screen, screens, index)
            }));
    }, [
        screens,
        projectorScreenId
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!runningKey || projectorScreenId !== null) return;
        const intervalId = window.setInterval(()=>{
            let shouldBuzz = false;
            let shouldDing = false;
            let countdownPipSeconds = null;
            let nextActiveScreenId = null;
            const currentScreens = screensRef.current;
            const currentActiveId = activeScreenIdRef.current;
            const nextScreens = currentScreens.map((screen, index)=>{
                const timer = screen.timer;
                if (!timer.running) return screen;
                if (timer.remaining > 1) {
                    const nextRemaining = timer.remaining - 1;
                    if (nextRemaining >= 1 && nextRemaining <= 3) {
                        countdownPipSeconds = nextRemaining;
                    }
                    return {
                        ...screen,
                        timer: {
                            ...timer,
                            remaining: nextRemaining
                        }
                    };
                }
                if (timer.phase === "work") {
                    if (timer.currentRotation < screen.stations.length) {
                        shouldBuzz = true;
                        return {
                            ...screen,
                            timer: {
                                ...timer,
                                phase: "change",
                                remaining: screen.changeSeconds,
                                currentRotation: timer.currentRotation + 1
                            }
                        };
                    }
                    if (timer.currentSet < getSetCount(screen)) {
                        shouldBuzz = true;
                        return {
                            ...screen,
                            timer: {
                                ...timer,
                                phase: "change",
                                remaining: screen.changeSeconds,
                                currentSet: timer.currentSet + 1,
                                currentRotation: 1
                            }
                        };
                    }
                    const pairingPause = Math.max(0, screen.pauseAfterSeconds);
                    if (pairingPause > 0 && index < currentScreens.length - 1) {
                        shouldBuzz = true;
                        return {
                            ...screen,
                            timer: {
                                ...timer,
                                phase: "pause",
                                remaining: pairingPause
                            }
                        };
                    }
                    if (screen.id === currentActiveId) {
                        nextActiveScreenId = index === currentScreens.length - 1 ? null : currentScreens[index + 1].id;
                    }
                    if (nextActiveScreenId) shouldDing = true;
                    else shouldBuzz = true;
                    return {
                        ...screen,
                        timer: {
                            ...timer,
                            phase: "complete",
                            remaining: 0,
                            running: false
                        }
                    };
                }
                if (timer.phase === "change") {
                    shouldDing = true;
                    return {
                        ...screen,
                        timer: {
                            ...timer,
                            phase: "work",
                            remaining: screen.workSeconds
                        }
                    };
                }
                if (timer.phase === "pause") {
                    if (screen.id === currentActiveId) {
                        nextActiveScreenId = index === currentScreens.length - 1 ? null : currentScreens[index + 1].id;
                    }
                    if (nextActiveScreenId) shouldDing = true;
                    else shouldBuzz = true;
                    return {
                        ...screen,
                        timer: {
                            ...timer,
                            phase: "complete",
                            remaining: 0,
                            running: false
                        }
                    };
                }
                return {
                    ...screen,
                    timer: {
                        ...timer,
                        running: false
                    }
                };
            });
            if (nextActiveScreenId) {
                const nextIndex = nextScreens.findIndex((screen)=>screen.id === nextActiveScreenId);
                const nextScreen = nextScreens[nextIndex];
                if (nextScreen && !nextScreen.timer.running) {
                    nextScreens[nextIndex] = {
                        ...nextScreen,
                        timer: {
                            ...createTimer(nextScreen.workSeconds),
                            running: true
                        },
                        stations: nextScreen.stations.map((station)=>({
                                ...station,
                                completedSets: station.sets.map(()=>false)
                            }))
                    };
                }
            }
            screensRef.current = nextScreens;
            setScreens(nextScreens);
            if (nextActiveScreenId) setActiveScreenId(nextActiveScreenId);
            if (shouldBuzz) playBuzzer();
            else if (shouldDing) playStartingDing();
            else if (countdownPipSeconds !== null) playCountdownPip(countdownPipSeconds);
        }, 1000);
        return ()=>window.clearInterval(intervalId);
    }, [
        runningKey,
        projectorScreenId
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const handleFullscreen = ()=>setIsFullscreen(Boolean(document.fullscreenElement));
        document.addEventListener("fullscreenchange", handleFullscreen);
        return ()=>document.removeEventListener("fullscreenchange", handleFullscreen);
    }, []);
    const updateActiveScreen = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((updater)=>{
        setScreens((current)=>current.map((screen)=>screen.id === activeScreenId ? updater(screen) : screen));
    }, [
        activeScreenId
    ]);
    const updateScreenPause = (screenId, seconds)=>{
        const safeSeconds = Math.max(0, Math.min(180, seconds));
        setScreens((current)=>current.map((screen)=>{
                if (screen.id !== screenId) return screen;
                const updatedTimer = screen.timer.phase === "pause" ? {
                    ...screen.timer,
                    remaining: Math.min(screen.timer.remaining, safeSeconds)
                } : screen.timer;
                return {
                    ...screen,
                    pauseAfterSeconds: safeSeconds,
                    timer: updatedTimer
                };
            }));
    };
    const skipPause = ()=>{
        if (!activeScreen || activeScreen.timer.phase !== "pause") return;
        primeBuzzer();
        playStartingDing();
        const currentScreens = screensRef.current;
        const nextScreen = currentScreens[activeIndex + 1];
        const nextScreens = currentScreens.map((screen, index)=>{
            if (index === activeIndex) {
                return {
                    ...screen,
                    timer: {
                        ...screen.timer,
                        phase: "complete",
                        remaining: 0,
                        running: false
                    }
                };
            }
            if (nextScreen && index === activeIndex + 1) {
                return {
                    ...screen,
                    timer: {
                        ...createTimer(screen.workSeconds),
                        running: true
                    },
                    stations: screen.stations.map((station)=>({
                            ...station,
                            completedSets: station.sets.map(()=>false)
                        }))
                };
            }
            return screen;
        });
        screensRef.current = nextScreens;
        setScreens(nextScreens);
        if (nextScreen) {
            setActiveScreenId(nextScreen.id);
            setStatus(`Skipped pause · started Screen ${activeIndex + 2}`);
        } else {
            setStatus("Skipped pause · screen complete");
        }
    };
    const updateStation = (stationIndex, updater)=>updateActiveScreen((screen)=>{
            const stations = screen.stations.map((station, index)=>index === stationIndex ? updater(station) : station);
            return {
                ...screen,
                stations,
                title: deriveScreenTitle(stations, screen.title)
            };
        });
    const changeScreen = (screenId)=>{
        setActiveScreenId(screenId);
        setStatus(`Screen ${Math.max(1, screens.findIndex((screen)=>screen.id === screenId) + 1)} selected`);
    };
    const reorderScreens = (fromIndex, toIndex)=>{
        if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= screens.length || toIndex >= screens.length) return;
        setScreens((current)=>{
            const updated = [
                ...current
            ];
            const [moved] = updated.splice(fromIndex, 1);
            updated.splice(toIndex, 0, moved);
            return updated;
        });
        setStatus(`Moved screen to position ${toIndex + 1}`);
    };
    const beginWorkout = ()=>{
        primeBuzzer();
        playStartingDing();
        updateActiveScreen((screen)=>({
                ...screen,
                timer: {
                    ...createTimer(screen.workSeconds),
                    running: true
                },
                stations: screen.stations.map((station)=>({
                        ...station,
                        completedSets: station.sets.map(()=>false)
                    }))
            }));
        setStatus("Workout started · audio cues enabled");
    };
    const toggleRun = ()=>{
        if (!activeScreen.timer.running) primeBuzzer();
        updateActiveScreen((screen)=>{
            if (screen.timer.phase === "complete") return {
                ...screen,
                timer: {
                    ...createTimer(screen.workSeconds),
                    running: true
                }
            };
            return {
                ...screen,
                timer: {
                    ...screen.timer,
                    running: !screen.timer.running
                }
            };
        });
        setStatus(activeScreen.timer.running ? "Screen paused" : "Screen timer running");
    };
    const resetScreen = ()=>{
        updateActiveScreen((screen)=>({
                ...screen,
                timer: createTimer(screen.workSeconds),
                stations: screen.stations.map((station)=>({
                        ...station,
                        completedSets: station.sets.map(()=>false)
                    }))
            }));
        setStatus("Current screen reset");
    };
    const updateTiming = (field, value)=>{
        const nextValue = field === "workSeconds" ? Math.max(5, Math.min(180, value)) : Math.max(3, Math.min(60, value));
        updateActiveScreen((screen)=>{
            const nextScreen = {
                ...screen,
                [field]: nextValue
            };
            const nextPhaseDuration = screen.timer.phase === "work" && field === "workSeconds" ? nextValue : screen.timer.phase === "change" && field === "changeSeconds" ? nextValue : screen.timer.remaining;
            return {
                ...nextScreen,
                timer: {
                    ...screen.timer,
                    remaining: nextPhaseDuration
                }
            };
        });
    };
    const assignLift = (stationIndex, name)=>{
        updateStation(stationIndex, ()=>createStation(name, catalog));
        setStatus(`${name} assigned to station ${stationIndex + 1}`);
        if (stationIndex < activeScreen.stations.length - 1) {
            setPickerPosition(stationIndex + 1);
        } else {
            setPickerPosition(null);
            setReviewOpen(true);
        }
    };
    const startBuilder = (index = 0)=>{
        setReviewOpen(false);
        setPickerPosition(index);
    };
    const setBoxCount = (count)=>{
        const nextCount = Math.max(1, Math.min(MAX_BOXES, count));
        if (nextCount === activeScreen.stations.length) return;
        updateActiveScreen((screen)=>{
            const stations = nextCount > screen.stations.length ? [
                ...screen.stations,
                ...Array.from({
                    length: nextCount - screen.stations.length
                }, ()=>createStation("Rest", catalog))
            ] : screen.stations.slice(0, nextCount);
            const cleaned = stations.map((station)=>({
                    ...station,
                    completedSets: station.sets.map(()=>false)
                }));
            return {
                ...screen,
                stations: cleaned,
                title: deriveScreenTitle(cleaned, screen.title),
                timer: createTimer(screen.workSeconds)
            };
        });
        setPickerPosition((current)=>current !== null && current >= nextCount ? nextCount - 1 : current);
        setStatus(`${nextCount} station${nextCount === 1 ? "" : "s"} on screen ${activeIndex + 1} · timer reset`);
    };
    const buildNextScreen = ()=>{
        setReviewOpen(false);
        if (activeIndex < screens.length - 1) {
            setActiveScreenId(screens[activeIndex + 1].id);
            setPickerPosition(0);
            setStatus(`Building screen ${activeIndex + 2}`);
        } else {
            addScreen();
        }
    };
    const toggleSet = (stationIndex, setIndex)=>updateStation(stationIndex, (station)=>({
                ...station,
                completedSets: station.completedSets.map((isDone, index)=>index === setIndex ? !isDone : isDone)
            }));
    const updatePrescription = (stationIndex, setIndex, field, value)=>updateStation(stationIndex, (station)=>({
                ...station,
                sets: station.sets.map((set, index)=>index === setIndex ? {
                        ...set,
                        [field]: value
                    } : set)
            }));
    const addPrescriptionSet = (stationIndex)=>updateStation(stationIndex, (station)=>{
            const previous = station.sets.at(-1) ?? {
                reps: 10
            };
            const sets = [
                ...station.sets,
                {
                    ...previous
                }
            ];
            return {
                ...station,
                sets,
                completedSets: [
                    ...station.completedSets,
                    false
                ]
            };
        });
    const removePrescriptionSet = (stationIndex, setIndex)=>updateStation(stationIndex, (station)=>{
            if (station.sets.length <= 1) return station;
            return {
                ...station,
                sets: station.sets.filter((_, index)=>index !== setIndex),
                completedSets: station.completedSets.filter((_, index)=>index !== setIndex)
            };
        });
    const addLiftInPicker = ()=>{
        const name = newLiftName.trim();
        if (!name) return;
        const sets = [
            {
                reps: 10
            },
            {
                reps: 10
            },
            {
                reps: 10
            }
        ];
        const nextCatalog = {
            ...catalog,
            [name]: sets
        };
        setCatalog(nextCatalog);
        setNewLiftName("");
        if (pickerPosition !== null) {
            updateStation(pickerPosition, ()=>({
                    name,
                    sets: cloneSets(sets),
                    completedSets: sets.map(()=>false)
                }));
            setStatus(`${name} added & assigned to station ${pickerPosition + 1}`);
            if (pickerPosition < activeScreen.stations.length - 1) {
                setPickerPosition(pickerPosition + 1);
            } else {
                setPickerPosition(null);
                setReviewOpen(true);
            }
        }
    };
    const addScreen = ()=>{
        const id = Math.max(0, ...screens.map((screen)=>screen.id)) + 1;
        const boxCount = activeScreen.stations.length;
        const screen = createScreen(id, `New screen ${screens.length + 1}`, Array.from({
            length: boxCount
        }, ()=>"Rest"), catalog, activeScreen.workSeconds, activeScreen.changeSeconds, activeScreen.pauseAfterSeconds);
        setScreens((current)=>[
                ...current,
                screen
            ]);
        setActiveScreenId(id);
        setReviewOpen(false);
        setPickerPosition(0);
        setStatus(`Screen ${screens.length + 1} added · pick a lift for Station 1`);
    };
    const removeScreen = ()=>{
        if (screens.length <= 1) return;
        const next = screens.filter((screen)=>screen.id !== activeScreenId);
        const nextActive = next[Math.min(activeIndex, next.length - 1)];
        setScreens(next);
        setActiveScreenId(nextActive.id);
        setStatus("Screen removed");
    };
    const openProjector = ()=>{
        const target = `livelifting-${activeScreen.id}-${Date.now()}`;
        const popup = window.open(`${window.location.pathname}?projector=${activeScreen.id}`, target, "popup,width=1440,height=900");
        if (popup) setStatus(`Projecting screen ${activeIndex + 1} in its own window`);
        else setStatus("Allow pop-ups to open this screen");
    };
    const toggleFullscreen = ()=>{
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen?.();
    };
    if (projectorScreenId !== null) {
        const incoming = projectorSnapshot;
        if (!incoming) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
            className: "projector-loading",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "school-emblem",
                    children: "J"
                }, void 0, false, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 1335,
                    columnNumber: 63
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    children: [
                        "Connecting to coach screen ",
                        projectorScreenId,
                        "…"
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workout-projector.tsx",
                    lineNumber: 1335,
                    columnNumber: 103
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/workout-projector.tsx",
            lineNumber: 1335,
            columnNumber: 27
        }, this);
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ProjectorView, {
            snapshot: incoming
        }, void 0, false, {
            fileName: "[project]/components/workout-projector.tsx",
            lineNumber: 1336,
            columnNumber: 12
        }, this);
    }
    if (!activeScreen) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        className: "app-shell",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "topbar",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                        href: "/",
                        className: "school-brand",
                        "aria-label": "Jackson High School workout screens",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "school-emblem",
                                children: "J"
                            }, void 0, false, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1345,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "brand-copy",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        children: "JACKSON HIGH SCHOOL"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1346,
                                        columnNumber: 40
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                        children: "WORKOUT SCREENS"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1346,
                                        columnNumber: 66
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1346,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 1344,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                        className: "top-nav",
                        "aria-label": "School navigation",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                href: "#coach",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "A"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1349,
                                        columnNumber: 28
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                        children: "ADMIN"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1349,
                                        columnNumber: 42
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1349,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                href: "#coach",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "C"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1349,
                                        columnNumber: 83
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                        children: "CLASSES"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1349,
                                        columnNumber: 97
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1349,
                                columnNumber: 66
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                href: "#coach",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "S"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1349,
                                        columnNumber: 140
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                        children: "SCHOOL"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1349,
                                        columnNumber: 154
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1349,
                                columnNumber: 123
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                href: "#coach",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "K"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1349,
                                        columnNumber: 196
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                        children: "KPIs"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1349,
                                        columnNumber: 210
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1349,
                                columnNumber: 179
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                href: "#coach",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "C"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1349,
                                        columnNumber: 250
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                        children: "COMPETE"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1349,
                                        columnNumber: 264
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1349,
                                columnNumber: 233
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 1348,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "settings-button",
                        type: "button",
                        "aria-label": "Settings",
                        children: "⚙"
                    }, void 0, false, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 1351,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 1343,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "session-bar",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: "calendar-button",
                        onClick: ()=>setStatus("Workout calendar"),
                        children: [
                            "← ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Calendar"
                            }, void 0, false, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1354,
                                columnNumber: 134
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 1354,
                        columnNumber: 36
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                        children: [
                            workoutTitle,
                            " · 2026-11-30"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 1354,
                        columnNumber: 164
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 1354,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "dashboard-layout",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
                        className: "coach-rail",
                        id: "coach",
                        "aria-label": "Coach dashboard controls",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                children: "Coach Dashboard"
                            }, void 0, false, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1358,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                className: "rail-section screen-picker",
                                "aria-label": "Workout screens",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "rail-heading",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: "Screens & Transition Pauses"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1361,
                                                columnNumber: 43
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    activeIndex + 1,
                                                    " of ",
                                                    screens.length
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1361,
                                                columnNumber: 81
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1361,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "screen-list",
                                        style: {
                                            maxHeight: "265px"
                                        },
                                        children: screens.map((screen, index)=>{
                                            const hasNext = index < screens.length - 1;
                                            const isEditingPause = editingPauseForId === screen.id;
                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                style: {
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    gap: "3px"
                                                },
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        draggable: true,
                                                        onDragStart: (event)=>{
                                                            setDraggedScreenIndex(index);
                                                            event.dataTransfer.effectAllowed = "move";
                                                        },
                                                        onDragOver: (event)=>{
                                                            event.preventDefault();
                                                            if (dragOverScreenIndex !== index) setDragOverScreenIndex(index);
                                                        },
                                                        onDragLeave: ()=>{
                                                            if (dragOverScreenIndex === index) setDragOverScreenIndex(null);
                                                        },
                                                        onDrop: (event)=>{
                                                            event.preventDefault();
                                                            if (draggedScreenIndex !== null) reorderScreens(draggedScreenIndex, index);
                                                            setDraggedScreenIndex(null);
                                                            setDragOverScreenIndex(null);
                                                        },
                                                        onDragEnd: ()=>{
                                                            setDraggedScreenIndex(null);
                                                            setDragOverScreenIndex(null);
                                                        },
                                                        style: {
                                                            cursor: "grab",
                                                            opacity: draggedScreenIndex === index ? 0.5 : 1,
                                                            outline: dragOverScreenIndex === index && draggedScreenIndex !== index ? "2px dashed var(--green, #4ade80)" : undefined
                                                        },
                                                        className: `screen-choice ${screen.id === activeScreen.id ? "screen-choice-active" : ""}`,
                                                        onClick: ()=>changeScreen(screen.id),
                                                        "aria-current": screen.id === activeScreen.id ? "step" : undefined,
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                "aria-hidden": "true",
                                                                style: {
                                                                    opacity: 0.55,
                                                                    fontWeight: 900
                                                                },
                                                                children: "⋮⋮"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workout-projector.tsx",
                                                                lineNumber: 1401,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                children: index + 1
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workout-projector.tsx",
                                                                lineNumber: 1402,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "screen-choice-title",
                                                                children: screen.title
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workout-projector.tsx",
                                                                lineNumber: 1403,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                                className: "screen-station-badge",
                                                                children: [
                                                                    screen.stations.length,
                                                                    " ST"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/components/workout-projector.tsx",
                                                                lineNumber: 1404,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workout-projector.tsx",
                                                        lineNumber: 1368,
                                                        columnNumber: 21
                                                    }, this),
                                                    hasNext ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        style: {
                                                            marginLeft: "0.75rem",
                                                            paddingLeft: "0.6rem",
                                                            borderLeft: "2px dashed rgba(255, 189, 70, 0.35)",
                                                            display: "flex",
                                                            flexDirection: "column",
                                                            gap: "0.35rem"
                                                        },
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "button",
                                                                onClick: ()=>setEditingPauseForId(isEditingPause ? null : screen.id),
                                                                style: {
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
                                                                    cursor: "pointer"
                                                                },
                                                                "aria-expanded": isEditingPause,
                                                                "aria-label": `Adjust pause between Screen ${index + 1} and Screen ${index + 2}`,
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        children: [
                                                                            "⏸ ",
                                                                            screen.pauseAfterSeconds > 0 ? `${formatShortPause(screen.pauseAfterSeconds)} pause` : "No pause",
                                                                            " → Screen ",
                                                                            index + 2
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/components/workout-projector.tsx",
                                                                        lineNumber: 1438,
                                                                        columnNumber: 27
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        style: {
                                                                            opacity: 0.75
                                                                        },
                                                                        children: isEditingPause ? "▲" : "✎"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workout-projector.tsx",
                                                                        lineNumber: 1439,
                                                                        columnNumber: 27
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/components/workout-projector.tsx",
                                                                lineNumber: 1418,
                                                                columnNumber: 25
                                                            }, this),
                                                            isEditingPause ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                style: {
                                                                    padding: "0.5rem 0.6rem",
                                                                    borderRadius: "8px",
                                                                    background: "#15191b",
                                                                    border: "1px solid #374044",
                                                                    display: "flex",
                                                                    flexDirection: "column",
                                                                    gap: "0.45rem"
                                                                },
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        style: {
                                                                            display: "flex",
                                                                            justifyContent: "space-between",
                                                                            alignItems: "center",
                                                                            fontSize: "0.72rem"
                                                                        },
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                style: {
                                                                                    color: "#cfd6d8",
                                                                                    fontWeight: 700
                                                                                },
                                                                                children: [
                                                                                    "Screen ",
                                                                                    index + 1,
                                                                                    " → ",
                                                                                    index + 2,
                                                                                    " pause"
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/components/workout-projector.tsx",
                                                                                lineNumber: 1455,
                                                                                columnNumber: 31
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                                style: {
                                                                                    color: "var(--accent, #c7f13b)",
                                                                                    fontFamily: "var(--font-mono)"
                                                                                },
                                                                                children: formatShortPause(screen.pauseAfterSeconds)
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/components/workout-projector.tsx",
                                                                                lineNumber: 1456,
                                                                                columnNumber: 31
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/components/workout-projector.tsx",
                                                                        lineNumber: 1454,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                        type: "range",
                                                                        min: "0",
                                                                        max: "120",
                                                                        step: "5",
                                                                        value: screen.pauseAfterSeconds,
                                                                        onChange: (event)=>updateScreenPause(screen.id, Number(event.target.value)),
                                                                        "aria-label": `Pause duration between Screen ${index + 1} and Screen ${index + 2}`,
                                                                        style: {
                                                                            width: "100%",
                                                                            accentColor: "var(--amber, #ffbd46)",
                                                                            cursor: "pointer"
                                                                        }
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workout-projector.tsx",
                                                                        lineNumber: 1460,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        style: {
                                                                            display: "flex",
                                                                            flexWrap: "wrap",
                                                                            gap: "0.25rem"
                                                                        },
                                                                        children: [
                                                                            0,
                                                                            10,
                                                                            15,
                                                                            30,
                                                                            45,
                                                                            60
                                                                        ].map((preset)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                                type: "button",
                                                                                onClick: ()=>updateScreenPause(screen.id, preset),
                                                                                style: {
                                                                                    padding: "0.18rem 0.42rem",
                                                                                    borderRadius: "5px",
                                                                                    border: screen.pauseAfterSeconds === preset ? "1px solid var(--amber, #ffbd46)" : "1px solid #353d40",
                                                                                    background: screen.pauseAfterSeconds === preset ? "rgba(255, 189, 70, 0.2)" : "#1c2123",
                                                                                    color: screen.pauseAfterSeconds === preset ? "var(--amber, #ffbd46)" : "#cfd6d8",
                                                                                    fontSize: "0.66rem",
                                                                                    fontWeight: 800,
                                                                                    cursor: "pointer"
                                                                                },
                                                                                children: preset === 0 ? "Off" : `${preset}s`
                                                                            }, preset, false, {
                                                                                fileName: "[project]/components/workout-projector.tsx",
                                                                                lineNumber: 1472,
                                                                                columnNumber: 33
                                                                            }, this))
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workout-projector.tsx",
                                                                        lineNumber: 1470,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/components/workout-projector.tsx",
                                                                lineNumber: 1443,
                                                                columnNumber: 27
                                                            }, this) : null
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workout-projector.tsx",
                                                        lineNumber: 1408,
                                                        columnNumber: 23
                                                    }, this) : null
                                                ]
                                            }, screen.id, true, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1367,
                                                columnNumber: 19
                                            }, this);
                                        })
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1362,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "screen-navigation",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>changeScreen(screens[Math.max(0, activeIndex - 1)].id),
                                                disabled: activeIndex === 0,
                                                children: "‹ Prev Screen"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1499,
                                                columnNumber: 48
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>changeScreen(screens[Math.min(screens.length - 1, activeIndex + 1)].id),
                                                disabled: activeIndex === screens.length - 1,
                                                children: "Next Screen ›"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1499,
                                                columnNumber: 192
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1499,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "screen-actions",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: addScreen,
                                                children: "＋ Add Screen"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1500,
                                                columnNumber: 45
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: removeScreen,
                                                disabled: screens.length <= 1,
                                                children: "Remove Screen"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1500,
                                                columnNumber: 108
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1500,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1360,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                className: "estimate-card",
                                "aria-live": "polite",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                children: "ESTIMATED WORKOUT"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1504,
                                                columnNumber: 18
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: formatDuration(totalSeconds)
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1504,
                                                columnNumber: 50
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1504,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("i", {}, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1505,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                children: "TIME REMAINING"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1506,
                                                columnNumber: 18
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: formatDuration(remainingSeconds)
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1506,
                                                columnNumber: 47
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1506,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1503,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                className: "rail-section timing-controls",
                                "aria-label": "Selected screen timing",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "rail-heading",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: "Screen timing"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1510,
                                                columnNumber: 43
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    "SCREEN ",
                                                    activeIndex + 1
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1510,
                                                columnNumber: 63
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1510,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "Work Time"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1511,
                                                columnNumber: 20
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: [
                                                    activeScreen.workSeconds,
                                                    "s"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1511,
                                                columnNumber: 42
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "range",
                                                min: "5",
                                                max: "180",
                                                step: "5",
                                                value: activeScreen.workSeconds,
                                                onChange: (event)=>updateTiming("workSeconds", Number(event.target.value)),
                                                "aria-label": `Work time for screen ${activeIndex + 1}`
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1511,
                                                columnNumber: 76
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1511,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "Change Time"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1512,
                                                columnNumber: 20
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: [
                                                    activeScreen.changeSeconds,
                                                    "s"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1512,
                                                columnNumber: 44
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "range",
                                                min: "3",
                                                max: "60",
                                                step: "1",
                                                value: activeScreen.changeSeconds,
                                                onChange: (event)=>updateTiming("changeSeconds", Number(event.target.value)),
                                                "aria-label": `Change time for screen ${activeIndex + 1}`
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1512,
                                                columnNumber: 80
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1512,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1509,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "workout-controls",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "begin-button",
                                        onClick: beginWorkout,
                                        children: "Begin Workout"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1516,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "play-button",
                                        onClick: toggleRun,
                                        children: activeScreen.timer.running ? "Ⅱ  Pause" : "▶  Play"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1517,
                                        columnNumber: 13
                                    }, this),
                                    activeScreen.timer.phase === "pause" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "pause-button",
                                        onClick: skipPause,
                                        style: {
                                            background: "var(--amber, #ffbd46)",
                                            color: "#111314",
                                            fontWeight: 900
                                        },
                                        children: "Skip Pause ›"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1519,
                                        columnNumber: 15
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "pause-button",
                                        onClick: toggleRun,
                                        disabled: !activeScreen.timer.running,
                                        children: "Pause"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1528,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "reset-button",
                                        onClick: resetScreen,
                                        children: "Reset"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1530,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "open-projector-button",
                                        onClick: openProjector,
                                        children: "Open Projector Window"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1531,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "fullscreen-button",
                                        onClick: toggleFullscreen,
                                        children: isFullscreen ? "Exit Fullscreen" : "Fullscreen in This Window"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1532,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "projection-status",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("i", {}, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1533,
                                                columnNumber: 49
                                            }, this),
                                            status
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1533,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1515,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 1357,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                        className: "projection-workspace",
                        "aria-label": "Live workout projection",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "projection-heading",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            "LIVE PROJECTION · SCREEN ",
                                            activeIndex + 1,
                                            "/",
                                            screens.length
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1539,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        style: {
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "0.55rem"
                                        },
                                        children: [
                                            activeScreen.timer.phase === "pause" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: skipPause,
                                                style: {
                                                    background: "var(--amber, #ffbd46)",
                                                    color: "#111314",
                                                    borderColor: "var(--amber, #ffbd46)"
                                                },
                                                children: "Skip Pause ›"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1542,
                                                columnNumber: 17
                                            }, this) : null,
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>setReviewOpen(true),
                                                children: "✎ Edit Sets / Reps"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1550,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: openProjector,
                                                children: "↗ Open this screen"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workout-projector.tsx",
                                                lineNumber: 1551,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workout-projector.tsx",
                                        lineNumber: 1540,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1538,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ProjectionCanvas, {
                                screen: activeScreen,
                                colors: activeColors,
                                screenIndex: activeIndex,
                                screenCount: screens.length,
                                pauseSeconds: activeScreen.pauseAfterSeconds,
                                totalSeconds: totalSeconds,
                                remainingSeconds: remainingSeconds,
                                editable: true,
                                onToggleSet: toggleSet,
                                onSelectStation: startBuilder,
                                onSkipPause: skipPause
                            }, void 0, false, {
                                fileName: "[project]/components/workout-projector.tsx",
                                lineNumber: 1554,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 1537,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 1356,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(LiftPickerDialog, {
                screens: screens,
                activeIndex: activeIndex,
                stations: activeScreen.stations,
                position: pickerPosition,
                liftNames: Object.keys(catalog),
                usage: liftUsage,
                screenNumber: activeIndex + 1,
                newLiftName: newLiftName,
                onNewLiftNameChange: setNewLiftName,
                onAddLift: addLiftInPicker,
                onChoose: (name)=>pickerPosition !== null && assignLift(pickerPosition, name),
                onJump: setPickerPosition,
                onBoxCount: setBoxCount,
                onReview: ()=>{
                    setPickerPosition(null);
                    setReviewOpen(true);
                },
                onClose: ()=>setPickerPosition(null)
            }, void 0, false, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 1570,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ScreenReviewDialog, {
                open: reviewOpen,
                screen: activeScreen,
                screenNumber: activeIndex + 1,
                isLastScreen: activeIndex === screens.length - 1,
                onEditBox: startBuilder,
                onBoxCount: setBoxCount,
                onChangeSet: updatePrescription,
                onAddSet: addPrescriptionSet,
                onRemoveSet: removePrescriptionSet,
                onNextScreen: buildNextScreen,
                onClose: ()=>setReviewOpen(false)
            }, void 0, false, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 1587,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workout-projector.tsx",
        lineNumber: 1342,
        columnNumber: 5
    }, this);
}
function makeProjectorSnapshot(screen, screens, suppliedIndex) {
    const index = suppliedIndex ?? screens.findIndex((item)=>item.id === screen.id);
    return {
        screen,
        colors: buildScreenColors(screens)[Math.max(0, index)] ?? [],
        screenIndex: Math.max(0, index),
        screenCount: screens.length,
        pauseSeconds: Math.max(0, screen.pauseAfterSeconds),
        totalSeconds: estimateTotal(screens),
        remainingSeconds: estimateRemaining(screens, Math.max(0, index))
    };
}
function ProjectorView({ snapshot }) {
    const { screen, colors, screenIndex, screenCount, pauseSeconds, totalSeconds, remainingSeconds } = snapshot;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        className: "projector-page",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "projector-topbar",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "school-emblem",
                        children: "J"
                    }, void 0, false, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 1621,
                        columnNumber: 44
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                        children: "JACKSON HIGH SCHOOL"
                    }, void 0, false, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 1621,
                        columnNumber: 84
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "WORKOUT SCREENS"
                    }, void 0, false, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 1621,
                        columnNumber: 110
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("i", {}, void 0, false, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 1621,
                        columnNumber: 138
                    }, this),
                    " ",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                        children: [
                            "SCREEN ",
                            screenIndex + 1,
                            " / ",
                            screenCount
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workout-projector.tsx",
                        lineNumber: 1621,
                        columnNumber: 144
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 1621,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ProjectionCanvas, {
                screen: screen,
                colors: colors ?? [],
                screenIndex: screenIndex,
                screenCount: screenCount,
                pauseSeconds: pauseSeconds,
                totalSeconds: totalSeconds,
                remainingSeconds: remainingSeconds,
                editable: false,
                compact: true
            }, void 0, false, {
                fileName: "[project]/components/workout-projector.tsx",
                lineNumber: 1622,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workout-projector.tsx",
        lineNumber: 1620,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=components_workout-projector_tsx_1cjcykrp8ipht._.js.map