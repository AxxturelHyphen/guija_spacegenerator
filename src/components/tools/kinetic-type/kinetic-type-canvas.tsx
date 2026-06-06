"use client"

import { useEffect, useRef } from "react"

import { drawFrame } from "@/lib/kinetic-type/draw"
import type { KineticSettings } from "@/lib/kinetic-type/types"
import { cn } from "@/lib/utils"

type KineticTypeCanvasProps = {
  currentFrame: number
  isPlaying: boolean
  onFpsChange: (fps: number) => void
  onFrameChange: (frame: number) => void
  settings: KineticSettings
}

export function KineticTypeCanvas({
  currentFrame,
  isPlaying,
  onFpsChange,
  onFrameChange,
  settings,
}: KineticTypeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const frameRef = useRef(currentFrame)
  const isPlayingRef = useRef(isPlaying)
  const lastFpsEmitRef = useRef(0)
  const onFpsChangeRef = useRef(onFpsChange)
  const onFrameChangeRef = useRef(onFrameChange)
  const settingsRef = useRef(settings)

  useEffect(() => {
    settingsRef.current = settings
    if (!isPlayingRef.current) {
      renderCanvas(canvasRef.current, settings, frameRef.current)
    }
  }, [settings])

  useEffect(() => {
    isPlayingRef.current = isPlaying
    if (!isPlaying) {
      frameRef.current = currentFrame
      renderCanvas(canvasRef.current, settingsRef.current, currentFrame)
    }
  }, [currentFrame, isPlaying])

  useEffect(() => {
    onFrameChangeRef.current = onFrameChange
  }, [onFrameChange])

  useEffect(() => {
    onFpsChangeRef.current = onFpsChange
  }, [onFpsChange])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resize = () => renderCanvas(canvas, settingsRef.current, frameRef.current)
    resize()
    window.addEventListener("resize", resize)
    return () => window.removeEventListener("resize", resize)
  }, [])

  useEffect(() => {
    let raf = 0
    let lastTime = performance.now()
    let lastFrameEmit = lastTime
    const fpsSamples: number[] = []

    const tick = (time: number) => {
      const settingsNow = settingsRef.current
      const elapsedSeconds = Math.min(0.1, Math.max(0, (time - lastTime) / 1000))

      if (elapsedSeconds > 0) {
        fpsSamples.push(1 / elapsedSeconds)
        if (fpsSamples.length > 30) fpsSamples.shift()
      }

      if (time - lastFpsEmitRef.current > 250 && fpsSamples.length > 0) {
        const average = fpsSamples.reduce((total, value) => total + value, 0) / fpsSamples.length
        onFpsChangeRef.current(Math.round(average))
        lastFpsEmitRef.current = time
      }

      if (isPlayingRef.current) {
        const span = Math.max(1, settingsNow.endFrame - settingsNow.startFrame + 1)
        const next = frameRef.current + elapsedSeconds * settingsNow.fps * settingsNow.speed
        frameRef.current = settingsNow.startFrame + ((next - settingsNow.startFrame) % span + span) % span
        renderCanvas(canvasRef.current, settingsNow, frameRef.current)

        if (time - lastFrameEmit > 180) {
          onFrameChangeRef.current(Math.round(frameRef.current))
          lastFrameEmit = time
        }
      }

      lastTime = time
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const checkerboard = settings.transparent
    ? {
        backgroundColor: "#d8cbb8",
        backgroundImage:
          "linear-gradient(45deg, rgba(44,44,44,0.24) 25%, transparent 25%), linear-gradient(-45deg, rgba(44,44,44,0.24) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(44,44,44,0.24) 75%), linear-gradient(-45deg, transparent 75%, rgba(44,44,44,0.24) 75%)",
        backgroundPosition: "0 0, 0 12px, 12px -12px, -12px 0",
        backgroundSize: "24px 24px",
      }
    : undefined

  return (
    <div className="absolute inset-0 grid place-items-center overflow-hidden bg-[#0d0d0c] p-3 sm:p-5">
      <div
        className={cn(
          "grid max-h-full max-w-full place-items-center shadow-[0_30px_120px_rgba(0,0,0,0.62)]",
          settings.transparent ? "p-2" : "bg-black"
        )}
        style={{
          ...checkerboard,
          aspectRatio: `${settings.width} / ${settings.height}`,
          height: `min(calc(100vh - 2rem), calc((100vw - 1.5rem) * ${settings.height / settings.width}))`,
          width: `min(calc(100vw - 1.5rem), calc((100vh - 2rem) * ${settings.width / settings.height}))`,
        }}
      >
        <canvas
          ref={canvasRef}
          aria-label="Kinetic typography preview canvas"
          className="block h-full w-full"
          style={{ aspectRatio: `${settings.width} / ${settings.height}` }}
        />
      </div>
    </div>
  )
}

function renderCanvas(
  canvas: HTMLCanvasElement | null,
  settings: KineticSettings,
  frame: number
) {
  if (!canvas) return

  const dpr = Math.max(1, Math.min(2.5, window.devicePixelRatio || 1))
  const targetWidth = Math.max(1, Math.round(settings.width * dpr))
  const targetHeight = Math.max(1, Math.round(settings.height * dpr))

  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth
    canvas.height = targetHeight
  }

  const ctx = canvas.getContext("2d", { alpha: true })
  if (!ctx) return

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  drawFrame(ctx, settings, frame)
}
