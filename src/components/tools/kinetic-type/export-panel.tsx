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
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { ExportProgress, KineticFontLoadResult, SavedKineticPreset } from "@/lib/kinetic-type/types"

type ExportPanelProps = {
  componentCode: string
  componentName: string
  error: string | null
  exportProgress: ExportProgress | null
  isExporting: boolean
  jsonPreset: string
  missingFonts: KineticFontLoadResult[]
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
  onSvgCopy: () => void
  savedPresets: SavedKineticPreset[]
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
  jsonPreset,
  missingFonts,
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
  onSvgCopy,
  savedPresets,
  status,
  svgSnippet,
  transparent,
}: ExportPanelProps) {
  return (
    <aside className="flex min-h-0 w-full flex-col border-l border-white/12 bg-[#171514] text-[#d8cbb8] xl:w-[24rem]">
      <div className="border-b border-white/12 p-4">
        <p className="font-mono text-[0.68rem] uppercase text-[#d49653]">Export loop</p>
        <h2 className="mt-1 text-xl font-semibold leading-none text-[#f0e6d8]">Output</h2>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        <section className="space-y-3 border border-white/12 bg-black/18 p-3">
          <h3 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#d49653]">
            Files
          </h3>
          <div className="grid grid-cols-1 gap-2">
            <Button disabled={isExporting} onClick={onExportPng} type="button" variant="secondary">
              <ImageDown className="size-4" />
              Export PNG frame
            </Button>
            <Button disabled={isExporting} onClick={onExportSequence} type="button" variant="secondary">
              <Package className="size-4" />
              Export PNG sequence ZIP
            </Button>
            <Button disabled={isExporting} onClick={onExportWebM} type="button" variant="secondary">
              <Video className="size-4" />
              Export WebM loop
            </Button>
            <Button disabled={isExporting} onClick={onExportJsonFile} type="button" variant="secondary">
              <Download className="size-4" />
              Export JSON preset
            </Button>
          </div>

          {transparent ? (
            <p className="font-mono text-[0.68rem] leading-relaxed text-[#b6ab9c]">
              Transparent PNG frames preserve real alpha. WebM alpha support varies by browser and may render over black.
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

        <section className="space-y-3 border border-white/12 bg-black/18 p-3">
          <h3 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#d49653]">
            Preset JSON
          </h3>
          <Textarea
            aria-label="Preset JSON"
            className="min-h-36 resize-y border-white/14 bg-black/30 font-mono text-[0.7rem] text-[#f4eadc]"
            value={jsonPreset}
            onChange={(event) => onImportJson(event.target.value)}
          />
          <div className="grid grid-cols-1 gap-2">
            <Button disabled={isExporting} onClick={onCopyJson} size="sm" type="button" variant="secondary">
              <Copy className="size-3.5" />
              Copy preset JSON
            </Button>
            <Button disabled={isExporting} onClick={() => onImportJson(jsonPreset)} size="sm" type="button" variant="secondary">
              <Upload className="size-3.5" />
              Import JSON preset
            </Button>
          </div>
        </section>

        <LocalPresetSection
          disabled={isExporting}
          onLoadSavedPreset={onLoadSavedPreset}
          onSaveLocalPreset={onSaveLocalPreset}
          savedPresets={savedPresets}
        />

        <section className="space-y-3 border border-white/12 bg-black/18 p-3">
          <h3 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#d49653]">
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
            className="min-h-48 resize-y border-white/14 bg-black/30 font-mono text-[0.66rem] text-[#f4eadc]"
            value={componentCode}
          />
          <Button disabled={isExporting} onClick={onCopyComponent} size="sm" type="button" variant="secondary">
            <Code2 className="size-3.5" />
            Copy component code
          </Button>
        </section>

        <section className="space-y-3 border border-white/12 bg-black/18 p-3">
          <h3 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#d49653]">
            Static SVG/HTML
          </h3>
          <Textarea
            aria-label="Static SVG snippet"
            readOnly
            className="min-h-28 resize-y border-white/14 bg-black/30 font-mono text-[0.66rem] text-[#f4eadc]"
            value={svgSnippet}
          />
          <Button disabled={isExporting} onClick={onSvgCopy} size="sm" type="button" variant="secondary">
            <FileJson className="size-3.5" />
            Copy SVG snippet
          </Button>
        </section>

        {missingFonts.length > 0 ? (
          <section className="space-y-2 border border-[#d49653]/30 bg-[#d49653]/10 p-3">
            <h3 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#f3c06f]">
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
    <section className="space-y-3 border border-white/12 bg-black/18 p-3">
      <h3 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#d49653]">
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
