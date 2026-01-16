import { describe, it, expect, beforeAll } from 'vitest'

const API_URL = process.env.TEST_API_URL || 'http://localhost:3000'

describe('Trips API', () => {
  let authCookie: string

  beforeAll(async () => {
    // Login as traveller to get auth cookie
    const loginRes = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'traveller@test.com',
        password: 'password123',
      }),
    })

    const setCookie = loginRes.headers.get('set-cookie')
    if (setCookie) {
      authCookie = setCookie.split(';')[0]
    }
  })

  describe('GET /api/trips', () => {
    it('should list all trips', async () => {
      const res = await fetch(`${API_URL}/api/trips`)
      expect(res.status).toBe(200)

      const data = await res.json()
      expect(data.trips).toBeDefined()
      expect(Array.isArray(data.trips)).toBe(true)
    })

    it('should filter trips by destination', async () => {
      const res = await fetch(`${API_URL}/api/trips?destination=Paris`)
      expect(res.status).toBe(200)

      const data = await res.json()
      if (data.trips.length > 0) {
        expect(data.trips[0].destinationCity.toLowerCase()).toContain('paris')
      }
    })
  })

  describe('POST /api/trips', () => {
    it('should create a trip when authenticated as traveller', async () => {
      const res = await fetch(`${API_URL}/api/trips`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: authCookie,
        },
        body: JSON.stringify({
          originCity: 'Test City',
          destinationCity: 'Destination City',
          departDate: '2025-03-15',
          capacityKg: 5,
          acceptedCategories: ['Electronics'],
          notes: 'Test trip',
        }),
      })

      expect(res.status).toBe(201)
      const data = await res.json()
      expect(data.trip).toBeDefined()
      expect(data.trip.originCity).toBe('Test City')
    })

    it('should reject unauthenticated requests', async () => {
      const res = await fetch(`${API_URL}/api/trips`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originCity: 'Test',
          destinationCity: 'Test',
          departDate: '2025-03-15',
        }),
      })

      expect(res.status).toBe(401)
    })

    it('should validate trip data', async () => {
      const res = await fetch(`${API_URL}/api/trips`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: authCookie,
        },
        body: JSON.stringify({
          originCity: '', // Empty
          departDate: 'invalid-date',
        }),
      })

      expect(res.status).toBe(400)
    })
  })
})
