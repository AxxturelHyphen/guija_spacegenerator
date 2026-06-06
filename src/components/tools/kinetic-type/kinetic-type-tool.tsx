"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { KineticTypeCanvas } from "@/components/tools/kinetic-type/kinetic-type-canvas"
import { KineticTypeControls } from "@/components/tools/kinetic-type/kinetic-type-controls"
import { ExportPanel } from "@/components/tools/kinetic-type/export-panel"
import {
  downloadBlob,
  exportCurrentFrame,
  exportPngSequence,
  exportWebMLoop,
  generateComponentCode,
  generateSvgSnippet,
} from "@/lib/kinetic-type/export"
import {
  loadKineticFonts,
} from "@/lib/kinetic-type/fonts"
import {
  DEFAULT_SETTINGS,
  KINETIC_PRESETS,
  loadSavedPresets,
  normalizeSettings,
  parseSettingsJson,
  savePresetList,
  settingsToJson,
} from "@/lib/kinetic-type/presets"
import { SCENE_IDS } from "@/lib/kinetic-type/types"
import type { ExportProgress, KineticFontLoadResult, KineticSettings, SavedKineticPreset } from "@/lib/kinetic-type/types"

type KineticTypeToolProps = {
  availableFontFiles?: string[]
}

export function KineticTypeTool({ availableFontFiles = [] }: KineticTypeToolProps) {
  const [actualFps, setActualFps] = useState(0)
  const [componentName, setComponentName] = useState("KineticTypeAnimation")
  const [currentFrame, setCurrentFrame] = useState(DEFAULT_SETTINGS.startFrame)
  const [error, setError] = useState<string | null>(null)
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null)
  const [fontResults, setFontResults] = useState<Record<string, KineticFontLoadResult>>({})
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [isPlaying, setIsPlaying] = useState(true)
  const [jsonDraft, setJsonDraft] = useState(settingsToJson(DEFAULT_SETTINGS))
  const [savedPresets, setSavedPresets] = useState<SavedKineticPreset[]>([])
  const [settings, setSettings] = useState<KineticSettings>(DEFAULT_SETTINGS)
  const [status, setStatus] = useState<string | null>(null)

  useEffect(() => {
    setSavedPresets(loadSavedPresets())
    void loadKineticFonts(availableFontFiles).then(setFontResults)
  }, [availableFontFiles])

  useEffect(() => {
    setJsonDraft(settingsToJson(settings))
  }, [settings])

  const updateSettings = useCallback((patch: Partial<KineticSettings>) => {
    setSettings((current) => {
      const colorPatch = patch.scene ? sceneColorDefaults(patch.scene) : {}
      const mergedPatch = { ...colorPatch, ...patch }
      const nextPatch = mergedPatch.aspectRatio ? withAspectSize({ ...current, ...mergedPatch }) : mergedPatch
      const normalized = normalizeSettings({ ...current, ...nextPatch })
      setCurrentFrame((frame) => Math.min(normalized.endFrame, Math.max(normalized.startFrame, frame)))
      return normalized
    })
  }, [])

  const applyPreset = useCallback((presetId: string) => {
    const preset = KINETIC_PRESETS.find((item) => item.id === presetId)
    if (!preset) return
    setSettings((current) => normalizeSettings({ ...current, ...withAspectSize({ ...current, ...preset.settings }) }))
    setCurrentFrame(0)
    setStatus(`Loaded preset ${preset.label}.`)
    setError(null)
  }, [])

  const reset = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
    setCurrentFrame(DEFAULT_SETTINGS.startFrame)
    setIsPlaying(true)
    setStatus("Reset to default.")
    setError(null)
  }, [])

  const randomizeScene = useCallback(() => {
    const seedArray = new Uint32Array(1)
    window.crypto.getRandomValues(seedArray)
    const seed = seedArray[0] ?? Date.now()
    const scene = SCENE_IDS[seed % SCENE_IDS.length]
    setSettings((current) =>
      normalizeSettings({
        ...current,
        ...sceneColorDefaults(scene),
        scene,
        colorSwap: seed % 3 === 0 ? !current.colorSwap : current.colorSwap,
        complexity: 3 + (seed % 70) / 10,
        seed,
      })
    )
    setCurrentFrame(0)
    setStatus(`Randomized ${scene}.`)
  }, [])

  const setFrame = useCallback((frame: number) => {
    setCurrentFrame(Math.round(frame))
  }, [])

  const missingFonts = useMemo(
    () => Object.values(fontResults).filter((result) => !result.available),
    [fontResults]
  )

  const componentCode = useMemo(
    () => generateComponentCode(settings, componentName),
    [componentName, settings]
  )

  const svgSnippet = useMemo(
    () => generateSvgSnippet(settings, currentFrame),
    [currentFrame, settings]
  )

  const runExport = useCallback(
    async (task: () => Promise<void>, success: string) => {
      setIsExporting(true)
      setExportProgress(null)
      setError(null)
      setStatus(null)

      try {
        await task()
        setStatus(success)
      } catch (exportError) {
        setError(exportError instanceof Error ? exportError.message : "Export failed.")
      } finally {
        setIsExporting(false)
        setExportProgress(null)
      }
    },
    []
  )

  const copyText = useCallback(async (value: string, success: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setStatus(success)
      setError(null)
    } catch {
      setError("Clipboard write failed in this browser.")
    }
  }, [])

  const importJson = useCallback((value: string) => {
    setJsonDraft(value)
    try {
      const parsed = parseSettingsJson(value)
      setSettings(parsed)
      setCurrentFrame(parsed.startFrame)
      setStatus("Imported JSON preset.")
      setError(null)
    } catch {
      setError("Preset JSON is not valid yet.")
    }
  }, [])

  const saveLocalPreset = useCallback(
    (name: string) => {
      const preset: SavedKineticPreset = {
        id: `${Date.now()}`,
        name,
        createdAt: new Date().toISOString(),
        settings,
      }
      const next = [preset, ...savedPresets].slice(0, 24)
      setSavedPresets(next)
      savePresetList(next)
      setStatus(`Saved local preset ${name}.`)
    },
    [savedPresets, settings]
  )

  const loadLocalPreset = useCallback(
    (id: string) => {
      const preset = savedPresets.find((item) => item.id === id)
      if (!preset) return
      setSettings(normalizeSettings(preset.settings))
      setCurrentFrame(preset.settings.startFrame)
      setStatus(`Loaded local preset ${preset.name}.`)
    },
    [savedPresets]
  )

  return (
    <main className="relative h-screen min-h-[560px] w-full overflow-hidden bg-[#0d0d0c] text-[#dfdad5]">
      <KineticTypeCanvas
        currentFrame={currentFrame}
        isPlaying={isPlaying}
        onFpsChange={setActualFps}
        onFrameChange={setFrame}
        settings={settings}
      />

      <KineticTypeControls
        actualFps={actualFps}
        currentFrame={currentFrame}
        fontResults={fontResults}
        isAdvancedOpen={isAdvancedOpen}
        isPlaying={isPlaying}
        onAdvancedOpenChange={setIsAdvancedOpen}
        onApplyPreset={applyPreset}
        onExportOpen={() => setIsExportOpen(true)}
        onFrameChange={(frame) => {
          setIsPlaying(false)
          setFrame(frame)
        }}
        onPlayToggle={() => setIsPlaying((playing) => !playing)}
        onRandomize={randomizeScene}
        onReset={reset}
        onSettingsChange={updateSettings}
        settings={settings}
      />

      <ExportPanel
        componentCode={componentCode}
        componentName={componentName}
        error={error}
        exportProgress={exportProgress}
        isExporting={isExporting}
        isOpen={isExportOpen}
        jsonPreset={jsonDraft}
        missingFonts={missingFonts}
        onClose={() => setIsExportOpen(false)}
        onComponentNameChange={setComponentName}
        onCopyComponent={() => void copyText(componentCode, "Copied component code.")}
        onCopyJson={() => void copyText(settingsToJson(settings), "Copied preset JSON.")}
        onExportJsonFile={() => {
          downloadBlob(new Blob([settingsToJson(settings)], { type: "application/json" }), "kinetic_type_preset.json")
          setStatus("Downloaded JSON preset.")
        }}
        onExportPng={() => void runExport(() => exportCurrentFrame(settings, currentFrame), "Exported PNG frame.")}
        onExportSequence={() =>
          void runExport(
            () => exportPngSequence(settings, setExportProgress),
            "Exported PNG sequence ZIP."
          )
        }
        onExportWebM={() =>
          void runExport(
            () => exportWebMLoop(settings, setExportProgress),
            settings.transparent
              ? "Exported WebM loop. Browser video alpha may not be preserved."
              : "Exported WebM loop."
          )
        }
        onImportJson={importJson}
        onLoadSavedPreset={loadLocalPreset}
        onSaveLocalPreset={saveLocalPreset}
        onSettingsChange={updateSettings}
        onSvgCopy={() => void copyText(svgSnippet, "Copied SVG snippet.")}
        savedPresets={savedPresets}
        settings={settings}
        status={status}
        svgSnippet={svgSnippet}
        transparent={settings.transparent}
      />
    </main>
  )
}

function withAspectSize(settings: Partial<KineticSettings>): Partial<KineticSettings> {
  switch (settings.aspectRatio) {
    case "square":
      return { ...settings, width: 1080, height: 1080 }
    case "vertical":
      return { ...settings, width: 1080, height: 1920 }
    case "horizontal":
      return { ...settings, width: 1280, height: 720 }
    case "window":
      if (typeof window === "undefined") return settings
      return {
        ...settings,
        width: Math.max(320, Math.round(window.innerWidth)),
        height: Math.max(320, Math.round(window.innerHeight)),
      }
    default:
      return settings
  }
}

function sceneColorDefaults(scene: KineticSettings["scene"]): Partial<KineticSettings> {
  if (scene === "OutlineField" || scene === "WireWave" || scene === "BarsAndLabels" || scene === "GlitchSlices" || scene === "OrbitHalo") {
    return {
      background: "#050505",
      foreground: "#f8f8f5",
    }
  }

  if (scene === "RoughCrash") {
    return {
      background: "#efb92f",
      foreground: "#050505",
    }
  }

  return {
    background: "#f8f8f5",
    foreground: "#050505",
  }
}
