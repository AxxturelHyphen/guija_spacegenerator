"use client"

import {
  Code2,
  Copy,
  Download,
  FileJson,
  ImageDown,
  Package,
  Save,
  Upload,
  Video,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { ExportProgress, KineticFontLoadResult, KineticSettings, SavedKineticPreset } from "@/lib/kinetic-type/types"

type ExportPanelProps = {
  componentCode: string
  componentName: string
  error: string | null
  exportProgress: ExportProgress | null
  isExporting: boolean
  isOpen: boolean
  jsonPreset: string
  missingFonts: KineticFontLoadResult[]
  onClose: () => void
  onComponentNameChange: (value: string) => void
  onCopyComponent: () => void
  onCopyJson: () => void
  onExportJsonFile: () => void
  onExportPng: () => void
  onExportSequence: () => void
  onExportWebM: () => void
  onImportJson: (value: string) => void
  onLoadSavedPreset: (id: string) => void
  onSaveLocalPreset: (name: string) => void
  onSettingsChange: (settings: Partial<KineticSettings>) => void
  onSvgCopy: () => void
  savedPresets: SavedKineticPreset[]
  settings: KineticSettings
  status: string | null
  svgSnippet: string
  transparent: boolean
}

export function ExportPanel({
  componentCode,
  componentName,
  error,
  exportProgress,
  isExporting,
  isOpen,
  jsonPreset,
  missingFonts,
  onClose,
  onComponentNameChange,
  onCopyComponent,
  onCopyJson,
  onExportJsonFile,
  onExportPng,
  onExportSequence,
  onExportWebM,
  onImportJson,
  onLoadSavedPreset,
  onSaveLocalPreset,
  onSettingsChange,
  onSvgCopy,
  savedPresets,
  settings,
  status,
  svgSnippet,
  transparent,
}: ExportPanelProps) {
  if (!isOpen) return null

  return (
    <div className="absolute inset-0 z-30 bg-black/38 backdrop-blur-[2px]">
      <aside className="absolute bottom-0 right-0 top-0 flex w-full max-w-[32rem] flex-col border-l border-white/14 bg-[#10100f]/96 text-[#d8cbb8] shadow-[0_20px_110px_rgba(0,0,0,0.7)]">
        <div className="flex items-center justify-between border-b border-white/12 px-4 py-3">
          <div>
            <p className="font-mono text-[0.68rem] uppercase text-[#d49653]">Save loop</p>
            <h2 className="text-lg font-semibold leading-none text-[#f0e6d8]">Export</h2>
          </div>
          <Button aria-label="Close export drawer" onClick={onClose} size="icon-sm" type="button" variant="ghost">
            <X className="size-4" />
          </Button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
          <section className="space-y-3">
            <h3 className="font-mono text-[0.68rem] font-semibold uppercase text-[#d49653]">
              Files
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button disabled={isExporting} onClick={onExportPng} type="button" variant="secondary">
                <ImageDown className="size-4" />
                Current PNG
              </Button>
              <Button disabled={isExporting} onClick={onExportSequence} type="button" variant="secondary">
                <Package className="size-4" />
                PNG sequence
              </Button>
              <Button disabled={isExporting} onClick={onExportWebM} type="button" variant="secondary">
                <Video className="size-4" />
                WebM loop
              </Button>
              <Button disabled={isExporting} onClick={onExportJsonFile} type="button" variant="secondary">
                <Download className="size-4" />
                JSON preset
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <NumberControl label="Start" min={0} value={settings.startFrame} onChange={(startFrame) => onSettingsChange({ startFrame })} />
              <NumberControl label="End" min={0} value={settings.endFrame} onChange={(endFrame) => onSettingsChange({ endFrame })} />
              <div className="space-y-2">
                <Label>FPS</Label>
                <select
                  className="h-10 w-full border border-white/14 bg-black/35 px-2 font-mono text-xs text-[#f4eadc] outline-none focus:border-[#d49653]"
                  value={String(settings.fps)}
                  onChange={(event) => onSettingsChange({ fps: Number(event.target.value) as KineticSettings["fps"] })}
                >
                  <option value="24">24</option>
                  <option value="30">30</option>
                  <option value="60">60</option>
                </select>
              </div>
            </div>

            <ToggleCrop
              checked={settings.cropTransparent}
              disabled={!settings.transparent}
              onChange={(cropTransparent) => onSettingsChange({ cropTransparent })}
            />

            {transparent ? (
              <p className="font-mono text-[0.68rem] leading-relaxed text-[#b6ab9c]">
                Transparent background affects PNG frame and PNG sequence. WebM alpha support varies by browser.
              </p>
            ) : null}

            {exportProgress ? (
              <div className="space-y-2">
                <div className="flex justify-between font-mono text-[0.68rem] uppercase text-[#b6ab9c]">
                  <span>{exportProgress.label}</span>
                  <span>
                    {exportProgress.current}/{exportProgress.total}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden bg-white/10">
                  <div
                    className="h-full bg-[#d49653]"
                    style={{
                      width: `${Math.round((exportProgress.current / Math.max(1, exportProgress.total)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ) : null}

            {status ? <p className="border border-[#39ff88]/20 bg-[#39ff88]/10 p-2 font-mono text-[0.68rem] text-[#9fffc3]">{status}</p> : null}
            {error ? <p className="border border-red-400/30 bg-red-500/10 p-2 font-mono text-[0.68rem] text-red-200">{error}</p> : null}
          </section>

          <section className="space-y-3 border-t border-white/10 pt-4">
            <h3 className="font-mono text-[0.68rem] font-semibold uppercase text-[#d49653]">
              Preset JSON
            </h3>
            <Textarea
              aria-label="Preset JSON"
              className="min-h-32 resize-y border-white/14 bg-black/30 font-mono text-[0.7rem] text-[#f4eadc]"
              value={jsonPreset}
              onChange={(event) => onImportJson(event.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <Button disabled={isExporting} onClick={onCopyJson} size="sm" type="button" variant="secondary">
                <Copy className="size-3.5" />
                Copy JSON
              </Button>
              <Button disabled={isExporting} onClick={() => onImportJson(jsonPreset)} size="sm" type="button" variant="secondary">
                <Upload className="size-3.5" />
                Import JSON
              </Button>
            </div>
          </section>

          <LocalPresetSection
            disabled={isExporting}
            onLoadSavedPreset={onLoadSavedPreset}
            onSaveLocalPreset={onSaveLocalPreset}
            savedPresets={savedPresets}
          />

          <section className="space-y-3 border-t border-white/10 pt-4">
            <h3 className="font-mono text-[0.68rem] font-semibold uppercase text-[#d49653]">
              React component
            </h3>
            <div className="space-y-2">
              <Label htmlFor="kt-component-name">Component name</Label>
              <Input
                className="border-white/14 bg-black/25 text-[#f4eadc]"
                id="kt-component-name"
                value={componentName}
                onChange={(event) => onComponentNameChange(event.target.value)}
              />
            </div>
            <Textarea
              aria-label="Generated React component code"
              readOnly
              className="min-h-40 resize-y border-white/14 bg-black/30 font-mono text-[0.66rem] text-[#f4eadc]"
              value={componentCode}
            />
            <Button disabled={isExporting} onClick={onCopyComponent} size="sm" type="button" variant="secondary">
              <Code2 className="size-3.5" />
              Copy component
            </Button>
          </section>

          <section className="space-y-3 border-t border-white/10 pt-4">
            <h3 className="font-mono text-[0.68rem] font-semibold uppercase text-[#d49653]">
              Static SVG
            </h3>
            <Textarea
              aria-label="Static SVG snippet"
              readOnly
              className="min-h-24 resize-y border-white/14 bg-black/30 font-mono text-[0.66rem] text-[#f4eadc]"
              value={svgSnippet}
            />
            <Button disabled={isExporting} onClick={onSvgCopy} size="sm" type="button" variant="secondary">
              <FileJson className="size-3.5" />
              Copy SVG
            </Button>
          </section>

          {missingFonts.length > 0 ? (
            <section className="space-y-2 border-t border-[#d49653]/30 pt-4">
              <h3 className="font-mono text-[0.68rem] font-semibold uppercase text-[#f3c06f]">
                Missing fonts
              </h3>
              {missingFonts.map((font) => (
                <p className="font-mono text-[0.68rem] leading-relaxed text-[#f3c06f]" key={font.id}>
                  {font.message}
                </p>
              ))}
            </section>
          ) : null}
        </div>
      </aside>
    </div>
  )
}

function NumberControl({
  label,
  min,
  onChange,
  value,
}: {
  label: string
  min: number
  onChange: (value: number) => void
  value: number
}) {
  const id = `kt-export-${label.toLowerCase()}`

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        className="border-white/14 bg-black/25 text-[#f4eadc]"
        id={id}
        min={min}
        type="number"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}

function ToggleCrop({
  checked,
  disabled,
  onChange,
}: {
  checked: boolean
  disabled?: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className="flex items-center justify-between gap-3 border border-white/10 bg-white/[0.025] px-3 py-2 font-mono text-[0.68rem] uppercase text-[#dfdad5]">
      Auto crop transparent PNG
      <input
        checked={checked}
        className="accent-[#d49653]"
        disabled={disabled}
        type="checkbox"
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  )
}

function LocalPresetSection({
  disabled,
  onLoadSavedPreset,
  onSaveLocalPreset,
  savedPresets,
}: {
  disabled: boolean
  onLoadSavedPreset: (id: string) => void
  onSaveLocalPreset: (name: string) => void
  savedPresets: SavedKineticPreset[]
}) {
  return (
    <section className="space-y-3 border-t border-white/10 pt-4">
      <h3 className="font-mono text-[0.68rem] font-semibold uppercase text-[#d49653]">
        Local presets
      </h3>
      <form
        className="grid grid-cols-[1fr_auto] gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const name = String(data.get("presetName") || "").trim()
          onSaveLocalPreset(name || `Local preset ${savedPresets.length + 1}`)
          event.currentTarget.reset()
        }}
      >
        <Input
          className="border-white/14 bg-black/25 text-[#f4eadc]"
          name="presetName"
          placeholder="Preset name"
        />
        <Button disabled={disabled} size="icon-sm" type="submit" variant="secondary">
          <Save className="size-4" />
          <span className="sr-only">Save local preset</span>
        </Button>
      </form>

      {savedPresets.length > 0 ? (
        <div className="grid gap-2">
          {savedPresets.map((preset) => (
            <Button
              className="justify-start overflow-hidden text-ellipsis"
              disabled={disabled}
              key={preset.id}
              onClick={() => onLoadSavedPreset(preset.id)}
              size="sm"
              type="button"
              variant="secondary"
            >
              {preset.name}
            </Button>
          ))}
        </div>
      ) : (
        <p className="font-mono text-[0.68rem] text-[#b6ab9c]">No local presets saved yet.</p>
      )}
    </section>
  )
}
