import express from 'express';
import {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  updateBookingStatus,
  deleteBooking,
} from '../controllers/bookingController.js';
import {
  validateCreateBooking,
  validateUpdateBooking,
  validateBookingId,
  validateBookingStatus,
  handleValidationErrors,
} from '../validators/bookingValidator.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All booking routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /bookings:
 *   get:
 *     summary: Get bookings list
 *     description: Retrieve a list of bookings with pagination, sorting, and filtering. Admins see all bookings, users see only their own.
 *     tags:
 *       - Bookings
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *           minimum: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *           maximum: 100
 *         description: Items per page
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, startTime, endTime, status]
 *           default: startTime
 *         description: Sort field
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [CONFIRM, CANCEL]
 *         description: Filter by status
 *       - in: query
 *         name: roomId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by room ID
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by date (ISO 8601 format)
 *     responses:
 *       200:
 *         description: Bookings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Bookings retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     bookings:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Booking'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *             examples:
 *               success:
 *                 summary: Successful response
 *                 value:
 *                   success: true
 *                   message: Bookings retrieved successfully
 *                   data:
 *                     bookings:
 *                       - id: 550e8400-e29b-41d4-a716-446655440000
 *                         userId: 660e8400-e29b-41d4-a716-446655440001
 *                         roomId: 770e8400-e29b-41d4-a716-446655440002
 *                         startTime: 2024-02-01T09:00:00.000Z
 *                         endTime: 2024-02-01T10:00:00.000Z
 *                         status: CONFIRM
 *                         description: Team meeting
 *                         createdAt: 2024-01-15T08:00:00.000Z
 *                         user:
 *                           id: 660e8400-e29b-41d4-a716-446655440001
 *                           name: John Doe
 *                           email: john@example.com
 *                         room:
 *                           id: 770e8400-e29b-41d4-a716-446655440002
 *                           name: Meeting Room A
 *                           capacity: 10
 *                           location: Floor 1
 *                     pagination:
 *                       currentPage: 1
 *                       totalPages: 5
 *                       totalItems: 50
 *                       itemsPerPage: 10
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/', getBookings);

/**
 * @swagger
 * /bookings/{id}:
 *   get:
 *     summary: Get booking by ID
 *     description: Retrieve details of a specific booking. Users can only view their own bookings.
 *     tags:
 *       - Bookings
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Booking ID
 *         example: 550e8400-e29b-41d4-a716-446655440000
 *     responses:
 *       200:
 *         description: Booking retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Booking retrieved successfully
 *                 data:
 *                   $ref: '#/components/schemas/Booking'
 *             examples:
 *               success:
 *                 summary: Successful response
 *                 value:
 *                   success: true
 *                   message: Booking retrieved successfully
 *                   data:
 *                     id: 550e8400-e29b-41d4-a716-446655440000
 *                     userId: 660e8400-e29b-41d4-a716-446655440001
 *                     roomId: 770e8400-e29b-41d4-a716-446655440002
 *                     startTime: 2024-02-01T09:00:00.000Z
 *                     endTime: 2024-02-01T10:00:00.000Z
 *                     status: CONFIRM
 *                     description: Team meeting
 *                     createdAt: 2024-01-15T08:00:00.000Z
 *                     user:
 *                       id: 660e8400-e29b-41d4-a716-446655440001
 *                       name: John Doe
 *                       email: john@example.com
 *                     room:
 *                       id: 770e8400-e29b-41d4-a716-446655440002
 *                       name: Meeting Room A
 *                       capacity: 10
 *                       location: Floor 1
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Cannot view other users' bookings
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Access denied. You can only view your own bookings.
 *               data: null
 *       404:
 *         description: Booking not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:id', validateBookingId, handleValidationErrors, getBookingById);

/**
 * @swagger
 * /bookings:
 *   post:
 *     summary: Create a new booking
 *     description: Create a new booking for a room. Prevents double booking and validates dates.
 *     tags:
 *       - Bookings
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateBookingRequest'
 *           examples:
 *             example1:
 *               summary: Create booking example
 *               value:
 *                 roomId: 770e8400-e29b-41d4-a716-446655440002
 *                 startTime: 2024-02-01T09:00:00.000Z
 *                 endTime: 2024-02-01T10:00:00.000Z
 *                 description: Quarterly planning meeting
 *     responses:
 *       201:
 *         description: Booking created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Booking created successfully
 *                 data:
 *                   $ref: '#/components/schemas/Booking'
 *             examples:
 *               success:
 *                 summary: Successful creation
 *                 value:
 *                   success: true
 *                   message: Booking created successfully
 *                   data:
 *                     id: 550e8400-e29b-41d4-a716-446655440000
 *                     userId: 660e8400-e29b-41d4-a716-446655440001
 *                     roomId: 770e8400-e29b-41d4-a716-446655440002
 *                     startTime: 2024-02-01T09:00:00.000Z
 *                     endTime: 2024-02-01T10:00:00.000Z
 *                     status: CONFIRM
 *                     description: Quarterly planning meeting
 *                     createdAt: 2024-01-15T08:00:00.000Z
 *                     user:
 *                       id: 660e8400-e29b-41d4-a716-446655440001
 *                       name: John Doe
 *                       email: john@example.com
 *                     room:
 *                       id: 770e8400-e29b-41d4-a716-446655440002
 *                       name: Meeting Room A
 *                       capacity: 10
 *                       location: Floor 1
 *       400:
 *         description: Validation error or invalid dates
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: '#/components/schemas/ValidationError'
 *                 - $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               pastDate:
 *                 summary: Start time in the past
 *                 value:
 *                   success: false
 *                   message: Start time cannot be in the past
 *                   data: null
 *               invalidTimeRange:
 *                 summary: End time before start time
 *                 value:
 *                   success: false
 *                   message: End time must be after start time
 *                   data: null
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Room already booked for this time slot
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Room is already booked for this time slot
 *               data: null
 */
router.post('/', validateCreateBooking, handleValidationErrors, createBooking);

/**
 * @swagger
 * /bookings/{id}:
 *   put:
 *     summary: Update booking
 *     description: Update an existing booking. Users can only update their own bookings. Cannot update cancelled bookings.
 *     tags:
 *       - Bookings
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Booking ID
 *         example: 550e8400-e29b-41d4-a716-446655440000
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateBookingRequest'
 *           examples:
 *             example1:
 *               summary: Update booking example
 *               value:
 *                 startTime: 2024-02-01T10:00:00.000Z
 *                 endTime: 2024-02-01T11:00:00.000Z
 *                 description: Updated meeting description
 *     responses:
 *       200:
 *         description: Booking updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Booking updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/Booking'
 *             examples:
 *               success:
 *                 summary: Successful update
 *                 value:
 *                   success: true
 *                   message: Booking updated successfully
 *                   data:
 *                     id: 550e8400-e29b-41d4-a716-446655440000
 *                     userId: 660e8400-e29b-41d4-a716-446655440001
 *                     roomId: 770e8400-e29b-41d4-a716-446655440002
 *                     startTime: 2024-02-01T10:00:00.000Z
 *                     endTime: 2024-02-01T11:00:00.000Z
 *                     status: CONFIRM
 *                     description: Updated meeting description
 *                     createdAt: 2024-01-15T08:00:00.000Z
 *                     user:
 *                       id: 660e8400-e29b-41d4-a716-446655440001
 *                       name: John Doe
 *                       email: john@example.com
 *                     room:
 *                       id: 770e8400-e29b-41d4-a716-446655440002
 *                       name: Meeting Room A
 *                       capacity: 10
 *                       location: Floor 1
 *       400:
 *         description: Validation error, invalid dates, or cannot edit cancelled booking
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: '#/components/schemas/ValidationError'
 *                 - $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               cancelledBooking:
 *                 summary: Cannot edit cancelled booking
 *                 value:
 *                   success: false
 *                   message: Cannot edit cancelled bookings
 *                   data: null
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Cannot edit other users' bookings
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Access denied. You can only edit your own bookings.
 *               data: null
 *       404:
 *         description: Booking not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Room already booked for this time slot
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put('/:id', validateUpdateBooking, handleValidationErrors, updateBooking);

/**
 * @swagger
 * /bookings/{id}/status:
 *   patch:
 *     summary: Update booking status (Admin only)
 *     description: Update the status of a booking. Requires admin role.
 *     tags:
 *       - Bookings
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Booking ID
 *         example: 550e8400-e29b-41d4-a716-446655440000
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateBookingStatusRequest'
 *           examples:
 *             cancel:
 *               summary: Cancel booking
 *               value:
 *                 status: CANCEL
 *             confirm:
 *               summary: Confirm booking
 *               value:
 *                 status: CONFIRM
 *     responses:
 *       200:
 *         description: Booking status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Booking status updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/Booking'
 *             examples:
 *               success:
 *                 summary: Successful update
 *                 value:
 *                   success: true
 *                   message: Booking status updated successfully
 *                   data:
 *                     id: 550e8400-e29b-41d4-a716-446655440000
 *                     userId: 660e8400-e29b-41d4-a716-446655440001
 *                     roomId: 770e8400-e29b-41d4-a716-446655440002
 *                     startTime: 2024-02-01T09:00:00.000Z
 *                     endTime: 2024-02-01T10:00:00.000Z
 *                     status: CANCEL
 *                     description: Team meeting
 *                     createdAt: 2024-01-15T08:00:00.000Z
 *                     user:
 *                       id: 660e8400-e29b-41d4-a716-446655440001
 *                       name: John Doe
 *                       email: john@example.com
 *                     room:
 *                       id: 770e8400-e29b-41d4-a716-446655440002
 *                       name: Meeting Room A
 *                       capacity: 10
 *                       location: Floor 1
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin access required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Access denied. Insufficient permissions.
 *               data: null
 *       404:
 *         description: Booking not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.patch(
  '/:id/status',
  validateBookingStatus,
  handleValidationErrors,
  authorize('ADMIN'),
  updateBookingStatus
);

/**
 * @swagger
 * /bookings/{id}:
 *   delete:
 *     summary: Delete booking
 *     description: Delete a booking. Users can only delete their own bookings.
 *     tags:
 *       - Bookings
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Booking ID
 *         example: 550e8400-e29b-41d4-a716-446655440000
 *     responses:
 *       200:
 *         description: Booking deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: Booking deleted successfully
 *               data: null
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Cannot delete other users' bookings
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Access denied. You can only delete your own bookings.
 *               data: null
 *       404:
 *         description: Booking not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete('/:id', validateBookingId, handleValidationErrors, deleteBooking);

export default router;
