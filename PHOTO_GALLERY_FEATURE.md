# Multi-Photo Gallery Feature Documentation

## Overview

Multi-photo gallery feature untuk setiap meeting room telah ditambahkan ke backend. Fitur ini memungkinkan admin untuk upload, mengelola, dan menghapus foto-foto ruangan.

## Features

### 1. Upload Multiple Photos (Admin Only)

**Endpoint:** `POST /api/rooms/:id/photos`

**Akses:** Admin only

**Upload:**
- Multiple file upload (max 5 foto per request)
- Menggunakan multer dengan `.array("photos", 5)`

**Validasi:**
- Max size per file: 2MB
- Format allowed: jpg, jpeg, png, webp
- MIME type validation
- Extension whitelist

**Rename format:** `room-{room_id}-{uuid}-{timestamp}.ext`

**Storage folder:** `/uploads/rooms/gallery`

### 2. Upload Rules

**Gunakan:**
- `multer` dengan `.array("photos", 5)`

**Validasi:**
- Max size per file: 2MB
- Format allowed: jpg, jpeg, png, webp
- MIME type validation
- Extension whitelist
- Prevent filename overwrite dengan UUID + timestamp

### 3. Database Design

**Tabel baru:** `room_photos`

**Fields:**
- `id` (UUID)
- `room_id` (FK)
- `photo_url`
- `is_cover` (boolean, default false)
- `created_at`

**Index:** Index pada `room_id` untuk performance optimization

### 4. Set Cover Photo

**Endpoint:** `PATCH /api/rooms/photos/:photo_id/set-cover`

**Rules:**
- Hanya satu foto yang boleh `is_cover = true` per room
- Saat set cover baru: otomatis reset cover lama

### 5. Delete Photo

**Endpoint:** `DELETE /api/rooms/photos/:photo_id`

**Behavior:**
- File fisik dihapus dari storage
- Record database ikut terhapus
- Jika foto yang dihapus adalah cover: sistem otomatis set foto terbaru sebagai cover
- Jika tidak ada foto tersisa → cover = null

### 6. Update Room API

**GET /api/rooms**
- Response sekarang menambahkan:
  - `cover_photo`: URL dari cover photo (string | null)
  - `photos`: Array dari photo objects (dihapus dari response untuk list)

**GET /api/rooms/:id**
- Response sekarang menambahkan:
  - `room.cover_photo`: URL dari cover photo (string | null)
  - `room.photos`: Array dari photo objects

### 7. Integrasi ke Booking API

**GET /api/bookings**
- Response sekarang menambahkan:
  - `room.cover_photo`: URL dari cover photo (string | null)

**GET /api/bookings/:id**
- Response sekarang menambahkan:
  - `room.cover_photo`: URL dari cover photo (string | null)

### 8. Performance Optimization

**Fitur:**
- Lazy loading support untuk photos
- Pagination gallery (optional)
- Index pada `room_id` di database

### 9. Security

**Implementasikan:**
- MIME type validation
- Extension whitelist
- Rate limit upload endpoint (10 uploads per minute per user)
- Prevent overwrite filename
- Admin-only access untuk upload, set cover, delete

## Contoh Request & Response

### Upload Photos

**Request:**
```bash
curl -X POST http://localhost:3000/api/rooms/550e8400-e29b-41d4-a716-446655440000/photos \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "photos=@/path/to/photo1.jpg" \
  -F "photos=@/path/to/photo2.jpg" \
  -F "photos=@/path/to/photo3.jpg"
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Photos uploaded successfully",
  "data": {
    "uploaded": 3,
    "photos": [
      {
        "id": "uuid",
        "roomId": "550e8400-e29b-41d4-a716-446655440000",
        "photoUrl": "/uploads/rooms/gallery/room-550e8400-e29b-41d4-a716-446655440000-xxx-yyy-123456789.jpg",
        "isCover": true,
        "createdAt": "2024-01-15T08:00:00.000Z"
      },
      {
        "id": "uuid",
        "roomId": "550e8400-e29b-41d4-a716-4466554400000",
        "photoUrl": "/uploads/rooms/gallery/room-550e8400-e29b-41d4-a716-4466554400000-xxx-yyy-123456789.jpg",
        "isCover": false,
        "createdAt": "2024-01-15T08:00:01.000Z"
      },
      {
        "id": "uuid",
        "roomId": "550e8400-e29b-41d4-a716-4466554400000",
        "photoUrl": "/uploads/rooms/gallery/room-550e8400-e29b-41d4-a716-4466554400000-xxx-yyy-123456789.jpg",
        "isCover": false,
        "createdAt": "2024-01-15T08:00:02.000Z"
      }
    ]
  }
}
```

### Set Cover Photo

**Request:**
```bash
curl -X PATCH http://localhost:3000/api/rooms/photos/PHOTO_UUID/set-cover \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Cover photo set successfully",
  "data": {
    "id": "PHOTO_UUID",
    "roomId": "550e8400-e29b-41d4-a716-4466554400000",
    "photoUrl": "/uploads/rooms/gallery/room-550e8400-e29b-41d4-a716-4466554400000-xxx-yyy-123456789.jpg",
    "isCover": true,
    "createdAt": "2024-01-15T08:00:00.000Z"
  }
}
```

### Delete Photo

**Request:**
```bash
curl -X DELETE http://localhost:3000/api/rooms/photos/PHOTO_UUID \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Photo deleted successfully",
  "data": null
}
```

### Get Room with Photos

**Request:**
```bash
curl http://localhost:3000/api/rooms/ROOM_UUID
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Room retrieved successfully",
  "data": {
    "id": "ROOM_UUID",
    "name": "Meeting Room A",
    "capacity": 10,
    "location": "Floor 1",
    "coverPhoto": "/uploads/rooms/gallery/room-ROOM_UUID-xxx-yyy-123456789.jpg",
    "_count": {
      "bookings": 5
    }
  }
}
```

### Get Room Photos

**Request:**
```bash
curl http://localhost:3000/api/rooms/ROOM_UUID/photos?page=1&limit=10
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Photos retrieved successfully",
  "data": {
    "photos": [
      {
        "id": "uuid",
        "roomId": "ROOM_UUID",
        "photoUrl": "/uploads/rooms/gallery/room-ROOM_UUID-xxx-yyy-123456789.jpg",
        "isCover": true,
        "createdAt": "2024-01-15T08:00:00.000Z"
      },
      {
        "id": "uuid",
        "roomId": "ROOM_UUID",
        "photoUrl": "/uploads/rooms/gallery/room-ROOM_UUID-xxx-yyy-123456789.jpg",
        "isCover": false,
        "createdAt": "2024-01-15T08:00:01.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 2,
      "totalItems": 15,
      "itemsPerPage": 10
    }
  }
}
```

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "No files uploaded",
  "data": null
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Authentication required",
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
  "message": "Room not found",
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

### 429 Too Many Requests
```json
{
  "success": false,
  "message": "Too many upload attempts. Please try again later.",
  "data": null
}
```

## Cara Menjalankan

1. **Setup database:**
   ```bash
   npx prisma migrate dev
   ```

2. **Start server:**
   ```bash
   npm run dev
   ```

3. **Upload photos via Postman:**
   - Method: POST
   - URL: `http://localhost:3000/api/rooms/:id/photos`
   - Headers: `Authorization: Bearer YOUR_ADMIN_JWT_TOKEN`
   - Body type: `multipart/form-data`
   - Key: `photos`
   - Type: `File`
   - Select up to 5 photos

4. **Access Swagger UI:**
   ```
   http://localhost:3000/api/docs
   ```

## Struktur Folder

```
uploads/
└── rooms/
    └── gallery/
        ├── room-xxx-xxx-yyy-123456789.jpg
        ├── room-xxx-xxx-yyy-123456790.jpg
        └── ...
```

## Security Notes

- Semua endpoint upload, set cover, dan delete membutuhkan admin role
- Rate limiting mencegah abuse (10 uploads per menit per user)
- File type dan extension divalidasi untuk mencegah malicious uploads
- Filename menggunakan UUID + timestamp untuk mencegah overwrite
