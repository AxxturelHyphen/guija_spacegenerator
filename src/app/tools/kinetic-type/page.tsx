import type { Metadata } from "next"
import { existsSync, readdirSync } from "node:fs"
import { join } from "node:path"

import { KineticTypeTool } from "@/components/tools/kinetic-type/kinetic-type-tool"

export const metadata: Metadata = {
  title: "Kinetic Type Generator - Guija SpaceType",
  description: "Local browser-only kinetic typography generator for Guija SpaceType.",
}

export default function KineticTypePage() {
  return <KineticTypeTool availableFontFiles={getAvailableKineticFonts()} />
}

function getAvailableKineticFonts() {
  const fontDirectory = join(process.cwd(), "public", "fonts", "kinetic")

  if (!existsSync(fontDirectory)) return []

  return readdirSync(fontDirectory).filter((file) => /\.(otf|ttf|woff2?)$/i.test(file))
}
