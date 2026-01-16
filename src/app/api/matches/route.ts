import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { createMatchSchema } from '@/lib/validations'

// GET /api/matches - List matches for the current user
export async function GET() {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const userId = session.user.id
    const role = session.user.role

    // Get matches where the user is either the traveller or the buyer
    const matches = await prisma.match.findMany({
      where: role === 'TRAVELLER'
        ? {
            trip: {
              travellerId: userId,
            },
          }
        : {
            productRequest: {
              buyerId: userId,
            },
          },
      include: {
        trip: {
          include: {
            traveller: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        productRequest: {
          include: {
            buyer: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        _count: {
          select: {
            messages: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    })

    return NextResponse.json({ matches })
  } catch (error) {
    console.error('Get matches error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch matches' },
      { status: 500 }
    )
  }
}

// POST /api/matches - Create a new match (buyer only)
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    if (session.user.role !== 'BUYER') {
      return NextResponse.json(
        { error: 'Only buyers can create match requests' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = createMatchSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.flatten() },
        { status: 400 }
      )
    }

    const { tripId, productRequestId } = validationResult.data

    // Verify the product request belongs to the current user
    const productRequest = await prisma.productRequest.findUnique({
      where: { id: productRequestId },
    })

    if (!productRequest) {
      return NextResponse.json(
        { error: 'Product request not found' },
        { status: 404 }
      )
    }

    if (productRequest.buyerId !== session.user.id) {
      return NextResponse.json(
        { error: 'You can only create matches for your own requests' },
        { status: 403 }
      )
    }

    // Verify the trip exists
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
    })

    if (!trip) {
      return NextResponse.json(
        { error: 'Trip not found' },
        { status: 404 }
      )
    }

    // Check if match already exists
    const existingMatch = await prisma.match.findUnique({
      where: {
        tripId_productRequestId: {
          tripId,
          productRequestId,
        },
      },
    })

    if (existingMatch) {
      return NextResponse.json(
        { error: 'A match already exists between this trip and request' },
        { status: 409 }
      )
    }

    // Create the match
    const match = await prisma.match.create({
      data: {
        tripId,
        productRequestId,
        status: 'PENDING',
      },
      include: {
        trip: {
          include: {
            traveller: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        productRequest: {
          include: {
            buyer: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    })

    return NextResponse.json({ match }, { status: 201 })
  } catch (error) {
    console.error('Create match error:', error)
    return NextResponse.json(
      { error: 'Failed to create match' },
      { status: 500 }
    )
  }
}
