export const SCENE_IDS = [
  "MatchCutHuge",
  "GiantCrop",
  "RepeatedGrid",
  "OutlineField",
  "RibbonFlag",
  "WireWave",
  "RoughCrash",
  "GlitchSlices",
  "SplitShutter",
  "OrbitHalo",
  "BarsAndLabels",
  "StarburstSnap",
] as const

export type SceneId = (typeof SCENE_IDS)[number]

export type AspectRatioMode =
  | "window"
  | "square"
  | "vertical"
  | "horizontal"
  | "custom"

export type KineticSettings = {
  text: string
  scene: SceneId
  fontFamily: string
  fontSize: number
  speed: number
  complexity: number
  rows: number
  columns: number
  strokeWidth: number
  letterSpacing: number
  lineHeight: number
  foreground: string
  background: string
  transparent: boolean
  invert: boolean
  colorSwap: boolean
  matchCut: boolean
  easyEase: boolean
  aspectRatio: AspectRatioMode
  width: number
  height: number
  fps: 12 | 24 | 30 | 60
  startFrame: number
  endFrame: number
  totalFrames: number
  seed: number
  cropTransparent: boolean
}

export type SceneDefinition = {
  id: SceneId
  label: string
  shortLabel: string
  description: string
  prefersDark?: boolean
}

export type KineticPreset = {
  id: string
  label: string
  settings: Partial<KineticSettings>
}

export type KineticFontOption = {
  id: string
  label: string
  family: string
  filename?: string
  filenameCandidates?: string[]
  source: "local" | "system"
  licenseNote: string
  fallback: string
}

export type KineticFontLoadResult = {
  id: string
  available: boolean
  label: string
  family: string
  filename?: string
  message: string
}

export type ExportProgress = {
  current: number
  total: number
  label: string
}

export type SavedKineticPreset = {
  id: string
  name: string
  createdAt: string
  settings: KineticSettings
}

export const FALLBACK_FONT_STACK =
  "system-ui, 'Arial Narrow', Impact, sans-serif"
