import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { sendMessageSchema } from '@/lib/validations'

// GET /api/messages?matchId=xxx - Get messages for a match
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const matchId = searchParams.get('matchId')

    if (!matchId) {
      return NextResponse.json(
        { error: 'matchId is required' },
        { status: 400 }
      )
    }

    // Verify the user is a participant in this match
    const match = await prisma.match.findUnique({
      where: { id: matchId },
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

    const messages = await prisma.message.findMany({
      where: { matchId },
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
    })

    return NextResponse.json({ messages })
  } catch (error) {
    console.error('Get messages error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch messages' },
      { status: 500 }
    )
  }
}

// POST /api/messages - Send a message
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validationResult = sendMessageSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.flatten() },
        { status: 400 }
      )
    }

    const { matchId, body: messageBody } = validationResult.data

    // Verify the user is a participant in this match
    const match = await prisma.match.findUnique({
      where: { id: matchId },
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

    const message = await prisma.message.create({
      data: {
        matchId,
        senderId: session.user.id,
        body: messageBody,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json({ message }, { status: 201 })
  } catch (error) {
    console.error('Send message error:', error)
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    )
  }
}
