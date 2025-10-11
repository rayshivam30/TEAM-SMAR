import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { UserRole } from "@prisma/client"

export async function GET(request: NextRequest) {
  try {
    // Ensure the user is an Admin
    const userRole = request.headers.get("x-user-role") as UserRole
    if (userRole !== UserRole.ADMIN) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Admin access required" } }, 
        { status: 403 }
      )
    }

    // Get all counts in a single transaction for consistency
    const [
      totalQueries, 
      pendingQueries, 
      totalComplaints, 
      activeUsers, 
      totalPanchayats
    ] = await prisma.$transaction([
      prisma.query.count(),
      prisma.query.count({ where: { status: "PENDING_REVIEW" } }),
      prisma.complaint.count(),
      prisma.user.count({ where: { role: { not: UserRole.ADMIN } } }),
      prisma.panchayat.count()
    ])

    // Format the response with proper typing
    const stats = {
      totalQueries,
      pendingQueries,
      totalComplaints,
      activeUsers,
      totalPanchayats,
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error("Admin stats fetch error:", error)
    return NextResponse.json(
      { 
        error: { 
          code: "INTERNAL_ERROR", 
          message: "Failed to fetch admin statistics" 
        } 
      }, 
      { status: 500 }
    )
  }
}
