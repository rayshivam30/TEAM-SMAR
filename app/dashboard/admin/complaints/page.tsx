import { Suspense } from "react"
import { headers } from "next/headers"
import { ComplaintsTable } from "@/components/admin/complaints-table"
import { Complaint } from "@/types/complaint" // Importing the Complaint type from the types directory

// This function fetches data on the server
async function getDirectComplaints(): Promise<Complaint[]> {
  // Construct the full URL for server-side fetching
  const host = (await headers()).get("host")
  const protocol = process.env.NODE_ENV === "development" ? "http" : "https"
  const url = `${protocol}://${host}/api/admin/complaints`

  const response = await fetch(url, {
    headers: new Headers(await headers()), // Forward headers for authentication
    cache: "no-store", // Ensure fresh data on every request
  })

  if (!response.ok) {
    console.error("Failed to fetch complaints:", await response.text())
    return []
  }

  return response.json()
}

export default async function AdminComplaintsPage() {
  const complaints = await getDirectComplaints()

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Complaints Management</h2>
      </div>

      <Suspense fallback={<div>Loading complaints...</div>}>
        <ComplaintsTable initialComplaints={complaints} />
      </Suspense>
    </div>
  )
}