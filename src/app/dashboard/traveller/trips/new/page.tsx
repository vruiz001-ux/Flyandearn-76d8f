'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'

const CATEGORIES = [
  'Electronics',
  'Perfume',
  'Cosmetics',
  'Spirits',
  'Tobacco',
  'Fashion',
  'Watches',
  'Jewelry',
  'Food & Snacks',
  'Other',
]

export default function CreateTripPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    originCity: '',
    destinationCity: '',
    departDate: '',
    returnDate: '',
    capacityKg: '',
    acceptedCategories: [] as string[],
    notes: '',
  })

  const handleCategoryToggle = (category: string) => {
    setFormData((prev) => ({
      ...prev,
      acceptedCategories: prev.acceptedCategories.includes(category)
        ? prev.acceptedCategories.filter((c) => c !== category)
        : [...prev.acceptedCategories, category],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          capacityKg: formData.capacityKg ? parseFloat(formData.capacityKg) : undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        if (data.details?.fieldErrors) {
          const errors = Object.values(data.details.fieldErrors).flat()
          setError(errors.join(', '))
        } else {
          setError(data.error || 'Failed to create trip')
        }
        return
      }

      router.push('/dashboard/traveller/trips')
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
        href="/dashboard/traveller/trips"
        className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to trips
      </Link>

      <div className="card p-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Create New Trip</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="originCity" className="label">
                Origin City *
              </label>
              <input
                id="originCity"
                type="text"
                required
                className="input"
                placeholder="e.g., Warsaw"
                value={formData.originCity}
                onChange={(e) => setFormData({ ...formData, originCity: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="destinationCity" className="label">
                Destination City *
              </label>
              <input
                id="destinationCity"
                type="text"
                required
                className="input"
                placeholder="e.g., Paris"
                value={formData.destinationCity}
                onChange={(e) => setFormData({ ...formData, destinationCity: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="departDate" className="label">
                Departure Date *
              </label>
              <input
                id="departDate"
                type="date"
                required
                className="input"
                value={formData.departDate}
                onChange={(e) => setFormData({ ...formData, departDate: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="returnDate" className="label">
                Return Date (optional)
              </label>
              <input
                id="returnDate"
                type="date"
                className="input"
                value={formData.returnDate}
                onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label htmlFor="capacityKg" className="label">
              Available Capacity (kg)
            </label>
            <input
              id="capacityKg"
              type="number"
              min="0"
              step="0.5"
              className="input"
              placeholder="e.g., 10"
              value={formData.capacityKg}
              onChange={(e) => setFormData({ ...formData, capacityKg: e.target.value })}
            />
            <p className="mt-1 text-sm text-gray-500">Leave empty if flexible</p>
          </div>

          <div>
            <label className="label">Accepted Categories</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryToggle(category)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    formData.acceptedCategories.includes(category)
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="label">
              Additional Notes
            </label>
            <textarea
              id="notes"
              rows={4}
              className="input"
              placeholder="Any additional information for buyers..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div className="flex gap-4">
            <Link href="/dashboard/traveller/trips" className="btn btn-outline flex-1">
              Cancel
            </Link>
            <button type="submit" disabled={isLoading} className="btn btn-primary flex-1">
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                'Create Trip'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
