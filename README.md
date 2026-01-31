# Meeting Room Booking System - Backend API

A RESTful API for managing meeting room bookings with authentication, role-based access control, and comprehensive booking management features.

## Features

- **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Admin/User)
  - Secure password hashing with bcrypt

- **Booking Management**
  - Create, read, update, and delete bookings
  - Pagination, sorting, and filtering
  - Double booking prevention
  - Status management (CONFIRM/CANCEL)

- **Room Management**
  - List all available rooms
  - View room details and upcoming bookings
  - Admin-only room creation and management

- **Room Photo Gallery** (NEW!)
  - Upload multiple photos for each room (Admin only)
  - Set cover photo for rooms
  - Delete room photos
  - Pagination support for photo gallery
  - Automatic cover photo management

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** JWT (jsonwebtoken)
- **Validation:** express-validator
- **Password Hashing:** bcrypt
- **API Documentation:** Swagger UI (swagger-ui-express, swagger-jsdoc)

## Project Structure

```
booking-meeting-room-backend/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.js                # Database seed script
├── src/
│   ├── config/
│   │   ├── database.js        # Database configuration
│   │   ├── jwt.js             # JWT configuration
│   │   └── swagger.js         # Swagger/OpenAPI configuration
│   ├── controllers/
│   │   ├── authController.js  # Authentication logic
│   │   ├── bookingController.js # Booking logic
│   │   └── roomController.js  # Room logic
│   ├── middleware/
│   │   ├── auth.js            # Authentication & authorization middleware
│   │   └── errorHandler.js    # Error handling middleware
│   ├── routes/
│   │   ├── authRoutes.js      # Authentication routes
│   │   ├── bookingRoutes.js   # Booking routes
│   │   └── roomRoutes.js      # Room routes
│   ├── validators/
│   │   ├── authValidator.js   # Authentication validation
│   │   └── bookingValidator.js # Booking validation
│   └── index.js               # Application entry point
├── .env.example               # Environment variables template
├── API_DOCUMENTATION.md       # API documentation
├── SWAGGER_SETUP.md         # Swagger documentation guide
├── package.json
└── README.md
```

## Installation

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Setup Steps

1. **Clone the repository**
   ```bash
   cd booking-meeting-room-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   
   Copy `.env.example` to `.env` and update the values:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your database credentials:
   ```env
   PORT=3000
   NODE_ENV=development
   DATABASE_URL="postgresql://username:password@localhost:5432/defaultdb?schema=public"
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRES_IN=24h
   CORS_ORIGIN=*
   ```

4. **Create PostgreSQL database**
   
   Create a database named `defaultdb` in PostgreSQL:
   ```bash
   # Using psql
   createdb defaultdb
   
   # Or using PostgreSQL CLI
   psql -U postgres
   CREATE DATABASE defaultdb;
   ```

5. **Run database migrations**
   ```bash
   npm run prisma:migrate
   # or
   yarn prisma:migrate
   ```
   
   This will create all the necessary tables in your database.

6. **Seed the database (optional)**
   
   Run the seed script to create initial data:
   ```bash
   npm run prisma:seed
   # or
   yarn prisma:seed
   ```
   
   This will create:
   - 1 admin user (email: `admin@example.com`, password: `admin123`)
   - 1 regular user (email: `user@example.com`, password: `user123`)
   - 3 meeting rooms

7. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```
   
   The server will start on `http://localhost:3000`

## Running the Project

### Development Mode
```bash
npm run dev
```
This will start the server with auto-reload on file changes.

### Production Mode
```bash
npm start
```

### Prisma Studio (Database GUI)
```bash
npm run prisma:studio
# or
yarn prisma:studio
```
This will open Prisma Studio to view and edit your database.

## API Documentation

### Interactive Swagger UI

The project includes **Swagger/OpenAPI documentation** that can be accessed at:

```
http://localhost:3000/api/docs
```

The Swagger UI provides:
- Interactive API documentation
- Request/response examples
- Built-in API testing
- Authentication support (Bearer Token)
- Schema validation

For more details about using Swagger, see [SWAGGER_SETUP.md](SWAGGER_SETUP.md).

### API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Rooms
- `GET /api/rooms` - Get all rooms
- `GET /api/rooms/:id` - Get room by ID
- `POST /api/rooms` - Create room (admin only)
- `PUT /api/rooms/:id` - Update room (admin only)
- `DELETE /api/rooms/:id` - Delete room (admin only)

### Bookings
- `GET /api/bookings` - Get bookings list with pagination (protected)
- `GET /api/bookings/:id` - Get booking by ID (protected)
- `POST /api/bookings` - Create booking (protected)
- `PUT /api/bookings/:id` - Update booking (protected)
- `PATCH /api/bookings/:id/status` - Update booking status (admin only)
- `DELETE /api/bookings/:id` - Delete booking (protected)

For detailed API documentation with request/response examples, see [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

## Default Users

After running the seed script, you can use these credentials:

### Admin User
- Email: `admin@example.com`
- Password: `admin123`
- Role: ADMIN

### Regular User
- Email: `user@example.com`
- Password: `user123`
- Role: USER

## Testing with Postman

1. Import the Postman collection from [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
2. Set up environment variables:
   - `baseUrl`: `http://localhost:3000/api`
   - `token`: Will be set after login
   - `adminToken`: Will be set after admin login
3. Test the endpoints in order:
   - Login as admin to get `adminToken`
   - Login as user to get `token`
   - Test other endpoints using the tokens

## Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `name` (String)
- `email` (String, Unique)
- `password` (String, Hashed)
- `role` (Enum: ADMIN, USER)
- `createdAt` (DateTime)

### Rooms Table
- `id` (UUID, Primary Key)
- `name` (String, Unique)
- `capacity` (Integer)
- `location` (String)

### Bookings Table
- `id` (UUID, Primary Key)
- `userId` (UUID, Foreign Key)
- `roomId` (UUID, Foreign Key)
- `startTime` (DateTime)
- `endTime` (DateTime)
- `status` (Enum: CONFIRM, CANCEL)
- `description` (String, Optional)
- `createdAt` (DateTime)

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- Input validation with express-validator
- SQL injection prevention with Prisma ORM
- CORS configuration
- Error handling middleware

## Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Error description",
  "data": null,
  "errors": [] // Optional validation errors
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (no token or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (double booking, duplicate email)
- `500` - Internal Server Error

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment (development/production) | development |
| `DATABASE_URL` | PostgreSQL connection string | - |
| `JWT_SECRET` | Secret key for JWT signing | - |
| `JWT_EXPIRES_IN` | JWT token expiration time | 24h |
| `CORS_ORIGIN` | Allowed CORS origins | * |

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL in `.env` file
- Verify database exists and credentials are correct

### Migration Issues
- Drop and recreate database: `dropdb defaultdb && createdb defaultdb`
- Run migrations again: `npm run prisma:migrate`

### Port Already in Use
- Change PORT in `.env` file
- Or kill the process using port 3000

## License

MIT

## Support

For issues and questions, please refer to the API documentation or create an issue in the repository.
