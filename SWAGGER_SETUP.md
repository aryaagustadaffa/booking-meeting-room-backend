# Swagger/OpenAPI Documentation Setup

## Overview

This project uses **Swagger UI** and **swagger-jsdoc** to provide interactive API documentation. The documentation is automatically generated from JSDoc annotations in your route files.

## Installation

The following packages have been added to the project:

- `swagger-ui-express` - Serves the Swagger UI interface
- `swagger-jsdoc` - Generates OpenAPI specification from JSDoc annotations

## Configuration

### Swagger Configuration File

Location: [`src/config/swagger.js`](src/config/swagger.js)

The configuration includes:

- **OpenAPI 3.0** specification
- API title, version, and description
- Server URLs
- **Bearer Token Authentication** scheme
- **Reusable Schema Components**:
  - User
  - Room
  - Booking
  - AuthResponse
  - ErrorResponse
  - ValidationError
  - Pagination
  - Request/Response schemas for all endpoints

### Swagger UI Setup

Location: [`src/index.js`](src/index.js:24)

```javascript
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.js';

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Meeting Room Booking API Documentation',
  customCss: '.swagger-ui .topbar { display: none }',
  customfavIcon: '/favicon.ico',
}));
```

## Accessing Swagger UI

Once the server is running, access the documentation at:

```
http://localhost:3000/api/docs
```

## Documentation Structure

The Swagger UI is organized into the following sections:

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login user
- `GET /auth/profile` - Get current user profile

### Rooms
- `GET /rooms` - Get all rooms
- `GET /rooms/:id` - Get room by ID
- `POST /rooms` - Create room (Admin only)
- `PUT /rooms/:id` - Update room (Admin only)
- `DELETE /rooms/:id` - Delete room (Admin only)

### Bookings
- `GET /bookings` - Get bookings list
- `GET /bookings/:id` - Get booking by ID
- `POST /bookings` - Create booking
- `PUT /bookings/:id` - Update booking
- `PATCH /bookings/:id/status` - Update booking status (Admin only)
- `DELETE /bookings/:id` - Delete booking

## Using Swagger UI

### 1. View Endpoints

Browse through the different sections to see all available endpoints. Each endpoint shows:

- HTTP method (GET, POST, PUT, PATCH, DELETE)
- Endpoint path
- Description
- Required parameters
- Request body schema
- Response schemas

### 2. Test Endpoints

1. **Click on an endpoint** to expand it
2. **Click "Try it out"** button
3. **Fill in the parameters** (if any)
4. **For authenticated endpoints, add your JWT token**:
   - Click the "Authorize" button at the top right
   - Enter your token in the format: `Bearer YOUR_JWT_TOKEN`
   - Click "Authorize"
5. **Click "Execute"** to test the endpoint
6. **View the response** in the Responses section

### 3. Authentication

To test authenticated endpoints:

1. First, login using `POST /auth/login`
2. Copy the `token` from the response
3. Click the "Authorize" button in Swagger UI
4. Paste your token (without "Bearer " prefix)
5. Now you can test all protected endpoints

## Adding New Endpoints

To add Swagger documentation to new endpoints, use JSDoc annotations in your route files:

### Example:

```javascript
/**
 * @swagger
 * /your-endpoint:
 *   post:
 *     summary: Short description
 *     description: Detailed description
 *     tags:
 *       - Category Name
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               field1:
 *                 type: string
 *     responses:
 *       200:
 *         description: Success
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/YourSchema'
 */
router.post('/your-endpoint', yourController);
```

## Swagger UI Features

### 1. Interactive Testing
- Test endpoints directly from the UI
- See request/response in real-time
- No need for external tools like Postman

### 2. Schema Validation
- Automatic validation of request/response formats
- Shows expected data types and formats

### 3. Authentication Support
- Built-in support for Bearer Token authentication
- Easy to test protected endpoints

### 4. Examples
- Request body examples for POST/PUT endpoints
- Response examples for all status codes

### 5. Download Options
- Download OpenAPI specification as JSON
- Import into other tools (Postman, etc.)

## Screenshot-like Description

The Swagger UI interface consists of:

1. **Header Section**
   - API title: "Meeting Room Booking API Documentation"
   - Version: "1.0.0"
   - Description: Brief overview of the API

2. **Authentication Button**
   - Located at top right
   - Green padlock icon
   - Click to enter JWT token

3. **Navigation**
   - Left sidebar with grouped endpoints:
     - Authentication
     - Rooms
     - Bookings
   - Each group can be expanded/collapsed

4. **Endpoint Details**
   - HTTP method badge (color-coded)
   - Endpoint path
   - Summary and description
   - Parameters section (path, query, body)
   - Responses section (status codes)

5. **Try It Out**
   - "Try it out" button for interactive testing
   - Input fields for parameters
   - "Execute" button to send request
   - Response display area

6. **Schema Display**
   - Request/Response schemas
   - Model definitions
   - Data types and formats

## Running the Project

1. Start the server:
   ```bash
   npm run dev
   ```

2. Access Swagger UI:
   ```
   http://localhost:3000/api/docs
   ```

3. Test the API:
   - Register a new user
   - Login to get JWT token
   - Authorize in Swagger UI
   - Test other endpoints

## Exporting OpenAPI Spec

To export the OpenAPI specification:

1. Go to `http://localhost:3000/api/docs`
2. Click on the API title at the top
3. Select "Download OpenAPI specification"
4. Choose JSON or YAML format

## Customization

### Custom CSS

The Swagger UI can be customized using the `customCss` option:

```javascript
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
}));
```

### Custom Site Title

```javascript
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Your Custom Title',
}));
```

## Troubleshooting

### Swagger UI Not Loading

- Ensure the server is running
- Check the port number in the URL
- Verify that `swagger-ui-express` and `swagger-jsdoc` are installed

### Documentation Not Updating

- Restart the server after adding new JSDoc annotations
- Check that the `apis` path in `swagger.js` includes your route files:
  ```javascript
  apis: ['./src/routes/*.js', './src/controllers/*.js'],
  ```

### Authentication Not Working

- Ensure the token is copied correctly (without extra spaces)
- Check that the token hasn't expired (default: 24 hours)
- Verify the token format: `Bearer YOUR_TOKEN`

## Additional Resources

- [Swagger UI Documentation](https://swagger.io/tools/swagger-ui/)
- [OpenAPI Specification](https://swagger.io/specification/)
- [swagger-jsdoc Documentation](https://github.com/Surnet/swagger-jsdoc)
