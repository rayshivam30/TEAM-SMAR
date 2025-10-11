
import { Suspense } from "react"
import { headers } from "next/headers" 
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Bell, Users, FileText, Building2, AlertTriangle } from "lucide-react"

// This function now fetches real data
async function getAdminStats() {
  const headerList = await headers()
  const host = headerList.get("host") || 'localhost:3000'
  const protocol = process.env.NODE_ENV === "development" ? "http" : "https"
  
  const response = await fetch(`${protocol}://${host}/api/admin/stats`, {
    headers: {
      'x-user-role': 'ADMIN',
      'cookie': headerList.get('cookie') || ''
    },
    cache: 'no-store' // Ensure we get fresh data
  })

  if (!response.ok) {
    console.error("Failed to fetch admin stats")
    return {
      totalQueries: 0,
      pendingQueries: 0,
      totalComplaints: 0,
      activeUsers: 0,
      totalPanchayats: 0,
    }
  }

  return response.json()
}

function AdminStatsCards({ stats }: { stats: any }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Queries</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalQueries}</div>
          <p className="text-xs text-muted-foreground">{stats.pendingQueries} pending review</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Users</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.activeUsers}</div>
          <p className="text-xs text-muted-foreground">Across {stats.totalPanchayats} panchayats</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Complaints</CardTitle>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalComplaints}</div>
          <p className="text-xs text-muted-foreground">Direct to admin</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Panchayats</CardTitle>
          <Building2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalPanchayats}</div>
          <p className="text-xs text-muted-foreground">Active jurisdictions</p>
        </CardContent>
      </Card>
    </div>
  )
}




export default async function AdminDashboard() {
  const stats = await getAdminStats()

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Admin Dashboard</h2>
        <div className="w-full sm:w-auto">
          <Link href="/dashboard/admin/panchayats">
            <Button className="w-full sm:w-auto">Manage Panchayats</Button>
          </Link>
        </div>
      </div>

      <Suspense fallback={<div>Loading stats...</div>}>
        <AdminStatsCards stats={stats} />
      </Suspense>

      <div className="grid gap-4 md:gap-6 lg:grid-cols-7">
        
        <Card className="lg:col-span-3 order-1 lg:order-2">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start bg-transparent min-h-10" variant="outline" asChild>
              <Link href="/dashboard/admin/users">
                <Users className="mr-2 h-4 w-4" />
                Manage Users
              </Link>
            </Button>
            <Button className="w-full justify-start bg-transparent min-h-10" variant="outline" asChild>
              <Link href="/dashboard/admin/queries">
                <FileText className="mr-2 h-4 w-4" />
                View All Queries
              </Link>
            </Button>
            <Button className="w-full justify-start bg-transparent min-h-10" variant="outline" asChild>
              <Link href="/dashboard/admin/complaints">
                <AlertTriangle className="mr-2 h-4 w-4" />
                Handle Complaints
              </Link>
            </Button>
            <Button className="w-full justify-start bg-transparent min-h-10" variant="outline" asChild>
              <Link href="/dashboard/admin/panchayats">
                <Building2 className="mr-2 h-4 w-4" />
                Manage Panchayats
              </Link>
            </Button>
            <Button className="w-full justify-start bg-transparent min-h-10" variant="outline" asChild>
              <Link href="/dashboard/admin/ngos">
                <Building2 className="mr-2 h-4 w-4" />
                Manage NGOs
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}