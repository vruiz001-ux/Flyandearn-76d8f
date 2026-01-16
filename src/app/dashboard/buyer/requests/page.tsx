'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ShoppingBag, Calendar, MapPin, DollarSign, MessageSquare, PlusCircle } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/utils'

interface ProductRequest {
  id: string
  title: string
  storeCountry: string
  quantity: number
  budget: number
  currency: string
  deliveryCity: string
  deadlineDate: string | null
  _count: { matches: number }
}

export default function RequestsPage() {
  const [requests, setRequests] = useState<ProductRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await fetch('/api/requests')
        if (res.ok) {
          const data = await res.json()
          setRequests(data.requests)
        }
      } catch (error) {
        console.error('Failed to fetch requests:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchRequests()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Requests</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your product requests</p>
        </div>
        <Link href="/dashboard/buyer/requests/new" className="btn btn-primary">
          <PlusCircle className="h-5 w-5 mr-2" />
          New Request
        </Link>
      </div>

      {requests.length === 0 ? (
        <div className="card p-12 text-center">
          <ShoppingBag className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No requests yet</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Create your first request to find travellers who can help.
          </p>
          <Link href="/dashboard/buyer/requests/new" className="btn btn-primary">
            <PlusCircle className="h-5 w-5 mr-2" />
            Create Request
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map((request) => (
            <Link key={request.id} href={`/dashboard/buyer/requests/${request.id}`}>
              <div className="card p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-teal-100 dark:bg-teal-900 rounded-lg">
                      <ShoppingBag className="h-6 w-6 text-teal-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {request.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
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
                        <span className="flex items-center gap-1">
                          <MessageSquare className="h-4 w-4" />
                          {request._count.matches} match{request._count.matches !== 1 ? 'es' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    Qty: {request.quantity}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
