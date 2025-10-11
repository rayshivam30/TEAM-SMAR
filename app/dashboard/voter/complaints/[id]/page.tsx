import { notFound, redirect } from "next/navigation"
import { getAuthUser } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { ArrowLeft, Calendar, Mail, MapPin, User as UserIcon, FileText, Building, Phone, MessageSquare } from "lucide-react"
import Link from "next/link"

type PageProps = {
  params: { id: string }
  searchParams: { showQuery?: string }
}

export default async function ComplaintDetailsPage({ params, searchParams }: PageProps) {
  const authUser = await getAuthUser()
  const complaintId = params.id
  
  if (!authUser) {
    redirect("/auth/login")
  }

  try {
    // Fetch the specific complaint with related query details
    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            panchayat: {
              select: {
                id: true,
                name: true,
                district: true,
                state: true
              }
            }
          }
        },
        query: {
          select: {
            id: true,
            title: true,
            description: true,
            status: true,
            createdAt: true,
            updatedAt: true,
            latitude: true,
            longitude: true,
            budgetIssued: true,
            budgetSpent: true,
            officialIncharge: true,
            teamAssigned: true,
            estimatedStart: true,
            estimatedEnd: true,
            acceptedAt: true,
            resolvedAt: true,
            closedAt: true,
            wardNumber: true,
            attachments: {
              select: {
                id: true,
                url: true,
                filename: true,
                type: true,
                size: true
              }
            },
            department: {
              select: {
                id: true,
                name: true,
                description: true
              }
            },
            panchayat: {
              select: {
                id: true,
                name: true,
                district: true,
                state: true,
                contactEmail: true,
                contactPhone: true
              }
            },
            office: {
              select: {
                id: true,
                name: true,
                address: true,
                contactPhone: true,
                contactEmail: true,
                workingHours: true
              }
            },
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                panchayat: {
                  select: {
                    id: true,
                    name: true,
                    district: true,
                    state: true
                  }
                }
              }
            },
            updates: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    role: true
                  }
                }
              },
              orderBy: {
                createdAt: 'desc'
              }
            },
            comments: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    role: true
                  }
                }
              },
              orderBy: {
                createdAt: 'desc'
              }
            }
          }
        }
      }
    })

    if (!complaint) {
      notFound()
    }

    // Check if the current user is the owner of the complaint
    if (complaint.userId !== authUser.userId) {
      notFound()
    }

    return (
      <div className="container mx-auto p-4 md:p-8 max-w-4xl">
        <div className="mb-6">
          <Link href="/dashboard/voter/complaints" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Complaints
          </Link>
        </div>

        <Card className="mb-6">
          <CardHeader className="pb-4">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl font-bold">{complaint.subject}</CardTitle>
                <div className="flex items-center text-sm text-muted-foreground mt-1">
                  <span className="mr-2">Complaint ID: {complaint.id}</span>
                  <Badge variant="outline" className="text-xs">
                    {complaint.status}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center text-sm text-muted-foreground mt-2">
              <Calendar className="mr-1 h-4 w-4" />
              Created on {format(new Date(complaint.createdAt), 'MMMM d, yyyy')}
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-line dark:text-gray-200">{complaint.description}</p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground flex items-center">
                  <UserIcon className="mr-2 h-4 w-4" />
                  Submitted By
                </h3>
                <div className="pl-6">
                  <p className="font-medium">{complaint.user.name}</p>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Mail className="mr-1 h-4 w-4" />
                    {complaint.user.email}
                  </div>
                  {complaint.user.phone && (
                    <div className="flex items-center text-sm text-muted-foreground">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                      </svg>
                      {complaint.user.phone}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {complaint.attachments && complaint.attachments.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Attachments</h3>
                <div className="flex flex-wrap gap-2">
                  {complaint.attachments.map((attachment, index) => (
                    <a
                      key={index}
                      href={attachment}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline flex items-center"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                        <polyline points="7 10 12 15 17 10"></polyline>
                        <line x1="12" y1="15" x2="12" y2="3"></line>
                      </svg>
                      Attachment {index + 1}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Show related query details if showQuery parameter is present and query exists */}
        {searchParams.showQuery === 'true' && complaint.query && (
          <Card className="mt-6 border-l-4 border-l-blue-500">
            <CardHeader className="bg-blue-50">
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <FileText className="h-5 w-5" />
                Related Query Details
              </CardTitle>
              <CardDescription className="text-blue-700">
                This complaint is related to the following query
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Query Basic Information */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{complaint.query.title}</h3>
                  <p className="text-gray-700 whitespace-pre-line mt-2">{complaint.query.description}</p>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <Badge className={`${
                    complaint.query.status === 'RESOLVED' ? 'bg-green-100 text-green-800' :
                    complaint.query.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-800' :
                    complaint.query.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-800' :
                    complaint.query.status === 'DECLINED' ? 'bg-red-100 text-red-800' :
                    complaint.query.status === 'CLOSED' ? 'bg-gray-100 text-gray-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {complaint.query.status.replace('_', ' ')}
                  </Badge>
                  {complaint.query.department && (
                    <Badge variant="outline">{complaint.query.department.name}</Badge>
                  )}
                  {complaint.query.wardNumber && (
                    <Badge variant="secondary">Ward {complaint.query.wardNumber}</Badge>
                  )}
                </div>
              </div>

              {/* Query Timeline and Progress */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Timeline & Progress
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-600">Submitted:</span>
                    <span className="ml-2">{format(new Date(complaint.query.createdAt), 'MMM d, yyyy')}</span>
                  </div>
                  {complaint.query.acceptedAt && (
                    <div>
                      <span className="font-medium text-gray-600">Accepted:</span>
                      <span className="ml-2">{format(new Date(complaint.query.acceptedAt), 'MMM d, yyyy')}</span>
                    </div>
                  )}
                  {complaint.query.resolvedAt && (
                    <div>
                      <span className="font-medium text-gray-600">Resolved:</span>
                      <span className="ml-2">{format(new Date(complaint.query.resolvedAt), 'MMM d, yyyy')}</span>
                    </div>
                  )}
                  {complaint.query.estimatedEnd && (
                    <div>
                      <span className="font-medium text-gray-600">Estimated End:</span>
                      <span className="ml-2">{format(new Date(complaint.query.estimatedEnd), 'MMM d, yyyy')}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Budget Information */}
              {(complaint.query.budgetIssued || complaint.query.budgetSpent) && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Budget Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {complaint.query.budgetIssued && (
                      <div className="p-3 bg-green-50 rounded-lg">
                        <span className="font-medium text-green-800">Budget Issued:</span>
                        <span className="ml-2 text-green-700">₹{complaint.query.budgetIssued.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <span className="font-medium text-blue-800">Budget Spent:</span>
                      <span className="ml-2 text-blue-700">₹{complaint.query.budgetSpent.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Team Assignment */}
              {(complaint.query.officialIncharge || complaint.query.teamAssigned) && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Team Assignment</h4>
                  <div className="space-y-2">
                    {complaint.query.officialIncharge && (
                      <div>
                        <span className="font-medium text-gray-600">Official In Charge:</span>
                        <span className="ml-2">{complaint.query.officialIncharge}</span>
                      </div>
                    )}
                    {complaint.query.teamAssigned && (
                      <div>
                        <span className="font-medium text-gray-600">Team Assigned:</span>
                        <span className="ml-2">{complaint.query.teamAssigned}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Query Updates and Panchayat Remarks */}
              {complaint.query.updates && complaint.query.updates.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Updates & Panchayat Remarks
                  </h4>
                  <div className="space-y-4">
                    {complaint.query.updates.map((update: any, index: number) => (
                      <div key={update.id} className="border-l-4 border-l-blue-200 pl-4 py-2">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">{update.user.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {update.user.role}
                            </Badge>
                          </div>
                          <span className="text-sm text-gray-500">
                            {format(new Date(update.createdAt), 'MMM d, yyyy h:mm a')}
                          </span>
                        </div>
                        {update.status && (
                          <div className="mb-2">
                            <Badge className={`text-xs ${
                              update.status === 'RESOLVED' ? 'bg-green-100 text-green-800' :
                              update.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-800' :
                              update.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              Status: {update.status.replace('_', ' ')}
                            </Badge>
                          </div>
                        )}
                        {update.note && (
                          <p className="text-gray-700 whitespace-pre-line">{update.note}</p>
                        )}
                        {update.budgetSpentDelta && (
                          <div className="mt-2 text-sm text-blue-600">
                            Budget Spent: ₹{update.budgetSpentDelta.toLocaleString()}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments */}
              {complaint.query.comments && complaint.query.comments.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Comments & Discussion</h4>
                  <div className="space-y-3">
                    {complaint.query.comments.map((comment: any) => (
                      <div key={comment.id} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">{comment.user.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {comment.user.role}
                            </Badge>
                          </div>
                          <span className="text-sm text-gray-500">
                            {format(new Date(comment.createdAt), 'MMM d, yyyy h:mm a')}
                          </span>
                        </div>
                        <p className="text-gray-700">{comment.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Attachments */}
              {complaint.query.attachments && complaint.query.attachments.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Query Attachments</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {complaint.query.attachments.map((attachment: any) => (
                      <a
                        key={attachment.id}
                        href={attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <FileText className="h-4 w-4 text-gray-500" />
                        <span className="text-sm font-medium">{attachment.filename}</span>
                        <span className="text-xs text-gray-500">
                          ({(attachment.size / 1024).toFixed(1)} KB)
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Office/Department Information */}
              {(complaint.query.office || complaint.query.department) && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                    <Building className="h-4 w-4" />
                    Assigned Office/Department
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {complaint.query.office && (
                      <div className="p-4 border rounded-lg">
                        <h5 className="font-medium text-gray-900 mb-2">{complaint.query.office.name}</h5>
                        <p className="text-sm text-gray-600 mb-2">{complaint.query.office.address}</p>
                        {complaint.query.office.contactPhone && (
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Phone className="h-3 w-3" />
                            {complaint.query.office.contactPhone}
                          </div>
                        )}
                        {complaint.query.office.contactEmail && (
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Mail className="h-3 w-3" />
                            {complaint.query.office.contactEmail}
                          </div>
                        )}
                        {complaint.query.office.workingHours && (
                          <div className="text-sm text-gray-600 mt-1">
                            Hours: {complaint.query.office.workingHours}
                          </div>
                        )}
                      </div>
                    )}
                    {complaint.query.department && (
                      <div className="p-4 border rounded-lg">
                        <h5 className="font-medium text-gray-900 mb-2">{complaint.query.department.name}</h5>
                        {complaint.query.department.description && (
                          <p className="text-sm text-gray-600">{complaint.query.department.description}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    )
  } catch (error) {
    console.error('Error fetching complaint:', error)
    return (
      <div className="container mx-auto p-8 max-w-4xl">
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-600">Error Loading Complaint</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Failed to load complaint details. Please try again later.</p>
            {process.env.NODE_ENV === 'development' && (
              <pre className="mt-4 p-4 bg-white rounded text-xs overflow-auto">
                {error instanceof Error ? error.message : 'Unknown error occurred'}
              </pre>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }
}
