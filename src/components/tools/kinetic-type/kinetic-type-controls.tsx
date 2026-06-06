"use client"

import type { ReactNode } from "react"
import {
  Download,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Shuffle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { KINETIC_FONT_OPTIONS } from "@/lib/kinetic-type/fonts"
import { KINETIC_PRESETS } from "@/lib/kinetic-type/presets"
import { SCENES } from "@/lib/kinetic-type/scenes"
import type { KineticFontLoadResult, KineticSettings, SceneId } from "@/lib/kinetic-type/types"

type KineticTypeControlsProps = {
  actualFps: number
  currentFrame: number
  fontResults: Record<string, KineticFontLoadResult>
  isAdvancedOpen: boolean
  isPlaying: boolean
  onAdvancedOpenChange: (open: boolean) => void
  onApplyPreset: (presetId: string) => void
  onExportOpen: () => void
  onFrameChange: (frame: number) => void
  onPlayToggle: () => void
  onRandomize: () => void
  onReset: () => void
  onSettingsChange: (settings: Partial<KineticSettings>) => void
  settings: KineticSettings
}

const ROW_COLUMN_SCENES = new Set<SceneId>([
  "RepeatedGrid",
  "OutlineField",
  "RibbonFlag",
  "WireWave",
  "RoughCrash",
  "GlitchSlices",
  "OrbitHalo",
  "SplitShutter",
  "BarsAndLabels",
])

export function KineticTypeControls({
  actualFps,
  currentFrame,
  fontResults,
  isAdvancedOpen,
  isPlaying,
  onAdvancedOpenChange,
  onApplyPreset,
  onExportOpen,
  onFrameChange,
  onPlayToggle,
  onRandomize,
  onReset,
  onSettingsChange,
  settings,
}: KineticTypeControlsProps) {
  const duration = settings.totalFrames / settings.fps
  const selectedFont = KINETIC_FONT_OPTIONS.find((font) => font.family === settings.fontFamily)
  const selectedFontResult = selectedFont ? fontResults[selectedFont.id] : undefined
  const rowsColumnsUsed = ROW_COLUMN_SCENES.has(settings.scene)

  return (
    <>
      <div className="absolute left-3 top-3 z-20 flex max-w-[calc(100vw-1.5rem)] flex-wrap items-center gap-2 font-mono text-[0.68rem] uppercase text-[#dfdad5] sm:left-5 sm:top-5">
        <span className="border border-white/14 bg-black/55 px-2.5 py-2 text-[#f8f8f5] backdrop-blur">
          Guija SpaceType
        </span>

        <select
          aria-label="Scene"
          className="h-8 max-w-[9rem] border border-white/14 bg-black/55 px-2 text-[#f8f8f5] outline-none backdrop-blur focus:border-[#d49653]"
          value={settings.scene}
          onChange={(event) => onSettingsChange({ scene: event.target.value as SceneId })}
        >
          {SCENES.map((scene) => (
            <option key={scene.id} value={scene.id}>
              {scene.shortLabel}
            </option>
          ))}
        </select>

        <select
          aria-label="Font"
          className="h-8 max-w-[11rem] border border-white/14 bg-black/55 px-2 text-[#f8f8f5] outline-none backdrop-blur focus:border-[#d49653]"
          value={settings.fontFamily}
          onChange={(event) => onSettingsChange({ fontFamily: event.target.value })}
        >
          {KINETIC_FONT_OPTIONS.map((font) => (
            <option key={font.id} value={font.family}>
              {font.label}
            </option>
          ))}
        </select>

        <Button aria-label={isPlaying ? "Pause animation" : "Play animation"} onClick={onPlayToggle} size="icon-sm" type="button" variant="secondary">
          {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
        </Button>
        <Button aria-label="Randomize scene" onClick={onRandomize} size="icon-sm" type="button" variant="secondary">
          <Shuffle className="size-4" />
        </Button>
        <Button
          aria-label="Open advanced controls"
          aria-pressed={isAdvancedOpen}
          onClick={() => onAdvancedOpenChange(!isAdvancedOpen)}
          size="icon-sm"
          type="button"
          variant={isAdvancedOpen ? "default" : "secondary"}
        >
          <Settings2 className="size-4" />
        </Button>
        <Button onClick={onExportOpen} size="sm" type="button" variant="default">
          <Download className="size-3.5" />
          Export
        </Button>
        <span className="border border-white/14 bg-black/55 px-2.5 py-2 text-[#39ff88] backdrop-blur">
          {actualFps || 0} FPS
        </span>
      </div>

      {selectedFontResult && !selectedFontResult.available ? (
        <p className="absolute left-3 top-14 z-20 max-w-xs border border-[#d49653]/35 bg-black/70 p-2 font-mono text-[0.68rem] leading-relaxed text-[#f3c06f] backdrop-blur sm:left-5 sm:top-16">
          {selectedFontResult.message}. Using fallback.
        </p>
      ) : null}

      <aside
        className={[
          "absolute bottom-3 left-3 top-24 z-20 flex w-[min(22rem,calc(100vw-1.5rem))] flex-col border border-white/14 bg-[#10100f]/88 text-[#d8cbb8] shadow-[0_20px_90px_rgba(0,0,0,0.55)] backdrop-blur transition sm:bottom-5 sm:left-5 sm:top-20",
          isAdvancedOpen ? "translate-x-0 opacity-100" : "pointer-events-none -translate-x-4 opacity-0",
        ].join(" ")}
        aria-hidden={!isAdvancedOpen}
      >
        <div className="flex items-center justify-between border-b border-white/12 px-3 py-2">
          <p className="font-mono text-[0.68rem] uppercase text-[#d49653]">Controls</p>
          <Button aria-label="Reset to default" onClick={onReset} size="icon-sm" type="button" variant="ghost">
            <RotateCcw className="size-4" />
          </Button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3">
          <Group title="Text">
            <Textarea
              className="min-h-24 resize-y border-white/14 bg-black/35 text-[#f4eadc]"
              value={settings.text}
              onChange={(event) => onSettingsChange({ text: event.target.value })}
            />
          </Group>

          <Group title="Motion">
            <RangeControl label="Font size" max={620} min={12} step={1} value={settings.fontSize} onChange={(fontSize) => onSettingsChange({ fontSize })} />
            <RangeControl label="Speed" max={4} min={0.1} step={0.05} value={settings.speed} onChange={(speed) => onSettingsChange({ speed })} />
            <RangeControl label="Complexity" max={10} min={1} step={0.1} value={settings.complexity} onChange={(complexity) => onSettingsChange({ complexity })} />
            <RangeControl disabled={!rowsColumnsUsed} label="Rows" max={24} min={1} note={!rowsColumnsUsed ? "not used in this scene" : undefined} step={1} value={settings.rows} onChange={(rows) => onSettingsChange({ rows })} />
            <RangeControl disabled={!rowsColumnsUsed} label="Columns" max={24} min={1} note={!rowsColumnsUsed ? "not used in this scene" : undefined} step={1} value={settings.columns} onChange={(columns) => onSettingsChange({ columns })} />
            <RangeControl label="Stroke width" max={18} min={0} step={0.1} value={settings.strokeWidth} onChange={(strokeWidth) => onSettingsChange({ strokeWidth })} />
            <RangeControl label="Letter spacing" max={80} min={-24} step={1} value={settings.letterSpacing} onChange={(letterSpacing) => onSettingsChange({ letterSpacing })} />
            <RangeControl label="Line height" max={2} min={0.5} step={0.01} value={settings.lineHeight} onChange={(lineHeight) => onSettingsChange({ lineHeight })} />
          </Group>

          <Group title="Color">
            <div className="grid grid-cols-2 gap-3">
              <ColorControl label="Foreground" value={settings.foreground} onChange={(foreground) => onSettingsChange({ foreground })} />
              <ColorControl label="Background" value={settings.background} onChange={(background) => onSettingsChange({ background })} />
            </div>
            <ToggleRow checked={settings.transparent} label="Transparent background" onChange={(transparent) => onSettingsChange({ transparent })} />
            <ToggleRow checked={settings.invert} label="Invert" onChange={(invert) => onSettingsChange({ invert })} />
            <ToggleRow checked={settings.colorSwap} label="Random color swap" onChange={(colorSwap) => onSettingsChange({ colorSwap })} />
            <ToggleRow checked={settings.matchCut} label="Match cut" onChange={(matchCut) => onSettingsChange({ matchCut })} />
            <ToggleRow checked={settings.easyEase} label="Easy ease" onChange={(easyEase) => onSettingsChange({ easyEase })} />
          </Group>

          <Group title="Format">
            <SelectControl value={settings.aspectRatio} onChange={(aspectRatio) => onSettingsChange({ aspectRatio: aspectRatio as KineticSettings["aspectRatio"] })}>
              <option value="window">Window Size</option>
              <option value="vertical">Vertical 9:16</option>
              <option value="square">Square 1:1</option>
              <option value="horizontal">Horizontal 16:9</option>
              <option value="custom">Custom</option>
            </SelectControl>
            <div className="grid grid-cols-2 gap-3">
              <NumberControl disabled={settings.aspectRatio !== "custom"} label="Width" min={96} value={settings.width} onChange={(width) => onSettingsChange({ width, aspectRatio: "custom" })} />
              <NumberControl disabled={settings.aspectRatio !== "custom"} label="Height" min={96} value={settings.height} onChange={(height) => onSettingsChange({ height, aspectRatio: "custom" })} />
            </div>
            <NumberControl label="Seed" min={0} value={settings.seed} onChange={(seed) => onSettingsChange({ seed })} />
          </Group>

          <Group title="Timeline">
            <div className="flex items-center justify-between gap-3 font-mono text-[0.68rem] uppercase text-[#b6ab9c]">
              <span>{currentFrame} / {settings.totalFrames - 1}</span>
              <span>{duration.toFixed(2)}s @ {settings.fps}fps</span>
            </div>
            <input
              aria-label="Current frame"
              className="w-full accent-[#d49653]"
              max={settings.totalFrames - 1}
              min={0}
              type="range"
              value={currentFrame}
              onChange={(event) => onFrameChange(Number(event.target.value))}
            />
          </Group>

          <Group title="Scene presets">
            <div className="grid grid-cols-2 gap-2">
              {KINETIC_PRESETS.map((preset) => (
                <Button
                  className="justify-start overflow-hidden text-ellipsis px-2"
                  key={preset.id}
                  onClick={() => onApplyPreset(preset.id)}
                  size="sm"
                  type="button"
                  variant="secondary"
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </Group>
        </div>
      </aside>
    </>
  )
}

function Group({ children, title }: { children: ReactNode; title: string }) {
  return (
    <section className="space-y-3 border-t border-white/10 pt-3 first:border-t-0 first:pt-0">
      <h2 className="font-mono text-[0.68rem] font-semibold uppercase text-[#d49653]">{title}</h2>
      {children}
    </section>
  )
}

function RangeControl({
  disabled,
  label,
  max,
  min,
  note,
  onChange,
  step,
  value,
}: {
  disabled?: boolean
  label: string
  max: number
  min: number
  note?: string
  onChange: (value: number) => void
  step: number
  value: number
}) {
  return (
    <div className={disabled ? "space-y-2 opacity-45" : "space-y-2"}>
      <div className="flex items-center justify-between gap-3">
        <Label className="text-xs text-[#dfdad5]">{label}</Label>
        <span className="font-mono text-[0.68rem] text-[#b6ab9c]">
          {note ?? Number(value.toFixed(2))}
        </span>
      </div>
      <Slider
        aria-label={label}
        className={disabled ? "cursor-not-allowed" : undefined}
        max={max}
        min={min}
        step={step}
        value={[value]}
        onValueChange={(next) => {
          if (!disabled) onChange(next[0] ?? value)
        }}
      />
    </div>
  )
}

function SelectControl({
  children,
  onChange,
  value,
}: {
  children: ReactNode
  onChange: (value: string) => void
  value: string
}) {
  return (
    <select
      className="h-9 w-full border border-white/14 bg-black/35 px-2 font-mono text-xs text-[#f4eadc] outline-none focus:border-[#d49653]"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {children}
    </select>
  )
}

function NumberControl({
  disabled,
  label,
  min,
  onChange,
  value,
}: {
  disabled?: boolean
  label: string
  min: number
  onChange: (value: number) => void
  value: number
}) {
  const id = `kt-number-${label.toLowerCase().replaceAll(" ", "-")}`

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        className="border-white/14 bg-black/25 text-[#f4eadc]"
        disabled={disabled}
        id={id}
        min={min}
        type="number"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}

function ColorControl({
  label,
  onChange,
  value,
}: {
  label: string
  onChange: (value: string) => void
  value: string
}) {
  const id = `kt-color-${label.toLowerCase().replaceAll(" ", "-")}`

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        aria-label={label}
        className="h-9 border-white/14 bg-black/25 p-1"
        id={id}
        type="color"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

function ToggleRow({
  checked,
  disabled,
  label,
  onChange,
}: {
  checked: boolean
  disabled?: boolean
  label: string
  onChange: (value: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3 border border-white/10 bg-white/[0.025] px-3 py-2">
      <Label className="text-xs text-[#dfdad5]">{label}</Label>
      <Switch aria-label={label} checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </div>
  )
}
