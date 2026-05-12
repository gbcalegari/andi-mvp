import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ANDIProvider } from '@/context/ANDIContext'
import { ToastContainer } from '@/components/ui/Toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ANDI — Altus Nova Discover Insights',
  description: 'Async knowledge extraction platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 min-h-screen`}>
        <ANDIProvider>
          {children}
          <ToastContainer />
        </ANDIProvider>
      </body>
    </html>
  )
}
