"use client"

import {
  Pause,
  Play,
  RotateCcw,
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
  currentFrame: number
  fontResults: Record<string, KineticFontLoadResult>
  isPlaying: boolean
  onApplyPreset: (presetId: string) => void
  onFrameChange: (frame: number) => void
  onPlayToggle: () => void
  onRandomize: () => void
  onReset: () => void
  onSettingsChange: (settings: Partial<KineticSettings>) => void
  settings: KineticSettings
}

export function KineticTypeControls({
  currentFrame,
  fontResults,
  isPlaying,
  onApplyPreset,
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

  return (
    <aside className="flex min-h-0 w-full flex-col border-r border-white/12 bg-[#1d1a18] text-[#d8cbb8] lg:w-[22rem]">
      <div className="border-b border-white/12 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[0.68rem] uppercase text-[#d49653]">Guija SpaceType</p>
            <h1 className="mt-1 text-2xl font-semibold leading-none text-[#f0e6d8]">
              Kinetic Type
            </h1>
          </div>
          <div className="flex gap-2">
            <Button aria-label={isPlaying ? "Pause animation" : "Play animation"} onClick={onPlayToggle} size="icon-sm" type="button" variant="secondary">
              {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
            </Button>
            <Button aria-label="Randomize scene" onClick={onRandomize} size="icon-sm" type="button" variant="secondary">
              <Shuffle className="size-4" />
            </Button>
            <Button aria-label="Reset to default" onClick={onReset} size="icon-sm" type="button" variant="secondary">
              <RotateCcw className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        <ControlBlock title="Source">
          <div className="space-y-2">
            <Label htmlFor="kt-text">Text</Label>
            <Textarea
              className="min-h-28 resize-y border-white/14 bg-black/25 text-[#f4eadc]"
              id="kt-text"
              value={settings.text}
              onChange={(event) => onSettingsChange({ text: event.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <SelectControl
              id="kt-scene"
              label="Scene"
              value={settings.scene}
              onChange={(value) => onSettingsChange({ scene: value as SceneId })}
            >
              {SCENES.map((scene) => (
                <option key={scene.id} value={scene.id}>
                  {scene.label}
                </option>
              ))}
            </SelectControl>

            <SelectControl
              id="kt-font"
              label="Font"
              value={settings.fontFamily}
              onChange={(value) => onSettingsChange({ fontFamily: value })}
            >
              {KINETIC_FONT_OPTIONS.map((font) => (
                <option key={font.id} value={font.family}>
                  {font.label}
                </option>
              ))}
            </SelectControl>
          </div>

          {selectedFontResult && !selectedFontResult.available ? (
            <p className="border border-[#d49653]/35 bg-[#d49653]/10 p-2 font-mono text-[0.68rem] leading-relaxed text-[#f3c06f]">
              {selectedFontResult.message}. Using fallback.
            </p>
          ) : null}
        </ControlBlock>

        <ControlBlock title="Motion">
          <RangeControl label="Font size" max={620} min={12} step={1} value={settings.fontSize} onChange={(fontSize) => onSettingsChange({ fontSize })} />
          <RangeControl label="Speed" max={4} min={0.1} step={0.05} value={settings.speed} onChange={(speed) => onSettingsChange({ speed })} />
          <RangeControl label="Complexity" max={10} min={1} step={0.1} value={settings.complexity} onChange={(complexity) => onSettingsChange({ complexity })} />
          <RangeControl label="Rows" max={24} min={1} step={1} value={settings.rows} onChange={(rows) => onSettingsChange({ rows })} />
          <RangeControl label="Columns" max={24} min={1} step={1} value={settings.columns} onChange={(columns) => onSettingsChange({ columns })} />
          <RangeControl label="Stroke width" max={18} min={0} step={0.1} value={settings.strokeWidth} onChange={(strokeWidth) => onSettingsChange({ strokeWidth })} />
          <RangeControl label="Letter spacing" max={80} min={-24} step={1} value={settings.letterSpacing} onChange={(letterSpacing) => onSettingsChange({ letterSpacing })} />
          <RangeControl label="Line height" max={2} min={0.5} step={0.01} value={settings.lineHeight} onChange={(lineHeight) => onSettingsChange({ lineHeight })} />
        </ControlBlock>

        <ControlBlock title="Color">
          <div className="grid grid-cols-2 gap-3">
            <ColorControl label="Foreground" value={settings.foreground} onChange={(foreground) => onSettingsChange({ foreground })} />
            <ColorControl label="Background" value={settings.background} onChange={(background) => onSettingsChange({ background })} />
          </div>
          <ToggleRow checked={settings.transparent} label="Transparent background" onChange={(transparent) => onSettingsChange({ transparent })} />
          <ToggleRow checked={settings.cropTransparent} disabled={!settings.transparent} label="Auto crop transparent PNG" onChange={(cropTransparent) => onSettingsChange({ cropTransparent })} />
          <ToggleRow checked={settings.invert} label="Invert" onChange={(invert) => onSettingsChange({ invert })} />
          <ToggleRow checked={settings.colorSwap} label="Random color swap" onChange={(colorSwap) => onSettingsChange({ colorSwap })} />
          <ToggleRow checked={settings.matchCut} label="Match cut" onChange={(matchCut) => onSettingsChange({ matchCut })} />
          <ToggleRow checked={settings.easyEase} label="Easy ease" onChange={(easyEase) => onSettingsChange({ easyEase })} />
        </ControlBlock>

        <ControlBlock title="Format">
          <SelectControl id="kt-aspect" label="Aspect ratio" value={settings.aspectRatio} onChange={(aspectRatio) => onSettingsChange({ aspectRatio: aspectRatio as KineticSettings["aspectRatio"] })}>
            <option value="window">Window</option>
            <option value="square">Square 1:1</option>
            <option value="vertical">Vertical 9:16</option>
            <option value="horizontal">Horizontal 16:9</option>
            <option value="custom">Custom width/height</option>
          </SelectControl>

          <div className="grid grid-cols-2 gap-3">
            <NumberControl disabled={settings.aspectRatio !== "custom"} label="Width" min={96} value={settings.width} onChange={(width) => onSettingsChange({ width, aspectRatio: "custom" })} />
            <NumberControl disabled={settings.aspectRatio !== "custom"} label="Height" min={96} value={settings.height} onChange={(height) => onSettingsChange({ height, aspectRatio: "custom" })} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <SelectControl id="kt-fps" label="FPS" value={String(settings.fps)} onChange={(fps) => onSettingsChange({ fps: Number(fps) as KineticSettings["fps"] })}>
              <option value="12">12</option>
              <option value="24">24</option>
              <option value="30">30</option>
              <option value="60">60</option>
            </SelectControl>
            <NumberControl label="Seed" min={0} value={settings.seed} onChange={(seed) => onSettingsChange({ seed })} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <NumberControl label="Start" min={0} value={settings.startFrame} onChange={(startFrame) => onSettingsChange({ startFrame })} />
            <NumberControl label="End" min={0} value={settings.endFrame} onChange={(endFrame) => onSettingsChange({ endFrame })} />
            <NumberControl label="Total" min={2} value={settings.totalFrames} onChange={(totalFrames) => onSettingsChange({ totalFrames })} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3 font-mono text-[0.68rem] uppercase text-[#b6ab9c]">
              <span>Frame scrubber</span>
              <span>
                {currentFrame} / {settings.totalFrames - 1} - {duration.toFixed(2)}s
              </span>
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
          </div>
        </ControlBlock>

        <ControlBlock title="Presets">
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
        </ControlBlock>
      </div>
    </aside>
  )
}

function ControlBlock({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <section className="space-y-3 border border-white/12 bg-black/18 p-3">
      <h2 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#d49653]">
        {title}
      </h2>
      {children}
    </section>
  )
}

function RangeControl({
  label,
  max,
  min,
  onChange,
  step,
  value,
}: {
  label: string
  max: number
  min: number
  onChange: (value: number) => void
  step: number
  value: number
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label className="text-xs text-[#dfdad5]">{label}</Label>
        <span className="font-mono text-[0.68rem] text-[#b6ab9c]">{Number(value.toFixed(2))}</span>
      </div>
      <Slider
        aria-label={label}
        max={max}
        min={min}
        step={step}
        value={[value]}
        onValueChange={(next) => onChange(next[0] ?? value)}
      />
    </div>
  )
}

function SelectControl({
  children,
  id,
  label,
  onChange,
  value,
}: {
  children: React.ReactNode
  id: string
  label: string
  onChange: (value: string) => void
  value: string
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <select
        className="h-10 w-full border border-white/14 bg-black/35 px-2 font-mono text-xs text-[#f4eadc] outline-none focus:border-[#d49653]"
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {children}
      </select>
    </div>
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
        className="h-10 border-white/14 bg-black/25 p-1"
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
