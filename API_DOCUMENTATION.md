# Meeting Room Booking API Documentation

## Overview

REST API for meeting room booking system with authentication, role-based access control, and booking management.

## Base URL

```
http://localhost:3000/api
```

## Authentication

The API uses JWT (JSON Web Token) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All API responses follow this standard format:

```json
{
  "success": true|false,
  "message": "Description of the result",
  "data": {}|[]|null,
  "errors": [] // Optional, for validation errors
}
```

---

## Endpoints

### Authentication

#### 1. Register User

Create a new user account.

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "jwt-token-here"
  }
}
```

---

#### 2. Login

Authenticate and get JWT token.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "jwt-token-here"
  }
}
```

---

#### 3. Get Profile

Get current user profile with bookings.

**Endpoint:** `GET /auth/profile`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "bookings": []
  }
}
```

---

### Rooms

#### 4. Get All Rooms

Get list of all available rooms.

**Endpoint:** `GET /rooms`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Rooms retrieved successfully",
  "data": [
    {
      "id": "uuid",
      "name": "Meeting Room A",
      "capacity": 10,
      "location": "Floor 1",
      "_count": {
        "bookings": 5
      }
    }
  ]
}
```

---

#### 5. Get Room by ID

Get details of a specific room with upcoming bookings.

**Endpoint:** `GET /rooms/:id`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Room retrieved successfully",
  "data": {
    "id": "uuid",
    "name": "Meeting Room A",
    "capacity": 10,
    "location": "Floor 1",
    "bookings": []
  }
}
```

---

#### 6. Create Room (Admin Only)

Create a new room.

**Endpoint:** `POST /rooms`

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Request Body:**
```json
{
  "name": "Meeting Room D",
  "capacity": 15,
  "location": "Floor 4"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Room created successfully",
  "data": {
    "id": "uuid",
    "name": "Meeting Room D",
    "capacity": 15,
    "location": "Floor 4"
  }
}
```

---

#### 7. Update Room (Admin Only)

Update room details.

**Endpoint:** `PUT /rooms/:id`

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Request Body:**
```json
{
  "name": "Meeting Room D Updated",
  "capacity": 20,
  "location": "Floor 4"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Room updated successfully",
  "data": {
    "id": "uuid",
    "name": "Meeting Room D Updated",
    "capacity": 20,
    "location": "Floor 4"
  }
}
```

---

#### 8. Delete Room (Admin Only)

Delete a room.

**Endpoint:** `DELETE /rooms/:id`

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Room deleted successfully",
  "data": null
}
```

---

### Bookings

#### 9. Get Bookings List

Get list of bookings with pagination, sorting, and filtering.

**Endpoint:** `GET /bookings`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `sortBy` (optional): Sort field (createdAt, startTime, endTime, status)
- `sortOrder` (optional): Sort direction (asc, desc)
- `status` (optional): Filter by status (CONFIRM, CANCEL)
- `roomId` (optional): Filter by room ID
- `date` (optional): Filter by date (ISO 8601 format)

**Example Request:**
```
GET /bookings?page=1&limit=10&sortBy=startTime&sortOrder=asc&status=CONFIRM
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": {
    "bookings": [
      {
        "id": "uuid",
        "userId": "uuid",
        "roomId": "uuid",
        "startTime": "2024-01-15T09:00:00.000Z",
        "endTime": "2024-01-15T10:00:00.000Z",
        "status": "CONFIRM",
        "description": "Team meeting",
        "createdAt": "2024-01-10T08:00:00.000Z",
        "user": {
          "id": "uuid",
          "name": "John Doe",
          "email": "john@example.com"
        },
        "room": {
          "id": "uuid",
          "name": "Meeting Room A",
          "capacity": 10,
          "location": "Floor 1"
        }
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 50,
      "itemsPerPage": 10
    }
  }
}
```

---

#### 10. Get Booking by ID

Get details of a specific booking.

**Endpoint:** `GET /bookings/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Booking retrieved successfully",
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "roomId": "uuid",
    "startTime": "2024-01-15T09:00:00.000Z",
    "endTime": "2024-01-15T10:00:00.000Z",
    "status": "CONFIRM",
    "description": "Team meeting",
    "createdAt": "2024-01-10T08:00:00.000Z",
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "room": {
      "id": "uuid",
      "name": "Meeting Room A",
      "capacity": 10,
      "location": "Floor 1"
    }
  }
}
```

---

#### 11. Create Booking

Create a new booking.

**Endpoint:** `POST /bookings`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "roomId": "uuid",
  "startTime": "2024-02-01T09:00:00.000Z",
  "endTime": "2024-02-01T10:00:00.000Z",
  "description": "Quarterly planning meeting"
}
```

**Validation Rules:**
- `roomId`: Required, must be a valid UUID
- `startTime`: Required, must be in the future (ISO 8601 format)
- `endTime`: Required, must be after startTime (ISO 8601 format)
- `description`: Optional, max 500 characters
- No double booking allowed for the same room and time slot

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "roomId": "uuid",
    "startTime": "2024-02-01T09:00:00.000Z",
    "endTime": "2024-02-01T10:00:00.000Z",
    "status": "CONFIRM",
    "description": "Quarterly planning meeting",
    "createdAt": "2024-01-15T08:00:00.000Z",
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "room": {
      "id": "uuid",
      "name": "Meeting Room A",
      "capacity": 10,
      "location": "Floor 1"
    }
  }
}
```

---

#### 12. Update Booking

Update an existing booking.

**Endpoint:** `PUT /bookings/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "roomId": "uuid",
  "startTime": "2024-02-01T10:00:00.000Z",
  "endTime": "2024-02-01T11:00:00.000Z",
  "description": "Updated meeting description"
}
```

**Rules:**
- Users can only update their own bookings
- Admins can update any booking
- Cannot update cancelled bookings
- All validation rules from create booking apply

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Booking updated successfully",
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "roomId": "uuid",
    "startTime": "2024-02-01T10:00:00.000Z",
    "endTime": "2024-02-01T11:00:00.000Z",
    "status": "CONFIRM",
    "description": "Updated meeting description",
    "createdAt": "2024-01-15T08:00:00.000Z",
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "room": {
      "id": "uuid",
      "name": "Meeting Room A",
      "capacity": 10,
      "location": "Floor 1"
    }
  }
}
```

---

#### 13. Update Booking Status (Admin Only)

Update the status of a booking.

**Endpoint:** `PATCH /bookings/:id/status`

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Request Body:**
```json
{
  "status": "CANCEL"
}
```

**Status Options:**
- `CONFIRM`: Booking is confirmed
- `CANCEL`: Booking is cancelled

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Booking status updated successfully",
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "roomId": "uuid",
    "startTime": "2024-02-01T09:00:00.000Z",
    "endTime": "2024-02-01T10:00:00.000Z",
    "status": "CANCEL",
    "description": "Quarterly planning meeting",
    "createdAt": "2024-01-15T08:00:00.000Z",
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "room": {
      "id": "uuid",
      "name": "Meeting Room A",
      "capacity": 10,
      "location": "Floor 1"
    }
  }
}
```

---

#### 14. Delete Booking

Delete a booking.

**Endpoint:** `DELETE /bookings/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Rules:**
- Users can only delete their own bookings
- Admins can delete any booking

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Booking deleted successfully",
  "data": null
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation failed",
  "data": null,
  "errors": [
    {
      "msg": "Email is required",
      "param": "email",
      "location": "body"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Access denied. No token provided.",
  "data": null
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied. Insufficient permissions.",
  "data": null
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Booking not found",
  "data": null
}
```

### 409 Conflict
```json
{
  "success": false,
  "message": "Room is already booked for this time slot",
  "data": null
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "data": null
}
```

---

## Postman Collection

You can import the following JSON into Postman:

```json
{
  "info": {
    "name": "Meeting Room Booking API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Authentication",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"John Doe\",\n  \"email\": \"john@example.com\",\n  \"password\": \"password123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/auth/register",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "register"]
            }
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"john@example.com\",\n  \"password\": \"password123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/auth/login",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "login"]
            }
          }
        },
        {
          "name": "Get Profile",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{baseUrl}}/auth/profile",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "profile"]
            }
          }
        }
      ]
    },
    {
      "name": "Rooms",
      "item": [
        {
          "name": "Get All Rooms",
          "request": {
            "method": "GET",
            "header": [],
            "url": {
              "raw": "{{baseUrl}}/rooms",
              "host": ["{{baseUrl}}"],
              "path": ["rooms"]
            }
          }
        },
        {
          "name": "Get Room by ID",
          "request": {
            "method": "GET",
            "header": [],
            "url": {
              "raw": "{{baseUrl}}/rooms/:id",
              "host": ["{{baseUrl}}"],
              "path": ["rooms", ":id"]
            }
          }
        },
        {
          "name": "Create Room (Admin)",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{adminToken}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Meeting Room D\",\n  \"capacity\": 15,\n  \"location\": \"Floor 4\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/rooms",
              "host": ["{{baseUrl}}"],
              "path": ["rooms"]
            }
          }
        }
      ]
    },
    {
      "name": "Bookings",
      "item": [
        {
          "name": "Get Bookings List",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{baseUrl}}/bookings?page=1&limit=10&sortBy=startTime&sortOrder=asc",
              "host": ["{{baseUrl}}"],
              "path": ["bookings"],
              "query": [
                {
                  "key": "page",
                  "value": "1"
                },
                {
                  "key": "limit",
                  "value": "10"
                },
                {
                  "key": "sortBy",
                  "value": "startTime"
                },
                {
                  "key": "sortOrder",
                  "value": "asc"
                }
              ]
            }
          }
        },
        {
          "name": "Create Booking",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"roomId\": \"room-uuid-here\",\n  \"startTime\": \"2024-02-01T09:00:00.000Z\",\n  \"endTime\": \"2024-02-01T10:00:00.000Z\",\n  \"description\": \"Team meeting\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/bookings",
              "host": ["{{baseUrl}}"],
              "path": ["bookings"]
            }
          }
        },
        {
          "name": "Update Booking",
          "request": {
            "method": "PUT",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"startTime\": \"2024-02-01T10:00:00.000Z\",\n  \"endTime\": \"2024-02-01T11:00:00.000Z\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/bookings/:id",
              "host": ["{{baseUrl}}"],
              "path": ["bookings", ":id"]
            }
          }
        },
        {
          "name": "Update Booking Status (Admin)",
          "request": {
            "method": "PATCH",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{adminToken}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"status\": \"CANCEL\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/bookings/:id/status",
              "host": ["{{baseUrl}}"],
              "path": ["bookings", ":id", "status"]
            }
          }
        },
        {
          "name": "Delete Booking",
          "request": {
            "method": "DELETE",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{baseUrl}}/bookings/:id",
              "host": ["{{baseUrl}}"],
              "path": ["bookings", ":id"]
            }
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000/api"
    },
    {
      "key": "token",
      "value": ""
    },
    {
      "key": "adminToken",
      "value": ""
    }
  ]
}
```

---

## Notes

- All dates should be in ISO 8601 format (e.g., `2024-01-15T09:00:00.000Z`)
- Timezone handling is the responsibility of the client application
- Passwords are hashed using bcrypt before storage
- JWT tokens expire after 24 hours by default
- Admin users have full access to all bookings and can manage rooms
- Regular users can only manage their own bookings
