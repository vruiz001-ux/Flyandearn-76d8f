'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'

const COUNTRIES = [
  'France',
  'Germany',
  'United Kingdom',
  'United States',
  'Italy',
  'Spain',
  'Netherlands',
  'Japan',
  'South Korea',
  'Other',
]

export default function CreateRequestPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    productUrl: '',
    storeCountry: '',
    quantity: 1,
    budget: '',
    currency: 'EUR',
    deliveryCity: '',
    deadlineDate: '',
    notes: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          budget: parseFloat(formData.budget),
          quantity: parseInt(String(formData.quantity)),
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        if (data.details?.fieldErrors) {
          const errors = Object.values(data.details.fieldErrors).flat()
          setError(errors.join(', '))
        } else {
          setError(data.error || 'Failed to create request')
        }
        return
      }

      router.push('/dashboard/buyer/requests')
      router.refresh()
    } catch {
      setError('An error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        href="/dashboard/buyer/requests"
        className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to requests
      </Link>

      <div className="card p-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Create Product Request</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <div>
            <label htmlFor="title" className="label">
              Product Name *
            </label>
            <input
              id="title"
              type="text"
              required
              className="input"
              placeholder="e.g., iPhone 15 Pro Max 256GB"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="productUrl" className="label">
              Product URL (optional)
            </label>
            <input
              id="productUrl"
              type="url"
              className="input"
              placeholder="https://..."
              value={formData.productUrl}
              onChange={(e) => setFormData({ ...formData, productUrl: e.target.value })}
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="storeCountry" className="label">
                Store Country *
              </label>
              <select
                id="storeCountry"
                required
                className="input"
                value={formData.storeCountry}
                onChange={(e) => setFormData({ ...formData, storeCountry: e.target.value })}
              >
                <option value="">Select country</option>
                {COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="quantity" className="label">
                Quantity *
              </label>
              <input
                id="quantity"
                type="number"
                min="1"
                required
                className="input"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
              />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="budget" className="label">
                Budget *
              </label>
              <div className="flex gap-2">
                <select
                  className="input w-24"
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                >
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                  <option value="GBP">GBP</option>
                  <option value="PLN">PLN</option>
                </select>
                <input
                  id="budget"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  className="input flex-1"
                  placeholder="0.00"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                />
              </div>
              <p className="mt-1 text-sm text-gray-500">Include product cost + service fee</p>
            </div>
            <div>
              <label htmlFor="deliveryCity" className="label">
                Delivery City *
              </label>
              <input
                id="deliveryCity"
                type="text"
                required
                className="input"
                placeholder="e.g., Warsaw"
                value={formData.deliveryCity}
                onChange={(e) => setFormData({ ...formData, deliveryCity: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label htmlFor="deadlineDate" className="label">
              Needed By (optional)
            </label>
            <input
              id="deadlineDate"
              type="date"
              className="input"
              value={formData.deadlineDate}
              onChange={(e) => setFormData({ ...formData, deadlineDate: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="notes" className="label">
              Additional Notes
            </label>
            <textarea
              id="notes"
              rows={4}
              className="input"
              placeholder="Any specific requirements, color preferences, etc..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div className="flex gap-4">
            <Link href="/dashboard/buyer/requests" className="btn btn-outline flex-1">
              Cancel
            </Link>
            <button type="submit" disabled={isLoading} className="btn btn-primary flex-1">
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                'Create Request'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
