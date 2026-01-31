import prisma from '../config/database.js';

export const getRooms = async (req, res, next) => {
  try {
    const rooms = await prisma.room.findMany({
      orderBy: {
        name: 'asc',
      },
      include: {
        _count: {
          select: {
            bookings: true,
          },
        },
        photos: {
          where: {
            isCover: true,
          },
          take: 1,
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
    
    // Transform rooms to include cover_photo
    const roomsWithCover = rooms.map((room) => ({
      ...room,
      coverPhoto: room.photos[0]?.photoUrl || null,
      photos: undefined, // Remove photos array from response
    }));
    
    res.status(200).json({
      success: true,
      message: 'Rooms retrieved successfully',
      data: roomsWithCover,
    });
  } catch (error) {
    next(error);
  }
};

export const getRoomById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        bookings: {
          where: {
            startTime: {
              gte: new Date(),
            },
            status: 'CONFIRM',
          },
          orderBy: {
            startTime: 'asc',
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        photos: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
    
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
        data: null,
      });
    }
    
    // Transform to include cover_photo
    const roomWithCover = {
      ...room,
      coverPhoto: room.photos.find((photo) => photo.isCover)?.photoUrl || null,
      photos: undefined, // Remove photos array from response
    };
    
    res.status(200).json({
      success: true,
      message: 'Room retrieved successfully',
      data: roomWithCover,
    });
  } catch (error) {
    next(error);
  }
};

export const createRoom = async (req, res, next) => {
  try {
    const { name, capacity, location } = req.body;

    const room = await prisma.room.create({
      data: {
        name,
        capacity,
        location,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: room,
    });
  } catch (error) {
    next(error);
  }
};

export const updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, capacity, location } = req.body;

    const room = await prisma.room.update({
      where: { id },
      data: {
        name,
        capacity,
        location,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Room updated successfully',
      data: room,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.room.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: 'Room deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};
