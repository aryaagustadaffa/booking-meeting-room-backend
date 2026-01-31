import prisma from '../config/database.js';

export const getBookings = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = 'startTime',
      sortOrder = 'desc',
      status,
      roomId,
      date,
    } = req.query;

    const skip = (page - 1) * limit;
    const where = {};

    // Filter based on user role
    if (req.user.role === 'USER') {
      where.userId = req.user.id;
    }

    // Filter by status
    if (status) {
      where.status = status;
    }

    // Filter by room
    if (roomId) {
      where.roomId = roomId;
    }

    // Filter by date
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      where.startTime = {
        gte: startDate,
        lte: endDate,
      };
    }

    // Get bookings
    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          room: {
            select: {
              id: true,
              name: true,
              capacity: true,
              location: true,
            },
            include: {
              photos: {
                where: {
                  isCover: true,
                },
                take: 1,
              },
            },
          },
        },
      }),
      prisma.booking.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      message: 'Bookings retrieved successfully',
      data: {
        bookings,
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

export const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        room: {
          select: {
            id: true,
            name: true,
            capacity: true,
            location: true,
          },
          include: {
            photos: {
              where: {
                isCover: true,
              },
              take: 1,
            },
          },
        },
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
        data: null,
      });
    }

    // Check access permission
    if (req.user.role === 'USER' && booking.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own bookings.',
        data: null,
      });
    }

    // Transform to include cover_photo
    const bookingWithCover = {
      ...booking,
      room: {
        ...booking.room,
        coverPhoto: booking.room.photos[0]?.photoUrl || null,
      },
    };
    
    res.status(200).json({
      success: true,
      message: 'Booking retrieved successfully',
      data: bookingWithCover,
    });
  } catch (error) {
    next(error);
  }
};

export const createBooking = async (req, res, next) => {
  try {
    const { roomId, startTime, endTime, description } = req.body;

    // Validate dates
    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start < now) {
      return res.status(400).json({
        success: false,
        message: 'Start time cannot be in the past',
        data: null,
      });
    }

    if (end <= start) {
      return res.status(400).json({
        success: false,
        message: 'End time must be after start time',
        data: null,
      });
    }

    // Check for double booking
    const existingBooking = await prisma.booking.findFirst({
      where: {
        roomId,
        status: 'CONFIRM',
        OR: [
          {
            AND: [
              { startTime: { lte: start } },
              { endTime: { gt: start } },
            ],
          },
          {
            AND: [
              { startTime: { lt: end } },
              { endTime: { gte: end } },
            ],
          },
          {
            AND: [
              { startTime: { gte: start } },
              { endTime: { lte: end } },
            ],
          },
        ],
      },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'Room is already booked for this time slot',
        data: null,
      });
    }

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        userId: req.user.id,
        roomId,
        startTime: start,
        endTime: end,
        description,
        status: 'CONFIRM',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        room: {
          select: {
            id: true,
            name: true,
            capacity: true,
            location: true,
          },
        },
      },
    });

    // Transform to include cover_photo
    const bookingWithCover = {
      ...booking,
      room: {
        ...booking.room,
        coverPhoto: booking.room.photos[0]?.photoUrl || null,
      },
    };
    
    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: bookingWithCover,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { roomId, startTime, endTime, description } = req.body;

    // Get existing booking
    const existingBooking = await prisma.booking.findUnique({
      where: { id },
    });

    if (!existingBooking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
        data: null,
      });
    }

    // Check if booking can be edited
    if (existingBooking.status === 'CANCEL') {
      return res.status(400).json({
        success: false,
        message: 'Cannot edit cancelled bookings',
        data: null,
      });
    }

    // Check access permission
    if (req.user.role === 'USER' && existingBooking.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only edit your own bookings.',
        data: null,
      });
    }

    // Prepare update data
    const updateData = {};
    if (roomId) updateData.roomId = roomId;
    if (startTime) updateData.startTime = new Date(startTime);
    if (endTime) updateData.endTime = new Date(endTime);
    if (description !== undefined) updateData.description = description;

    // Validate dates if provided
    if (startTime || endTime) {
      const now = new Date();
      const start = startTime ? new Date(startTime) : existingBooking.startTime;
      const end = endTime ? new Date(endTime) : existingBooking.endTime;

      if (start < now) {
        return res.status(400).json({
          success: false,
          message: 'Start time cannot be in the past',
          data: null,
        });
      }

      if (end <= start) {
        return res.status(400).json({
          success: false,
          message: 'End time must be after start time',
          data: null,
        });
      }

      // Check for double booking (excluding current booking)
      const roomToCheck = roomId || existingBooking.roomId;
      const conflictingBooking = await prisma.booking.findFirst({
        where: {
          id: { not: id },
          roomId: roomToCheck,
          status: 'CONFIRM',
          OR: [
            {
              AND: [
                { startTime: { lte: start } },
                { endTime: { gt: start } },
              ],
            },
            {
              AND: [
                { startTime: { lt: end } },
                { endTime: { gte: end } },
              ],
            },
            {
              AND: [
                { startTime: { gte: start } },
                { endTime: { lte: end } },
              ],
            },
          ],
        },
      });

      if (conflictingBooking) {
        return res.status(409).json({
          success: false,
          message: 'Room is already booked for this time slot',
          data: null,
        });
      }
    }

    // Update booking
    const booking = await prisma.booking.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        room: {
          select: {
            id: true,
            name: true,
            capacity: true,
            location: true,
          },
        },
      },
    });

    // Transform to include cover_photo
    const bookingWithCover = {
      ...booking,
      room: {
        ...booking.room,
        coverPhoto: booking.room.photos[0]?.photoUrl || null,
      },
    };
    
    res.status(200).json({
      success: true,
      message: 'Booking updated successfully',
      data: bookingWithCover,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Get existing booking
    const existingBooking = await prisma.booking.findUnique({
      where: { id },
    });

    if (!existingBooking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
        data: null,
      });
    }

    // Update booking status
    const booking = await prisma.booking.update({
      where: { id },
      data: { status },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        room: {
          select: {
            id: true,
            name: true,
            capacity: true,
            location: true,
          },
        },
      },
    });

    // Transform to include cover_photo
    const bookingWithCover = {
      ...booking,
      room: {
        ...booking.room,
        coverPhoto: booking.room.photos[0]?.photoUrl || null,
      },
    };
    
    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      data: bookingWithCover,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Get existing booking
    const existingBooking = await prisma.booking.findUnique({
      where: { id },
    });

    if (!existingBooking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
        data: null,
      });
    }

    // Check access permission
    if (req.user.role === 'USER' && existingBooking.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own bookings.',
        data: null,
      });
    }

    // Delete booking
    await prisma.booking.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: 'Booking deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};
