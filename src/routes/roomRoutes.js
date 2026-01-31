import express from 'express';
import {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
} from '../controllers/roomController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * /rooms:
 *   get:
 *     summary: Get all rooms
 *     description: Retrieve a list of all available rooms with cover photo and booking counts
 *     tags:
 *       - Rooms
 *     responses:
 *       200:
 *         description: Rooms retrieved successfully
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
 *                   example: Rooms retrieved successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       name:
 *                         type: string
 *                       capacity:
 *                         type: integer
 *                       location:
 *                         type: string
 *                       coverPhoto:
 *                         type: string
 *                         format: uri
 *                         nullable: true
 *                         description: URL of the cover photo
 *                         example: /uploads/rooms/gallery/room-xxx-yyy-123456789.jpg
 *                       _count:
 *                         type: object
 *                         properties:
 *                           bookings:
 *                             type: integer
 *             examples:
 *               success:
 *                 summary: Successful response
 *                 value:
 *                   success: true
 *                   message: Rooms retrieved successfully
 *                   data:
 *                     - id: 550e8400-e29b-41d4-a716-446655440000
 *                       name: Meeting Room A
 *                       capacity: 10
 *                       location: Floor 1
 *                       coverPhoto: /uploads/rooms/gallery/room-xxx-yyy-123456789.jpg
 *                       _count:
 *                         bookings: 5
 *                     - id: 660e8400-e29b-41d4-a716-446655440001
 *                       name: Meeting Room B
 *                       capacity: 20
 *                       location: Floor 2
 *                       coverPhoto: null
 *                       _count:
 *                         bookings: 3
 */
router.get('/', getRooms);

/**
 * @swagger
 * /rooms/{id}:
 *   get:
 *     summary: Get room by ID
 *     description: Retrieve details of a specific room with upcoming bookings
 *     tags:
 *       - Rooms
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Room ID
 *         example: 550e8400-e29b-41d4-a716-446655440000
 *     responses:
 *       200:
 *         description: Room retrieved successfully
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
 *                   example: Room retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     name:
 *                       type: string
 *                     capacity:
 *                       type: integer
 *                     location:
 *                       type: string
 *                     bookings:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             format: uuid
 *                           startTime:
 *                             type: string
 *                             format: date-time
 *                           endTime:
 *                             type: string
 *                             format: date-time
 *                           status:
 *                             type: string
 *                             enum: [CONFIRM, CANCEL]
 *                           user:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                                 format: uuid
 *                               name:
 *                                 type: string
 *             examples:
 *               success:
 *                 summary: Successful response
 *                 value:
 *                   success: true
 *                   message: Room retrieved successfully
 *                   data:
 *                     id: 550e8400-e29b-41d4-a716-446655440000
 *                     name: Meeting Room A
 *                     capacity: 10
 *                     location: Floor 1
 *                     bookings: []
 *       404:
 *         description: Room not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Room not found
 *               data: null
 */
router.get('/:id', getRoomById);

/**
 * @swagger
 * /rooms:
 *   post:
 *     summary: Create a new room (Admin only)
 *     description: Create a new meeting room. Requires admin role.
 *     tags:
 *       - Rooms
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateRoomRequest'
 *           examples:
 *             example1:
 *               summary: Create room example
 *               value:
 *                 name: Meeting Room D
 *                 capacity: 15
 *                 location: Floor 4
 *     responses:
 *       201:
 *         description: Room created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             examples:
 *               success:
 *                 summary: Successful creation
 *                 value:
 *                   success: true
 *                   message: Room created successfully
 *                   data:
 *                     id: 550e8400-e29b-41d4-a716-446655440000
 *                     name: Meeting Room D
 *                     capacity: 15
 *                     location: Floor 4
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
 */
router.post('/', authenticate, authorize('ADMIN'), createRoom);

/**
 * @swagger
 * /rooms/{id}:
 *   put:
 *     summary: Update room (Admin only)
 *     description: Update details of an existing room. Requires admin role.
 *     tags:
 *       - Rooms
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Room ID
 *         example: 550e8400-e29b-41d4-a716-446655440000
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateRoomRequest'
 *           examples:
 *             example1:
 *               summary: Update room example
 *               value:
 *                 name: Meeting Room D Updated
 *                 capacity: 20
 *                 location: Floor 4
 *     responses:
 *       200:
 *         description: Room updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             examples:
 *               success:
 *                 summary: Successful update
 *                 value:
 *                   success: true
 *                   message: Room updated successfully
 *                   data:
 *                     id: 550e8400-e29b-41d4-a716-446655440000
 *                     name: Meeting Room D Updated
 *                     capacity: 20
 *                     location: Floor 4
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
 *       404:
 *         description: Room not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put('/:id', authenticate, authorize('ADMIN'), updateRoom);

/**
 * @swagger
 * /rooms/{id}:
 *   delete:
 *     summary: Delete room (Admin only)
 *     description: Delete a room. Requires admin role.
 *     tags:
 *       - Rooms
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Room ID
 *         example: 550e8400-e29b-41d4-a716-446655440000
 *     responses:
 *       200:
 *         description: Room deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: Room deleted successfully
 *               data: null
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
 *       404:
 *         description: Room not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete('/:id', authenticate, authorize('ADMIN'), deleteRoom);

export default router;
