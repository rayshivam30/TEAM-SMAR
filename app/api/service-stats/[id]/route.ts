import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { UserRole } from "@prisma/client"
import { getAuthUserFromRequest } from "@/lib/auth"

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthUserFromRequest(request)

    // Temporarily allow both ADMIN and PANCHAYAT users to delete for testing
    if (!user || (user.role !== UserRole.ADMIN && user.role !== UserRole.PANCHAYAT)) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Only admins and panchayats can delete service stats" } },
        { status: 403 },
      )
    }

    const { id: statId } = await params

    if (!statId) {
      return NextResponse.json(
        { error: { code: "BAD_REQUEST", message: "Service stat ID is required" } },
        { status: 400 }
      )
    }

    // Check if stat exists
    const existingStat = await prisma.serviceStat.findUnique({
      where: { id: statId },
    })

    if (!existingStat) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Service stat not found" } },
        { status: 404 }
      )
    }

    // Delete the stat
    await prisma.serviceStat.delete({
      where: { id: statId },
    })

    return NextResponse.json({ message: "Service stat deleted successfully" })
  } catch (error) {
    console.error("Service stat deletion error:", error)
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "An error occurred while deleting service stat" } },
      { status: 500 },
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthUserFromRequest(request)
    if (!user || (user.role !== UserRole.PANCHAYAT && user.role !== UserRole.ADMIN)) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Only panchayat users and admins can update service stats" } },
        { status: 403 },
      )
    }

    const statId = await params.id
    const body = await request.json()
    const { value, unit } = body

    if (!statId) {
      return NextResponse.json(
        { error: { code: "BAD_REQUEST", message: "Service stat ID is required" } },
        { status: 400 }
      )
    }

    // Check if stat exists
    const existingStat = await prisma.serviceStat.findUnique({
      where: { id: statId },
    })

    if (!existingStat) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Service stat not found" } },
        { status: 404 }
      )
    }

    // Update the stat
    const updatedStat = await prisma.serviceStat.update({
      where: { id: statId },
      data: {
        value: value !== undefined ? value : existingStat.value,
        unit: unit !== undefined ? unit : existingStat.unit,
        lastUpdated: new Date(),
      },
      include: {
        panchayat: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json({ serviceStat: updatedStat })
  } catch (error) {
    console.error("Service stat update error:", error)
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "An error occurred while updating service stat" } },
      { status: 500 },
    )
  }
}