import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { updateProductRequestSchema } from '@/lib/validations'

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/requests/[id] - Get a specific product request
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params

    const productRequest = await prisma.productRequest.findUnique({
      where: { id },
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        matches: {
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
          },
        },
      },
    })

    if (!productRequest) {
      return NextResponse.json(
        { error: 'Request not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ request: productRequest })
  } catch (error) {
    console.error('Get request error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch request' },
      { status: 500 }
    )
  }
}

// PATCH /api/requests/[id] - Update a product request (owner only)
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

    const existingRequest = await prisma.productRequest.findUnique({
      where: { id },
    })

    if (!existingRequest) {
      return NextResponse.json(
        { error: 'Request not found' },
        { status: 404 }
      )
    }

    if (existingRequest.buyerId !== session.user.id) {
      return NextResponse.json(
        { error: 'You can only edit your own requests' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = updateProductRequestSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.flatten() },
        { status: 400 }
      )
    }

    const { deadlineDate, productUrl, ...rest } = validationResult.data

    const updateData: Record<string, unknown> = { ...rest }
    if (deadlineDate !== undefined) {
      updateData.deadlineDate = deadlineDate ? new Date(deadlineDate) : null
    }
    if (productUrl !== undefined) {
      updateData.productUrl = productUrl || null
    }

    const productRequest = await prisma.productRequest.update({
      where: { id },
      data: updateData,
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json({ request: productRequest })
  } catch (error) {
    console.error('Update request error:', error)
    return NextResponse.json(
      { error: 'Failed to update request' },
      { status: 500 }
    )
  }
}

// DELETE /api/requests/[id] - Delete a product request (owner only)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession()
    const { id } = await params

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const existingRequest = await prisma.productRequest.findUnique({
      where: { id },
    })

    if (!existingRequest) {
      return NextResponse.json(
        { error: 'Request not found' },
        { status: 404 }
      )
    }

    if (existingRequest.buyerId !== session.user.id) {
      return NextResponse.json(
        { error: 'You can only delete your own requests' },
        { status: 403 }
      )
    }

    await prisma.productRequest.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Request deleted successfully' })
  } catch (error) {
    console.error('Delete request error:', error)
    return NextResponse.json(
      { error: 'Failed to delete request' },
      { status: 500 }
    )
  }
}
