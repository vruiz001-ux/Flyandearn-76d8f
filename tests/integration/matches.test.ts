import { describe, it, expect, beforeAll } from 'vitest'

const API_URL = process.env.TEST_API_URL || 'http://localhost:3000'

describe('Matches API', () => {
  let buyerCookie: string
  let travellerCookie: string
  let tripId: string
  let requestId: string

  beforeAll(async () => {
    // Login as buyer
    const buyerLoginRes = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'buyer@test.com',
        password: 'password123',
      }),
    })
    const buyerSetCookie = buyerLoginRes.headers.get('set-cookie')
    if (buyerSetCookie) {
      buyerCookie = buyerSetCookie.split(';')[0]
    }

    // Login as traveller
    const travellerLoginRes = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'traveller@test.com',
        password: 'password123',
      }),
    })
    const travellerSetCookie = travellerLoginRes.headers.get('set-cookie')
    if (travellerSetCookie) {
      travellerCookie = travellerSetCookie.split(';')[0]
    }

    // Get a trip ID
    const tripsRes = await fetch(`${API_URL}/api/trips`)
    const tripsData = await tripsRes.json()
    if (tripsData.trips.length > 0) {
      tripId = tripsData.trips[0].id
    }

    // Get a request ID (create one if needed)
    const requestsRes = await fetch(`${API_URL}/api/requests`, {
      headers: { Cookie: buyerCookie },
    })
    const requestsData = await requestsRes.json()
    if (requestsData.requests.length > 0) {
      requestId = requestsData.requests[0].id
    }
  })

  describe('GET /api/matches', () => {
    it('should list matches for authenticated user', async () => {
      const res = await fetch(`${API_URL}/api/matches`, {
        headers: { Cookie: buyerCookie },
      })

      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.matches).toBeDefined()
      expect(Array.isArray(data.matches)).toBe(true)
    })

    it('should reject unauthenticated requests', async () => {
      const res = await fetch(`${API_URL}/api/matches`)
      expect(res.status).toBe(401)
    })
  })

  describe('POST /api/matches', () => {
    it('should allow buyer to create a match', async () => {
      if (!tripId || !requestId) {
        console.log('Skipping test - no trip or request available')
        return
      }

      const res = await fetch(`${API_URL}/api/matches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: buyerCookie,
        },
        body: JSON.stringify({
          tripId,
          productRequestId: requestId,
        }),
      })

      // Either 201 (created) or 409 (already exists) is acceptable
      expect([201, 409]).toContain(res.status)
    })

    it('should reject traveller creating a match', async () => {
      if (!tripId || !requestId) {
        console.log('Skipping test - no trip or request available')
        return
      }

      const res = await fetch(`${API_URL}/api/matches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: travellerCookie,
        },
        body: JSON.stringify({
          tripId,
          productRequestId: requestId,
        }),
      })

      expect(res.status).toBe(403)
    })
  })
})
