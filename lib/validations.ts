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

export const createQuerySchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters long."),
  description: z.string().min(10, "Description must be at least 10 characters"),

  panchayatId: z.string().min(1, "Please select a Panchayat from the list."),
  
  wardNumber: z.number().int().min(1, "Ward number must be a positive integer"),
  
  departmentId: z.string().min(1, "Please select a department"),
  officeId: z.string().nullable().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  attachments: z
    .array(
      z.object({
        filename: z.string(),
        url: z.string().url(),
        size: z.number(),
        type: z.string(),
      })
    )
    .optional(),
});

export const updateQuerySchema = z.object({
  status: z.nativeEnum(QueryStatus).optional(),
  budgetIssued: z.number().positive().optional(),
  budgetSpent: z.number().min(0).optional(),
  officialIncharge: z.string().optional(),
  teamAssigned: z.string().optional(),
  estimatedStart: z.string().datetime().optional(),
  estimatedEnd: z.string().datetime().optional(),
})

export const queryUpdateSchema = z.object({
  status: z.nativeEnum(QueryStatus).optional(),
  note: z.string().optional(),
  budgetSpentDelta: z.number().optional(),
  attachments: z.array(z.string()).default([]),
})

// Complaint schemas
export const createComplaintSchema = z.object({
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  attachments: z.array(z.string()).default([]),
  queryId: z.string().optional(),
})

export const updateComplaintSchema = z.object({
  status: z.nativeEnum(ComplaintStatus),
  resolution: z.string().optional(),
})

export const complaintUpdateSchema = z.object({
  status: z.nativeEnum(ComplaintStatus),
  resolutionNote: z.string().optional(),
})
// User creation schema (for admin)
export const createUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole),
  panchayatId: z.string().optional(),
})

// User update schema
export const updateUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  email: z.string().email("Invalid email address").optional(),
  phone: z.string().optional(),
  panchayatId: z.string().min(1, "Please select a Panchayat").optional(),
  wardNumber: z.number().int().min(1, "Ward number must be a positive integer").optional(),
})

// Service stat schema
export const serviceStatSchema = z.object({
  category: z.string().min(2, "Category is required"),
  metric: z.string().min(2, "Metric is required"),
  value: z.number().min(0, "Value must be non-negative"),
  unit: z.string().optional(),
})