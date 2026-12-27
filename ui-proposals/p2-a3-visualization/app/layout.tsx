import type { Metadata, Viewport } from "next"
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google"
import "./globals.css"

const plexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-sans" })
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-plex-mono" })

export const metadata: Metadata = {
  title: "StructuraLab — Proposition P2-A3 · Visualisation",
  description:
    "Prototype isolé des composants de visualisation (effort tranchant, moment, déformée amplifiée) alimentés par le moteur analytique StructuraLab.",
}

export const viewport: Viewport = {
  themeColor: "#f5f6f8",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${plexSans.variable} ${plexMono.variable} bg-background antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  )
}
