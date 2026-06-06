import type { KineticPreset, KineticSettings, SavedKineticPreset } from "./types"
import { KINETIC_FONT_OPTIONS } from "./fonts"
import { isSceneId } from "./scenes"

export const DEFAULT_SETTINGS: KineticSettings = {
  text: "VAULT TAPE\nPRIVATE LINK\nNO FEED",
  scene: "MatchCutHuge",
  fontFamily: KINETIC_FONT_OPTIONS[5]?.family ?? "KT System Condensed",
  fontSize: 260,
  speed: 1,
  complexity: 5,
  rows: 7,
  columns: 8,
  strokeWidth: 2,
  letterSpacing: -2,
  lineHeight: 0.88,
  foreground: "#050505",
  background: "#f8f8f5",
  transparent: false,
  invert: false,
  colorSwap: false,
  matchCut: true,
  easyEase: true,
  aspectRatio: "horizontal",
  width: 1280,
  height: 720,
  fps: 60,
  startFrame: 0,
  endFrame: 179,
  totalFrames: 180,
  seed: 1207,
  cropTransparent: false,
}

export const KINETIC_PRESETS: KineticPreset[] = [
  {
    id: "vault-tape",
    label: "VAULT TAPE",
    settings: {
      text: "VAULT\nTAPE\nPRIVATE",
      scene: "MatchCutHuge",
      foreground: "#050505",
      background: "#f8f8f5",
      fontSize: 220,
      complexity: 4,
      seed: 1207,
    },
  },
  {
    id: "all-good-things",
    label: "ALL GOOD THINGS",
    settings: {
      text: "ALL GOOD\nTHINGS\nCOME BACK",
      scene: "OrbitHalo",
      foreground: "#f8f8f5",
      background: "#050505",
      complexity: 7,
      rows: 8,
      columns: 10,
      seed: 8224,
    },
  },
  {
    id: "and-begin-again",
    label: "AND BEGIN AGAIN",
    settings: {
      text: "AND\nBEGIN\nAGAIN",
      scene: "RoughCrash",
      foreground: "#f8f8f5",
      background: "#efb92f",
      strokeWidth: 5,
      fontSize: 178,
      complexity: 8,
      seed: 442,
    },
  },
  {
    id: "collective-moments",
    label: "COLLECTIVE MOMENTS",
    settings: {
      text: "COLLECTIVE\nMOMENTS\nPOV",
      scene: "GiantCrop",
      foreground: "#050505",
      background: "#f8f8f5",
      fontSize: 260,
      speed: 1.25,
      seed: 9302,
    },
  },
  {
    id: "private-link",
    label: "PRIVATE LINK",
    settings: {
      text: "PRIVATE LINK\nSIGNED PLAYBACK\nSEND WHEN READY",
      scene: "BarsAndLabels",
      foreground: "#f8f8f5",
      background: "#050505",
      complexity: 8,
      seed: 7711,
    },
  },
  {
    id: "rough-mix",
    label: "ROUGH MIX",
    settings: {
      text: "ROUGH\nMIX\n02",
      scene: "GlitchSlices",
      foreground: "#f8f8f5",
      background: "#10100f",
      fontSize: 210,
      complexity: 9,
      seed: 6211,
    },
  },
  {
    id: "no-feed",
    label: "NO FEED",
    settings: {
      text: "NO FEED\nNO NOISE\nONE ROOM",
      scene: "RepeatedGrid",
      foreground: "#050505",
      background: "#f8f8f5",
      rows: 9,
      columns: 9,
      strokeWidth: 1.2,
      complexity: 7,
      seed: 501,
    },
  },
  {
    id: "send-ready",
    label: "SEND WHEN READY",
    settings: {
      text: "SEND\nWHEN\nREADY",
      scene: "RibbonFlag",
      foreground: "#f8f8f5",
      background: "#f8f8f5",
      fontSize: 42,
      complexity: 7,
      speed: 0.9,
      seed: 913,
    },
  },
]

export const LOCAL_PRESETS_KEY = "guija-spacetype.kinetic-type.presets.v1"

export function normalizeSettings(input: Partial<KineticSettings>): KineticSettings {
  const merged = {
    ...DEFAULT_SETTINGS,
    ...input,
  }

  const totalFrames = clampInteger(merged.totalFrames, 2, 7200)
  const startFrame = clampInteger(merged.startFrame, 0, totalFrames - 1)
  const endFrame = clampInteger(merged.endFrame, startFrame, totalFrames - 1)
  const fps = [12, 24, 30, 60].includes(merged.fps) ? merged.fps : DEFAULT_SETTINGS.fps

  return {
    ...merged,
    scene: isSceneId(merged.scene) ? merged.scene : DEFAULT_SETTINGS.scene,
    fontSize: clampNumber(merged.fontSize, 12, 620),
    speed: clampNumber(merged.speed, 0.1, 4),
    complexity: clampNumber(merged.complexity, 1, 10),
    rows: clampInteger(merged.rows, 1, 24),
    columns: clampInteger(merged.columns, 1, 24),
    strokeWidth: clampNumber(merged.strokeWidth, 0, 18),
    letterSpacing: clampNumber(merged.letterSpacing, -24, 80),
    lineHeight: clampNumber(merged.lineHeight, 0.5, 2),
    width: clampInteger(merged.width, 96, 4096),
    height: clampInteger(merged.height, 96, 4096),
    fps: fps as KineticSettings["fps"],
    startFrame,
    endFrame,
    totalFrames,
    seed: clampInteger(merged.seed, 0, 2147483647),
  }
}

export function settingsToJson(settings: KineticSettings) {
  return JSON.stringify(settings, null, 2)
}

export function parseSettingsJson(value: string) {
  const parsed = JSON.parse(value) as Partial<KineticSettings>
  return normalizeSettings(parsed)
}

export function loadSavedPresets() {
  if (typeof window === "undefined") return []

  try {
    const raw = window.localStorage.getItem(LOCAL_PRESETS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as SavedKineticPreset[]
    return Array.isArray(parsed) ? parsed.map((item) => ({ ...item, settings: normalizeSettings(item.settings) })) : []
  } catch {
    return []
  }
}

export function savePresetList(presets: SavedKineticPreset[]) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(LOCAL_PRESETS_KEY, JSON.stringify(presets))
}

function clampNumber(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min))
}

function clampInteger(value: number, min: number, max: number) {
  return Math.round(clampNumber(value, min, max))
}
