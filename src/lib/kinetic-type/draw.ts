import { fontStackForCanvas } from "./fonts"
import {
  clamp,
  currentPhrase,
  easeInOutBack,
  easeInOutQuint,
  easeOutBack,
  hashSeed,
  lerp,
  mulberry32,
  randomBetween,
  segmentIndex,
  segmentProgress,
  smoothstep,
  splitTextLines,
  splitTextWords,
  wrap,
} from "./scenes"
import type { KineticSettings } from "./types"

type DrawState = {
  bg: string
  fg: string
  frame: number
  height: number
  phrase: string
  progress: number
  rand: () => number
  segment: number
  time: number
  width: number
  words: string[]
}

const COLOR_PAIRS = [
  ["#050505", "#f8f8f5"],
  ["#f8f8f5", "#050505"],
  ["#efb92f", "#050505"],
  ["#f4472f", "#050505"],
  ["#39ff88", "#050505"],
  ["#2b62ff", "#f8f8f5"],
] as const

const RIBBON_COLORS = ["#1747ff", "#f5d82f", "#f53a23", "#09111f", "#f8f8f5", "#2fe26b", "#ff7a1a"]
const BAR_COLORS = ["#39ff88", "#ff7a1a", "#f8f8f5", "#2b62ff", "#f4472f"]

export function drawFrame(
  ctx: CanvasRenderingContext2D,
  settings: KineticSettings,
  frame: number
): void {
  const state = createDrawState(settings, frame)

  ctx.save()
  ctx.clearRect(0, 0, state.width, state.height)
  ctx.imageSmoothingEnabled = true
  ctx.textBaseline = "middle"
  ctx.lineJoin = "round"
  ctx.lineCap = "round"

  if (!settings.transparent) {
    ctx.fillStyle = state.bg
    ctx.fillRect(0, 0, state.width, state.height)
  }

  switch (settings.scene) {
    case "MatchCutHuge":
      drawMatchCutHuge(ctx, settings, state)
      break
    case "GiantCrop":
      drawGiantCrop(ctx, settings, state)
      break
    case "RepeatedGrid":
      drawRepeatedGrid(ctx, settings, state)
      break
    case "OutlineField":
      drawOutlineField(ctx, settings, state)
      break
    case "RibbonFlag":
      drawRibbonFlag(ctx, settings, state)
      break
    case "WireWave":
      drawWireWave(ctx, settings, state)
      break
    case "RoughCrash":
      drawRoughCrash(ctx, settings, state)
      break
    case "GlitchSlices":
      drawGlitchSlices(ctx, settings, state)
      break
    case "SplitShutter":
      drawSplitShutter(ctx, settings, state)
      break
    case "OrbitHalo":
      drawOrbitHalo(ctx, settings, state)
      break
    case "BarsAndLabels":
      drawBarsAndLabels(ctx, settings, state)
      break
    case "StarburstSnap":
      drawStarburstSnap(ctx, settings, state)
      break
  }

  ctx.restore()
}

function createDrawState(settings: KineticSettings, frame: number): DrawState {
  let fg = settings.foreground
  let bg = settings.background
  const segment = segmentIndex(settings, frame)

  if (settings.invert) {
    ;[fg, bg] = [bg, fg]
  }

  if (settings.colorSwap) {
    const pair = COLOR_PAIRS[wrap(segment + settings.seed, COLOR_PAIRS.length)]
    fg = pair[0]
    bg = pair[1]
  }

  return {
    bg,
    fg,
    frame,
    height: settings.height,
    phrase: currentPhrase(settings, frame).toUpperCase(),
    progress: segmentProgress(settings, frame),
    rand: mulberry32(hashSeed(settings.seed, settings.scene, segment)),
    segment,
    time: frame / settings.fps,
    width: settings.width,
    words: splitTextWords(settings.text).map((word) => word.toUpperCase()),
  }
}

function sceneFont(settings: KineticSettings, size: number, style = "900") {
  return `${style} ${Math.max(4, size)}px ${fontStackForCanvas(settings.fontFamily)}`
}

function setFont(ctx: CanvasRenderingContext2D, settings: KineticSettings, size: number, style = "900") {
  ctx.font = sceneFont(settings, size, style)
}

function measuredTrackedWidth(ctx: CanvasRenderingContext2D, text: string, spacing: number) {
  if (text.length <= 1) return ctx.measureText(text).width

  return Array.from(text).reduce((total, char, index) => {
    return total + ctx.measureText(char).width + (index === text.length - 1 ? 0 : spacing)
  }, 0)
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
  mode: "fill" | "stroke" | "both" = "fill",
  align: CanvasTextAlign = "center"
) {
  const chars = Array.from(text)
  const total = measuredTrackedWidth(ctx, text, spacing)
  let cursor = x

  if (align === "center") cursor = x - total / 2
  if (align === "right" || align === "end") cursor = x - total

  for (const char of chars) {
    const charWidth = ctx.measureText(char).width
    const drawX = cursor + charWidth / 2
    ctx.textAlign = "center"

    if (mode === "fill" || mode === "both") ctx.fillText(char, drawX, y)
    if (mode === "stroke" || mode === "both") ctx.strokeText(char, drawX, y)

    cursor += charWidth + spacing
  }
}

function fittedFontSize(
  ctx: CanvasRenderingContext2D,
  settings: KineticSettings,
  text: string,
  maxWidth: number,
  maxHeight: number,
  startSize: number,
  hScale = 1
) {
  let size = startSize

  for (let index = 0; index < 24; index += 1) {
    setFont(ctx, settings, size)
    const width = measuredTrackedWidth(ctx, text, settings.letterSpacing) * hScale
    if (width <= maxWidth && size <= maxHeight) break
    size *= 0.9
  }

  return Math.max(6, size)
}

function drawCenteredScaledText(
  ctx: CanvasRenderingContext2D,
  settings: KineticSettings,
  text: string,
  x: number,
  y: number,
  size: number,
  hScale: number,
  mode: "fill" | "stroke" | "both" = "fill"
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(hScale, 1)
  setFont(ctx, settings, size)
  drawTrackedText(ctx, text, 0, 0, settings.letterSpacing / Math.max(0.2, hScale), mode)
  ctx.restore()
}

function renderTextBlock(
  ctx: CanvasRenderingContext2D,
  settings: KineticSettings,
  lines: string[],
  centerX: number,
  centerY: number,
  maxWidth: number,
  maxHeight: number,
  mode: "fill" | "stroke" | "both" = "fill",
  hScale = 1
) {
  const longest = lines.reduce((winner, line) => (line.length > winner.length ? line : winner), lines[0] ?? "")
  const size = fittedFontSize(
    ctx,
    settings,
    longest,
    maxWidth,
    maxHeight / Math.max(1, lines.length) / settings.lineHeight,
    settings.fontSize,
    hScale
  )
  const lineGap = size * settings.lineHeight
  const firstY = centerY - ((lines.length - 1) * lineGap) / 2

  ctx.fillStyle = ctx.fillStyle
  ctx.lineWidth = Math.max(0.5, settings.strokeWidth)

  lines.forEach((line, index) => {
    drawCenteredScaledText(ctx, settings, line, centerX, firstY + index * lineGap, size, hScale, mode)
  })
}

function drawMatchCutHuge(ctx: CanvasRenderingContext2D, settings: KineticSettings, state: DrawState) {
  const word = state.phrase.split(/\s+/)[0] ?? state.phrase
  const snapIn = state.progress < 0.22 ? easeInOutQuint(state.progress / 0.22) : 1
  const snapOut = state.progress > 0.82 ? easeInOutQuint((state.progress - 0.82) / 0.18) : 0
  const snap = lerp(1.62, 0.96, snapIn) + snapOut * 0.22
  const jitterRand = mulberry32(hashSeed(settings.seed, "match", state.segment))
  const hScale = 0.52 + (settings.complexity / 10) * 0.24
  const x = state.width / 2 + randomBetween(jitterRand, -0.08, 0.08) * state.width
  const y = state.height / 2 + randomBetween(jitterRand, -0.09, 0.09) * state.height
  const size = fittedFontSize(ctx, settings, word, state.width * 1.72, state.height * 1.08, settings.fontSize * snap * 2.35, hScale)

  ctx.fillStyle = state.fg
  ctx.strokeStyle = state.fg
  ctx.lineWidth = Math.max(0.5, settings.strokeWidth)
  if (settings.strokeWidth > 0) {
    ctx.globalAlpha = 0.28
    drawCenteredScaledText(ctx, settings, word, x, y + size * 0.52, size * snap, hScale, "stroke")
    ctx.globalAlpha = 1
  }
  drawCenteredScaledText(ctx, settings, word, x, y, size * snap, hScale, "fill")

  const labelCount = Math.max(2, Math.round(settings.complexity))
  setFont(ctx, settings, Math.max(8, state.height * 0.018), "800")
  ctx.globalAlpha = 0.72
  for (let index = 0; index < labelCount; index += 1) {
    const yLine = lerp(state.height * 0.08, state.height * 0.92, index / Math.max(1, labelCount - 1))
    const side = index % 2 === 0 ? state.width * 0.04 : state.width * 0.96
    ctx.textAlign = index % 2 === 0 ? "left" : "right"
    ctx.fillText(`${String(state.segment).padStart(2, "0")} / ${word}`, side, yLine)
  }
  ctx.globalAlpha = 1
}

function drawGiantCrop(ctx: CanvasRenderingContext2D, settings: KineticSettings, state: DrawState) {
  const word = state.words[wrap(state.segment, state.words.length)] ?? state.phrase
  const localRand = mulberry32(hashSeed(settings.seed, "crop", state.segment))
  const hScale = 0.58 + settings.complexity * 0.028
  const size = Math.max(state.width, state.height) * (0.58 + settings.fontSize / 320)
  const drift = Math.sin(state.time * settings.speed * Math.PI * 0.7) * state.width * 0.08
  const x = state.width * randomBetween(localRand, 0.34, 0.68) + drift
  const y = state.height * randomBetween(localRand, 0.34, 0.68)
  const rotation = randomBetween(localRand, -0.035, 0.035) + Math.sin(state.time) * 0.025

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)
  ctx.fillStyle = state.fg
  ctx.strokeStyle = state.fg
  ctx.lineWidth = Math.max(1, settings.strokeWidth)
  drawCenteredScaledText(ctx, settings, word, 0, 0, size, hScale, settings.strokeWidth > 3 ? "both" : "fill")
  ctx.restore()

  ctx.globalAlpha = 0.72
  ctx.fillStyle = state.fg
  ctx.fillRect(0, state.height - 12, state.width * (0.25 + 0.5 * state.progress), 4)
  ctx.globalAlpha = 1
}

function drawRepeatedGrid(ctx: CanvasRenderingContext2D, settings: KineticSettings, state: DrawState) {
  const word = state.words[wrap(state.segment, state.words.length)] ?? state.phrase
  const rows = Math.max(2, Math.round(settings.rows + settings.complexity * 0.75))
  const columns = Math.max(2, Math.round(settings.columns + settings.complexity * 0.55))
  const cellW = state.width / columns
  const cellH = state.height / rows
  const phase = state.time * settings.speed * 1.1
  const diagonal = Math.sin(state.time * settings.speed * 0.45) * cellW

  ctx.strokeStyle = state.fg
  ctx.fillStyle = state.fg
  ctx.lineWidth = Math.max(0.55, settings.strokeWidth)
  ctx.textBaseline = "middle"

  for (let row = -1; row <= rows; row += 1) {
    const rowScale = 0.78 + ((row + state.segment + settings.seed) % 5) * 0.16
    const size = Math.min(cellH * 1.12, settings.fontSize * (0.2 + rowScale * 0.28))
    const xOffset = Math.sin(phase + row * 0.72) * cellW * (0.24 + settings.complexity * 0.035)
    const y = row * cellH + cellH / 2 + Math.sin(phase * 0.7 + row) * cellH * 0.1

    setFont(ctx, settings, size, "800")

    for (let column = -1; column <= columns; column += 1) {
      const x = column * cellW + cellW / 2 + xOffset + diagonal * ((row % 3) - 1)
      const alpha = 0.14 + ((Math.abs(row) + column + state.segment) % 5) * 0.13
      ctx.globalAlpha = alpha
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(Math.sin(phase + row * 0.4 + column * 0.2) * 0.035)
      drawTrackedText(ctx, word, 0, 0, settings.letterSpacing, "stroke")
      ctx.restore()
    }
  }

  ctx.globalAlpha = 0.18
  ctx.lineWidth = Math.max(1, settings.strokeWidth * 0.5)
  for (let row = 0; row <= rows; row += 1) {
    const y = row * cellH + Math.sin(phase + row) * 6
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(state.width, y)
    ctx.stroke()
  }

  ctx.globalAlpha = 1
}

function drawOutlineField(ctx: CanvasRenderingContext2D, settings: KineticSettings, state: DrawState) {
  const lines = splitTextLines(settings.text).map((line) => line.toUpperCase())
  const rows = Math.max(5, settings.rows + Math.round(settings.complexity))

  ctx.strokeStyle = state.fg
  ctx.lineWidth = Math.max(0.5, settings.strokeWidth)

  for (let row = 0; row < rows; row += 1) {
    const phrase = lines[wrap(row + state.segment, lines.length)] ?? state.phrase
    const size = lerp(settings.fontSize * 1.25, settings.fontSize * 0.22, row / rows)
    const y = lerp(state.height * 0.14, state.height * 0.88, row / Math.max(1, rows - 1))
    const repeats = Math.max(1, Math.ceil(state.width / Math.max(80, phrase.length * size * 0.24)))
    const offset = Math.sin(state.time * settings.speed + row) * size * 0.8

    setFont(ctx, settings, size, "700")
    ctx.globalAlpha = lerp(0.74, 0.08, row / rows)

    for (let repeat = -1; repeat <= repeats; repeat += 1) {
      const x = repeat * state.width / repeats + state.width / (repeats * 2) + offset
      drawTrackedText(ctx, phrase, x, y, settings.letterSpacing + row * 0.4, "stroke")
    }
  }

  ctx.globalAlpha = 1
}

function drawRibbonFlag(ctx: CanvasRenderingContext2D, settings: KineticSettings, state: DrawState) {
  const stripeCount = clamp(Math.round(3 + (settings.complexity / 10) * 4), 3, 7)
  const bandHeight = state.height * (0.055 + settings.strokeWidth * 0.002)
  const centerY = state.height * 0.5
  const amplitude = state.height * (0.08 + settings.complexity * 0.012)
  const waveLength = state.width * 0.8
  const xStart = -state.width * 0.12
  const xEnd = state.width * 1.12
  const phase = state.time * settings.speed * 2.2
  const phrase = splitTextLines(settings.text).join("  /  ").toUpperCase()

  ctx.save()
  ctx.lineCap = "butt"
  ctx.beginPath()
  ctx.rect(0, state.height * 0.16, state.width, state.height * 0.68)
  ctx.clip()

  for (let stripe = 0; stripe < stripeCount; stripe += 1) {
    const offsetY = (stripe - (stripeCount - 1) / 2) * bandHeight * 0.98
    ctx.beginPath()
    ctx.strokeStyle = RIBBON_COLORS[stripe % RIBBON_COLORS.length]
    ctx.lineWidth = bandHeight

    for (let step = 0; step <= 120; step += 1) {
      const x = lerp(xStart, xEnd, step / 120)
      const y = centerY + offsetY + Math.sin(x / waveLength * Math.PI * 2 + phase + stripe * 0.18) * amplitude
      if (step === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }

    ctx.stroke()
  }

  ctx.globalAlpha = 0.2
  ctx.strokeStyle = "#050505"
  ctx.lineWidth = Math.max(1, settings.strokeWidth)
  for (let stripe = 0; stripe <= stripeCount; stripe += 1) {
    const offsetY = (stripe - stripeCount / 2) * bandHeight
    ctx.beginPath()
    for (let step = 0; step <= 120; step += 1) {
      const x = lerp(xStart, xEnd, step / 120)
      const y = centerY + offsetY + Math.sin(x / waveLength * Math.PI * 2 + phase) * amplitude
      if (step === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  for (let stripe = 0; stripe < stripeCount; stripe += 1) {
    const offsetY = (stripe - (stripeCount - 1) / 2) * bandHeight * 0.98
    const textColor = stripe % 3 === 1 ? "#050505" : "#f8f8f5"
    ctx.fillStyle = textColor
    setFont(ctx, settings, Math.max(14, Math.min(bandHeight * 0.58, settings.fontSize * 0.38)), "900")

    const repeatWidth = Math.max(120, state.width / Math.max(3, settings.columns))
    for (let unit = -1; unit < settings.columns + 3; unit += 1) {
      const x = unit * repeatWidth + ((phase * 48) % repeatWidth)
      const y = centerY + offsetY + Math.sin(x / waveLength * Math.PI * 2 + phase + stripe * 0.18) * amplitude
      const tangent = Math.cos(x / waveLength * Math.PI * 2 + phase + stripe * 0.18) * amplitude * (Math.PI * 2 / waveLength)
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(Math.atan(tangent))
      drawTrackedText(ctx, phrase, 0, 0, Math.max(0, settings.letterSpacing * 0.18), "fill")
      ctx.restore()
    }
  }

  ctx.restore()
}

function drawWireWave(ctx: CanvasRenderingContext2D, settings: KineticSettings, state: DrawState) {
  const curves = Math.max(5, Math.round(settings.rows + settings.complexity * 0.7))
  const phrase = state.words.join("")

  ctx.strokeStyle = state.fg
  ctx.fillStyle = state.fg
  ctx.lineWidth = Math.max(0.6, settings.strokeWidth * 0.65)

  for (let curve = 0; curve < curves; curve += 1) {
    const yBase = lerp(state.height * 0.12, state.height * 0.88, curve / Math.max(1, curves - 1))
    const amp = state.height * (0.025 + settings.complexity * 0.004)
    const phase = state.time * settings.speed * 1.7 + curve * 0.72

    ctx.beginPath()
    ctx.globalAlpha = 0.2 + (curve % 3) * 0.12
    for (let step = 0; step <= 110; step += 1) {
      const x = (step / 110) * state.width
      const y = yBase + Math.sin(step * 0.18 + phase) * amp + Math.sin(step * 0.053 + phase * 1.4) * amp * 0.45
      if (step === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    if (curve % 2 === 0) {
      setFont(ctx, settings, Math.max(10, state.height / 42), "700")
      ctx.globalAlpha = 0.78
      for (let index = 0; index < phrase.length; index += 1) {
        const x = ((index + state.progress * 10 + curve * 2) / Math.max(8, phrase.length + 4)) * state.width
        const y = yBase + Math.sin((x / state.width) * Math.PI * 6 + phase) * amp
        ctx.save()
        ctx.translate(wrapCanvasX(x, state.width), y)
        ctx.rotate(Math.cos((x / state.width) * Math.PI * 6 + phase) * 0.42)
        ctx.strokeText(phrase[index] ?? "", 0, 0)
        ctx.restore()
      }
    }
  }

  ctx.globalAlpha = 1
}

function drawRoughCrash(ctx: CanvasRenderingContext2D, settings: KineticSettings, state: DrawState) {
  const lines = splitTextLines(settings.text).map((line) => line.toUpperCase())
  const centerX = state.width / 2
  const centerY = state.height / 2
  const burstRand = mulberry32(hashSeed(settings.seed, "rough", state.segment))
  const snap = state.progress < 0.28 ? easeOutBack(state.progress / 0.28) : 1
  const rays = Math.round(18 + settings.rows + settings.columns + settings.complexity * 4)

  ctx.save()
  ctx.translate(centerX, centerY)
  ctx.rotate(Math.sin(state.time * 3) * 0.025)

  for (let index = 0; index < rays; index += 1) {
    const angle = randomBetween(burstRand, 0, Math.PI * 2)
    const inner = randomBetween(burstRand, state.height * 0.12, state.height * 0.32)
    const outer = randomBetween(burstRand, state.height * 0.38, state.width * 0.72)
    ctx.beginPath()
    ctx.globalAlpha = randomBetween(burstRand, 0.16, 0.46)
    ctx.strokeStyle = state.fg
    ctx.lineWidth = randomBetween(burstRand, 1, 5)
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner)
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer)
    ctx.stroke()
  }

  ctx.restore()
  ctx.globalAlpha = 1

  const size = fittedFontSize(
    ctx,
    settings,
    lines.reduce((winner, line) => (line.length > winner.length ? line : winner), lines[0] ?? ""),
    state.width * 0.72,
    state.height * 0.68 / lines.length,
    settings.fontSize * snap
  )

  ctx.lineWidth = Math.max(2, settings.strokeWidth * 1.5)
  ctx.strokeStyle = state.bg === "#050505" ? "#f8f8f5" : "#050505"
  ctx.fillStyle = state.fg

  for (let pass = 0; pass < 6; pass += 1) {
    const jitter = mulberry32(hashSeed(settings.seed, "rough-pass", state.segment, pass))
    ctx.globalAlpha = pass === 0 ? 1 : 0.26
    const pulse = state.progress < 0.24 ? easeOutBack(state.progress / 0.24) : 1
    const dx = randomBetween(jitter, -settings.complexity, settings.complexity) * pulse
    const dy = randomBetween(jitter, -settings.complexity, settings.complexity) * pulse
    ctx.save()
    ctx.translate(dx, dy)
    renderTextBlock(ctx, settings, lines, centerX, centerY, state.width * 0.78, state.height * 0.7, "both", 0.78)
    ctx.restore()
  }

  ctx.globalAlpha = 1
  const crackRand = mulberry32(hashSeed(settings.seed, "cracks", state.segment))
  ctx.strokeStyle = settings.transparent ? "rgba(255,255,255,0.72)" : state.bg
  ctx.lineWidth = Math.max(1.5, settings.strokeWidth)

  for (let index = 0; index < 16 + settings.columns + settings.complexity * 4; index += 1) {
    const x = randomBetween(crackRand, state.width * 0.24, state.width * 0.76)
    const y = randomBetween(crackRand, state.height * 0.22, state.height * 0.78)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + randomBetween(crackRand, -80, 80), y + randomBetween(crackRand, -30, 30))
    ctx.stroke()
  }

  ctx.fillStyle = state.fg
  setFont(ctx, settings, Math.max(8, size * 0.08), "800")
  ctx.globalAlpha = 0.42
  for (let index = 0; index < 44; index += 1) {
    const noiseRand = mulberry32(hashSeed(settings.seed, "noise", state.segment, index))
    ctx.fillText(
      "/",
      randomBetween(noiseRand, 0, state.width),
      randomBetween(noiseRand, 0, state.height)
    )
  }
  ctx.globalAlpha = 1
}

function drawGlitchSlices(ctx: CanvasRenderingContext2D, settings: KineticSettings, state: DrawState) {
  const source = createScratchCanvas(state.width, state.height)
  const sourceCtx = source.getContext("2d")
  if (!sourceCtx) return

  sourceCtx.clearRect(0, 0, state.width, state.height)
  sourceCtx.fillStyle = state.fg
  sourceCtx.strokeStyle = state.fg
  sourceCtx.lineWidth = Math.max(1, settings.strokeWidth)
  sourceCtx.textBaseline = "middle"
  sourceCtx.lineJoin = "round"

  const lines = splitTextLines(settings.text).map((line) => line.toUpperCase())
  renderTextBlock(sourceCtx, settings, lines, state.width / 2, state.height / 2, state.width * 0.82, state.height * 0.72, "fill", 0.72)

  const sliceRand = mulberry32(hashSeed(settings.seed, "glitch", state.segment, Math.floor(state.frame / 2)))
  const slices = Math.round(8 + settings.rows + settings.complexity * 2.4)

  ctx.save()
  ctx.globalCompositeOperation = "source-over"

  for (let index = 0; index < slices; index += 1) {
    const y = Math.floor((index / slices) * state.height)
    const h = Math.ceil(state.height / slices + randomBetween(sliceRand, 0, state.height * 0.02))
    const gate = state.progress < 0.2 || state.progress > 0.78 ? 1.8 : 0.6
    const shift = Math.round(randomBetween(sliceRand, -1, 1) * settings.complexity * settings.columns * 0.9 * gate)
    ctx.globalAlpha = 0.84 + (index % 3) * 0.05
    ctx.drawImage(source, 0, y, state.width, h, shift, y, state.width, h)
  }

  if (settings.complexity > 4) {
    ctx.globalCompositeOperation = "screen"
    ctx.globalAlpha = 0.5
    ctx.fillStyle = "#f4472f"
    ctx.fillRect(0, 0, state.width, state.height)
    ctx.globalCompositeOperation = "multiply"
    ctx.drawImage(source, -settings.complexity * 2, 0)
    ctx.globalCompositeOperation = "screen"
    ctx.globalAlpha = 0.38
    ctx.drawImage(source, settings.complexity * 3.5, 0)
  }

  ctx.restore()

  ctx.globalAlpha = 0.78
  ctx.fillStyle = state.fg
  for (let index = 0; index < 7; index += 1) {
    const y = randomBetween(sliceRand, 0, state.height)
    ctx.fillRect(randomBetween(sliceRand, -state.width * 0.1, state.width * 0.9), y, randomBetween(sliceRand, 40, 240), randomBetween(sliceRand, 1, 8))
  }
  ctx.globalAlpha = 1
}

function drawSplitShutter(ctx: CanvasRenderingContext2D, settings: KineticSettings, state: DrawState) {
  const source = createScratchCanvas(state.width, state.height)
  const sourceCtx = source.getContext("2d")
  if (!sourceCtx) return

  sourceCtx.clearRect(0, 0, state.width, state.height)
  sourceCtx.textBaseline = "middle"
  sourceCtx.fillStyle = state.fg
  sourceCtx.strokeStyle = state.fg
  sourceCtx.lineWidth = Math.max(1, settings.strokeWidth)

  renderTextBlock(
    sourceCtx,
    settings,
    [state.phrase],
    state.width / 2,
    state.height / 2,
    state.width * 0.82,
    state.height * 0.74,
    settings.strokeWidth > 5 ? "both" : "fill",
    0.7
  )

  const vertical = (state.segment + settings.seed) % 2 === 0
  const shutters = Math.max(4, Math.round((vertical ? settings.columns : settings.rows) + settings.complexity))
  const open = settings.easyEase ? easeInOutBack(Math.sin(state.progress * Math.PI)) : Math.sin(state.progress * Math.PI)
  const bladeAlpha = smoothstep(0.05, 0.9, open)

  for (let index = 0; index < shutters; index += 1) {
    const offset = (index - (shutters - 1) / 2) * open * (vertical ? state.width : state.height) * 0.045

    if (vertical) {
      const sw = Math.ceil(state.width / shutters)
      const sx = index * sw
      ctx.drawImage(source, sx, 0, sw, state.height, sx + offset, 0, sw, state.height)
      ctx.globalAlpha = 0.12 + bladeAlpha * 0.22
      ctx.fillStyle = state.fg
      ctx.fillRect(sx + offset, 0, Math.max(1, settings.strokeWidth), state.height)
      ctx.globalAlpha = 1
    } else {
      const sh = Math.ceil(state.height / shutters)
      const sy = index * sh
      ctx.drawImage(source, 0, sy, state.width, sh, 0, sy + offset, state.width, sh)
      ctx.globalAlpha = 0.12 + bladeAlpha * 0.22
      ctx.fillStyle = state.fg
      ctx.fillRect(0, sy + offset, state.width, Math.max(1, settings.strokeWidth))
      ctx.globalAlpha = 1
    }
  }
}

function drawOrbitHalo(ctx: CanvasRenderingContext2D, settings: KineticSettings, state: DrawState) {
  const centerX = state.width / 2
  const centerY = state.height / 2
  const baseRadius = Math.min(state.width, state.height) * (0.13 + settings.complexity * 0.012)
  const rings = Math.max(3, Math.round(2 + settings.complexity / 1.8))

  ctx.strokeStyle = state.fg
  ctx.fillStyle = state.fg
  ctx.lineWidth = Math.max(0.8, settings.strokeWidth)

  for (let ring = 0; ring < rings; ring += 1) {
    const radius = baseRadius + ring * Math.min(state.width, state.height) * 0.055
    ctx.beginPath()
    ctx.globalAlpha = lerp(0.28, 0.06, ring / Math.max(1, rings - 1))
    ctx.ellipse(centerX, centerY, radius * 1.38, radius * 0.68, state.time * 0.08 + ring * 0.42, 0, Math.PI * 2)
    ctx.stroke()
  }

  const units = Math.max(10, settings.columns + Math.round(settings.complexity * 2.4))

  for (let ring = 0; ring < rings; ring += 1) {
    const ringUnits = units + ring * Math.max(1, Math.round(settings.rows / 2))
    const radius = baseRadius + ring * Math.min(state.width, state.height) * 0.055
    setFont(ctx, settings, Math.max(10, settings.fontSize * (0.1 + ring * 0.012)), "800")

    for (let index = 0; index < ringUnits; index += 1) {
      const word = state.words[(index + ring) % state.words.length] ?? state.phrase
      const angle = (index / ringUnits) * Math.PI * 2 + state.time * settings.speed * (0.42 + ring * 0.08) * (ring % 2 === 0 ? 1 : -1)
      const depth = (Math.sin(angle + ring) + 1) / 2
      const localRadius = radius * (1 + depth * 0.34)
      const x = centerX + Math.cos(angle) * localRadius * 1.4
      const y = centerY + Math.sin(angle) * localRadius * 0.68

      ctx.save()
      ctx.globalAlpha = lerp(0.22, 0.92, depth) * lerp(1, 0.45, ring / rings)
      ctx.translate(x, y)
      ctx.rotate(angle + Math.PI / 2)
      ctx.scale(lerp(0.62, 1.28, depth), lerp(0.62, 1.28, depth))
      drawTrackedText(ctx, word, 0, 0, Math.max(0, settings.letterSpacing * 0.2), depth > 0.55 ? "fill" : "stroke")
      ctx.restore()
    }
  }

  ctx.globalAlpha = 1
  ctx.lineWidth = Math.max(1, settings.strokeWidth)
  renderTextBlock(ctx, settings, [state.phrase], centerX, centerY, state.width * 0.56, state.height * 0.3, "fill", 0.62)
}

function drawBarsAndLabels(ctx: CanvasRenderingContext2D, settings: KineticSettings, state: DrawState) {
  const rand = mulberry32(hashSeed(settings.seed, "bars", state.segment))
  const words = state.words.length > 0 ? state.words : ["PRIVATE", "LINK"]
  const barCount = Math.max(4, Math.round(settings.rows * 0.55 + settings.complexity * 0.8))

  ctx.strokeStyle = state.fg
  ctx.lineWidth = Math.max(0.7, settings.strokeWidth * 0.7)
  ctx.globalAlpha = 0.32

  for (let line = 0; line < 12 + settings.columns + settings.complexity * 5; line += 1) {
    ctx.beginPath()
    const startX = randomBetween(rand, state.width * 0.05, state.width * 0.95)
    const startY = randomBetween(rand, state.height * 0.12, state.height * 0.88)
    ctx.moveTo(startX, startY)

    for (let point = 0; point < 4; point += 1) {
      ctx.lineTo(
        startX + randomBetween(rand, -state.width * 0.24, state.width * 0.24),
        startY + randomBetween(rand, -state.height * 0.18, state.height * 0.18)
      )
    }

    ctx.stroke()
  }

  ctx.globalAlpha = 1

  for (let index = 0; index < barCount; index += 1) {
    const y = lerp(state.height * 0.22, state.height * 0.78, index / Math.max(1, barCount - 1))
    const width = randomBetween(rand, state.width * 0.18, state.width * 0.72)
    const x = randomBetween(rand, state.width * 0.08, state.width * 0.82 - width * 0.2)
    const h = randomBetween(rand, 8, 28 + settings.complexity * 3)
    const slide = Math.sin(state.time * settings.speed * 1.5 + index) * state.width * 0.045
    ctx.fillStyle = BAR_COLORS[index % BAR_COLORS.length]
    ctx.fillRect(x + slide, y - h / 2, width, h)
  }

  setFont(ctx, settings, Math.max(12, settings.fontSize * 0.14), "900")
  ctx.fillStyle = state.fg

  for (let index = 0; index < words.length + settings.columns + 8; index += 1) {
    const itemRand = mulberry32(hashSeed(settings.seed, "label", state.segment, index))
    const word = words[index % words.length] ?? state.phrase
    const x = randomBetween(itemRand, state.width * 0.13, state.width * 0.88)
    const y = randomBetween(itemRand, state.height * 0.2, state.height * 0.82)
    const size = randomBetween(itemRand, settings.fontSize * 0.07, settings.fontSize * 0.22)
    setFont(ctx, settings, size, index % 3 === 0 ? "500" : "900")
    ctx.globalAlpha = index % 3 === 0 ? 0.64 : 0.94
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(randomBetween(itemRand, -0.1, 0.1))
    drawTrackedText(ctx, word, 0, 0, settings.letterSpacing * 0.15, index % 4 === 0 ? "stroke" : "fill")
    ctx.restore()
  }

  ctx.globalAlpha = 1
  setFont(ctx, settings, Math.max(9, state.height * 0.018), "700")
  ctx.fillStyle = state.fg
  ctx.fillText(`FRAME ${String(state.frame).padStart(4, "0")} / SEED ${settings.seed}`, state.width * 0.035, state.height * 0.06)
}

function drawStarburstSnap(ctx: CanvasRenderingContext2D, settings: KineticSettings, state: DrawState) {
  const centerX = state.width / 2
  const centerY = state.height / 2
  const rand = mulberry32(hashSeed(settings.seed, "star", state.segment))
  const snap = state.progress < 0.34 ? easeOutBack(state.progress / 0.34) : 1 + Math.sin(state.time * 12) * 0.015
  const rays = Math.round(28 + settings.complexity * 7)

  ctx.strokeStyle = state.fg
  ctx.fillStyle = state.fg

  for (let ray = 0; ray < rays; ray += 1) {
    const angle = (ray / rays) * Math.PI * 2 + randomBetween(rand, -0.03, 0.03)
    const inner = randomBetween(rand, 24, Math.min(state.width, state.height) * 0.15) * snap
    const outer = randomBetween(rand, Math.min(state.width, state.height) * 0.22, Math.max(state.width, state.height) * 0.72) * snap

    ctx.beginPath()
    ctx.globalAlpha = randomBetween(rand, 0.2, 0.72)
    ctx.lineWidth = randomBetween(rand, 0.7, Math.max(2, settings.strokeWidth * 1.4))
    ctx.moveTo(centerX + Math.cos(angle) * inner, centerY + Math.sin(angle) * inner)
    ctx.lineTo(centerX + Math.cos(angle) * outer, centerY + Math.sin(angle) * outer)
    ctx.stroke()
  }

  ctx.globalAlpha = 1
  ctx.save()
  ctx.translate(centerX, centerY)
  ctx.scale(snap, snap)
  renderTextBlock(
    ctx,
    settings,
    [state.phrase],
    0,
    0,
    state.width * 0.66,
    state.height * 0.34,
    settings.strokeWidth > 4 ? "both" : "fill",
    0.68
  )
  ctx.restore()
}

function wrapCanvasX(x: number, width: number) {
  return wrap(x + width, width)
}

function createScratchCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  return canvas
}
