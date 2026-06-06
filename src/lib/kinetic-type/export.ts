import { drawFrame } from "./draw"
import { splitTextLines } from "./scenes"
import type { ExportProgress, KineticSettings } from "./types"

type ZipFile = {
  data: ArrayBuffer
  name: string
}

const CRC_TABLE = makeCrcTable()

export function renderFrameToCanvas(settings: KineticSettings, frame: number) {
  const canvas = document.createElement("canvas")
  canvas.width = settings.width
  canvas.height = settings.height

  const ctx = canvas.getContext("2d", { alpha: true })
  if (!ctx) throw new Error("Canvas 2D is not available in this browser.")

  drawFrame(ctx, settings, frame)
  return canvas
}

export async function exportCurrentFrame(settings: KineticSettings, frame: number) {
  let canvas = renderFrameToCanvas(settings, frame)

  if (settings.transparent && settings.cropTransparent) {
    canvas = cropCanvasToAlpha(canvas)
  }

  const blob = await canvasToBlob(canvas, "image/png")
  downloadBlob(blob, `kinetic_type_${String(frame + 1).padStart(4, "0")}.png`)
}

export async function exportPngSequence(
  settings: KineticSettings,
  onProgress?: (progress: ExportProgress) => void
) {
  const files: ZipFile[] = []
  const total = settings.endFrame - settings.startFrame + 1

  for (let frame = settings.startFrame; frame <= settings.endFrame; frame += 1) {
    let canvas = renderFrameToCanvas(settings, frame)

    if (settings.transparent && settings.cropTransparent) {
      canvas = cropCanvasToAlpha(canvas)
    }

    const blob = await canvasToBlob(canvas, "image/png")
    files.push({
      data: await blob.arrayBuffer(),
      name: `kinetic_type_${String(frame - settings.startFrame + 1).padStart(4, "0")}.png`,
    })

    onProgress?.({
      current: frame - settings.startFrame + 1,
      total,
      label: "Rendering PNG frames",
    })

    await yieldToBrowser()
  }

  const zip = createZipBlob(files)
  downloadBlob(zip, "kinetic_type_sequence.zip")
}

export function getWebMMimeType() {
  if (typeof MediaRecorder === "undefined") return null

  if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9")) {
    return "video/webm;codecs=vp9"
  }

  if (MediaRecorder.isTypeSupported("video/webm")) {
    return "video/webm"
  }

  return null
}

export async function exportWebMLoop(
  settings: KineticSettings,
  onProgress?: (progress: ExportProgress) => void
) {
  const mimeType = getWebMMimeType()
  if (!mimeType) {
    throw new Error("This browser does not support MediaRecorder WebM export.")
  }

  const canvas = document.createElement("canvas")
  canvas.width = settings.width
  canvas.height = settings.height
  const ctx = canvas.getContext("2d", { alpha: true })
  if (!ctx) throw new Error("Canvas 2D is not available in this browser.")

  const stream = canvas.captureStream(settings.fps)
  const track = stream.getVideoTracks()[0] as CanvasCaptureMediaStreamTrack | undefined
  const recorder = new MediaRecorder(stream, { mimeType })
  const chunks: BlobPart[] = []
  const total = settings.endFrame - settings.startFrame + 1

  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data)
  }

  const stopped = new Promise<Blob>((resolve, reject) => {
    recorder.onerror = () => reject(new Error("MediaRecorder failed during WebM export."))
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }))
  })

  drawFrame(ctx, settings, settings.startFrame)
  recorder.start()

  for (let frame = settings.startFrame; frame <= settings.endFrame; frame += 1) {
    drawFrame(ctx, settings, frame)
    track?.requestFrame?.()
    onProgress?.({
      current: frame - settings.startFrame + 1,
      total,
      label: "Recording WebM loop",
    })
    await wait(Math.max(12, 1000 / settings.fps))
  }

  recorder.stop()
  const blob = await stopped
  stream.getTracks().forEach((item) => item.stop())
  downloadBlob(blob, "kinetic_type_loop.webm")
}

export function cropCanvasToAlpha(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return canvas

  const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
  let minX = canvas.width
  let minY = canvas.height
  let maxX = -1
  let maxY = -1

  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      const alpha = image.data[(y * canvas.width + x) * 4 + 3]
      if (alpha > 0) {
        minX = Math.min(minX, x)
        minY = Math.min(minY, y)
        maxX = Math.max(maxX, x)
        maxY = Math.max(maxY, y)
      }
    }
  }

  if (maxX < minX || maxY < minY) return canvas

  const padding = 2
  minX = Math.max(0, minX - padding)
  minY = Math.max(0, minY - padding)
  maxX = Math.min(canvas.width - 1, maxX + padding)
  maxY = Math.min(canvas.height - 1, maxY + padding)

  const width = maxX - minX + 1
  const height = maxY - minY + 1
  const cropped = document.createElement("canvas")
  cropped.width = width
  cropped.height = height
  cropped.getContext("2d")?.drawImage(canvas, minX, minY, width, height, 0, 0, width, height)
  return cropped
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function generateComponentCode(settings: KineticSettings, componentName: string) {
  const safeName = sanitizeComponentName(componentName)
  const cleanSettings = JSON.stringify(settings, null, 2)

  return `"use client"

import { useEffect, useRef } from "react"

const settings = ${cleanSettings} as const

export default function ${safeName}() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    let frame = settings.startFrame
    let raf = 0
    let last = performance.now()
    const frameMs = 1000 / settings.fps

    const draw = () => {
      ctx.clearRect(0, 0, settings.width, settings.height)
      const fg = settings.invert ? settings.background : settings.foreground
      const bg = settings.invert ? settings.foreground : settings.background
      if (!settings.transparent) {
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, settings.width, settings.height)
      }

      const words = settings.text.trim().split(/\\s+/).filter(Boolean)
      const lines = settings.text.split(/\\n+/).map((line) => line.trim()).filter(Boolean)
      const segment = Math.floor(frame / Math.max(4, settings.fps / Math.max(0.2, settings.speed)))
      const phrase = (settings.matchCut ? (lines[segment % Math.max(1, lines.length)] || words[0]) : (lines[0] || words[0] || "TYPE")).toUpperCase()
      const progress = (frame - settings.startFrame) / Math.max(1, settings.endFrame - settings.startFrame)

      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.lineJoin = "round"
      ctx.lineCap = "round"
      ctx.fillStyle = fg
      ctx.strokeStyle = fg
      ctx.lineWidth = Math.max(1, settings.strokeWidth)

      const fontStack = "Impact, 'Arial Narrow', system-ui, sans-serif"
      const fitText = (text: string, maxWidth: number, startSize: number) => {
        let size = startSize
        for (let i = 0; i < 18; i += 1) {
          ctx.font = \`900 \${size}px \${fontStack}\`
          if (ctx.measureText(text).width <= maxWidth) break
          size *= 0.88
        }
        return Math.max(8, size)
      }
      const centerText = (text: string, scale = 1) => {
        const size = fitText(text, settings.width * 0.82, settings.fontSize * scale)
        ctx.font = \`900 \${size}px \${fontStack}\`
        ctx.save()
        ctx.translate(settings.width / 2, settings.height / 2)
        ctx.scale(0.72, 1)
        ctx.fillText(text, 0, 0)
        ctx.restore()
      }

      if (settings.scene === "RepeatedGrid" || settings.scene === "OutlineField") {
        const rowCount = Math.max(2, settings.rows)
        const columnCount = Math.max(2, settings.columns)
        for (let row = 0; row < rowCount; row += 1) {
          for (let column = 0; column < columnCount; column += 1) {
            ctx.globalAlpha = 0.18 + ((row + column) % 4) * 0.12
            ctx.font = \`800 \${Math.max(12, settings.fontSize * (0.22 + row / rowCount * 0.28))}px \${fontStack}\`
            ctx.strokeText(phrase, (column + 0.5) * settings.width / columnCount, (row + 0.5) * settings.height / rowCount)
          }
        }
        ctx.globalAlpha = 1
      } else if (settings.scene === "RibbonFlag") {
        const colors = ["#1747ff", "#f5d82f", "#f53a23", "#09111f", "#f8f8f5"]
        for (let stripe = 0; stripe < Math.min(7, Math.max(3, Math.round(3 + settings.complexity / 2))); stripe += 1) {
          ctx.strokeStyle = colors[stripe % colors.length]
          ctx.lineWidth = settings.height * 0.06
          ctx.beginPath()
          for (let step = 0; step <= 90; step += 1) {
            const x = step / 90 * settings.width
            const y = settings.height / 2 + (stripe - 2) * settings.height * 0.055 + Math.sin(step * 0.16 + frame * 0.04) * settings.height * 0.12
            if (step === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.stroke()
        }
        centerText(phrase, 0.28)
      } else if (settings.scene === "BarsAndLabels") {
        const colors = ["#39ff88", "#ff7a1a", "#f8f8f5", "#2b62ff"]
        for (let index = 0; index < 7; index += 1) {
          ctx.fillStyle = colors[index % colors.length]
          ctx.fillRect(settings.width * 0.15, settings.height * (0.22 + index * 0.08), settings.width * (0.22 + (index % 3) * 0.16), 16)
        }
        ctx.fillStyle = fg
        centerText(phrase, 0.72)
      } else if (settings.scene === "OrbitHalo") {
        for (let index = 0; index < 18; index += 1) {
          const angle = index / 18 * Math.PI * 2 + frame * 0.02
          const x = settings.width / 2 + Math.cos(angle) * settings.height * 0.28
          const y = settings.height / 2 + Math.sin(angle) * settings.height * 0.2
          ctx.font = \`800 \${Math.max(12, settings.fontSize * 0.12)}px \${fontStack}\`
          ctx.strokeText(words[index % Math.max(1, words.length)]?.toUpperCase() || phrase, x, y)
        }
        centerText(phrase, 0.58)
      } else if (settings.scene === "StarburstSnap" || settings.scene === "RoughCrash") {
        for (let index = 0; index < 48; index += 1) {
          const angle = index / 48 * Math.PI * 2
          ctx.beginPath()
          ctx.moveTo(settings.width / 2 + Math.cos(angle) * 32, settings.height / 2 + Math.sin(angle) * 32)
          ctx.lineTo(settings.width / 2 + Math.cos(angle) * settings.width * 0.5, settings.height / 2 + Math.sin(angle) * settings.width * 0.5)
          ctx.stroke()
        }
        centerText(phrase, 1.1 + Math.sin(progress * Math.PI) * 0.16)
      } else {
        centerText(phrase, settings.scene === "GiantCrop" ? 1.8 : 1)
      }
    }

    const tick = (now: number) => {
      if (now - last >= frameMs) {
        frame += 1
        if (frame > settings.endFrame) frame = settings.startFrame
        draw()
        last = now
      }
      raf = requestAnimationFrame(tick)
    }

    draw()
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      width={settings.width}
      height={settings.height}
      style={{ display: "block", height: "auto", maxWidth: "100%", width: "100%" }}
    />
  )
}
`
}

export function generateSvgSnippet(settings: KineticSettings, frame: number) {
  const lines = splitTextLines(settings.text)
  const phrase = escapeHtml(lines[frame % lines.length] ?? "VAULT TAPE")
  const fg = settings.invert ? settings.background : settings.foreground
  const bg = settings.invert ? settings.foreground : settings.background
  const background = settings.transparent
    ? ""
    : `<rect width="100%" height="100%" fill="${escapeHtml(bg)}" />`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${settings.width}" height="${settings.height}" viewBox="0 0 ${settings.width} ${settings.height}">
  ${background}
  <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" fill="${escapeHtml(fg)}" font-family="Impact, Arial Narrow, sans-serif" font-size="${Math.round(settings.fontSize)}" font-weight="900">${phrase}</text>
</svg>`
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error("Canvas export returned an empty blob."))
    }, type)
  })
}

function createZipBlob(files: ZipFile[]) {
  const parts: Uint8Array[] = []
  const centralDirectory: Uint8Array[] = []
  const encoder = new TextEncoder()
  let offset = 0

  for (const file of files) {
    const nameBytes = encoder.encode(file.name)
    const data = new Uint8Array(file.data)
    const crc = crc32(data)
    const localHeader = new Uint8Array(30 + nameBytes.length)
    const local = new DataView(localHeader.buffer)
    const { dosDate, dosTime } = getDosDateTime()

    local.setUint32(0, 0x04034b50, true)
    local.setUint16(4, 20, true)
    local.setUint16(6, 0, true)
    local.setUint16(8, 0, true)
    local.setUint16(10, dosTime, true)
    local.setUint16(12, dosDate, true)
    local.setUint32(14, crc, true)
    local.setUint32(18, data.byteLength, true)
    local.setUint32(22, data.byteLength, true)
    local.setUint16(26, nameBytes.length, true)
    local.setUint16(28, 0, true)
    localHeader.set(nameBytes, 30)

    parts.push(localHeader, data)

    const centralHeader = new Uint8Array(46 + nameBytes.length)
    const central = new DataView(centralHeader.buffer)
    central.setUint32(0, 0x02014b50, true)
    central.setUint16(4, 20, true)
    central.setUint16(6, 20, true)
    central.setUint16(8, 0, true)
    central.setUint16(10, 0, true)
    central.setUint16(12, dosTime, true)
    central.setUint16(14, dosDate, true)
    central.setUint32(16, crc, true)
    central.setUint32(20, data.byteLength, true)
    central.setUint32(24, data.byteLength, true)
    central.setUint16(28, nameBytes.length, true)
    central.setUint16(30, 0, true)
    central.setUint16(32, 0, true)
    central.setUint16(34, 0, true)
    central.setUint16(36, 0, true)
    central.setUint32(38, 0, true)
    central.setUint32(42, offset, true)
    centralHeader.set(nameBytes, 46)
    centralDirectory.push(centralHeader)

    offset += localHeader.byteLength + data.byteLength
  }

  const centralStart = offset
  for (const header of centralDirectory) {
    parts.push(header)
    offset += header.byteLength
  }

  const endHeader = new Uint8Array(22)
  const end = new DataView(endHeader.buffer)
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(4, 0, true)
  end.setUint16(6, 0, true)
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, offset - centralStart, true)
  end.setUint32(16, centralStart, true)
  end.setUint16(20, 0, true)
  parts.push(endHeader)

  return new Blob(parts.map(bytesToArrayBuffer), { type: "application/zip" })
}

function makeCrcTable() {
  const table = new Uint32Array(256)

  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[n] = c >>> 0
  }

  return table
}

function crc32(data: Uint8Array) {
  let crc = 0xffffffff
  for (const byte of data) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function getDosDateTime() {
  const date = new Date()
  const dosTime =
    (date.getHours() << 11) |
    (date.getMinutes() << 5) |
    Math.floor(date.getSeconds() / 2)
  const dosDate =
    ((date.getFullYear() - 1980) << 9) |
    ((date.getMonth() + 1) << 5) |
    date.getDate()

  return { dosDate, dosTime }
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function yieldToBrowser() {
  return wait(0)
}

function sanitizeComponentName(value: string) {
  const cleaned = value.replace(/[^a-zA-Z0-9_$]/g, "")
  if (!cleaned) return "KineticTypeAnimation"
  if (/^[0-9]/.test(cleaned)) return `Kinetic${cleaned}`
  return cleaned
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function bytesToArrayBuffer(bytes: Uint8Array) {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  return copy.buffer
}
