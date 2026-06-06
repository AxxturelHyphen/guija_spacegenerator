"use client"

import { useEffect, useRef } from "react"

import { drawFrame } from "@/lib/kinetic-type/draw"
import type { KineticSettings } from "@/lib/kinetic-type/types"
import { cn } from "@/lib/utils"

type KineticTypeCanvasProps = {
  currentFrame: number
  isPlaying: boolean
  onFrameChange: (frame: number) => void
  settings: KineticSettings
}

export function KineticTypeCanvas({
  currentFrame,
  isPlaying,
  onFrameChange,
  settings,
}: KineticTypeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const settingsRef = useRef(settings)
  const frameRef = useRef(currentFrame)
  const onFrameChangeRef = useRef(onFrameChange)

  useEffect(() => {
    settingsRef.current = settings
  }, [settings])

  useEffect(() => {
    onFrameChangeRef.current = onFrameChange
  }, [onFrameChange])

  useEffect(() => {
    if (!isPlaying) {
      frameRef.current = currentFrame
      renderCanvas(canvasRef.current, settings, currentFrame)
    }
  }, [currentFrame, isPlaying, settings])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resize = () => renderCanvas(canvas, settingsRef.current, frameRef.current)
    resize()
    window.addEventListener("resize", resize)
    return () => window.removeEventListener("resize", resize)
  }, [])

  useEffect(() => {
    if (!isPlaying) return

    let raf = 0
    let lastTime = performance.now()
    let frame = frameRef.current

    const tick = (time: number) => {
      const activeSettings = settingsRef.current
      const frameMs = 1000 / activeSettings.fps

      if (time - lastTime >= frameMs) {
        frame += Math.max(1, Math.floor((time - lastTime) / frameMs))
        if (frame > activeSettings.endFrame) {
          frame = activeSettings.startFrame
        }

        frameRef.current = frame
        renderCanvas(canvasRef.current, activeSettings, frame)
        onFrameChangeRef.current(frame)
        lastTime = time
      }

      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [isPlaying])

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
    <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#11100f] p-3 sm:p-4">
      <div
        className={cn(
          "grid max-h-full max-w-full place-items-center border border-white/12 shadow-[0_24px_90px_rgba(0,0,0,0.45)]",
          settings.transparent ? "p-2" : "bg-black"
        )}
        style={{
          ...checkerboard,
          aspectRatio: `${settings.width} / ${settings.height}`,
          height: "min(100%, calc((100vw - 44rem) * var(--canvas-ratio, 0.5625)))",
          maxHeight: "100%",
          width: "min(100%, calc(100vh * var(--canvas-aspect, 1.7777)))",
        }}
      >
        <canvas
          ref={canvasRef}
          aria-label="Kinetic typography preview canvas"
          className="block h-full max-h-full w-full max-w-full"
          style={{
            aspectRatio: `${settings.width} / ${settings.height}`,
            maxHeight: "calc(100vh - 9rem)",
            objectFit: "contain",
          }}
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
