'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plane, Calendar, MapPin, PlusCircle, MessageSquare } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Trip {
  id: string
  originCity: string
  destinationCity: string
  departDate: string
  returnDate: string | null
  _count: { matches: number }
}

interface Match {
  id: string
  status: string
  productRequest: {
    title: string
    buyer: { name: string }
  }
  trip: {
    destinationCity: string
  }
}

export default function TravellerDashboard() {
  const [trips, setTrips] = useState<Trip[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tripsRes, matchesRes] = await Promise.all([
          fetch('/api/trips?limit=5'),
          fetch('/api/matches'),
        ])

        if (tripsRes.ok) {
          const data = await tripsRes.json()
          setTrips(data.trips.slice(0, 5))
        }

        if (matchesRes.ok) {
          const data = await matchesRes.json()
          setMatches(data.matches.filter((m: Match) => m.status === 'PENDING').slice(0, 5))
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Traveller Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Manage your trips and incoming requests</p>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/dashboard/traveller/trips/new"
          className="card p-6 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg group-hover:bg-primary-200 dark:group-hover:bg-primary-800 transition-colors">
              <PlusCircle className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Create New Trip</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Post your upcoming travel plans</p>
            </div>
          </div>
        </Link>
        <Link
          href="/dashboard/traveller/matches"
          className="card p-6 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-teal-100 dark:bg-teal-900 rounded-lg group-hover:bg-teal-200 dark:group-hover:bg-teal-800 transition-colors">
              <MessageSquare className="h-6 w-6 text-teal-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Incoming Requests</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {matches.length} pending request{matches.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Trips */}
      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="font-semibold text-gray-900 dark:text-white">Recent Trips</h2>
          <Link href="/dashboard/traveller/trips" className="text-sm text-primary-600 hover:text-primary-700">
            View all
          </Link>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {trips.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              <Plane className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No trips yet. Create your first trip to get started!</p>
            </div>
          ) : (
            trips.map((trip) => (
              <Link
                key={trip.id}
                href={`/dashboard/traveller/trips/${trip.id}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-primary-100 dark:bg-primary-900 rounded-lg">
                    <Plane className="h-5 w-5 text-primary-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 font-medium text-gray-900 dark:text-white">
                      <span>{trip.originCity}</span>
                      <span className="text-gray-400">→</span>
                      <span>{trip.destinationCity}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(trip.departDate)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-4 w-4" />
                        {trip._count.matches} request{trip._count.matches !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Pending Requests */}
      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="font-semibold text-gray-900 dark:text-white">Pending Requests</h2>
          <Link href="/dashboard/traveller/matches" className="text-sm text-primary-600 hover:text-primary-700">
            View all
          </Link>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {matches.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No pending requests at the moment.</p>
            </div>
          ) : (
            matches.map((match) => (
              <Link
                key={match.id}
                href={`/matches/${match.id}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                    <MessageSquare className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{match.productRequest.title}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                      <span>From: {match.productRequest.buyer.name}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {match.trip.destinationCity}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="badge badge-pending">Pending</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
