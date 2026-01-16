'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { MessageSquare, MapPin, Calendar, DollarSign, Plane } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/utils'

interface Match {
  id: string
  status: string
  createdAt: string
  trip: {
    id: string
    originCity: string
    destinationCity: string
    departDate: string
    traveller: {
      id: string
      name: string
      email: string
    }
  }
  productRequest: {
    id: string
    title: string
    budget: number
    currency: string
    deliveryCity: string
  }
  _count: {
    messages: number
  }
}

export default function BuyerMatchesPage() {
  const [matches, setMatches] = useState<Match[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'PENDING' | 'ACCEPTED' | 'DECLINED'>('all')

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await fetch('/api/matches')
        if (res.ok) {
          const data = await res.json()
          setMatches(data.matches)
        }
      } catch (error) {
        console.error('Failed to fetch matches:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchMatches()
  }, [])

  const filteredMatches = filter === 'all' ? matches : matches.filter((m) => m.status === filter)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Matches</h1>
        <p className="text-gray-600 dark:text-gray-400">Track your requests to travellers</p>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(['all', 'PENDING', 'ACCEPTED', 'DECLINED'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === status
                ? 'bg-teal-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {status === 'all' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {filteredMatches.length === 0 ? (
        <div className="card p-12 text-center">
          <MessageSquare className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No matches found</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {filter === 'all'
              ? "You haven't sent any requests to travellers yet."
              : `No ${filter.toLowerCase()} matches.`}
          </p>
          <Link href="/dashboard/buyer/browse" className="btn btn-primary">
            Browse Trips
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredMatches.map((match) => (
            <Link key={match.id} href={`/matches/${match.id}`}>
              <div className="card p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {match.productRequest.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Traveller: {match.trip.traveller.name}
                    </p>
                  </div>
                  <span className={`badge badge-${match.status.toLowerCase()}`}>{match.status}</span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Plane className="h-4 w-4" />
                    <span>{match.trip.originCity} → {match.trip.destinationCity}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(match.trip.departDate)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <DollarSign className="h-4 w-4" />
                    <span>{formatCurrency(match.productRequest.budget, match.productRequest.currency)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <MessageSquare className="h-4 w-4" />
                    <span>{match._count.messages} messages</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
