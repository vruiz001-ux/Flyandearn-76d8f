'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plane, Calendar, Package, Trash2, Loader2 } from 'lucide-react'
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
  matches: Array<{
    id: string
    status: string
    productRequest: {
      id: string
      title: string
      budget: number
      currency: string
      buyer: { id: string; name: string }
    }
  }>
}

export default function TripDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [trip, setTrip] = useState<Trip | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const res = await fetch(`/api/trips/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          setTrip(data.trip)
        }
      } catch (error) {
        console.error('Failed to fetch trip:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchTrip()
  }, [params.id])

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this trip?')) return

    setIsDeleting(true)
    try {
      const res = await fetch(`/api/trips/${params.id}`, { method: 'DELETE' })
      if (res.ok) {
        router.push('/dashboard/traveller/trips')
        router.refresh()
      }
    } catch (error) {
      console.error('Failed to delete trip:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!trip) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-400">Trip not found</p>
        <Link href="/dashboard/traveller/trips" className="btn btn-primary mt-4">
          Back to trips
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        href="/dashboard/traveller/trips"
        className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to trips
      </Link>

      <div className="card p-6">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
              <Plane className="h-8 w-8 text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {trip.originCity} → {trip.destinationCity}
              </h1>
              <div className="flex items-center gap-4 mt-2 text-gray-600 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatDate(trip.departDate)}
                  {trip.returnDate && ` - ${formatDate(trip.returnDate)}`}
                </span>
                {trip.capacityKg && (
                  <span className="flex items-center gap-1">
                    <Package className="h-4 w-4" />
                    {trip.capacityKg} kg capacity
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="btn btn-danger"
          >
            {isDeleting ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Trash2 className="h-5 w-5" />
            )}
          </button>
        </div>

        {trip.acceptedCategories.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Accepted Categories
            </h3>
            <div className="flex flex-wrap gap-2">
              {trip.acceptedCategories.map((cat) => (
                <span
                  key={cat}
                  className="px-3 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full text-sm"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        )}

        {trip.notes && (
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Notes</h3>
            <p className="text-gray-600 dark:text-gray-400">{trip.notes}</p>
          </div>
        )}
      </div>

      {/* Incoming Requests */}
      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Requests ({trip.matches.length})
          </h2>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {trip.matches.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              No requests yet for this trip.
            </div>
          ) : (
            trip.matches.map((match) => (
              <Link
                key={match.id}
                href={`/matches/${match.id}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {match.productRequest.title}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    From: {match.productRequest.buyer.name} • Budget:{' '}
                    {match.productRequest.currency} {match.productRequest.budget}
                  </p>
                </div>
                <span className={`badge badge-${match.status.toLowerCase()}`}>
                  {match.status}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
