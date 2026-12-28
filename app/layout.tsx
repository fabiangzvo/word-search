import 'react-toastify/dist/ReactToastify.css'
import '@styles/globals.css'

import { type Metadata, type Viewport } from 'next'
import clsx from 'clsx'
import { siteConfig } from '@config/site'
import { fontSans, fontKanit, fontMono } from '@config/fonts'
import Navbar from '@components/navbar'

import { Providers } from './providers'

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: '/brain_transparent.png',
  },
}

export const viewport: Viewport = {
  themeColor: [
    {
      media: '(prefers-color-scheme: light)',
      color: 'var(--heroui-primary-500)',
    },
    { media: '(prefers-color-scheme: dark)', color: '#11111F' },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      suppressHydrationWarning
      className="scroll-pt-20 motion-safe:scroll-smooth"
      data-scroll-behavior="smooth"
      lang="es"
    >
      <head />
      <body
        className={clsx(
          'min-h-screen overflow-x-clip bg-background font-sans antialiased',
          fontSans.variable,
          fontKanit.variable,
          fontMono.variable
        )}
      >
        <Providers themeProps={{ attribute: 'class', defaultTheme: 'light' }}>
          <div className="relative flex flex-col h-screen">
            <Navbar />
            <main className="container mx-auto max-w-7xl flex-grow px-4 pt-16 sm:px-6">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  )
}
