import type { KineticSettings, SceneDefinition, SceneId } from "./types"
import { SCENE_IDS } from "./types"

export const SCENES: SceneDefinition[] = [
  {
    id: "MatchCutHuge",
    label: "Match Cut Huge",
    shortLabel: "Snap",
    description: "Hard-cut condensed words filling the canvas.",
  },
  {
    id: "GiantCrop",
    label: "Giant Crop",
    shortLabel: "Crop",
    description: "Ultra-large type cropped past the export bounds.",
  },
  {
    id: "RepeatedGrid",
    label: "Repeated Grid",
    shortLabel: "Grid",
    description: "Outline word matrix with row-scale modulation.",
  },
  {
    id: "OutlineField",
    label: "Outline Field",
    shortLabel: "Field",
    description: "Nested low-opacity outline typography on black.",
    prefersDark: true,
  },
  {
    id: "RibbonFlag",
    label: "Ribbon Flag",
    shortLabel: "Flag",
    description: "Sinusoidal stacked color ribbons with type.",
  },
  {
    id: "WireWave",
    label: "Wire Wave",
    shortLabel: "Wire",
    description: "Vector wave curves with letters along the wire.",
    prefersDark: true,
  },
  {
    id: "RoughCrash",
    label: "Rough Crash",
    shortLabel: "Crash",
    description: "Distressed poster text with rays and cracks.",
  },
  {
    id: "GlitchSlices",
    label: "Glitch Slices",
    shortLabel: "Glitch",
    description: "Horizontal band displacement and RGB offsets.",
  },
  {
    id: "SplitShutter",
    label: "Split Shutter",
    shortLabel: "Split",
    description: "Text revealed through animated shutters.",
  },
  {
    id: "OrbitHalo",
    label: "Orbit Halo",
    shortLabel: "Halo",
    description: "Words and letters orbiting a center ring.",
  },
  {
    id: "BarsAndLabels",
    label: "Bars And Labels",
    shortLabel: "Bars",
    description: "Black vector board with colored bars and labels.",
    prefersDark: true,
  },
  {
    id: "StarburstSnap",
    label: "Starburst Snap",
    shortLabel: "Star",
    description: "Central snap type with radiating line bursts.",
  },
]

export function isSceneId(value: string): value is SceneId {
  return (SCENE_IDS as readonly string[]).includes(value)
}

export function getScene(id: SceneId) {
  return SCENES.find((scene) => scene.id === id) ?? SCENES[0]
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function lerp(from: number, to: number, amount: number) {
  return from + (to - from) * amount
}

export function wrap(value: number, max: number) {
  return ((value % max) + max) % max
}

export function easeInOutCubic(t: number) {
  const x = clamp(t, 0, 1)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

export function smoothstep(edge0: number, edge1: number, value: number) {
  const x = clamp((value - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1)
  return x * x * (3 - 2 * x)
}

export function easeInOutQuint(t: number) {
  const x = clamp(t, 0, 1)
  return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2
}

export function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3)
}

export function easeInOutBack(t: number) {
  const c1 = 1.70158
  const c2 = c1 * 1.525
  const x = clamp(t, 0, 1)
  return x < 0.5
    ? (Math.pow(2 * x, 2) * ((c2 + 1) * 2 * x - c2)) / 2
    : (Math.pow(2 * x - 2, 2) * ((c2 + 1) * (x * 2 - 2) + c2) + 2) / 2
}

export function easeOutBack(t: number) {
  const c1 = 1.70158
  const c3 = c1 + 1
  const x = clamp(t, 0, 1)
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}

export function splitTextLines(text: string) {
  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)

  return lines.length > 0 ? lines : ["VAULT TAPE"]
}

export function splitTextWords(text: string) {
  const words = text
    .split(/\s+/)
    .map((word) => word.trim())
    .filter(Boolean)

  return words.length > 0 ? words : ["VAULT", "TAPE"]
}

export function segmentFrames(settings: KineticSettings, multiplier = 1) {
  const base = settings.fps * 0.82 * multiplier
  return Math.max(4, Math.round(base / Math.max(0.2, settings.speed)))
}

export function segmentIndex(settings: KineticSettings, frame: number, multiplier = 1) {
  return Math.floor(frame / segmentFrames(settings, multiplier))
}

export function segmentProgress(settings: KineticSettings, frame: number, multiplier = 1) {
  const duration = segmentFrames(settings, multiplier)
  const raw = wrap(frame, duration) / duration
  return settings.easyEase ? easeInOutQuint(raw) : raw
}

export function currentPhrase(settings: KineticSettings, frame: number, lineMode = true) {
  const items = lineMode ? splitTextLines(settings.text) : splitTextWords(settings.text)
  const index = settings.matchCut ? segmentIndex(settings, frame) : 0
  return items[wrap(index, items.length)] ?? "VAULT TAPE"
}

export function hashSeed(...parts: Array<number | string | boolean | undefined>) {
  let hash = 2166136261

  for (const part of parts) {
    const value = String(part ?? "")
    for (let index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index)
      hash = Math.imul(hash, 16777619)
    }
  }

  return hash >>> 0
}

export function mulberry32(seed: number) {
  let value = seed >>> 0

  return () => {
    value += 0x6d2b79f5
    let next = value
    next = Math.imul(next ^ (next >>> 15), next | 1)
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61)
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296
  }
}

export function randomBetween(rand: () => number, min: number, max: number) {
  return lerp(min, max, rand())
}

export function shuffledPick<T>(items: T[], seed: number, index: number) {
  return items[wrap(Math.floor(mulberry32(hashSeed(seed, index))() * items.length), items.length)]
}
