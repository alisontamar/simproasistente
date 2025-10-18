import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SIMPRO Asistente',
  description: 'Simpro asistente',
  generator: 'LABSAG',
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
