"use client"

import * as React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  AlertCircle, Loader2, Mail, Lock, Eye, EyeOff, 
  LogIn, ArrowRight, CheckCircle2, User, UserPlus, ArrowLeft
} from "lucide-react"


const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  rememberMe: z.boolean().optional(),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  })

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsLoading(true)
      setError(null)
      
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      const responseData = await response.json()

      if (!response.ok) {
        throw new Error(responseData.message || "Login failed")
      }

      setSuccess("Login successful! Redirecting to your dashboard...")
      
      // Redirect based on user role
      const redirectPath = responseData.user.role === "VOTER"
        ? "/dashboard/voter"
        : responseData.user.role === "PANCHAYAT"
          ? "/dashboard/panchayat"
          : "/dashboard/admin"
      
      // Short delay for better UX
      setTimeout(() => {
        router.push(redirectPath)
        router.refresh()
      }, 1000)
      
    } catch (err) {
      console.error("Login error:", err)
      setError(err instanceof Error ? err.message : "Failed to login. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  return (
    <Card className="w-full max-w-xl mx-auto shadow-lg border-border/60 overflow-hidden relative">
      <Button 
        variant="ghost" 
        size="sm" 
        className="absolute top-4 left-4"
        onClick={() => router.push('/')}
      >
        <ArrowLeft className="h-4 w-4 mr-1" /> Back
      </Button>
      <CardHeader className="space-y-1 bg-muted/30 border-b border-border/60 pt-12">
        <div className="flex items-center justify-center mb-2">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <LogIn className="h-5 w-5 text-primary" />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold text-center">Welcome Back</CardTitle>
        <CardDescription className="text-center">
          Sign in to your account to continue
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-6">
        {error && (
          <Alert variant="destructive" className="mb-4 animate-in fade-in-50">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {success && (
          <Alert className="mb-4 bg-green-50 text-green-800 border-green-200 animate-in fade-in-50">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertTitle>Success</AlertTitle>
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}
        
        <div className="mb-6">
          <div className="flex items-center justify-center space-x-2 p-2 bg-primary/5 rounded-md">
            <Mail className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Email Login</span>
          </div>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    className={`pl-10 ${errors.email ? 'border-red-300 focus-visible:ring-red-200' : ''}`}
                    {...register("email")}
                    disabled={isLoading}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium">
                    Password
                  </Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className={`pl-10 ${errors.password ? 'border-red-300 focus-visible:ring-red-200' : ''}`}
                    {...register("password")}
                    disabled={isLoading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={togglePasswordVisibility}
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
                {errors.password && (
                  <p className="text-sm text-red-500 mt-1">{errors.password.message}</p>
                )}
              </div>
              
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
        </form>
      </CardContent>
      
      <CardFooter className="flex flex-col space-y-4 bg-muted/30 border-t border-border/60 p-6">
        <div className="w-full text-sm">
          <div className="p-3 bg-background rounded-md border border-border/60">
            <p className="font-medium mb-2 text-sm">Test Login Credentials:</p>
            <div className="space-y-2 text-xs">
              <div>
                <span className="font-medium">Admin:</span>
                <p>Email: admin@reyog.gov.in</p>
                <p>Password: password123</p>
              </div>
              <div>
                <span className="font-medium">Panchayat Logins:</span>
                <p>• indore.staff@reyog.gov.in</p>
                <p>• bhopal.staff@reyog.gov.in</p>
                <p>• jabalpur.staff@reyog.gov.in</p>
                <p>• gwalior.staff@reyog.gov.in</p>
                <p>• ujjain.staff@reyog.gov.in</p>
                <p>Password: password123</p>
              </div>
              <p className="text-muted-foreground text-xs mt-2">Note: Panchayat accounts can only be created by admin. Admin credentials are provided by the developer.</p>
            </div>
          </div>
        </div>

        <div className="text-center text-sm">
          <span className="text-muted-foreground">Don't have an account?</span>{" "}
          <Link href="/auth/register" className="text-primary font-medium hover:underline">
            Create an account(Voter Only)
          </Link>
        </div>
      </CardFooter>
    </Card>
  )
}
