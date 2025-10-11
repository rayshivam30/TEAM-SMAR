import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyPassword, setAuthCookies } from "@/lib/auth"
import { loginSchema } from "@/lib/validations"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = loginSchema.parse(body)

    // First, try to find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: { panchayat: true },
    })

    if (user) {
      // Check if user is banned
      if (user.status === "BANNED") {
        return NextResponse.json(
          { error: { code: "ACCOUNT_BANNED", message: "Your account has been banned due to some reason" } },
          { status: 403 },
        )
      }

      // Verify password
      const isValidPassword = await verifyPassword(password, user.password)
      if (!isValidPassword) {
        return NextResponse.json(
          { error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" } },
          { status: 401 },
        )
      }

      // Set auth cookies for user
      await setAuthCookies({
        userId: user.id,
        email: user.email,
        role: user.role,
        panchayatId: user.panchayatId || undefined,
        isPanchayatLogin: false,
      })

      return NextResponse.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          phone: user.phone || undefined,
          panchayat: user.panchayat,
          wardNumber: user.wardNumber || undefined,
        },
      })
    }

    // If no user found, try to find panchayat by email
    const panchayat = await prisma.panchayat.findUnique({
      where: { 
        email: email,
      },
    })

    if (!panchayat || !panchayat.password || !panchayat.email) {
      return NextResponse.json(
        { error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" } },
        { status: 401 },
      )
    }

    // Verify panchayat password
    const isValidPassword = await verifyPassword(password, panchayat.password)
    if (!isValidPassword) {
      return NextResponse.json(
        { error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" } },
        { status: 401 },
      )
    }

    // Set auth cookies for panchayat (treat as PANCHAYAT role)
    await setAuthCookies({
      userId: panchayat.id,
      email: panchayat.email,
      role: "PANCHAYAT",
      panchayatId: panchayat.id,
      isPanchayatLogin: true,
    })

    return NextResponse.json({
      user: {
        id: panchayat.id,
        email: panchayat.email,
        name: panchayat.name,
        role: "PANCHAYAT",
        panchayat: {
          id: panchayat.id,
          name: panchayat.name,
          district: panchayat.district,
          state: panchayat.state,
        },
        isPanchayatLogin: true,
      },
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "An error occurred during login" } },
      { status: 500 },
    )
  }
}
