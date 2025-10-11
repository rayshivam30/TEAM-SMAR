"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Users, MapPin, Mail, Phone } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Panchayat {
  id: string
  name: string
  district: string
  state: string
  pincode: string
  email: string
  contactEmail?: string
  contactPhone?: string
  createdAt: string
  _count: {
    users: number
  }
}

interface CreatePanchayatData {
  name: string
  district: string
  state: string
  pincode: string
  email: string
  password: string
  contactEmail?: string
  contactPhone?: string
}

export function PanchayatsTable() {
  const [panchayats, setPanchayats] = useState<Panchayat[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState<CreatePanchayatData>({
    name: "",
    district: "",
    state: "",
    pincode: "",
    email: "",
    password: "",
    contactEmail: "",
    contactPhone: "",
  })
  const { toast } = useToast()

  useEffect(() => {
    fetchPanchayats()
  }, [])

  const fetchPanchayats = async () => {
    try {
      const response = await fetch("/api/admin/panchayats")
      if (!response.ok) throw new Error("Failed to fetch panchayats")
      const data = await response.json()
      setPanchayats(data.panchayats)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch panchayats",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)

    try {
      const response = await fetch("/api/admin/panchayats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to create panchayat")
      }

      const data = await response.json()
      setPanchayats([...panchayats, { ...data.panchayat, _count: { users: 0 } }])
      setIsDialogOpen(false)
      setFormData({
        name: "",
        district: "",
        state: "",
        pincode: "",
        email: "",
        password: "",
        contactEmail: "",
        contactPhone: "",
      })
      toast({
        title: "Success",
        description: "Panchayat created successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create panchayat",
        variant: "destructive",
      })
    } finally {
      setCreating(false)
    }
  }

  const handleInputChange = (field: keyof CreatePanchayatData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  if (loading) {
    return <div className="flex justify-center p-8">Loading panchayats...</div>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Panchayats Management</CardTitle>
            <CardDescription>
              Manage panchayats and their login credentials
            </CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Panchayat
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>Create New Panchayat</DialogTitle>
                  <DialogDescription>
                    Create a new panchayat with login credentials
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Panchayat Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleInputChange("name", e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="district">District *</Label>
                      <Input
                        id="district"
                        value={formData.district}
                        onChange={(e) => handleInputChange("district", e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="state">State *</Label>
                      <Input
                        id="state"
                        value={formData.state}
                        onChange={(e) => handleInputChange("state", e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pincode">Pincode *</Label>
                      <Input
                        id="pincode"
                        value={formData.pincode}
                        onChange={(e) => handleInputChange("pincode", e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Login Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Login Password *</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => handleInputChange("password", e.target.value)}
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="contactEmail">Contact Email</Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        value={formData.contactEmail}
                        onChange={(e) => handleInputChange("contactEmail", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contactPhone">Contact Phone</Label>
                      <Input
                        id="contactPhone"
                        value={formData.contactPhone}
                        onChange={(e) => handleInputChange("contactPhone", e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={creating}>
                    {creating ? "Creating..." : "Create Panchayat"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Login Email</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Users</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {panchayats.map((panchayat) => (
              <TableRow key={panchayat.id}>
                <TableCell className="font-medium">{panchayat.name}</TableCell>
                <TableCell>
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{panchayat.district}, {panchayat.state}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    PIN: {panchayat.pincode}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-1">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{panchayat.email}</span>
                  </div>
                </TableCell>
                <TableCell>
                  {panchayat.contactEmail && (
                    <div className="flex items-center space-x-1 text-sm">
                      <Mail className="h-3 w-3 text-muted-foreground" />
                      <span>{panchayat.contactEmail}</span>
                    </div>
                  )}
                  {panchayat.contactPhone && (
                    <div className="flex items-center space-x-1 text-sm">
                      <Phone className="h-3 w-3 text-muted-foreground" />
                      <span>{panchayat.contactPhone}</span>
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-1">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>{panchayat._count.users}</span>
                  </div>
                </TableCell>
                <TableCell>
                  {new Date(panchayat.createdAt).toLocaleDateString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {panchayats.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No panchayats found. Create your first panchayat to get started.
          </div>
        )}
      </CardContent>
    </Card>
  )
}