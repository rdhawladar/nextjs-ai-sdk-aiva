import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AIVA - AI Chatbot',
  description: 'AI chatbot built with AI SDK and LangChain',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
