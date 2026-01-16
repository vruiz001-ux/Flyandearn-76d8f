'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ShoppingBag, Search, PlusCircle, MessageSquare, Calendar, DollarSign } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/utils'

interface ProductRequest {
  id: string
  title: string
  budget: number
  currency: string
  deliveryCity: string
  deadlineDate: string | null
  _count: { matches: number }
}

interface Match {
  id: string
  status: string
  trip: {
    destinationCity: string
    departDate: string
    traveller: { name: string }
  }
  productRequest: { title: string }
}

export default function BuyerDashboard() {
  const [requests, setRequests] = useState<ProductRequest[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [requestsRes, matchesRes] = await Promise.all([
          fetch('/api/requests'),
          fetch('/api/matches'),
        ])

        if (requestsRes.ok) {
          const data = await requestsRes.json()
          setRequests(data.requests.slice(0, 5))
        }

        if (matchesRes.ok) {
          const data = await matchesRes.json()
          setMatches(data.matches.slice(0, 5))
        }
      } catch (error) {
        console.error('Failed to fetch data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Buyer Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Find travellers and get products delivered</p>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link
          href="/dashboard/buyer/requests/new"
          className="card p-6 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-teal-100 dark:bg-teal-900 rounded-lg group-hover:bg-teal-200 dark:group-hover:bg-teal-800 transition-colors">
              <PlusCircle className="h-6 w-6 text-teal-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Create Request</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Post what you need</p>
            </div>
          </div>
        </Link>
        <Link
          href="/dashboard/buyer/browse"
          className="card p-6 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg group-hover:bg-primary-200 dark:group-hover:bg-primary-800 transition-colors">
              <Search className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Browse Trips</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Find available travellers</p>
            </div>
          </div>
        </Link>
        <Link
          href="/dashboard/buyer/matches"
          className="card p-6 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg group-hover:bg-yellow-200 dark:group-hover:bg-yellow-800 transition-colors">
              <MessageSquare className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">My Matches</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{matches.length} active</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Requests */}
      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="font-semibold text-gray-900 dark:text-white">My Requests</h2>
          <Link href="/dashboard/buyer/requests" className="text-sm text-teal-600 hover:text-teal-700">
            View all
          </Link>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {requests.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No requests yet. Create your first request to get started!</p>
            </div>
          ) : (
            requests.map((request) => (
              <Link
                key={request.id}
                href={`/dashboard/buyer/requests/${request.id}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-teal-100 dark:bg-teal-900 rounded-lg">
                    <ShoppingBag className="h-5 w-5 text-teal-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{request.title}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        {formatCurrency(request.budget, request.currency)}
                      </span>
                      {request.deadlineDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {formatDate(request.deadlineDate)}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-4 w-4" />
                        {request._count.matches} match{request._count.matches !== 1 ? 'es' : ''}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Recent Matches */}
      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="font-semibold text-gray-900 dark:text-white">Recent Matches</h2>
          <Link href="/dashboard/buyer/matches" className="text-sm text-teal-600 hover:text-teal-700">
            View all
          </Link>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {matches.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No matches yet. Browse trips and send requests to travellers!</p>
            </div>
          ) : (
            matches.map((match) => (
              <Link
                key={match.id}
                href={`/matches/${match.id}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{match.productRequest.title}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Traveller: {match.trip.traveller.name} • {match.trip.destinationCity}
                  </p>
                </div>
                <span className={`badge badge-${match.status.toLowerCase()}`}>{match.status}</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
