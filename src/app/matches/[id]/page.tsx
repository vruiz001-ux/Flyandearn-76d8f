'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Plane,
  ShoppingBag,
  Calendar,
  MapPin,
  DollarSign,
  Package,
  Send,
  Loader2,
  Check,
  X,
} from 'lucide-react'
import { formatDate, formatCurrency, getInitials } from '@/lib/utils'

interface User {
  id: string
  name: string
  email: string
  phone?: string
}

interface Message {
  id: string
  body: string
  createdAt: string
  sender: {
    id: string
    name: string
  }
}

interface Match {
  id: string
  status: string
  trip: {
    id: string
    originCity: string
    destinationCity: string
    departDate: string
    returnDate: string | null
    capacityKg: number | null
    acceptedCategories: string[]
    notes: string | null
    traveller: User
  }
  productRequest: {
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
    buyer: User
  }
  messages: Message[]
}

export default function MatchDetailPage() {
  const params = useParams()
  const router = useRouter()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [match, setMatch] = useState<Match | null>(null)
  const [currentUser, setCurrentUser] = useState<{ id: string; role: string } | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [newMessage, setNewMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  const fetchMatch = async () => {
    try {
      const res = await fetch(`/api/matches/${params.id}`)
      if (res.ok) {
        const data = await res.json()
        setMatch(data.match)
      }
    } catch (error) {
      console.error('Failed to fetch match:', error)
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [matchRes, userRes] = await Promise.all([
          fetch(`/api/matches/${params.id}`),
          fetch('/api/auth/me'),
        ])

        if (matchRes.ok) {
          const data = await matchRes.json()
          setMatch(data.match)
        }

        if (userRes.ok) {
          const data = await userRes.json()
          setCurrentUser(data.user)
        }
      } catch (error) {
        console.error('Failed to fetch data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [params.id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [match?.messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !match) return

    setIsSending(true)
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matchId: match.id,
          body: newMessage,
        }),
      })

      if (res.ok) {
        setNewMessage('')
        await fetchMatch()
      }
    } catch (error) {
      console.error('Failed to send message:', error)
    } finally {
      setIsSending(false)
    }
  }

  const handleUpdateStatus = async (status: 'ACCEPTED' | 'DECLINED') => {
    if (!match) return

    setIsUpdatingStatus(true)
    try {
      const res = await fetch(`/api/matches/${match.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (res.ok) {
        await fetchMatch()
      }
    } catch (error) {
      console.error('Failed to update status:', error)
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!match || !currentUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p className="text-gray-600 dark:text-gray-400 mb-4">Match not found or access denied</p>
        <Link href="/" className="btn btn-primary">
          Go Home
        </Link>
      </div>
    )
  }

  const isTraveller = match.trip.traveller.id === currentUser.id
  const isBuyer = match.productRequest.buyer.id === currentUser.id
  const otherParty = isTraveller ? match.productRequest.buyer : match.trip.traveller

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link
            href={isTraveller ? '/dashboard/traveller/matches' : '/dashboard/buyer/matches'}
            className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to matches
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status Banner */}
            {match.status === 'PENDING' && isTraveller && (
              <div className="card p-4 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <p className="text-yellow-800 dark:text-yellow-200">
                    {match.productRequest.buyer.name} is waiting for your response
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdateStatus('ACCEPTED')}
                      disabled={isUpdatingStatus}
                      className="btn btn-success"
                    >
                      {isUpdatingStatus ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <>
                          <Check className="h-5 w-5 mr-1" />
                          Accept
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleUpdateStatus('DECLINED')}
                      disabled={isUpdatingStatus}
                      className="btn btn-danger"
                    >
                      {isUpdatingStatus ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <>
                          <X className="h-5 w-5 mr-1" />
                          Decline
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {match.status !== 'PENDING' && (
              <div className={`card p-4 ${
                match.status === 'ACCEPTED'
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                  : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
              }`}>
                <p className={
                  match.status === 'ACCEPTED'
                    ? 'text-green-800 dark:text-green-200'
                    : 'text-red-800 dark:text-red-200'
                }>
                  This request has been {match.status.toLowerCase()}.
                </p>
              </div>
            )}

            {/* Trip Info */}
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary-100 dark:bg-primary-900 rounded-lg">
                  <Plane className="h-5 w-5 text-primary-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Trip Details</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Route</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {match.trip.originCity} → {match.trip.destinationCity}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Dates</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {formatDate(match.trip.departDate)}
                    {match.trip.returnDate && ` - ${formatDate(match.trip.returnDate)}`}
                  </p>
                </div>
                {match.trip.capacityKg && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Capacity</p>
                    <p className="font-medium text-gray-900 dark:text-white">{match.trip.capacityKg} kg</p>
                  </div>
                )}
                {match.trip.acceptedCategories.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Categories</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {match.trip.acceptedCategories.map((cat) => (
                        <span key={cat} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {match.trip.notes && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Notes</p>
                  <p className="text-gray-700 dark:text-gray-300">{match.trip.notes}</p>
                </div>
              )}
            </div>

            {/* Product Request Info */}
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-teal-100 dark:bg-teal-900 rounded-lg">
                  <ShoppingBag className="h-5 w-5 text-teal-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Product Request</h2>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                {match.productRequest.title}
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-700 dark:text-gray-300">
                    From {match.productRequest.storeCountry} to {match.productRequest.deliveryCity}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Budget: {formatCurrency(match.productRequest.budget, match.productRequest.currency)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Quantity: {match.productRequest.quantity}
                  </span>
                </div>
                {match.productRequest.deadlineDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-700 dark:text-gray-300">
                      Needed by: {formatDate(match.productRequest.deadlineDate)}
                    </span>
                  </div>
                )}
              </div>
              {match.productRequest.notes && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Notes</p>
                  <p className="text-gray-700 dark:text-gray-300">{match.productRequest.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Messages */}
          <div className="lg:col-span-1">
            <div className="card flex flex-col h-[600px]">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  Chat with {otherParty.name}
                </h2>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {match.messages.length === 0 ? (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                    No messages yet. Start the conversation!
                  </p>
                ) : (
                  match.messages.map((message) => {
                    const isMe = message.sender.id === currentUser.id
                    return (
                      <div
                        key={message.id}
                        className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                            isMe
                              ? 'bg-primary-100 dark:bg-primary-900 text-primary-600'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                          }`}
                        >
                          {getInitials(message.sender.name)}
                        </div>
                        <div
                          className={`max-w-[80%] rounded-lg px-4 py-2 ${
                            isMe
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                          }`}
                        >
                          <p className="text-sm">{message.body}</p>
                          <p
                            className={`text-xs mt-1 ${
                              isMe ? 'text-primary-200' : 'text-gray-500 dark:text-gray-400'
                            }`}
                          >
                            {new Date(message.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="input flex-1"
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim() || isSending}
                    className="btn btn-primary"
                  >
                    {isSending ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Send className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
