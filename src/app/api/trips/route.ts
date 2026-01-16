import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { createTripSchema } from '@/lib/validations'

// GET /api/trips - List trips (with optional filters)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const destination = searchParams.get('destination')
    const afterDate = searchParams.get('afterDate')
    const beforeDate = searchParams.get('beforeDate')
    const travellerId = searchParams.get('travellerId')

    const where: Record<string, unknown> = {}

    if (destination) {
      where.destinationCity = {
        contains: destination,
        mode: 'insensitive',
      }
    }

    if (afterDate) {
      where.departDate = {
        ...((where.departDate as object) || {}),
        gte: new Date(afterDate),
      }
    }

    if (beforeDate) {
      where.departDate = {
        ...((where.departDate as object) || {}),
        lte: new Date(beforeDate),
      }
    }

    if (travellerId) {
      where.travellerId = travellerId
    }

    const trips = await prisma.trip.findMany({
      where,
      include: {
        traveller: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            matches: true,
          },
        },
      },
      orderBy: {
        departDate: 'asc',
      },
    })

    return NextResponse.json({ trips })
  } catch (error) {
    console.error('Get trips error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch trips' },
      { status: 500 }
    )
  }
}

// POST /api/trips - Create a new trip (traveller only)
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    if (session.user.role !== 'TRAVELLER') {
      return NextResponse.json(
        { error: 'Only travellers can create trips' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = createTripSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.flatten() },
        { status: 400 }
      )
    }

    const { departDate, returnDate, ...rest } = validationResult.data

    const trip = await prisma.trip.create({
      data: {
        ...rest,
        departDate: new Date(departDate),
        returnDate: returnDate ? new Date(returnDate) : null,
        travellerId: session.user.id,
      },
      include: {
        traveller: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json({ trip }, { status: 201 })
  } catch (error) {
    console.error('Create trip error:', error)
    return NextResponse.json(
      { error: 'Failed to create trip' },
      { status: 500 }
    )
  }
}
