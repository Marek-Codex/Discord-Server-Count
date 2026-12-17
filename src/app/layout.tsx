import type { Metadata, Viewport } from 'next'
import { Exo_2, Kode_Mono } from 'next/font/google'
import { readStats } from '@/server'
import { PlexusCanvas } from './client'
import './globals.css'

const exo = Exo_2({ subsets: ['latin'], variable: '--font-exo' })
const kode = Kode_Mono({ subsets: ['latin'], variable: '--font-kode' })

export const metadata: Metadata = {
  title: 'Discord Server Count by MarekCodex',
  description:
    "Tiny Discord OAuth utility that counts how many servers you're in.",
  metadataBase: new URL('https://discord-server-count.vercel.app'),
  alternates: { canonical: '/' },
  authors: [{ name: 'MarekCodex' }],
  openGraph: {
    title: 'Discord Server Count',
    description: 'Link Discord. Count your servers. Wicked elaborate, I know.',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Discord Server Count',
    description: 'Link Discord. Count your servers. Wicked elaborate, I know.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon.png', sizes: '256x256', type: 'image/png' },
    ],
    apple: '/favicon.png',
  },
}

export const viewport: Viewport = { themeColor: '#3ca0ff' }

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const stats = await readStats()

  return (
    <html lang="en" className={`${exo.variable} ${kode.variable}`}>
      <body>
        <PlexusCanvas />
        {children}
        <footer className="site-footer">
          <p className="usage-line">
            Counts generated:{' '}
            <span title={stats?.durable ? 'Stored in Redis' : undefined}>
              {stats ? stats.countsGenerated.toLocaleString() : '--'}
            </span>
          </p>
          <p>
            Created by{' '}
            <a href="https://www.twitch.tv/MarekCodex">MarekCodex</a>
            {' · '}
            <a href="https://github.com/Marek-Codex/Discord-Server-Count">
              Source on GitHub
            </a>
            {' · '}
            <a href="https://ko-fi.com/MarekCodex">Ko-fi</a>
          </p>
          <p className="footer-copy">
            Tiny tools still need fuel. Code, caffeine, spite toward unnecessary
            dashboards, the usual.
          </p>
        </footer>
      </body>
    </html>
  )
}
