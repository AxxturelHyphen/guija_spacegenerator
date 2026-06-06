import type { Metadata } from "next"

import "./globals.css"

export const metadata: Metadata = {
  title: "Guija SpaceType",
  description: "Local kinetic typography generator.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
