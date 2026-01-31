import prisma from '../config/database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadRoomPhotos = async (req, res, next) => {
  try {
    const { id: roomId } = req.params;

    // Check if room exists
    const room = await prisma.room.findUnique({
      where: { id: roomId },
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
        data: null,
      });
    }

    // Get uploaded files
    const files = req.files;
    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded',
        data: null,
      });
    }

    // Create photo records in database
    const photos = files.map((file) => {
      const photoUrl = `/uploads/rooms/gallery/${file.filename}`;
      return {
        roomId,
        photoUrl: photoUrl,
        isCover: false, // Default to false, first photo will be set as cover
      };
    });

    // Create photos one by one to get the created records with IDs
    const createdPhotos = [];
    for (const photo of photos) {
      const created = await prisma.roomPhoto.create({
        data: photo,
      });
      createdPhotos.push(created);
    }

    // If this is the first photo for the room, set it as cover
    const existingPhotos = await prisma.roomPhoto.findMany({
      where: { roomId },
      orderBy: { createdAt: 'asc' },
    });

    if (existingPhotos.length === files.length) {
      // All photos are new, set first one as cover
      await prisma.roomPhoto.update({
        where: { id: createdPhotos[0].id },
        data: { isCover: true },
      });
    }

    res.status(201).json({
      success: true,
      message: 'Photos uploaded successfully',
      data: {
        uploaded: files.length,
        photos: await prisma.roomPhoto.findMany({
          where: { roomId },
          orderBy: { createdAt: 'desc' },
        }),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const setCoverPhoto = async (req, res, next) => {
  try {
    const { photo_id: photoId } = req.params;

    // Get the photo
    const photo = await prisma.roomPhoto.findUnique({
      where: { id: photoId },
      include: {
        room: true,
      },
    });

    if (!photo) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found',
        data: null,
      });
    }

    // Reset all photos for this room to not be cover
    await prisma.roomPhoto.updateMany({
      where: {
        roomId: photo.roomId,
        id: { not: photoId },
      },
      data: { isCover: false },
    });

    // Set the selected photo as cover
    const updatedPhoto = await prisma.roomPhoto.update({
      where: { id: photoId },
      data: { isCover: true },
    });

    res.status(200).json({
      success: true,
      message: 'Cover photo set successfully',
      data: updatedPhoto,
    });
  } catch (error) {
    next(error);
  }
};

export const deletePhoto = async (req, res, next) => {
  try {
    const { photo_id: photoId } = req.params;

    // Get the photo
    const photo = await prisma.roomPhoto.findUnique({
      where: { id: photoId },
      include: {
        room: true,
      },
    });

    if (!photo) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found',
        data: null,
      });
    }

    // Delete physical file
    const filePath = path.join(__dirname, '../../', photo.photoUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Check if the deleted photo was the cover
    const wasCover = photo.isCover;

    // Delete photo record from database
    await prisma.roomPhoto.delete({
      where: { id: photoId },
    });

    // If the deleted photo was cover, set the most recent photo as new cover
    if (wasCover) {
      const remainingPhotos = await prisma.roomPhoto.findMany({
        where: { roomId: photo.roomId },
        orderBy: { createdAt: 'desc' },
      });

      if (remainingPhotos.length > 0) {
        await prisma.roomPhoto.update({
          where: { id: remainingPhotos[0].id },
          data: { isCover: true },
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Photo deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const getRoomPhotos = async (req, res, next) => {
  try {
    const { id: roomId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const [photos, total] = await Promise.all([
      prisma.roomPhoto.findMany({
        where: { roomId },
        orderBy: { createdAt: 'desc' },
        skip: parseInt(skip),
        take: parseInt(limit),
      }),
      prisma.roomPhoto.count({ where: { roomId } }),
    ]);

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      message: 'Photos retrieved successfully',
      data: {
        photos,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems: total,
          itemsPerPage: parseInt(limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
