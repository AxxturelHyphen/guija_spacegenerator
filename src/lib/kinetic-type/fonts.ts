import type { KineticFontLoadResult, KineticFontOption } from "./types"
import { FALLBACK_FONT_STACK } from "./types"

export const KINETIC_FONT_OPTIONS: KineticFontOption[] = [
  {
    id: "tt-bluescreens-medium",
    label: "TT BlueScreens - Medium",
    family: "KT TT BlueScreens Medium",
    filename: "TT-Bluescreens-Medium.otf",
    filenameCandidates: ["TT-Bluescreens-Medium.otf", "TT-Bluescreens-Medium.ttf"],
    source: "local",
    licenseNote: "Commercial font. Add only if you have a valid license.",
    fallback: "Impact, 'Arial Narrow', system-ui, sans-serif",
  },
  {
    id: "tt-travels-next-bold",
    label: "TT Travels Next - Bold",
    family: "KT TT Travels Next Bold",
    filename: "TT-Travels-Next-Bold.ttf",
    source: "local",
    licenseNote: "Commercial font. Add only if you have a valid license.",
    fallback: "Impact, 'Arial Narrow', system-ui, sans-serif",
  },
  {
    id: "inter-medium",
    label: "Inter - Medium",
    family: "KT Inter Medium",
    filename: "Inter-Medium.ttf",
    filenameCandidates: ["Inter-Medium.ttf", "Inter-Medium.otf"],
    source: "local",
    licenseNote: "Open-source SIL OFL when downloaded from the official Inter project.",
    fallback: "Inter, system-ui, sans-serif",
  },
  {
    id: "agrandir-tightblack",
    label: "Agrandir - TightBlack",
    family: "KT Agrandir TightBlack",
    filename: "Agrandir-TightBlack.otf",
    source: "local",
    licenseNote: "Commercial font. Add only if you have a valid license.",
    fallback: "Impact, 'Arial Narrow', system-ui, sans-serif",
  },
  {
    id: "apoc-lc-regular",
    label: "Apoc_LC - Regular",
    family: "KT Apoc LC Regular",
    filename: "ApocLC-Regular.otf",
    source: "local",
    licenseNote: "Commercial font. Add only if you have a valid license.",
    fallback: "Georgia, 'Times New Roman', serif",
  },
  {
    id: "baseneue-condensedblack",
    label: "BaseNeue - CondensedBlack",
    family: "KT BaseNeue CondensedBlack",
    filename: "BaseNeue-CondensedBlack.otf",
    filenameCandidates: ["BaseNeue-CondensedBlack.otf", "BaseNeue-CondensedBlack.ttf"],
    source: "local",
    licenseNote: "Commercial font. Add only if you have a valid license.",
    fallback: "Impact, 'Arial Narrow', system-ui, sans-serif",
  },
  {
    id: "cairo-black",
    label: "Cairo - Black",
    family: "KT Cairo Black",
    filename: "Cairo-Black.ttf",
    source: "local",
    licenseNote: "Open-source SIL OFL when downloaded from the official Cairo project.",
    fallback: "Arial, system-ui, sans-serif",
  },
  {
    id: "system-condensed",
    label: "System Condensed Fallback",
    family: "KT System Condensed",
    source: "system",
    licenseNote: "Local system fallback stack.",
    fallback: FALLBACK_FONT_STACK,
  },
]

export function getFontOption(family: string) {
  return (
    KINETIC_FONT_OPTIONS.find((font) => font.family === family) ??
    KINETIC_FONT_OPTIONS[KINETIC_FONT_OPTIONS.length - 1]
  )
}

export function fontStackForCanvas(family: string) {
  const font = getFontOption(family)
  return `"${font.family}", ${font.fallback}, ${FALLBACK_FONT_STACK}`
}

export async function loadKineticFonts(
  availableFilenames: string[] = []
): Promise<Record<string, KineticFontLoadResult>> {
  const results: Record<string, KineticFontLoadResult> = {}

  if (typeof window === "undefined" || typeof FontFace === "undefined") {
    return results
  }

  for (const font of KINETIC_FONT_OPTIONS) {
    if (!font.filename) {
      results[font.id] = {
        id: font.id,
        available: true,
        label: font.label,
        family: font.family,
        message: "Using system fallback stack.",
      }
      continue
    }

    const filename = (font.filenameCandidates ?? [font.filename]).find(
      (candidate): candidate is string => Boolean(candidate && availableFilenames.includes(candidate))
    )

    try {
      if (!filename) {
        throw new Error("Font file is not present.")
      }

      const url = `/fonts/kinetic/${filename}`
      const face = new FontFace(font.family, `url("${url}")`, {
        display: "swap",
      })
      const loaded = await face.load()
      document.fonts.add(loaded)
      ensureKineticFontFace(font.family, url)

      results[font.id] = {
        id: font.id,
        available: true,
        label: font.label,
        family: font.family,
        filename,
        message: `Loaded /fonts/kinetic/${filename}`,
      }
    } catch {
      results[font.id] = {
        id: font.id,
        available: false,
        label: font.label,
        family: font.family,
        filename: font.filename,
        message: `Missing /fonts/kinetic/${font.filename}`,
      }
    }
  }

  return results
}

function ensureKineticFontFace(family: string, url: string) {
  const id = "guija-kinetic-font-faces"
  let style = document.getElementById(id) as HTMLStyleElement | null

  if (!style) {
    style = document.createElement("style")
    style.id = id
    document.head.appendChild(style)
  }

  const rule = `@font-face{font-family:"${family}";src:url("${url}");font-display:swap;}`
  if (!style.textContent?.includes(rule)) {
    style.textContent = `${style.textContent ?? ""}\n${rule}`
  }
}

export function missingFontMessages(results: Record<string, KineticFontLoadResult>) {
  return Object.values(results)
    .filter((result) => !result.available)
    .map((result) => result.message)
}
