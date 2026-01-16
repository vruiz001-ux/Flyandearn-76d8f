import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { updateTripSchema } from '@/lib/validations'

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/trips/[id] - Get a specific trip
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params

    const trip = await prisma.trip.findUnique({
      where: { id },
      include: {
        traveller: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        matches: {
          include: {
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
        },
      },
    })

    if (!trip) {
      return NextResponse.json(
        { error: 'Trip not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ trip })
  } catch (error) {
    console.error('Get trip error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch trip' },
      { status: 500 }
    )
  }
}

// PATCH /api/trips/[id] - Update a trip (owner only)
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

    const existingTrip = await prisma.trip.findUnique({
      where: { id },
    })

    if (!existingTrip) {
      return NextResponse.json(
        { error: 'Trip not found' },
        { status: 404 }
      )
    }

    if (existingTrip.travellerId !== session.user.id) {
      return NextResponse.json(
        { error: 'You can only edit your own trips' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = updateTripSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.flatten() },
        { status: 400 }
      )
    }

    const { departDate, returnDate, ...rest } = validationResult.data

    const updateData: Record<string, unknown> = { ...rest }
    if (departDate) updateData.departDate = new Date(departDate)
    if (returnDate !== undefined) {
      updateData.returnDate = returnDate ? new Date(returnDate) : null
    }

    const trip = await prisma.trip.update({
      where: { id },
      data: updateData,
      include: {
        traveller: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json({ trip })
  } catch (error) {
    console.error('Update trip error:', error)
    return NextResponse.json(
      { error: 'Failed to update trip' },
      { status: 500 }
    )
  }
}

// DELETE /api/trips/[id] - Delete a trip (owner only)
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

    const existingTrip = await prisma.trip.findUnique({
      where: { id },
    })

    if (!existingTrip) {
      return NextResponse.json(
        { error: 'Trip not found' },
        { status: 404 }
      )
    }

    if (existingTrip.travellerId !== session.user.id) {
      return NextResponse.json(
        { error: 'You can only delete your own trips' },
        { status: 403 }
      )
    }

    await prisma.trip.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Trip deleted successfully' })
  } catch (error) {
    console.error('Delete trip error:', error)
    return NextResponse.json(
      { error: 'Failed to delete trip' },
      { status: 500 }
    )
  }
}
