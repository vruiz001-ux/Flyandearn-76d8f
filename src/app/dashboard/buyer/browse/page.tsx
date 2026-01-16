'use client'

import { useEffect, useState } from 'react'
import { Plane, Calendar, Package, Search, MapPin, Loader2 } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Trip {
  id: string
  originCity: string
  destinationCity: string
  departDate: string
  returnDate: string | null
  capacityKg: number | null
  acceptedCategories: string[]
  notes: string | null
  traveller: {
    id: string
    name: string
    email: string
  }
}

interface ProductRequest {
  id: string
  title: string
}

export default function BrowseTripsPage() {
  const [trips, setTrips] = useState<Trip[]>([])
  const [myRequests, setMyRequests] = useState<ProductRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchDestination, setSearchDestination] = useState('')
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null)
  const [selectedRequestId, setSelectedRequestId] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tripsRes, requestsRes] = await Promise.all([
          fetch('/api/trips'),
          fetch('/api/requests'),
        ])

        if (tripsRes.ok) {
          const data = await tripsRes.json()
          setTrips(data.trips)
        }

        if (requestsRes.ok) {
          const data = await requestsRes.json()
          setMyRequests(data.requests)
        }
      } catch (error) {
        console.error('Failed to fetch data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  const filteredTrips = trips.filter((trip) =>
    trip.destinationCity.toLowerCase().includes(searchDestination.toLowerCase()) ||
    trip.originCity.toLowerCase().includes(searchDestination.toLowerCase())
  )

  const handleSendRequest = async () => {
    if (!selectedTrip || !selectedRequestId) return

    setIsSending(true)
    setMessage(null)

    try {
      const res = await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tripId: selectedTrip.id,
          productRequestId: selectedRequestId,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setMessage({ type: 'error', text: data.error || 'Failed to send request' })
        return
      }

      setMessage({ type: 'success', text: 'Request sent successfully!' })
      setSelectedTrip(null)
      setSelectedRequestId('')
    } catch {
      setMessage({ type: 'error', text: 'An error occurred. Please try again.' })
    } finally {
      setIsSending(false)
    }
  }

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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Browse Trips</h1>
        <p className="text-gray-600 dark:text-gray-400">Find travellers going to your destination</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search by city..."
          className="input pl-10"
          value={searchDestination}
          onChange={(e) => setSearchDestination(e.target.value)}
        />
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400'
              : 'bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'
          }`}
        >
          {message.text}
        </div>
      )}

      {filteredTrips.length === 0 ? (
        <div className="card p-12 text-center">
          <Plane className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No trips found</h3>
          <p className="text-gray-600 dark:text-gray-400">
            {searchDestination ? 'Try a different search term.' : 'No trips available at the moment.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredTrips.map((trip) => (
            <div key={trip.id} className="card p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
                    <Plane className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {trip.originCity} → {trip.destinationCity}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Traveller: {trip.traveller.name}
                    </p>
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
                    {trip.notes && (
                      <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{trip.notes}</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTrip(trip)}
                  className="btn btn-primary"
                >
                  Send Request
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Send Request Modal */}
      {selectedTrip && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Send Request to {selectedTrip.traveller.name}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Trip: {selectedTrip.originCity} → {selectedTrip.destinationCity}
            </p>

            {myRequests.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">
                You need to create a product request first.
              </p>
            ) : (
              <>
                <label className="label">Select a product request</label>
                <select
                  className="input mb-4"
                  value={selectedRequestId}
                  onChange={(e) => setSelectedRequestId(e.target.value)}
                >
                  <option value="">Select a request</option>
                  {myRequests.map((request) => (
                    <option key={request.id} value={request.id}>
                      {request.title}
                    </option>
                  ))}
                </select>
              </>
            )}

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setSelectedTrip(null)
                  setSelectedRequestId('')
                }}
                className="btn btn-outline flex-1"
              >
                Cancel
              </button>
              {myRequests.length > 0 && (
                <button
                  onClick={handleSendRequest}
                  disabled={!selectedRequestId || isSending}
                  className="btn btn-primary flex-1"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      Sending...
                    </>
                  ) : (
                    'Send Request'
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
