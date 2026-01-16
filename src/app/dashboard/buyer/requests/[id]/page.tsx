'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ShoppingBag, MapPin, DollarSign, Calendar, Trash2, Loader2, ExternalLink } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/utils'

interface ProductRequest {
  id: string
  title: string
  productUrl: string | null
  storeCountry: string
  quantity: number
  budget: number
  currency: string
  deliveryCity: string
  deadlineDate: string | null
  notes: string | null
  matches: Array<{
    id: string
    status: string
    trip: {
      id: string
      originCity: string
      destinationCity: string
      departDate: string
      traveller: { id: string; name: string }
    }
  }>
}

export default function RequestDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [request, setRequest] = useState<ProductRequest | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const fetchRequest = async () => {
      try {
        const res = await fetch(`/api/requests/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          setRequest(data.request)
        }
      } catch (error) {
        console.error('Failed to fetch request:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchRequest()
  }, [params.id])

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this request?')) return

    setIsDeleting(true)
    try {
      const res = await fetch(`/api/requests/${params.id}`, { method: 'DELETE' })
      if (res.ok) {
        router.push('/dashboard/buyer/requests')
        router.refresh()
      }
    } catch (error) {
      console.error('Failed to delete request:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    )
  }

  if (!request) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-400">Request not found</p>
        <Link href="/dashboard/buyer/requests" className="btn btn-primary mt-4">
          Back to requests
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        href="/dashboard/buyer/requests"
        className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to requests
      </Link>

      <div className="card p-6">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-teal-100 dark:bg-teal-900 rounded-lg">
              <ShoppingBag className="h-8 w-8 text-teal-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{request.title}</h1>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-gray-600 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {request.storeCountry} → {request.deliveryCity}
                </span>
                <span className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4" />
                  {formatCurrency(request.budget, request.currency)}
                </span>
                {request.deadlineDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    By {formatDate(request.deadlineDate)}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button onClick={handleDelete} disabled={isDeleting} className="btn btn-danger">
            {isDeleting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Trash2 className="h-5 w-5" />}
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-6">
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantity</h3>
            <p className="text-gray-900 dark:text-white">{request.quantity}</p>
          </div>
          {request.productUrl && (
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Link</h3>
              <a
                href={request.productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                View product <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>

        {request.notes && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Notes</h3>
            <p className="text-gray-600 dark:text-gray-400">{request.notes}</p>
          </div>
        )}
      </div>

      {/* Matches */}
      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="font-semibold text-gray-900 dark:text-white">Matches ({request.matches.length})</h2>
          <Link href="/dashboard/buyer/browse" className="text-sm text-teal-600 hover:text-teal-700">
            Find more travellers
          </Link>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {request.matches.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              No matches yet. Browse trips to find travellers!
            </div>
          ) : (
            request.matches.map((match) => (
              <Link
                key={match.id}
                href={`/matches/${match.id}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {match.trip.originCity} → {match.trip.destinationCity}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Traveller: {match.trip.traveller.name} • {formatDate(match.trip.departDate)}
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
