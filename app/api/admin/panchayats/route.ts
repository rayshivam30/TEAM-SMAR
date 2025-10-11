import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { UserRole } from "@prisma/client"
import { getAuthUserFromRequest, hashPassword } from "@/lib/auth"
import { createPanchayatSchema } from "@/lib/validations"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUserFromRequest(request)
    if (!user || user.role !== UserRole.ADMIN) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const panchayats = await prisma.panchayat.findMany({
      select: {
        id: true,
        name: true,
        district: true,
        state: true,
        pincode: true,
        email: true,
        contactEmail: true,
        contactPhone: true,
        createdAt: true,
        _count: {
          select: { users: true },
        },
      },
      orderBy: { name: "asc" },
    })

    return NextResponse.json({ panchayats })
  } catch (error) {
    console.error("Failed to fetch panchayats:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUserFromRequest(request)
    if (!user || user.role !== UserRole.ADMIN) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const validatedData = createPanchayatSchema.parse(body)

    // Check if panchayat with this email already exists
    const existingPanchayat = await prisma.panchayat.findUnique({
      where: { email: validatedData.email },
    })

    if (existingPanchayat) {
      return NextResponse.json(
        { error: "Panchayat with this email already exists" },
        { status: 400 }
      )
    }

    // Hash the password
    const hashedPassword = await hashPassword(validatedData.password)

    // Create the panchayat
    const panchayat = await prisma.panchayat.create({
      data: {
        ...validatedData,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        district: true,
        state: true,
        pincode: true,
        email: true,
        contactEmail: true,
        contactPhone: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ panchayat }, { status: 201 })
  } catch (error) {
    console.error("Failed to create panchayat:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}