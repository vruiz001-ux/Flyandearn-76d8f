import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { updateMatchStatusSchema } from '@/lib/validations'

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/matches/[id] - Get a specific match
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession()
    const { id } = await params

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        trip: {
          include: {
            traveller: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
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
                phone: true,
              },
            },
          },
        },
        messages: {
          include: {
            sender: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    })

    if (!match) {
      return NextResponse.json(
        { error: 'Match not found' },
        { status: 404 }
      )
    }

    // Check if user is a participant
    const isTraveller = match.trip.traveller.id === session.user.id
    const isBuyer = match.productRequest.buyer.id === session.user.id

    if (!isTraveller && !isBuyer) {
      return NextResponse.json(
        { error: 'You are not a participant in this match' },
        { status: 403 }
      )
    }

    return NextResponse.json({ match })
  } catch (error) {
    console.error('Get match error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch match' },
      { status: 500 }
    )
  }
}

// PATCH /api/matches/[id] - Update match status (traveller only for accept/decline, both for cancel)
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession()
    const { id } = await params

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        trip: true,
        productRequest: true,
      },
    })

    if (!match) {
      return NextResponse.json(
        { error: 'Match not found' },
        { status: 404 }
      )
    }

    const isTraveller = match.trip.travellerId === session.user.id
    const isBuyer = match.productRequest.buyerId === session.user.id

    if (!isTraveller && !isBuyer) {
      return NextResponse.json(
        { error: 'You are not a participant in this match' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = updateMatchStatusSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.flatten() },
        { status: 400 }
      )
    }

    const { status } = validationResult.data

    // Only traveller can accept or decline
    if ((status === 'ACCEPTED' || status === 'DECLINED') && !isTraveller) {
      return NextResponse.json(
        { error: 'Only the traveller can accept or decline a match' },
        { status: 403 }
      )
    }

    // Both can cancel, but only if pending
    if (status === 'CANCELLED' && match.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Can only cancel pending matches' },
        { status: 400 }
      )
    }

    // Can't change status of already resolved matches
    if (match.status !== 'PENDING' && status !== 'CANCELLED') {
      return NextResponse.json(
        { error: 'This match has already been resolved' },
        { status: 400 }
      )
    }

    const updatedMatch = await prisma.match.update({
      where: { id },
      data: { status },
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

    return NextResponse.json({ match: updatedMatch })
  } catch (error) {
    console.error('Update match error:', error)
    return NextResponse.json(
      { error: 'Failed to update match' },
      { status: 500 }
    )
  }
}
