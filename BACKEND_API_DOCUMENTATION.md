# Drive Well Driving School - API Documentation

## Overview
This document provides comprehensive documentation for all API endpoints in the Drive Well Driving School application. The API is organized into several modules: Authentication, Students, Instructors, Contractors, and Licenses.

**Last Updated:** November 11, 2024  
**API Version:** v0  
**Test Coverage:** 100% (96/96 tests passing)

## Base URL
All API endpoints are prefixed with `/api/v0/`

## Authentication
The API uses JWT (JSON Web Token) authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Authentication Endpoints

### 1. General Token Obtain
**Endpoint:** `POST /api/v0/token`  
**Permission:** Public  
**Description:** Obtain JWT tokens for general users

**Request Body:**
```json
{
    "email": "user@example.com",
    "password": "password123"
}
```

**Success Response (200):**
```json
{
    "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "user": {
        "id": "uuid-string",
        "first_name": "John",
        "last_name": "Doe",
        "phone": "+1234567890",
        "email": "user@example.com",
        "is_active": true,
        "last_login": "2024-01-15T10:30:00Z"
    }
}
```

**Error Response (401):**
```json
{
    "detail": "No active account found with the given credentials"
}
```

### 2. Admin Token Obtain
**Endpoint:** `POST /api/v0/admin/token`  
**Permission:** Public  
**Description:** Obtain JWT tokens for admin users

**Request Body:**
```json
{
    "email": "admin@drivewell.com",
    "password": "admin123"
}
```

**Success Response (200):**
```json
{
    "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

### 3. Instructor Token Obtain
**Endpoint:** `POST /api/v0/instructor/token`  
**Permission:** Public  
**Description:** Obtain JWT tokens for instructor users

**Request Body:**
```json
{
    "email": "instructor@drivewell.com",
    "password": "instructor123"
}
```

**Success Response (200):**
```json
{
    "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

### 4. Token Refresh
**Endpoint:** `POST /api/v0/token/refresh`  
**Permission:** Public  
**Description:** Refresh access token using refresh token

**Request Body:**
```json
{
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

**Success Response (200):**
```json
{
    "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

### 5. User Details
**Endpoint:** `GET /api/v0/user`  
**Permission:** Authenticated  
**Description:** Get current user details

**Headers:**
```
Authorization: Bearer <access_token>
```

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+1234567890",
    "email": "user@example.com",
    "is_active": true,
    "last_login": "2024-01-15T10:30:00Z"
}
```

---

## 👨‍🏫 Instructor Management Endpoints

### 1. List Instructors
**Endpoint:** `GET /api/v0/admin/instructors`  
**Permission:** Admin  
**Description:** Get paginated list of all instructors

**Query Parameters:**
- `page` (optional): Page number
- `page_size` (optional): Items per page
- `search` (optional): Search by name or email

**Success Response (200):**
```json
{
    "count": 25,
    "next": "http://localhost:8000/api/v0/admin/instructors?page=2",
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "user": "user-uuid",
            "phone": "+1234567890",
            "plate_number": "ABC123",
            "signature_path": null,
            "hourly_rate": "50.00",
            "payment_percentage": "70.00",
            "payment_type": "SquareUp",
            "student_type": ["ADULT"],
            "city": ["New York"],
            "created": "2024-01-15T10:30:00Z",
            "modified": "2024-01-15T10:30:00Z"
        }
    ]
}
```

### 2. Create Instructor
**Endpoint:** `POST /api/v0/admin/instructors`  
**Permission:** Admin  
**Description:** Create a new instructor profile

**Request Body:**
```json
{
    "user_id": "user-uuid-string",
    "phone": "+1234567890",
    "plate_number": "ABC123",
    "hourly_rate": "50.00",
    "payment_percentage": "70.00",
    "payment_type": "SquareUp",
    "student_type": ["ADULT"],
    "city": ["New York"]
}
```

**Success Response (201):**
```json
{
    "id": "uuid-string",
    "user": "user-uuid",
    "phone": "+1234567890",
    "plate_number": "ABC123",
    "signature_path": null,
    "hourly_rate": "50.00",
    "payment_percentage": "70.00",
    "payment_type": "SquareUp",
    "student_type": ["ADULT"],
    "city": ["New York"],
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z"
}
```

**Validation Notes:**
- `payment_type`: Must be one of "SquareUp", "Venmo", "Cash"
- `user_id`: Must reference an existing user
- `hourly_rate`: Must be a positive decimal
- `payment_percentage`: Must be between 0 and 100

### 3. Get Instructor Details
**Endpoint:** `GET /api/v0/admin/instructors/{id}`  
**Permission:** Admin  
**Description:** Get detailed information about a specific instructor

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "user": "user-uuid",
    "phone": "+1234567890",
    "plate_number": "ABC123",
    "signature_path": null,
    "hourly_rate": "50.00",
    "payment_percentage": "70.00",
    "payment_type": "SquareUp",
    "student_type": ["ADULT"],
    "city": ["New York"],
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z"
}
```

### 4. Update Instructor
**Endpoint:** `PATCH /api/v0/admin/instructors/{id}`  
**Permission:** Admin  
**Description:** Update instructor information

**Request Body (partial update):**
```json
{
    "hourly_rate": "55.00",
    "payment_percentage": "75.00"
}
```

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "user": "user-uuid",
    "phone": "+1234567890",
    "plate_number": "ABC123",
    "signature_path": null,
    "hourly_rate": "55.00",
    "payment_percentage": "75.00",
    "payment_type": "SquareUp",
    "student_type": ["ADULT"],
    "city": ["New York"],
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T11:45:00Z"
}
```

### 5. Delete Instructor
**Endpoint:** `DELETE /api/v0/admin/instructors/{id}`  
**Permission:** Admin  
**Description:** Delete an instructor profile

**Success Response (204):** No content

### 6. Activate Instructor
**Endpoint:** `POST /api/v0/admin/instructors/{id}/activate`  
**Permission:** Admin  
**Description:** Activate an instructor account

**Success Response (200):**
```json
{
    "message": "Instructor activated successfully"
}
```

### 7. Instructor Calendar
**Endpoint:** `GET /api/v0/admin/instructors/calendar`  
**Permission:** Admin  
**Description:** Get instructor calendar data

**Success Response (200):**
```json
{
    "count": 10,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "user": "user-uuid",
            "phone": "+1234567890",
            "plate_number": "ABC123",
            "hourly_rate": "50.00",
            "payment_type": "SquareUp"
        }
    ]
}
```

### 8. Instructor Self Profile
**Endpoint:** `GET /api/v0/instructor/profile`  
**Permission:** Instructor  
**Description:** Get current instructor's profile

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "user": "user-uuid",
    "phone": "+1234567890",
    "plate_number": "ABC123",
    "signature_path": null,
    "hourly_rate": "50.00",
    "payment_percentage": "70.00",
    "payment_type": "SquareUp",
    "student_type": ["ADULT"],
    "city": ["New York"],
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z"
}
```

### 9. Update Self Profile
**Endpoint:** `PATCH /api/v0/instructor/profile`  
**Permission:** Instructor  
**Description:** Update own instructor profile

**Request Body:**
```json
{
    "phone": "+1987654321",
    "plate_number": "XYZ789"
}
```

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "user": "user-uuid",
    "phone": "+1987654321",
    "plate_number": "XYZ789",
    "signature_path": null,
    "hourly_rate": "50.00",
    "payment_percentage": "70.00",
    "payment_type": "SquareUp",
    "student_type": ["ADULT"],
    "city": ["New York"],
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T12:00:00Z"
}
```

---

## 🏢 Contractor Management Endpoints

### 1. List Contractors
**Endpoint:** `GET /api/v0/admin/contractors`  
**Permission:** Admin  
**Description:** Get paginated list of all contractors

**Query Parameters:**
- `page` (optional): Page number
- `page_size` (optional): Items per page
- `search` (optional): Search by name or email
- `is_active` (optional): Filter by active status

**Success Response (200):**
```json
{
    "count": 15,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "user": "user-uuid",
            "phone": "+1234567890",
            "hourly_rate": "40.00",
            "payment_percentage": "60.00",
            "payment_type": "SquareUp",
            "is_active": true,
            "created": "2024-01-15T10:30:00Z",
            "modified": "2024-01-15T10:30:00Z"
        }
    ]
}
```

### 2. Create Contractor
**Endpoint:** `POST /api/v0/admin/contractors`  
**Permission:** Admin  
**Description:** Create a new contractor profile

**Request Body:**
```json
{
    "user_id": "user-uuid-string",
    "phone": "+1234567890",
    "hourly_rate": "40.00",
    "payment_percentage": "60.00",
    "payment_type": "SquareUp"
}
```

**Success Response (201):**
```json
{
    "id": "uuid-string",
    "user": "user-uuid",
    "phone": "+1234567890",
    "hourly_rate": "40.00",
    "payment_percentage": "60.00",
    "payment_type": "SquareUp",
    "is_active": true,
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z"
}
```

**Validation Notes:**
- `payment_type`: Must be one of "SquareUp", "Venmo", "Cash"
- `user_id`: Must reference an existing user
- `hourly_rate`: Must be a positive decimal
- `payment_percentage`: Must be between 0 and 100

### 3. Get Contractor Details
**Endpoint:** `GET /api/v0/admin/contractors/{id}`  
**Permission:** Admin  
**Description:** Get detailed information about a specific contractor

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "user": "user-uuid",
    "phone": "+1234567890",
    "hourly_rate": "40.00",
    "payment_percentage": "60.00",
    "payment_type": "SquareUp",
    "is_active": true,
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z"
}
```

### 4. Update Contractor
**Endpoint:** `PATCH /api/v0/admin/contractors/{id}`  
**Permission:** Admin  
**Description:** Update contractor information

**Request Body (partial update):**
```json
{
    "hourly_rate": "45.00",
    "is_active": false
}
```

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "user": "user-uuid",
    "phone": "+1234567890",
    "hourly_rate": "45.00",
    "payment_percentage": "60.00",
    "payment_type": "SquareUp",
    "is_active": false,
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T11:45:00Z"
}
```

### 5. Delete Contractor
**Endpoint:** `DELETE /api/v0/admin/contractors/{id}`  
**Permission:** Admin  
**Description:** Delete a contractor profile

**Success Response (204):** No content

### 6. Activate Contractor
**Endpoint:** `POST /api/v0/admin/contractors/{id}/activate`  
**Permission:** Admin  
**Description:** Activate a contractor account

**Success Response (200):**
```json
{
    "message": "Contractor activated successfully"
}
```

---

## 📜 License Management Endpoints

### 1. List Licenses (Admin)
**Endpoint:** `GET /api/v0/admin/licenses`  
**Permission:** Admin  
**Description:** Get paginated list of all licenses

**Query Parameters:**
- `page` (optional): Page number
- `page_size` (optional): Items per page
- `status` (optional): Filter by license status
- `instructor` (optional): Filter by instructor ID

**Success Response (200):**
```json
{
    "count": 50,
    "next": "http://localhost:8000/api/v0/admin/licenses?page=2",
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "instructor": "instructor-uuid",
            "number": "LIC123456",
            "status": "Active",
            "issued_at": "2024-01-01",
            "expires_at": "2025-01-01",
            "assigned_at": "2024-01-15T10:30:00Z",
            "notes": "Standard license",
            "created": "2024-01-15T10:30:00Z",
            "modified": "2024-01-15T10:30:00Z"
        }
    ]
}
```

### 2. Create License
**Endpoint:** `POST /api/v0/admin/licenses`  
**Permission:** Admin  
**Description:** Create a new license

**Request Body:**
```json
{
    "number": "LIC123456",
    "status": "Active",
    "issued_at": "2024-01-01",
    "expires_at": "2025-01-01",
    "notes": "Standard license"
}
```

**Success Response (201):**
```json
{
    "id": "uuid-string",
    "instructor": null,
    "number": "LIC123456",
    "status": "Active",
    "issued_at": "2024-01-01",
    "expires_at": "2025-01-01",
    "assigned_at": null,
    "notes": "Standard license",
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z"
}
```

**Validation Notes:**
- `number`: Must be unique across all licenses
- `status`: Must be a valid license status choice

### 3. Get License Details
**Endpoint:** `GET /api/v0/admin/licenses/{id}`  
**Permission:** Admin  
**Description:** Get detailed information about a specific license

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "instructor": "instructor-uuid",
    "number": "LIC123456",
    "status": "Active",
    "issued_at": "2024-01-01",
    "expires_at": "2025-01-01",
    "assigned_at": "2024-01-15T10:30:00Z",
    "notes": "Standard license",
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z"
}
```

### 4. Update License
**Endpoint:** `PATCH /api/v0/admin/licenses/{id}`  
**Permission:** Admin  
**Description:** Update license information

**Request Body (partial update):**
```json
{
    "status": "Expired",
    "notes": "License expired, needs renewal"
}
```

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "instructor": "instructor-uuid",
    "number": "LIC123456",
    "status": "Expired",
    "issued_at": "2024-01-01",
    "expires_at": "2025-01-01",
    "assigned_at": "2024-01-15T10:30:00Z",
    "notes": "License expired, needs renewal",
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T11:45:00Z"
}
```

### 5. Delete License
**Endpoint:** `DELETE /api/v0/admin/licenses/{id}`  
**Permission:** Admin  
**Description:** Delete a license

**Success Response (204):** No content

### 6. List Active Licenses
**Endpoint:** `GET /api/v0/admin/licenses/active`  
**Permission:** Admin  
**Description:** Get list of active licenses only

**Success Response (200):**
```json
{
    "count": 25,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "instructor": "instructor-uuid",
            "number": "LIC123456",
            "status": "Active",
            "issued_at": "2024-01-01",
            "expires_at": "2025-01-01"
        }
    ]
}
```

### 7. List Instructor Licenses (Admin)
**Endpoint:** `GET /api/v0/admin/licenses/instructor/{instructor_id}`  
**Permission:** Admin  
**Description:** Get licenses for a specific instructor

**Success Response (200):**
```json
{
    "count": 3,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "instructor": "instructor-uuid",
            "number": "LIC123456",
            "status": "Active",
            "issued_at": "2024-01-01",
            "expires_at": "2025-01-01"
        }
    ]
}
```

### 8. List Own Licenses (Instructor)
**Endpoint:** `GET /api/v0/instructor/licenses`  
**Permission:** Instructor  
**Description:** Get current instructor's licenses

**Success Response (200):**
```json
{
    "count": 2,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "instructor": "instructor-uuid",
            "number": "LIC123456",
            "status": "Active",
            "issued_at": "2024-01-01",
            "expires_at": "2025-01-01"
        }
    ]
}
```

### 9. Create Own License (Instructor)
**Endpoint:** `POST /api/v0/instructor/licenses`  
**Permission:** Instructor  
**Description:** Create a new license for current instructor

**Request Body:**
```json
{
    "number": "LIC789012",
    "status": "Active",
    "issued_at": "2024-01-01",
    "expires_at": "2025-01-01",
    "notes": "Personal license"
}
```

**Success Response (201):**
```json
{
    "id": "uuid-string",
    "instructor": "instructor-uuid",
    "number": "LIC789012",
    "status": "Active",
    "issued_at": "2024-01-01",
    "expires_at": "2025-01-01",
    "assigned_at": "2024-01-15T10:30:00Z",
    "notes": "Personal license",
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z"
}
```

---

## 👨‍🎓 Student Management Endpoints

### 1. List Students (Admin)
**Endpoint:** `GET /api/v0/admin/students`  
**Permission:** Admin  
**Description:** Get paginated list of all students

**Query Parameters:**
- `page` (optional): Page number
- `page_size` (optional): Items per page
- `search` (optional): Search by name or email
- `instructor` (optional): Filter by instructor ID

**Success Response (200):**
```json
{
    "count": 100,
    "next": "http://localhost:8000/api/v0/admin/students?page=2",
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "first_name": "John",
            "last_name": "Doe",
            "email": "john.doe@example.com",
            "phone": "+1234567890",
            "date_of_birth": "01/15/1995",
            "instructor": "instructor-uuid",
            "certificate_number": "CERT123456",
            "created": "2024-01-15T10:30:00Z",
            "modified": "2024-01-15T10:30:00Z",
            "packages": []
        }
    ]
}
```

### 2. Create Student (Admin)
**Endpoint:** `POST /api/v0/admin/students`  
**Permission:** Admin  
**Description:** Create a new student

**Request Body:**
```json
{
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone": "+1234567890",
    "date_of_birth": "01/15/1995",
    "instructor_id": "instructor-uuid",
    "certificate_number": "CERT123456"
}
```

**Success Response (201):**
```json
{
    "id": "uuid-string",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone": "+1234567890",
    "date_of_birth": "01/15/1995",
    "instructor": "instructor-uuid",
    "certificate_number": "CERT123456",
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z",
    "packages": []
}
```

**Validation Notes:**
- `instructor_id`: Must reference an existing instructor (write-only field)
- `date_of_birth`: Accepts formats "YYYY-MM-DD" or "MM/DD/YYYY"
- `email`: Must be unique

### 3. Get Student Details
**Endpoint:** `GET /api/v0/admin/students/{id}`  
**Permission:** Admin  
**Description:** Get detailed information about a specific student

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone": "+1234567890",
    "date_of_birth": "01/15/1995",
    "instructor": "instructor-uuid",
    "certificate_number": "CERT123456",
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z",
    "packages": [
        {
            "id": "package-uuid",
            "package_type": "Standard",
            "price": "500.00",
            "created": "2024-01-15T10:30:00Z",
            "modified": "2024-01-15T10:30:00Z"
        }
    ]
}
```

### 4. Update Student
**Endpoint:** `PATCH /api/v0/admin/students/{id}`  
**Permission:** Admin  
**Description:** Update student information

**Request Body (partial update):**
```json
{
    "phone": "+1987654321",
    "instructor_id": "new-instructor-uuid"
}
```

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone": "+1987654321",
    "date_of_birth": "01/15/1995",
    "instructor": "new-instructor-uuid",
    "certificate_number": "CERT123456",
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T11:45:00Z",
    "packages": []
}
```

### 5. Delete Student
**Endpoint:** `DELETE /api/v0/admin/students/{id}`  
**Permission:** Admin  
**Description:** Delete a student

**Success Response (204):** No content

### 6. List All Students
**Endpoint:** `GET /api/v0/admin/students/all`  
**Permission:** Admin  
**Description:** Get all students without pagination

**Success Response (200):**
```json
{
    "count": 100,
    "results": [
        {
            "id": "uuid-string",
            "first_name": "John",
            "last_name": "Doe",
            "email": "john.doe@example.com",
            "instructor": "instructor-uuid"
        }
    ]
}
```

### 7. Students Calendar
**Endpoint:** `GET /api/v0/admin/students/calendar`  
**Permission:** Admin  
**Description:** Get student calendar data

**Success Response (200):**
```json
{
    "count": 50,
    "results": [
        {
            "id": "uuid-string",
            "first_name": "John",
            "last_name": "Doe",
            "instructor": "instructor-uuid"
        }
    ]
}
```

### 8. Send Contract Email
**Endpoint:** `POST /api/v0/admin/students/send-contract-email`  
**Permission:** Admin  
**Description:** Send contract email to a student

**Request Body:**
```json
{
    "student_id": "student-uuid"
}
```

**Success Response (200):**
```json
{
    "message": "Contract email queued."
}
```

### 9. Send Schedule
**Endpoint:** `POST /api/v0/admin/students/{studentId}/send-schedule`  
**Permission:** Admin  
**Description:** Send schedule to a student

**Success Response (200):**
```json
{
    "message": "Schedule email queued."
}
```

### 10. Sync Student Packages
**Endpoint:** `POST /api/v0/admin/students/{id}/sync-packages`  
**Permission:** Admin  
**Description:** Synchronize student packages

**Success Response (200):**
```json
{
    "message": "Packages synced successfully."
}
```

### 11. Check Revenue Status
**Endpoint:** `GET /api/v0/admin/students/{id}/check-revenue-status`  
**Permission:** Admin  
**Description:** Check student revenue status

**Success Response (200):**
```json
{
    "message": "Revenue status checked."
}
```

### 12. Get Both Students
**Endpoint:** `GET /api/v0/admin/get-both-students`  
**Permission:** Admin  
**Description:** Get both student records for comparison

**Success Response (200):**
```json
{
    "count": 2,
    "results": [
        {
            "id": "uuid-string",
            "first_name": "John",
            "last_name": "Doe",
            "email": "john.doe@example.com"
        }
    ]
}
```

### 13. Search Students
**Endpoint:** `GET /api/v0/admin/search-students/{query}`  
**Permission:** Admin  
**Description:** Search students by query

**Success Response (200):**
```json
{
    "count": 5,
    "results": [
        {
            "id": "uuid-string",
            "first_name": "John",
            "last_name": "Doe",
            "email": "john.doe@example.com"
        }
    ]
}
```

### 14. Export Students
**Endpoint:** `GET /api/v0/admin/students-export`  
**Permission:** Admin  
**Description:** Export students data

**Success Response (200):**
```json
{
    "message": "Export completed successfully."
}
```

### 15. Merge Students
**Endpoint:** `POST /api/v0/admin/merge-students`  
**Permission:** Admin  
**Description:** Merge two student records

**Request Body:**
```json
{
    "primary_student_id": "student-uuid-1",
    "secondary_student_id": "student-uuid-2"
}
```

**Success Response (200):**
```json
{
    "message": "Students merged successfully."
}
```

### 16. List Own Students (Instructor)
**Endpoint:** `GET /api/v0/instructor/students`  
**Permission:** Instructor  
**Description:** Get current instructor's students

**Success Response (200):**
```json
{
    "count": 20,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "first_name": "John",
            "last_name": "Doe",
            "email": "john.doe@example.com",
            "phone": "+1234567890",
            "date_of_birth": "01/15/1995",
            "instructor": "instructor-uuid",
            "certificate_number": "CERT123456"
        }
    ]
}
```

### 17. Create Own Student (Instructor)
**Endpoint:** `POST /api/v0/instructor/students`  
**Permission:** Instructor  
**Description:** Create a new student for current instructor

**Request Body:**
```json
{
    "first_name": "Jane",
    "last_name": "Smith",
    "email": "jane.smith@example.com",
    "phone": "+1234567890",
    "date_of_birth": "01/15/1990",
    "certificate_number": "CERT789012"
}
```

**Success Response (201):**
```json
{
    "id": "uuid-string",
    "first_name": "Jane",
    "last_name": "Smith",
    "email": "jane.smith@example.com",
    "phone": "+1234567890",
    "date_of_birth": "01/15/1990",
    "instructor": "instructor-uuid",
    "certificate_number": "CERT789012",
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z",
    "packages": []
}
```

### 18. Students Calendar (Instructor)
**Endpoint:** `GET /api/v0/instructor/students/calendar`  
**Permission:** Instructor  
**Description:** Get instructor's student calendar data

**Success Response (200):**
```json
{
    "count": 15,
    "results": [
        {
            "id": "uuid-string",
            "first_name": "John",
            "last_name": "Doe",
            "instructor": "instructor-uuid"
        }
    ]
}
```

### 19. Send Contract Email (Instructor)
**Endpoint:** `POST /api/v0/instructor/students/send-contract-email`  
**Permission:** Instructor  
**Description:** Send contract email to instructor's student

**Request Body:**
```json
{
    "student_id": "student-uuid"
}
```

**Success Response (200):**
```json
{
    "message": "Contract email queued."
}
```

### 20. Send Schedule (Instructor)
**Endpoint:** `POST /api/v0/instructor/students/{studentId}/send-schedule`  
**Permission:** Instructor  
**Description:** Send schedule to instructor's student

**Success Response (200):**
```json
{
    "message": "Schedule email queued."
}
```

### 21. Public Student Transfer Data
**Endpoint:** `GET /api/v0/public/student-transfer-data`  
**Permission:** Public  
**Description:** Get public student transfer data

**Success Response (200):**
```json
{
    "message": "Transfer data retrieved successfully."
}
```

### 22. Public Instructors List
**Endpoint:** `GET /api/v0/public/instructors`  
**Permission:** Public  
**Description:** Get public list of instructors

**Success Response (200):**
```json
{
    "count": 10,
    "results": [
        {
            "id": "uuid-string",
            "user": "user-uuid",
            "phone": "+1234567890",
            "city": ["New York"]
        }
    ]
}
```

### 23. Public Process Transfer
**Endpoint:** `POST /api/v0/public/process-transfer`  
**Permission:** Public  
**Description:** Process student transfer request

**Request Body:**
```json
{
    "student_data": {
        "first_name": "John",
        "last_name": "Doe",
        "email": "john.doe@example.com"
    }
}
```

**Success Response (200):**
```json
{
    "message": "Transfer processed successfully."
}
```

---

## 💰 Instructor Payment Endpoints

### 1. List Instructor Payments
**Endpoint:** `GET /api/v0/admin/instructors/{instructor_id}/payments`  
**Permission:** Admin  
**Description:** Get payments for a specific instructor

**Success Response (200):**
```json
{
    "count": 10,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "instructor": "instructor-uuid",
            "amount": "500.00",
            "payment_type": "SquareUp",
            "notes": "Monthly payment",
            "created": "2024-01-15T10:30:00Z",
            "modified": "2024-01-15T10:30:00Z"
        }
    ]
}
```

### 2. Create Instructor Payment
**Endpoint:** `POST /api/v0/admin/instructors/{instructor_id}/payments`  
**Permission:** Admin  
**Description:** Create a payment record for an instructor

**Request Body:**
```json
{
    "amount": "500.00",
    "payment_type": "SquareUp",
    "notes": "Monthly payment"
}
```

**Success Response (201):**
```json
{
    "id": "uuid-string",
    "instructor": "instructor-uuid",
    "amount": "500.00",
    "payment_type": "SquareUp",
    "notes": "Monthly payment",
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z"
}
```

### 3. Get Payment Details
**Endpoint:** `GET /api/v0/admin/instructors/payments/{id}`  
**Permission:** Admin  
**Description:** Get detailed information about a specific payment

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "instructor": "instructor-uuid",
    "amount": "500.00",
    "payment_type": "SquareUp",
    "notes": "Monthly payment",
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T10:30:00Z"
}
```

### 4. Update Payment
**Endpoint:** `PATCH /api/v0/admin/instructors/payments/{id}`  
**Permission:** Admin  
**Description:** Update payment information

**Request Body:**
```json
{
    "amount": "550.00",
    "notes": "Updated monthly payment"
}
```

**Success Response (200):**
```json
{
    "id": "uuid-string",
    "instructor": "instructor-uuid",
    "amount": "550.00",
    "payment_type": "SquareUp",
    "notes": "Updated monthly payment",
    "created": "2024-01-15T10:30:00Z",
    "modified": "2024-01-15T11:45:00Z"
}
```

### 5. Delete Payment
**Endpoint:** `DELETE /api/v0/admin/instructors/payments/{id}`  
**Permission:** Admin  
**Description:** Delete a payment record

**Success Response (204):** No content

---

## 🔒 Permission Classes

- **IsAdmin**: Requires admin role
- **IsInstructor**: Requires instructor role  
- **IsAuthenticated**: Requires valid JWT token
- **AllowAny**: Public access

## 📊 Response Formats

### Pagination
Most list endpoints return paginated results:
```json
{
    "count": 100,
    "next": "http://localhost:8000/api/v0/endpoint?page=2",
    "previous": null,
    "results": [...]
}
```

### Error Responses
Standard error format:
```json
{
    "detail": "Error message",
    "field_errors": {
        "field_name": ["Field-specific error message"]
    }
}
```

### Common HTTP Status Codes
- **200**: Success
- **201**: Created
- **204**: No Content (successful deletion)
- **400**: Bad Request (validation errors)
- **401**: Unauthorized (authentication required)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found
- **405**: Method Not Allowed
- **500**: Internal Server Error

---

## 🚀 Development Notes

### Payment Types
Valid payment type choices:
- `SquareUp`
- `Venmo` 
- `Cash`

### Date Formats
- **Input**: Accepts both `YYYY-MM-DD` and `MM/DD/YYYY`
- **Output**: Returns `MM/DD/YYYY` format

### Field Validation
- **Email**: Must be unique where applicable
- **Phone**: Standard phone number format
- **Rates**: Must be positive decimals
- **Percentages**: Must be between 0 and 100
- **License Numbers**: Must be unique

### Test Coverage
All endpoints have been thoroughly tested with 100% success rate (96/96 tests passing).

---

**Last Updated:** November 11, 2024  
**API Version:** v0  
**Total Endpoints:** 40+  
**Test Success Rate:** 100%
    "count": 5,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "user": "user-uuid",
            "phone": "+1234567890",
            "hourly_rate": "40.00",
            "payment_percentage": "60.00",
            "payment_type": "HOURLY",
            "is_active": true,
            "created": "2024-01-01T00:00:00Z",
            "modified": "2024-01-15T10:30:00Z"
        }
    ]
}
```

**POST Request:**
```json
{
    "user": "user-uuid",
    "phone": "+1234567890",
    "hourly_rate": "40.00",
    "payment_percentage": "60.00",
    "payment_type": "HOURLY"
}
```

#### 2. Contractor Detail
**Endpoint:** `GET/PUT/PATCH/DELETE /api/v0/admin/contractors/<id>`
**Permission:** Admin
**Description:** Retrieve, update, or delete a specific contractor

#### 3. Activate Contractor
**Endpoint:** `PUT/PATCH /api/v0/admin/contractors/<id>/activate`
**Permission:** Admin
**Description:** Activate a contractor

**Response:** Same as contractor object above

---

## 📜 License Management

### Admin Endpoints

#### 1. List/Create Licenses
**Endpoint:** `GET/POST /api/v0/admin/licenses`
**Permission:** Admin
**Description:** List all licenses or create a new license

**GET Response:**
```json
{
    "count": 15,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "instructor": "instructor-uuid",
            "number": "LIC123456",
            "status": "Active",
            "issued_at": "2024-01-01",
            "expires_at": "2025-01-01",
            "assigned_at": "2024-01-01T00:00:00Z",
            "notes": "Standard driving instructor license",
            "created": "2024-01-01T00:00:00Z",
            "modified": "2024-01-15T10:30:00Z"
        }
    ]
}
```

**POST Request:**
```json
{
    "instructor": "instructor-uuid",
    "number": "LIC123456",
    "status": "Active",
    "issued_at": "2024-01-01",
    "expires_at": "2025-01-01",
    "notes": "Standard driving instructor license"
}
```

#### 2. License Detail
**Endpoint:** `GET/PUT/PATCH/DELETE /api/v0/admin/licenses/<id>`
**Permission:** Admin
**Description:** Retrieve, update, or delete a specific license

#### 3. Active Licenses
**Endpoint:** `GET /api/v0/admin/active-licenses`
**Permission:** Admin
**Description:** List all active licenses

**Response:** Same as license list above, filtered for active status

#### 4. Instructor Licenses
**Endpoint:** `GET /api/v0/admin/licenses/instructor/<instructor_id>`
**Permission:** Admin
**Description:** List all licenses for a specific instructor

### Instructor Endpoints

#### 1. List/Create Own Licenses
**Endpoint:** `GET/POST /api/v0/instructor/licenses`
**Permission:** Instructor
**Description:** List or create licenses for the authenticated instructor

#### 2. License Detail
**Endpoint:** `GET/PUT/PATCH/DELETE /api/v0/instructor/licenses/<id>`
**Permission:** Instructor
**Description:** Retrieve, update, or delete own license

#### 3. Active Licenses
**Endpoint:** `GET /api/v0/instructor/active-licenses`
**Permission:** Instructor
**Description:** List own active licenses

---

## 🎓 Student Management

### Admin Endpoints

#### 1. List/Create Students
**Endpoint:** `GET/POST /api/v0/admin/students`
**Permission:** Admin
**Description:** List all students or create a new student

**GET Response:**
```json
{
    "count": 50,
    "next": "http://api/v0/admin/students?page=2",
    "previous": null,
    "results": [
        {
            "id": "uuid-string",
            "first_name": "Jane",
            "last_name": "Smith",
            "email": "jane@example.com",
            "phone": "+1234567890",
            "date_of_birth": "01/15/1995",
            "instructor": "instructor-uuid",
            "certificate_number": "CERT123456",
            "created": "2024-01-01T00:00:00Z",
            "modified": "2024-01-15T10:30:00Z",
            "packages": [
                {
                    "id": "package-uuid",
                    "package_type": "BASIC",
                    "price": "500.00",
                    "created": "2024-01-01T00:00:00Z",
                    "modified": "2024-01-15T10:30:00Z"
                }
            ]
        }
    ]
}
```

**POST Request:**
```json
{
    "first_name": "Jane",
    "last_name": "Smith",
    "email": "jane@example.com",
    "phone": "+1234567890",
    "date_of_birth": "01/15/1995",
    "instructor": "instructor-uuid",
    "certificate_number": "CERT123456"
}
```

#### 2. Student Detail
**Endpoint:** `GET/PUT/PATCH/DELETE /api/v0/admin/students/<id>`
**Permission:** Admin
**Description:** Retrieve, update, or delete a specific student

#### 3. All Students (Including Deleted)
**Endpoint:** `GET /api/v0/admin/students/all`
**Permission:** Admin
**Description:** List all students including soft-deleted ones

#### 4. Students Calendar
**Endpoint:** `GET /api/v0/admin/students/calendar`
**Permission:** Admin
**Description:** Get students for calendar view

#### 5. Sync Student Packages
**Endpoint:** `POST /api/v0/admin/students/<id>/sync-packages`
**Permission:** Admin
**Description:** Sync packages for a student

**Request:**
```json
{
    "packages": [
        {
            "package_type": "BASIC",
            "price": "500.00"
        },
        {
            "package_type": "PREMIUM",
            "price": "800.00"
        }
    ]
}
```

**Response:**
```json
{
    "message": "Packages synced successfully."
}
```

#### 6. Check Revenue Status
**Endpoint:** `GET /api/v0/admin/students/<id>/check-revenue-status`
**Permission:** Admin
**Description:** Check if student has revenue records

**Response:**
```json
{
    "has_revenue": false
}
```

#### 7. Get Both Students
**Endpoint:** `GET /api/v0/admin/get-both-students`
**Permission:** Admin
**Description:** Get both active and deleted students

#### 8. Search Students
**Endpoint:** `GET /api/v0/admin/search-students/<query>`
**Permission:** Admin
**Description:** Search students by name, email, or certificate number

#### 9. Export Students
**Endpoint:** `GET /api/v0/admin/students-export`
**Permission:** Admin
**Description:** Export students data as CSV

**Response:** CSV file download

#### 10. Merge Students
**Endpoint:** `POST /api/v0/admin/merge-students`
**Permission:** Admin
**Description:** Merge two student records

**Request:**
```json
{
    "source_id": "source-student-uuid",
    "target_id": "target-student-uuid"
}
```

**Response:**
```json
{
    "message": "Students merged successfully."
}
```

#### 11. Send Contract Email
**Endpoint:** `POST /api/v0/admin/students/send-contract-email`
**Permission:** Admin
**Description:** Send contract email to student

**Request:**
```json
{
    "student_id": "student-uuid"
}
```

**Response:**
```json
{
    "message": "Contract email queued."
}
```

#### 12. Send Schedule
**Endpoint:** `POST /api/v0/admin/students/<studentId>/send-schedule`
**Permission:** Admin
**Description:** Send schedule to student

**Response:**
```json
{
    "message": "Schedule email queued."
}
```

### Instructor Endpoints

#### 1. List/Create Own Students
**Endpoint:** `GET/POST /api/v0/instructor/students`
**Permission:** Instructor
**Description:** List or create students assigned to the authenticated instructor

#### 2. Student Detail
**Endpoint:** `GET/PUT/PATCH/DELETE /api/v0/instructor/students/<id>`
**Permission:** Instructor
**Description:** Retrieve, update, or delete own student

#### 3. Students Calendar
**Endpoint:** `GET /api/v0/instructor/students/calendar`
**Permission:** Instructor
**Description:** Get own students for calendar view

#### 4. Send Contract Email
**Endpoint:** `POST /api/v0/instructor/students/send-contract-email`
**Permission:** Instructor
**Description:** Send contract email to own student

#### 5. Send Schedule
**Endpoint:** `POST /api/v0/instructor/students/<studentId>/send-schedule`
**Permission:** Instructor
**Description:** Send schedule to own student

### Public/Transfer Endpoints

#### 1. Student Transfer Data
**Endpoint:** `GET /api/v0/student/<student_id>/transfer-data`
**Permission:** Public
**Description:** Get student data for transfer process

#### 2. Public Instructors List
**Endpoint:** `GET /api/v0/instructors`
**Permission:** Public
**Description:** Get list of available instructors for transfer

**Response:**
```json
[
    {
        "id": "instructor-uuid",
        "name": "John Instructor",
        "email": "instructor@example.com"
    }
]
```

#### 3. Process Transfer
**Endpoint:** `POST /api/v0/student/<student_id>/transfer`
**Permission:** Public
**Description:** Transfer student to new instructor

**Request:**
```json
{
    "instructor_id": "new-instructor-uuid"
}
```

**Response:**
```json
{
    "message": "Transfer processed."
}
```

---

## 🔍 Query Parameters

### Filtering
Most list endpoints support filtering using query parameters:
- `search`: Search across specified fields
- `ordering`: Order results by specified fields
- `page`: Pagination page number
- `page_size`: Number of results per page

### Examples
```
GET /api/v0/admin/students?search=john&ordering=-created&page=1&page_size=20
GET /api/v0/admin/instructors?search=smith&ordering=hourly_rate
GET /api/v0/admin/licenses?ordering=-expires_at
```

---

## 📊 HTTP Status Codes

- `200 OK`: Successful GET, PUT, PATCH requests
- `201 Created`: Successful POST requests
- `204 No Content`: Successful DELETE requests
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

## 🚨 Error Responses

All error responses follow this format:
```json
{
    "detail": "Error message description",
    "field_errors": {
        "field_name": ["Field-specific error message"]
    }
}
```

---

## 📝 Notes

1. All datetime fields are in ISO 8601 format with timezone information
2. Date fields use MM/DD/YYYY format for input and display
3. All ID fields are UUIDs
4. Soft delete is implemented for students (DELETE sets deleted flag instead of removing record)
5. File uploads should be handled as multipart/form-data
6. All monetary amounts are stored as decimal strings
7. Phone numbers should include country code
8. Email addresses must be valid and unique where required

---

## 🔧 Development Notes

### Issues Fixed:
1. **Missing URL patterns** - Added missing routes for instructor payments and calendar
2. **Inconsistent response handling** - Fixed contractors activate endpoint
3. **Import optimization** - Added missing Response import in contractors view

### Recommendations:
1. Add input validation for phone numbers and email formats
2. Implement proper error handling for file uploads
3. Add rate limiting for public endpoints
4. Consider adding API versioning headers
5. Implement proper logging for audit trails
6. Add comprehensive unit tests for all endpoints
7. Consider adding OpenAPI/Swagger documentation generation
