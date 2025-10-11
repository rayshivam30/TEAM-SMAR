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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, BarChart3, TrendingUp, Edit, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ServiceStat {
  id: string
  category: string
  metric: string
  value: number
  unit?: string
  lastUpdated: string
  panchayat: {
    id: string
    name: string
  }
}

interface Panchayat {
  id: string
  name: string
}

interface CreateStatData {
  category: string
  metric: string
  value: number
  unit?: string
  panchayatId: string
}

export default function AdminServiceStatsPage() {
  const [serviceStats, setServiceStats] = useState<Record<string, ServiceStat[]>>({})
  const [panchayats, setPanchayats] = useState<Panchayat[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedPanchayat, setSelectedPanchayat] = useState<string>("all")
  const [formData, setFormData] = useState<CreateStatData>({
    category: "",
    metric: "",
    value: 0,
    unit: "",
    panchayatId: "",
  })
  const { toast } = useToast()

  useEffect(() => {
    fetchPanchayats()
    fetchServiceStats()
  }, [selectedPanchayat])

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
    }
  }

  const fetchServiceStats = async () => {
    try {
      const url = selectedPanchayat === "all" 
        ? "/api/service-stats" 
        : `/api/service-stats?panchayatId=${selectedPanchayat}`
      
      const response = await fetch(url)
      if (!response.ok) throw new Error("Failed to fetch service stats")
      const data = await response.json()
      setServiceStats(data.serviceStats)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch service stats",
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
      const response = await fetch("/api/service-stats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || "Failed to create service stat")
      }

      await fetchServiceStats()
      setIsDialogOpen(false)
      setFormData({
        category: "",
        metric: "",
        value: 0,
        unit: "",
        panchayatId: "",
      })
      toast({
        title: "Success",
        description: "Service statistic created successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create service stat",
        variant: "destructive",
      })
    } finally {
      setCreating(false)
    }
  }

  const handleInputChange = (field: keyof CreateStatData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleDelete = async (statId: string) => {
    if (!confirm("Are you sure you want to delete this service statistic? This action cannot be undone.")) {
      return
    }

    try {
      const response = await fetch(`/api/service-stats/${statId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || "Failed to delete service stat")
      }

      await fetchServiceStats()
      toast({
        title: "Success",
        description: "Service statistic deleted successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete service stat",
        variant: "destructive",
      })
    }
  }

  const predefinedCategories = [
    "Water",
    "Sanitation", 
    "Health",
    "Education",
    "Infrastructure",
    "Agriculture",
    "Employment"
  ]

  const predefinedUnits = [
    "%",
    "km",
    "count",
    "liters",
    "hours",
    "days"
  ]

  if (loading) {
    return <div className="flex justify-center p-8">Loading service statistics...</div>
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6" />
            Service Statistics Management
          </h1>
          <p className="text-muted-foreground">
            Manage and track service statistics across all panchayats
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Statistic
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Add New Service Statistic</DialogTitle>
                <DialogDescription>
                  Create a new service statistic for a panchayat
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="panchayat">Panchayat *</Label>
                  <Select
                    value={formData.panchayatId}
                    onValueChange={(value) => handleInputChange("panchayatId", value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select panchayat" />
                    </SelectTrigger>
                    <SelectContent>
                      {panchayats.map((panchayat) => (
                        <SelectItem key={panchayat.id} value={panchayat.id}>
                          {panchayat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => handleInputChange("category", value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {predefinedCategories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="metric">Metric *</Label>
                  <Input
                    id="metric"
                    value={formData.metric}
                    onChange={(e) => handleInputChange("metric", e.target.value)}
                    placeholder="e.g., Household Water Connection Coverage"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="value">Value *</Label>
                    <Input
                      id="value"
                      type="number"
                      value={formData.value}
                      onChange={(e) => handleInputChange("value", parseFloat(e.target.value) || 0)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unit">Unit</Label>
                    <Select
                      value={formData.unit}
                      onValueChange={(value) => handleInputChange("unit", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        {predefinedUnits.map((unit) => (
                          <SelectItem key={unit} value={unit}>
                            {unit}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={creating}>
                  {creating ? "Creating..." : "Create Statistic"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-4">
        <Label htmlFor="panchayat-filter">Filter by Panchayat:</Label>
        <Select value={selectedPanchayat} onValueChange={setSelectedPanchayat}>
          <SelectTrigger className="w-[300px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Panchayats</SelectItem>
            {panchayats.map((panchayat) => (
              <SelectItem key={panchayat.id} value={panchayat.id}>
                {panchayat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {Object.keys(serviceStats).length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No service statistics found</p>
            <p className="text-sm text-muted-foreground">Create your first statistic to get started</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(serviceStats).map(([category, stats]) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  {category}
                </CardTitle>
                <CardDescription>
                  {stats.length} metric{stats.length !== 1 ? 's' : ''} in this category
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Metric</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Panchayat</TableHead>
                      <TableHead>Last Updated</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.map((stat) => (
                      <TableRow key={stat.id}>
                        <TableCell className="font-medium">{stat.metric}</TableCell>
                        <TableCell>
                          <span className="text-lg font-semibold">
                            {stat.value}
                            {stat.unit && <span className="text-sm text-muted-foreground ml-1">{stat.unit}</span>}
                          </span>
                        </TableCell>
                        <TableCell>{stat.panchayat.name}</TableCell>
                        <TableCell>
                          {new Date(stat.lastUpdated).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(stat.id)}
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}