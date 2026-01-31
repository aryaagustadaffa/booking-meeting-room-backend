import { body, param, validationResult } from 'express-validator';

export const validateCreateBooking = [
  body('roomId')
    .trim()
    .notEmpty()
    .withMessage('Room ID is required')
    .isUUID()
    .withMessage('Invalid Room ID format'),
  
  body('startTime')
    .trim()
    .notEmpty()
    .withMessage('Start time is required')
    .isISO8601()
    .withMessage('Invalid start time format (ISO 8601)'),
  
  body('endTime')
    .trim()
    .notEmpty()
    .withMessage('End time is required')
    .isISO8601()
    .withMessage('Invalid end time format (ISO 8601)'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
];

export const validateUpdateBooking = [
  param('id')
    .isUUID()
    .withMessage('Invalid booking ID format'),
  
  body('roomId')
    .optional()
    .trim()
    .isUUID()
    .withMessage('Invalid Room ID format'),
  
  body('startTime')
    .optional()
    .trim()
    .isISO8601()
    .withMessage('Invalid start time format (ISO 8601)'),
  
  body('endTime')
    .optional()
    .trim()
    .isISO8601()
    .withMessage('Invalid end time format (ISO 8601)'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
];

export const validateBookingId = [
  param('id')
    .isUUID()
    .withMessage('Invalid booking ID format'),
];

export const validateBookingStatus = [
  param('id')
    .isUUID()
    .withMessage('Invalid booking ID format'),
  
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['CONFIRM', 'CANCEL'])
    .withMessage('Status must be either CONFIRM or CANCEL'),
];

export const validateBookingList = [
  body('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  body('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  body('sortBy')
    .optional()
    .isIn(['createdAt', 'startTime', 'endTime', 'status'])
    .withMessage('Invalid sort field'),
  
  body('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
  
  body('status')
    .optional()
    .isIn(['CONFIRM', 'CANCEL'])
    .withMessage('Status must be either CONFIRM or CANCEL'),
  
  body('roomId')
    .optional()
    .isUUID()
    .withMessage('Invalid Room ID format'),
  
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format (ISO 8601)'),
];

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      data: null,
      errors: errors.array(),
    });
  }
  next();
};
