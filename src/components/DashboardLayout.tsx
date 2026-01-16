'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  Plane,
  ShoppingBag,
  Home,
  PlusCircle,
  List,
  Search,
  MessageSquare,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import type { Role } from '@prisma/client'

interface User {
  id: string
  email: string
  name: string
  role: Role
}

interface NavItem {
  name: string
  href: string
  icon: React.ElementType
}

const travellerNav: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard/traveller', icon: Home },
  { name: 'Create Trip', href: '/dashboard/traveller/trips/new', icon: PlusCircle },
  { name: 'My Trips', href: '/dashboard/traveller/trips', icon: List },
  { name: 'Incoming Requests', href: '/dashboard/traveller/matches', icon: MessageSquare },
]

const buyerNav: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard/buyer', icon: Home },
  { name: 'Create Request', href: '/dashboard/buyer/requests/new', icon: PlusCircle },
  { name: 'My Requests', href: '/dashboard/buyer/requests', icon: List },
  { name: 'Browse Trips', href: '/dashboard/buyer/browse', icon: Search },
  { name: 'My Matches', href: '/dashboard/buyer/matches', icon: MessageSquare },
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/auth/me')
        if (res.ok) {
          const data = await res.json()
          setUser(data.user)
        } else {
          router.push('/auth/login')
        }
      } catch {
        router.push('/auth/login')
      } finally {
        setIsLoading(false)
      }
    }
    fetchUser()
  }, [router])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
    router.refresh()
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!user) return null

  const navItems = user.role === 'TRAVELLER' ? travellerNav : buyerNav

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-900/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <Link href="/" className="flex items-center gap-2">
              <Plane className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold">
                <span className="text-gray-900 dark:text-white">Fly</span>
                <span className="text-primary-600">&</span>
                <span className="text-teal-500">Earn</span>
              </span>
            </Link>
            <button
              className="lg:hidden p-2 text-gray-500 hover:text-gray-700"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* User info */}
          <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                user.role === 'TRAVELLER' ? 'bg-primary-100 dark:bg-primary-900' : 'bg-teal-100 dark:bg-teal-900'
              }`}>
                {user.role === 'TRAVELLER' ? (
                  <Plane className="h-5 w-5 text-primary-600" />
                ) : (
                  <ShoppingBag className="h-5 w-5 text-teal-500" />
                )}
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{user.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{user.role}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-gray-500 hover:text-gray-700"
            >
              <Menu className="h-6 w-6" />
            </button>
            <Link href="/" className="flex items-center gap-2">
              <Plane className="h-6 w-6 text-primary-600" />
              <span className="font-bold">
                <span className="text-gray-900 dark:text-white">Fly</span>
                <span className="text-primary-600">&</span>
                <span className="text-teal-500">Earn</span>
              </span>
            </Link>
            <div className="w-10" /> {/* Spacer */}
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  )
}
