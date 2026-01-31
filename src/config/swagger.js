import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Meeting Room Booking API',
      version: '1.0.0',
      description: 'REST API for managing meeting room bookings with authentication, role-based access control, and comprehensive booking management features.',
      contact: {
        name: 'API Support',
        email: 'support@example.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token obtained from /auth/login endpoint',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'User unique identifier',
            },
            name: {
              type: 'string',
              description: 'User full name',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'john@example.com',
            },
            role: {
              type: 'string',
              enum: ['ADMIN', 'USER'],
              description: 'User role',
              example: 'USER',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'User creation timestamp',
            },
          },
          required: ['id', 'name', 'email', 'role', 'createdAt'],
        },
        Room: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Room unique identifier',
            },
            name: {
              type: 'string',
              description: 'Room name',
              example: 'Meeting Room A',
            },
            capacity: {
              type: 'integer',
              description: 'Room capacity',
              example: 10,
            },
            location: {
              type: 'string',
              description: 'Room location',
              example: 'Floor 1',
            },
          },
          required: ['id', 'name', 'capacity', 'location'],
        },
        RoomPhoto: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Photo unique identifier',
            },
            roomId: {
              type: 'string',
              format: 'uuid',
              description: 'Room ID',
            },
            photoUrl: {
              type: 'string',
              format: 'uri',
              description: 'Photo URL',
              example: '/uploads/rooms/gallery/room-xxx-yyy-123456789.jpg',
            },
            isCover: {
              type: 'boolean',
              description: 'Whether this photo is the cover photo',
              example: false,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Photo creation timestamp',
            },
          },
          required: ['id', 'roomId', 'photoUrl', 'isCover', 'createdAt'],
        },
        Booking: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Booking unique identifier',
            },
            userId: {
              type: 'string',
              format: 'uuid',
              description: 'User ID who created the booking',
            },
            roomId: {
              type: 'string',
              format: 'uuid',
              description: 'Room ID for the booking',
            },
            startTime: {
              type: 'string',
              format: 'date-time',
              description: 'Booking start time',
              example: '2024-02-01T09:00:00.000Z',
            },
            endTime: {
              type: 'string',
              format: 'date-time',
              description: 'Booking end time',
              example: '2024-02-01T10:00:00.000Z',
            },
            status: {
              type: 'string',
              enum: ['CONFIRM', 'CANCEL'],
              description: 'Booking status',
              example: 'CONFIRM',
            },
            description: {
              type: 'string',
              description: 'Booking description',
              example: 'Team meeting',
              nullable: true,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Booking creation timestamp',
            },
            user: {
              $ref: '#/components/schemas/User',
              description: 'User who created the booking',
            },
            room: {
              $ref: '#/components/schemas/Room',
              description: 'Room for the booking',
            },
          },
          required: ['id', 'userId', 'roomId', 'startTime', 'endTime', 'status', 'createdAt'],
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'Login successful',
            },
            data: {
              type: 'object',
              properties: {
                user: {
                  $ref: '#/components/schemas/User',
                },
                token: {
                  type: 'string',
                  description: 'JWT authentication token',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                },
              },
            },
          },
          required: ['success', 'message', 'data'],
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'Operation successful',
            },
            data: {
              description: 'Response data (can be object, array, or null)',
            },
          },
          required: ['success', 'message', 'data'],
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Error description',
            },
            data: {
              type: 'object',
              nullable: true,
              example: null,
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  msg: {
                    type: 'string',
                    example: 'Email is required',
                  },
                  param: {
                    type: 'string',
                    example: 'email',
                  },
                  location: {
                    type: 'string',
                    example: 'body',
                  },
                },
              },
              nullable: true,
            },
          },
          required: ['success', 'message', 'data'],
        },
        ValidationError: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Validation failed',
            },
            data: {
              type: 'object',
              nullable: true,
              example: null,
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  msg: {
                    type: 'string',
                    example: 'Email is required',
                  },
                  param: {
                    type: 'string',
                    example: 'email',
                  },
                  location: {
                    type: 'string',
                    example: 'body',
                  },
                },
              },
            },
          },
          required: ['success', 'message', 'data', 'errors'],
        },
        Pagination: {
          type: 'object',
          properties: {
            currentPage: {
              type: 'integer',
              example: 1,
            },
            totalPages: {
              type: 'integer',
              example: 5,
            },
            totalItems: {
              type: 'integer',
              example: 50,
            },
            itemsPerPage: {
              type: 'integer',
              example: 10,
            },
          },
          required: ['currentPage', 'totalPages', 'totalItems', 'itemsPerPage'],
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: {
              type: 'string',
              minLength: 2,
              maxLength: 100,
              description: 'User full name',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'john@example.com',
            },
            password: {
              type: 'string',
              minLength: 6,
              description: 'User password (minimum 6 characters)',
              example: 'password123',
            },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'john@example.com',
            },
            password: {
              type: 'string',
              description: 'User password',
              example: 'password123',
            },
          },
        },
        CreateBookingRequest: {
          type: 'object',
          required: ['roomId', 'startTime', 'endTime'],
          properties: {
            roomId: {
              type: 'string',
              format: 'uuid',
              description: 'Room ID for booking',
              example: '550e8400-e29b-41d4-a716-446655440000',
            },
            startTime: {
              type: 'string',
              format: 'date-time',
              description: 'Booking start time (must be in the future)',
              example: '2024-02-01T09:00:00.000Z',
            },
            endTime: {
              type: 'string',
              format: 'date-time',
              description: 'Booking end time (must be after startTime)',
              example: '2024-02-01T10:00:00.000Z',
            },
            description: {
              type: 'string',
              maxLength: 500,
              description: 'Booking description',
              example: 'Quarterly planning meeting',
            },
          },
        },
        UpdateBookingRequest: {
          type: 'object',
          properties: {
            roomId: {
              type: 'string',
              format: 'uuid',
              description: 'Room ID for booking',
              example: '550e8400-e29b-41d4-a716-446655440000',
            },
            startTime: {
              type: 'string',
              format: 'date-time',
              description: 'Booking start time',
              example: '2024-02-01T10:00:00.000Z',
            },
            endTime: {
              type: 'string',
              format: 'date-time',
              description: 'Booking end time',
              example: '2024-02-01T11:00:00.000Z',
            },
            description: {
              type: 'string',
              maxLength: 500,
              description: 'Booking description',
              example: 'Updated meeting description',
            },
          },
        },
        UpdateBookingStatusRequest: {
          type: 'object',
          required: ['status'],
          properties: {
            status: {
              type: 'string',
              enum: ['CONFIRM', 'CANCEL'],
              description: 'Booking status',
              example: 'CANCEL',
            },
          },
        },
        CreateRoomRequest: {
          type: 'object',
          required: ['name', 'capacity', 'location'],
          properties: {
            name: {
              type: 'string',
              description: 'Room name',
              example: 'Meeting Room D',
            },
            capacity: {
              type: 'integer',
              description: 'Room capacity',
              example: 15,
            },
            location: {
              type: 'string',
              description: 'Room location',
              example: 'Floor 4',
            },
          },
        },
        UpdateRoomRequest: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Room name',
              example: 'Meeting Room D Updated',
            },
            capacity: {
              type: 'integer',
              description: 'Room capacity',
              example: 20,
            },
            location: {
              type: 'string',
              description: 'Room location',
              example: 'Floor 4',
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.js', './src/controllers/*.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
