import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'FlyAndEarn - Connect Travellers with Buyers',
  description: 'A platform connecting travellers with buyers for international product delivery',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {children}
      </body>
    </html>
  )
}
