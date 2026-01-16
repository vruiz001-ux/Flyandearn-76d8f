import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { createProductRequestSchema } from '@/lib/validations'

// GET /api/requests - List product requests (with optional filters)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const deliveryCity = searchParams.get('deliveryCity')
    const buyerId = searchParams.get('buyerId')
    const storeCountry = searchParams.get('storeCountry')

    const where: Record<string, unknown> = {}

    if (deliveryCity) {
      where.deliveryCity = {
        contains: deliveryCity,
        mode: 'insensitive',
      }
    }

    if (storeCountry) {
      where.storeCountry = {
        contains: storeCountry,
        mode: 'insensitive',
      }
    }

    if (buyerId) {
      where.buyerId = buyerId
    }

    const requests = await prisma.productRequest.findMany({
      where,
      include: {
        buyer: {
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
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ requests })
  } catch (error) {
    console.error('Get requests error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch requests' },
      { status: 500 }
    )
  }
}

// POST /api/requests - Create a new product request (buyer only)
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
        { error: 'Only buyers can create product requests' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = createProductRequestSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.flatten() },
        { status: 400 }
      )
    }

    const { deadlineDate, productUrl, ...rest } = validationResult.data

    const productRequest = await prisma.productRequest.create({
      data: {
        ...rest,
        productUrl: productUrl || null,
        deadlineDate: deadlineDate ? new Date(deadlineDate) : null,
        buyerId: session.user.id,
      },
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json({ request: productRequest }, { status: 201 })
  } catch (error) {
    console.error('Create request error:', error)
    return NextResponse.json(
      { error: 'Failed to create request' },
      { status: 500 }
    )
  }
}
