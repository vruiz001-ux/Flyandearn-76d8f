'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plane, Calendar, Package, MessageSquare, PlusCircle } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Trip {
  id: string
  originCity: string
  destinationCity: string
  departDate: string
  returnDate: string | null
  capacityKg: number | null
  acceptedCategories: string[]
  _count: { matches: number }
}

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const res = await fetch('/api/trips')
        if (res.ok) {
          const data = await res.json()
          setTrips(data.trips)
        }
      } catch (error) {
        console.error('Failed to fetch trips:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchTrips()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Trips</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your travel listings</p>
        </div>
        <Link href="/dashboard/traveller/trips/new" className="btn btn-primary">
          <PlusCircle className="h-5 w-5 mr-2" />
          New Trip
        </Link>
      </div>

      {trips.length === 0 ? (
        <div className="card p-12 text-center">
          <Plane className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No trips yet</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Create your first trip to start receiving delivery requests.
          </p>
          <Link href="/dashboard/traveller/trips/new" className="btn btn-primary">
            <PlusCircle className="h-5 w-5 mr-2" />
            Create Trip
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {trips.map((trip) => (
            <Link key={trip.id} href={`/dashboard/traveller/trips/${trip.id}`}>
              <div className="card p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
                      <Plane className="h-6 w-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {trip.originCity} → {trip.destinationCity}
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {formatDate(trip.departDate)}
                          {trip.returnDate && ` - ${formatDate(trip.returnDate)}`}
                        </span>
                        {trip.capacityKg && (
                          <span className="flex items-center gap-1">
                            <Package className="h-4 w-4" />
                            {trip.capacityKg} kg
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <MessageSquare className="h-4 w-4" />
                          {trip._count.matches} request{trip._count.matches !== 1 ? 's' : ''}
                        </span>
                      </div>
                      {trip.acceptedCategories.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {trip.acceptedCategories.map((cat) => (
                            <span
                              key={cat}
                              className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded text-xs"
                            >
                              {cat}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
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
