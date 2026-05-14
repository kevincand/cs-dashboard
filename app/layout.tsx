import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard NIR',
  description:
    'Monitoramento de análises Nira',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}