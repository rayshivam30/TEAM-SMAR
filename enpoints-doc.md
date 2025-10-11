POST /api/auth/register
-Registers a new user
-Validates user input
-Creates a new user in the database
-Returns user data and auth tokens

POST /api/auth/login
-Authenticates a user
-Verifies email and password
-Returns JWT tokens (access and refresh)
- Sets HTTP-only cookies for authentication

POST /api/auth/refresh
-Refreshes the access token using a refresh token
-Validates the refresh token
-Issues a new access token

POST /api/auth/logout
-Logs out the user
-Clears authentication cookies
-Invalidates the refresh token

GET /api/complaints
-Retrieves a list of complaints
-Role-based access control:
-Voters see only their complaints
-Admins see all complaints
-Supports pagination and filtering

POST /api/complaints
-Creates a new complaint
-Validates complaint data
-Associates complaint with the authenticated user

GET /api/complaints/[id]
-Gets details of a specific complaint
-Includes user and department information
-Checks user permissions

PUT /api/complaints/[id]
-Updates a complaint
-Validates user permissions
-Tracks updates and status changes

GET /api/queries
-Lists all queries
-Supports filtering and sorting
-Includes related data (comments, upvotes)

POST /api/queries
-Creates a new query
-Validates input data
-Associates with the authenticated user

GET /api/queries/[id]
-Gets a specific query with details
-Includes comments and upvotes

POST /api/queries/[id]/comments
-Adds a comment to a query
-Validates user authentication
-Associates comment with the user

POST /api/queries/[id]/upvote
-Handles upvoting a query
-Prevents duplicate votes
-Updates the vote count

GET /api/departments
-Lists all departments
-Includes department statistics
-Supports filtering

GET /api/panchayats
-Lists all panchayats
-Used for location-based filtering
-Includes basic panchayat information

POST /api/upload/sign
-Generates signed URLs for file uploads
-Validates file types and sizes
-Returns upload credentials

POST /api/upload
-Handles file uploads
-Validates and processes uploaded files
-Stores file metadata in the database