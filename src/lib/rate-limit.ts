// Simple in-memory rate limiter for MVP
const attempts = new Map<string, { count: number; resetTime: number }>()

const WINDOW_MS = 15 * 60 * 1000 // 15 minutes
const MAX_ATTEMPTS = 5

export function checkRateLimit(identifier: string): { allowed: boolean; remaining: number; resetIn: number } {
  const now = Date.now()
  const record = attempts.get(identifier)

  if (!record || now > record.resetTime) {
    attempts.set(identifier, { count: 1, resetTime: now + WINDOW_MS })
    return { allowed: true, remaining: MAX_ATTEMPTS - 1, resetIn: WINDOW_MS }
  }

  if (record.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      remaining: 0,
      resetIn: record.resetTime - now
    }
  }

  record.count++
  return {
    allowed: true,
    remaining: MAX_ATTEMPTS - record.count,
    resetIn: record.resetTime - now
  }
}

export function resetRateLimit(identifier: string): void {
  attempts.delete(identifier)
}

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now()
  const entries = Array.from(attempts.entries())
  for (const [key, value] of entries) {
    if (now > value.resetTime) {
      attempts.delete(key)
    }
  }
}, 60 * 1000) // Every minute
