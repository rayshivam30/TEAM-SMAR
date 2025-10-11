import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyRefreshToken, setAuthCookies } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const refreshToken = cookieStore.get("refresh-token")?.value

    if (!refreshToken) {
      return NextResponse.json(
        { error: { code: "NO_REFRESH_TOKEN", message: "No refresh token provided" } },
        { status: 401 },
      )
    }

    // Verify refresh token
    const payload = await verifyRefreshToken(refreshToken)

    // Check if this is a panchayat login
    if (payload.isPanchayatLogin) {
      // Get updated panchayat data
      const panchayat = await prisma.panchayat.findUnique({
        where: { id: payload.userId },
      })

      if (!panchayat || !panchayat.email) {
        return NextResponse.json({ error: { code: "PANCHAYAT_NOT_FOUND", message: "Panchayat not found" } }, { status: 401 })
      }

      // Set new auth cookies for panchayat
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
    } else {
      // Get updated user data
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        include: { panchayat: true },
      })

      if (!user) {
        return NextResponse.json({ error: { code: "USER_NOT_FOUND", message: "User not found" } }, { status: 401 })
      }

      // Set new auth cookies for user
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
  } catch (error) {
    console.error("Token refresh error:", error)
    return NextResponse.json(
      { error: { code: "INVALID_REFRESH_TOKEN", message: "Invalid refresh token" } },
      { status: 401 },
    )
  }
}
