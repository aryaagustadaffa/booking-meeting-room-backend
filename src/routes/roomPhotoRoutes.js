import express from 'express';
import {
  uploadRoomPhotos,
  setCoverPhoto,
  deletePhoto,
  getRoomPhotos,
} from '../controllers/roomPhotoController.js';
import { uploadRoomPhotos as uploadMiddleware, checkUploadRateLimit } from '../config/multer.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All room photo routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /rooms/{id}/photos:
 *   post:
 *     summary: Upload multiple photos to a room (Admin only)
 *     description: Upload up to 5 photos for a room. First photo will be set as cover automatically.
 *     tags:
 *       - Room Photos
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
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               photos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 maxItems: 5
 *                 description: Array of photo files (max 5)
 *     responses:
 *       201:
 *         description: Photos uploaded successfully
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
 *                   example: Photos uploaded successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     uploaded:
 *                       type: integer
 *                       example: 3
 *                     photos:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             format: uuid
 *                           roomId:
 *                             type: string
 *                             format: uuid
 *                           photoUrl:
 *                             type: string
 *                             example: /uploads/rooms/gallery/room-xxx-xxx-123456789.jpg
 *                           isCover:
 *                             type: boolean
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *       400:
 *         description: Bad request - No files or invalid files
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
 *       429:
 *         description: Too many requests - Rate limit exceeded
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  '/rooms/:id/photos',
  checkUploadRateLimit,
  authorize('ADMIN'),
  uploadMiddleware.array('photos', 5),
  uploadRoomPhotos
);

/**
 * @swagger
 * /rooms/photos/{photo_id}/set-cover:
 *   patch:
 *     summary: Set a photo as room cover (Admin only)
 *     description: Set a specific photo as the cover photo for the room. Only one photo can be cover at a time.
 *     tags:
 *       - Room Photos
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: photo_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Photo ID
 *     responses:
 *       200:
 *         description: Cover photo set successfully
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
 *                   example: Cover photo set successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     roomId:
 *                       type: string
 *                       format: uuid
 *                     photoUrl:
 *                       type: string
 *                     isCover:
 *                       type: boolean
 *                       example: true
 *                     createdAt:
 *                       type: string
 *                       format: date-time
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
 *         description: Photo not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.patch(
  '/rooms/photos/:photo_id/set-cover',
  authorize('ADMIN'),
  setCoverPhoto
);

/**
 * @swagger
 * /rooms/photos/{photo_id}:
 *   delete:
 *     summary: Delete a room photo (Admin only)
 *     description: Delete a photo from a room. If the deleted photo was the cover, the most recent photo will be set as the new cover.
 *     tags:
 *       - Room Photos
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: photo_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Photo ID
 *     responses:
 *       200:
 *         description: Photo deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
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
 *         description: Photo not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete(
  '/rooms/photos/:photo_id',
  authorize('ADMIN'),
  deletePhoto
);

/**
 * @swagger
 * /rooms/{id}/photos:
 *   get:
 *     summary: Get all photos for a room
 *     description: Retrieve all photos for a specific room with pagination support.
 *     tags:
 *       - Room Photos
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Room ID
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
 *     responses:
 *       200:
 *         description: Photos retrieved successfully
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
 *                   example: Photos retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     photos:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             format: uuid
 *                           roomId:
 *                             type: string
 *                             format: uuid
 *                           photoUrl:
 *                             type: string
 *                           isCover:
 *                             type: boolean
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       404:
 *         description: Room not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/rooms/:id/photos', getRoomPhotos);

export default router;
