import { z } from "zod"
import { UserRole, QueryStatus, ComplaintStatus } from "@prisma/client"

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().optional(),
  panchayatId: z.string().min(1, "Please select a Panchayat"),
  wardNumber: z.number().int().min(1, "Ward number must be a positive integer"),
})

