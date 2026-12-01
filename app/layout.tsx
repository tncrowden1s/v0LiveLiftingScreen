import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Jackson High School | Workout Screens",
  description: "Coach-led workout controls and a high-visibility live projection for Jackson High School strength training.",
}

export const viewport: Viewport = {
  themeColor: "#101213",
  width: "device-width",
  initialScale: 1,
  userScalable: false,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
