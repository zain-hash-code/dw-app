# DriveWell Driving School - Complete System Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [Architecture](#architecture)
3. [User Roles](#user-roles)
4. [Core Modules](#core-modules)
5. [Features by Role](#features-by-role)
6. [Technical Stack](#technical-stack)
7. [Business Rules](#business-rules)
8. [API Integration](#api-integration)
9. [State Management](#state-management)
10. [File Structure](#file-structure)

---

## System Overview

**DriveWell** is a comprehensive driving school management system that handles student enrollment, instructor management, scheduling, contract signing, payment processing, and progress tracking.

### Purpose
- Streamline driving school operations
- Manage student-instructor assignments
- Schedule and track behind-the-wheel sessions
- Handle contract signing and documentation
- Process payments and track revenue
- Generate progress reports and certificates

### Key Stakeholders
- **Students**: Book sessions, sign contracts, view schedules
- **Instructors**: Manage students, create sessions, track progress
- **Administrators**: Oversee all operations, manage instructors, handle finances

---

## Architecture

### Frontend (React + Vite)
- **Framework**: React 18.2
- **Build Tool**: Vite 5.2
- **UI Library**: Radix UI + Tailwind CSS
- **Routing**: React Router DOM v6
- **State Management**: Zustand
- **Form Handling**: React Hook Form + Zod validation
- **HTTP Client**: Axios

### Backend (Django)
- **Framework**: Django REST Framework
- **Database**: PostgreSQL
- **Authentication**: Token-based (JWT)
- **File Storage**: AWS S3
- **Email**: AWS SES
- **Contract Signing**: DocuSeal integration

### Third-Party Integrations
- **DocuSeal**: Electronic contract signing
- **Square**: Payment processing
- **Google Calendar**: Schedule synchronization
- **AWS S3**: Document storage
- **AWS SES**: Email delivery

---

## User Roles

### 1. Administrator (Admin)
**Access Level**: Full system access

**Capabilities**:
- Manage all instructors and students
- View and modify all sessions
- Handle financial operations
- Manage system settings
- Access all reports and analytics
- Assign students to instructors
- Process payments and refunds

### 2. Instructor
**Access Level**: Limited to assigned students

**Capabilities**:
- View and manage assigned students
- Create and manage driving sessions
- Schedule one-on-one sessions
- Upload and manage documents
- View student progress
- Generate student reports
- Sign contracts
- View personal earnings

### 3. Student (Guest Access)
**Access Level**: View-only for personal data

**Capabilities**:
- View personal schedule
- Sign contracts electronically
- Request reschedules
- View progress reports
- Make payments

---


## Core Modules

### 1. Student Management Module

**Purpose**: Manage student lifecycle from enrollment to completion

**Features**:
- Student registration and profile management
- Assignment to instructors
- Status tracking (Pending, Active, Transferred, Completed)
- Package selection and tracking
- Progress monitoring
- Document management
- Transfer between instructors

**Key Components**:
- `Students.jsx` - Student list view with search and filters
- `ViewStudent.jsx` - Detailed student profile
- `UpdateStudent.jsx` - Edit student information
- `PendingStudents.jsx` - New student approval queue

**Business Rules**:
- Students must be assigned to an instructor before scheduling
- Each student can have multiple packages
- Students can be transferred between instructors
- Soft delete preserves historical data

**API Endpoints**:
```
GET    /instructor/students              - List students
GET    /instructor/students/:id          - Get student details
POST   /instructor/students              - Create student
PUT    /instructor/students/:id          - Update student
DELETE /instructor/students/:id          - Delete student (soft)
POST   /instructor/students/:id/transfer - Transfer student
```

---

### 2. Driving Session Module

**Purpose**: Manage behind-the-wheel (BTW) driving sessions with student pairs

**Features**:
- Create sessions with multiple student pairs
- Automatic time slot generation
- Student pairing (driver + observer)
- Session validation and conflict detection
- Progress tracking (7 sessions required)
- Session history and reports

**Key Components**:
- `DrivingSessions.jsx` - Session list and management
- `UpdateDrivingSession.jsx` - Create/edit sessions
- `StudentPicker.jsx` - Select students for sessions

**Business Rules**:
1. **7 Session Limit**: Each student can participate in maximum 7 sessions per instructor
2. **1 Session Per Day**: Students can only have 1 session per calendar day
3. **Pairing Required**: Minimum 2 students needed (driver + observer)
4. **50-Minute Slots**: Each pair gets a 50-minute time slot
5. **No Overlaps**: Time slots cannot overlap for the same instructor
6. **Automatic Rotation**: System suggests optimal student pairings

**Session Structure**:
```javascript
{
  session_date: "2024-03-15",
  instructor_id: "uuid",
  pairs: [
    {
      student1_id: "uuid",  // Driver
      student2_id: "uuid",  // Observer
      start_time: "09:00:00",
      end_time: "09:50:00",
      notes: "Optional notes"
    }
  ]
}
```

**API Endpoints**:
```
GET    /instructor/driving-sessions                - List sessions
POST   /instructor/driving-sessions                - Create session
GET    /instructor/driving-sessions/:id            - Get session
PUT    /instructor/driving-sessions/:id            - Update session
DELETE /instructor/driving-sessions/:id            - Delete session
GET    /instructor/driving-sessions/prerequisites  - Get instructor + students
```

---

### 3. One-on-One Session Module

**Purpose**: Schedule individual instruction sessions

**Features**:
- Schedule private lessons
- Flexible duration
- Student-specific notes
- Progress tracking
- Calendar integration

**Key Components**:
- `OneOnOneSessions.jsx` - Session list
- `UpdateOneOnOneSession.jsx` - Create/edit sessions

**Business Rules**:
- No limit on number of sessions
- Can be scheduled any time (no daily limit)
- Must not conflict with driving sessions
- Minimum 30 minutes duration

**API Endpoints**:
```
GET    /instructor/one-on-one-sessions     - List sessions
POST   /instructor/one-on-one-sessions     - Create session
GET    /instructor/one-on-one-sessions/:id - Get session
PUT    /instructor/one-on-one-sessions/:id - Update session
DELETE /instructor/one-on-one-sessions/:id - Delete session
```

---

### 4. Calendar Module

**Purpose**: Unified view of all scheduled activities

**Features**:
- Month/week/day views
- Driving sessions display
- One-on-one sessions display
- Google Calendar sync
- Event creation and editing
- Conflict detection
- Color-coded events

**Key Components**:
- `Calendar.jsx` - Main calendar view (FullCalendar)
- `Calendars.jsx` - Calendar management (Admin)
- `ViewCalendar.jsx` - Calendar details

**Integrations**:
- FullCalendar library for UI
- Google Calendar API for sync
- Real-time updates

**API Endpoints**:
```
GET  /instructor/calendar/events         - Get calendar events
POST /admin/calendars                    - Create calendar
GET  /admin/calendars/:id                - Get calendar
PUT  /admin/calendars/:id                - Update calendar
POST /admin/calendars/:id/sync-google   - Sync with Google
```

---

### 5. Document Management Module

**Purpose**: Handle student documents and contracts

**Features**:
- Document upload and storage
- Contract generation
- Electronic signing via DocuSeal
- Document versioning
- Secure access control
- PDF generation

**Key Components**:
- `Documents.jsx` - Document list
- `SignedContracts.jsx` - Contract management
- `ContractForm.jsx` - Guest contract signing

**Document Types**:
- Student contracts
- Instructor agreements
- Licenses and certifications
- Progress reports
- Completion certificates

**Business Rules**:
- Contracts must be signed before first session
- Documents stored in AWS S3
- Signed contracts are immutable
- 7-year retention policy

**API Endpoints**:
```
GET    /instructor/documents                    - List documents
POST   /instructor/documents                    - Upload document
GET    /instructor/documents/:id                - Get document
DELETE /instructor/documents/:id                - Delete document
GET    /instructor/signed-contracts             - List signed contracts
POST   /instructor/students/:id/send-contract   - Send contract for signing
```

---

### 6. License Management Module

**Purpose**: Track student licenses and certifications

**Features**:
- License application tracking
- Status management (Pending, Approved, Rejected)
- Batch processing
- Bundle management
- Expiration tracking
- Renewal reminders

**Key Components**:
- `Licenses.jsx` - License list (Instructor)
- `InstructorLicenses.jsx` - License management (Admin)
- `LicensesBatches.jsx` - Batch processing
- `LicensesBundles.jsx` - Bundle management

**License Statuses**:
- **Pending**: Awaiting review
- **Approved**: License granted
- **Rejected**: Application denied
- **Expired**: License expired

**API Endpoints**:
```
GET  /instructor/licenses           - List licenses
POST /instructor/licenses           - Create license
GET  /admin/licenses/batches        - List batches
POST /admin/licenses/batches        - Create batch
GET  /admin/licenses/bundles        - List bundles
```

---

### 7. Payment & Bookkeeping Module

**Purpose**: Handle financial transactions and reporting

**Features**:
- Payment processing (Square integration)
- Invoice generation
- Revenue tracking
- Instructor payment calculation
- Expense management
- Financial reports
- Tax documentation

**Key Components**:
- `Bookkeeping.jsx` - Financial dashboard
- `PaymentModal.jsx` - Payment processing
- `RevenueModal.jsx` - Revenue entry

**Payment Types**:
- Student tuition payments
- Instructor earnings
- Contractor payments
- Refunds and adjustments

**Business Rules**:
- Instructors paid based on percentage or hourly rate
- Payments tracked per session
- Automatic calculation of earnings
- Monthly payment cycles

**API Endpoints**:
```
GET  /admin/bookkeeping/revenue      - Get revenue data
POST /admin/bookkeeping/payment      - Record payment
GET  /admin/bookkeeping/expenses     - Get expenses
GET  /admin/instructors/:id/payments - Get instructor payments
```

---

### 8. Package Management Module

**Purpose**: Define and manage course packages

**Features**:
- Package creation and editing
- Pricing management
- Session allocation
- Package assignment to students
- Progress tracking
- Package completion status

**Key Components**:
- `Package.jsx` - Package list
- `PackageModal.jsx` - Package editor

**Package Structure**:
```javascript
{
  name: "Standard Package",
  description: "7 BTW sessions + 1 road test",
  price: 500.00,
  btw_sessions: 7,
  one_on_one_sessions: 0,
  road_test_included: true,
  duration_days: 90
}
```

**API Endpoints**:
```
GET    /admin/packages     - List packages
POST   /admin/packages     - Create package
GET    /admin/packages/:id - Get package
PUT    /admin/packages/:id - Update package
DELETE /admin/packages/:id - Delete package
```

---

### 9. Instructor Management Module (Admin Only)

**Purpose**: Manage instructor accounts and assignments

**Features**:
- Instructor registration
- Profile management
- Student assignment
- Performance tracking
- Payment rate configuration
- Schedule management
- Document verification

**Key Components**:
- `Instructors.jsx` - Instructor list
- `ViewInstructor.jsx` - Instructor profile
- `UpdateInstructor.jsx` - Edit instructor

**Instructor Data**:
- Personal information
- License and certifications
- Payment rate (hourly or percentage)
- Assigned students
- Session history
- Earnings summary

**API Endpoints**:
```
GET    /admin/instructors              - List instructors
POST   /admin/instructors              - Create instructor
GET    /admin/instructors/:id          - Get instructor
PUT    /admin/instructors/:id          - Update instructor
DELETE /admin/instructors/:id          - Delete instructor
POST   /admin/instructors/:id/assign   - Assign students
```

---

### 10. Dashboard & Analytics Module

**Purpose**: Provide overview and insights

**Features**:
- Key metrics display
- Recent activity feed
- Quick actions
- Performance charts
- Revenue analytics
- Student progress overview
- Session statistics

**Key Components**:
- `InstructorDashboard.jsx` - Instructor overview
- `AdminDashboard.jsx` - Admin overview
- `OverviewChart.jsx` - Analytics charts
- `RevenueComparisonCard.jsx` - Revenue trends

**Metrics Tracked**:
- Total students (active/pending/completed)
- Sessions completed (last 14 days)
- Revenue (current month)
- Instructor performance
- Package completion rates
- License approval rates

**API Endpoints**:
```
GET /instructor/dashboard/metrics - Get instructor metrics
GET /admin/dashboard/metrics      - Get admin metrics
GET /admin/dashboard/revenue      - Get revenue analytics
```

---


## Features by Role

### Administrator Features

#### Student Management
- ✅ View all students across all instructors
- ✅ Create new student accounts
- ✅ Edit student information
- ✅ Assign/reassign students to instructors
- ✅ Approve pending students
- ✅ Transfer students between instructors
- ✅ Merge duplicate student records
- ✅ Delete students (soft delete)
- ✅ View student progress and history
- ✅ Generate student reports

#### Instructor Management
- ✅ Create instructor accounts
- ✅ Edit instructor profiles
- ✅ Set payment rates (hourly/percentage)
- ✅ Assign students to instructors
- ✅ View instructor performance
- ✅ Track instructor earnings
- ✅ Manage instructor documents
- ✅ Deactivate instructors

#### Session Management
- ✅ View all driving sessions
- ✅ Create sessions for any instructor
- ✅ Edit/delete any session
- ✅ View session details and pairs
- ✅ Generate session reports
- ✅ Track session completion rates

#### Financial Management
- ✅ View revenue dashboard
- ✅ Process payments
- ✅ Track expenses
- ✅ Calculate instructor earnings
- ✅ Generate financial reports
- ✅ Manage refunds
- ✅ Export financial data

#### Calendar Management
- ✅ Create and manage calendars
- ✅ Sync with Google Calendar
- ✅ View all instructor schedules
- ✅ Manage calendar events
- ✅ Handle schedule conflicts

#### Package Management
- ✅ Create course packages
- ✅ Set pricing and inclusions
- ✅ Edit package details
- ✅ Assign packages to students
- ✅ Track package completion

#### License Management
- ✅ Process license applications
- ✅ Approve/reject licenses
- ✅ Create license batches
- ✅ Manage license bundles
- ✅ Track license status

#### System Administration
- ✅ Manage cities and locations
- ✅ Configure system settings
- ✅ View email logs
- ✅ Monitor form submissions
- ✅ Handle reschedule requests
- ✅ Manage contractors
- ✅ Access audit logs

---

### Instructor Features

#### Student Management
- ✅ View assigned students
- ✅ Create new students
- ✅ Edit student information
- ✅ View student progress
- ✅ Track session completion (X/7)
- ✅ Generate student reports (after 7 sessions)
- ✅ Send schedules to students
- ✅ Transfer students to admin

#### Driving Session Management
- ✅ View personal driving sessions
- ✅ Create new sessions with student pairs
- ✅ Edit session details
- ✅ Delete sessions
- ✅ Generate student pairings automatically
- ✅ View session history
- ✅ Track student participation
- ✅ Validate session rules (7 max, 1 per day)

#### One-on-One Session Management
- ✅ Schedule private lessons
- ✅ Set custom duration
- ✅ Add session notes
- ✅ View session history
- ✅ Edit/cancel sessions

#### Calendar Management
- ✅ View personal calendar
- ✅ See all scheduled sessions
- ✅ Create calendar events
- ✅ Sync with Google Calendar
- ✅ Check availability

#### Document Management
- ✅ Upload student documents
- ✅ View signed contracts
- ✅ Send contracts for signing
- ✅ Download documents
- ✅ Manage document versions

#### License Management
- ✅ View student licenses
- ✅ Submit license applications
- ✅ Track license status
- ✅ Update license information

#### Profile Management
- ✅ View personal profile
- ✅ Update contact information
- ✅ Upload signature
- ✅ Set plate number
- ✅ View payment history
- ✅ Track earnings

#### Pending Students
- ✅ View new student assignments
- ✅ Approve/reject students
- ✅ Review student information

---

### Student (Guest) Features

#### Schedule Management
- ✅ View personal schedule
- ✅ See upcoming sessions
- ✅ Download schedule as ICS file
- ✅ Request reschedules
- ✅ View session history

#### Contract Management
- ✅ Sign contracts electronically (DocuSeal)
- ✅ View signed contracts
- ✅ Download contract copies

#### Payment
- ✅ Make payments (Square)
- ✅ View payment history
- ✅ Receive payment receipts

#### Progress Tracking
- ✅ View session completion status
- ✅ See progress reports
- ✅ Track package completion

#### Transfer Requests
- ✅ Request instructor transfer
- ✅ Provide transfer reason
- ✅ Track transfer status

---

## Technical Stack

### Frontend Technologies

#### Core Framework
- **React 18.2**: Component-based UI library
- **Vite 5.2**: Fast build tool and dev server
- **React Router DOM v6**: Client-side routing

#### UI Components
- **Radix UI**: Accessible component primitives
  - Dialog, Dropdown, Popover, Select, etc.
- **Tailwind CSS**: Utility-first CSS framework
- **Tremor**: Data visualization components
- **Lucide React**: Icon library
- **Framer Motion**: Animation library

#### Form Management
- **React Hook Form**: Form state management
- **Zod**: Schema validation
- **@hookform/resolvers**: Form validation integration

#### Calendar & Date
- **FullCalendar**: Calendar UI component
- **date-fns**: Date manipulation library
- **React Day Picker**: Date picker component
- **Moment.js**: Date formatting (legacy)

#### State Management
- **Zustand**: Lightweight state management
  - Session count store
  - User authentication store

#### Data Visualization
- **Recharts**: Chart library
- **@tanstack/react-table**: Table component

#### Document Handling
- **@docuseal/react**: Electronic signature integration
- **react-pdf-viewer**: PDF viewing
- **pdfjs-dist**: PDF.js library
- **file-saver**: File download utility
- **jszip**: ZIP file creation

#### HTTP & API
- **Axios**: HTTP client
  - Configured with interceptors
  - Token-based authentication
  - Error handling

#### Utilities
- **clsx**: Conditional className utility
- **tailwind-merge**: Tailwind class merging
- **class-variance-authority**: Component variants

---

### Backend Technologies

#### Framework
- **Django**: Python web framework
- **Django REST Framework**: API development
- **PostgreSQL**: Relational database

#### Authentication
- **JWT**: Token-based authentication
- **Django Auth**: User management

#### File Storage
- **AWS S3**: Document storage
- **Boto3**: AWS SDK for Python

#### Email
- **AWS SES**: Email delivery service
- **Django Email**: Email templates

#### Integrations
- **DocuSeal API**: Contract signing
- **Square API**: Payment processing
- **Google Calendar API**: Calendar sync

---

### Development Tools

#### Code Quality
- **ESLint**: JavaScript linting
- **Prettier**: Code formatting (recommended)

#### Build & Deploy
- **Vite**: Development server and build
- **Docker**: Containerization (backend)
- **Docker Compose**: Multi-container orchestration

#### Version Control
- **Git**: Source control
- **GitHub**: Repository hosting

---

## Business Rules

### Student Management Rules

1. **Student Status Lifecycle**
   - Pending → Active → Completed
   - Can be Transferred at any time
   - Soft delete preserves history

2. **Student Assignment**
   - Must be assigned to one instructor at a time
   - Can be transferred between instructors
   - Transfer creates audit trail

3. **Student Packages**
   - Can have multiple packages
   - Package progress tracked separately
   - Completion triggers certificate generation

---

### Session Management Rules

#### Driving Sessions (BTW)

1. **7 Session Limit**
   - Each student can participate in maximum 7 sessions per instructor
   - Counted across all time (lifetime limit)
   - Applies to both driver and observer roles
   - After 7 sessions, student eligible for report generation

2. **1 Session Per Day Rule**
   - Students can only participate in 1 driving session per calendar day
   - Prevents over-scheduling and fatigue
   - Enforced on frontend before submission
   - Checked against all instructors (system-wide)

3. **Pairing Requirements**
   - Minimum 2 students required per session
   - Each pair has one driver and one observer
   - Students can appear in multiple pairs within same session
   - Automatic pairing algorithm available

4. **Time Slot Rules**
   - Each pair gets 50-minute time slot
   - Slots cannot overlap for same instructor
   - Start time must be before end time
   - Supports midnight crossover (e.g., 11:30 PM - 12:20 AM)

5. **Session Validation**
   - Students must belong to instructor
   - No time conflicts with existing sessions
   - All students must be Active status
   - Session date cannot be in past (for creation)

#### One-on-One Sessions

1. **No Limits**
   - Unlimited sessions per student
   - No daily restriction
   - Flexible duration

2. **Scheduling Rules**
   - Must not conflict with driving sessions
   - Minimum 30 minutes duration
   - Can be scheduled any time

---

### Document Management Rules

1. **Contract Signing**
   - Required before first session
   - Electronic signature via DocuSeal
   - Immutable once signed
   - Stored in AWS S3

2. **Document Retention**
   - 7-year retention policy
   - Soft delete preserves files
   - Audit trail maintained

3. **Access Control**
   - Instructors see only their students' documents
   - Admins see all documents
   - Students see only their own documents

---

### Payment Rules

1. **Instructor Compensation**
   - Hourly rate OR percentage of revenue
   - Calculated per session
   - Paid monthly
   - Tracked in bookkeeping module

2. **Student Payments**
   - Processed via Square
   - Linked to packages
   - Refunds require admin approval

---

### License Rules

1. **Application Process**
   - Submitted by instructor
   - Reviewed by admin
   - Approved/Rejected status

2. **Batch Processing**
   - Multiple licenses processed together
   - Batch status tracking
   - Bulk approval/rejection

---


## API Integration

### Authentication

#### Token-Based Authentication
```javascript
// Login
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}

// Response
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "instructor"
  }
}

// All subsequent requests include token in header
Authorization: Token <token>
```

#### Axios Configuration
```javascript
// src/utils/axios.js
import axios from 'axios';

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default instance;
```

---

### API Endpoints Reference

#### Instructor Endpoints

**Students**
```
GET    /api/instructor/students
GET    /api/instructor/students/:id
POST   /api/instructor/students
PUT    /api/instructor/students/:id
DELETE /api/instructor/students/:id
POST   /api/instructor/students/:id/transfer
POST   /api/instructor/students/:id/send-schedule
POST   /api/instructor/students/:id/send-contract
```

**Driving Sessions**
```
GET    /api/instructor/driving-sessions
GET    /api/instructor/driving-sessions/:id
POST   /api/instructor/driving-sessions
PUT    /api/instructor/driving-sessions/:id
DELETE /api/instructor/driving-sessions/:id
GET    /api/instructor/driving-sessions/prerequisites
```

**One-on-One Sessions**
```
GET    /api/instructor/one-on-one-sessions
GET    /api/instructor/one-on-one-sessions/:id
POST   /api/instructor/one-on-one-sessions
PUT    /api/instructor/one-on-one-sessions/:id
DELETE /api/instructor/one-on-one-sessions/:id
```

**Calendar**
```
GET    /api/instructor/calendar/events
POST   /api/instructor/calendar/events
PUT    /api/instructor/calendar/events/:id
DELETE /api/instructor/calendar/events/:id
```

**Documents**
```
GET    /api/instructor/documents
POST   /api/instructor/documents
GET    /api/instructor/documents/:id
DELETE /api/instructor/documents/:id
GET    /api/instructor/signed-contracts
```

**Dashboard**
```
GET    /api/instructor/dashboard/metrics
```

**Profile**
```
GET    /api/instructor/profile
PUT    /api/instructor/profile
POST   /api/instructor/profile/signature
```

#### Admin Endpoints

**All instructor endpoints plus:**

**Instructors**
```
GET    /api/v0/admin/instructors
GET    /api/v0/admin/instructors/:id
POST   /api/v0/admin/instructors
PUT    /api/v0/admin/instructors/:id
DELETE /api/v0/admin/instructors/:id
POST   /api/v0/admin/instructors/:id/assign-students
```

**Students (Admin)**
```
GET    /api/v0/admin/students
POST   /api/v0/admin/students/:id/assign-instructor
POST   /api/v0/admin/students/merge
```

**Bookkeeping**
```
GET    /api/v0/admin/bookkeeping/revenue
POST   /api/v0/admin/bookkeeping/payment
GET    /api/v0/admin/bookkeeping/expenses
GET    /api/v0/admin/bookkeeping/instructor-payments
```

**Packages**
```
GET    /api/v0/admin/packages
POST   /api/v0/admin/packages
PUT    /api/v0/admin/packages/:id
DELETE /api/v0/admin/packages/:id
```

**Licenses**
```
GET    /api/v0/admin/licenses
POST   /api/v0/admin/licenses
GET    /api/v0/admin/licenses/batches
POST   /api/v0/admin/licenses/batches
GET    /api/v0/admin/licenses/bundles
```

**Calendars**
```
GET    /api/v0/admin/calendars
POST   /api/v0/admin/calendars
PUT    /api/v0/admin/calendars/:id
POST   /api/v0/admin/calendars/:id/sync-google
```

**System**
```
GET    /api/v0/admin/email-logs
GET    /api/v0/admin/fluentform-logs
GET    /api/v0/admin/reschedule-submissions
GET    /api/v0/admin/cities
POST   /api/v0/admin/cities
```

#### Guest Endpoints

**Contracts**
```
GET    /api/guest/contracts/:token
POST   /api/guest/contracts/:token/sign
```

**Schedules**
```
GET    /api/guest/schedules/:token
```

**Reschedule**
```
POST   /api/guest/reschedule
```

**Transfers**
```
POST   /api/guest/transfer
```

**Payments**
```
POST   /api/guest/payment
GET    /api/guest/payment/success
```

---

### Error Handling

#### Standard Error Response
```javascript
{
  "detail": "Error message",
  "errors": {
    "field_name": ["Error for this field"],
    "another_field": ["Another error"]
  }
}
```

#### HTTP Status Codes
- **200**: Success
- **201**: Created
- **204**: No Content (successful deletion)
- **400**: Bad Request (validation error)
- **401**: Unauthorized (not authenticated)
- **403**: Forbidden (not authorized)
- **404**: Not Found
- **500**: Internal Server Error

#### Frontend Error Handling Pattern
```javascript
try {
  const response = await apiFunction(data);
  // Handle success
  toast({
    title: "Success",
    description: "Operation completed successfully"
  });
} catch (error) {
  console.error("Error:", error);
  
  // Extract error message
  const errorMessage = 
    error.response?.data?.detail ||
    error.response?.data?.message ||
    error.message ||
    "An error occurred";
  
  // Show error toast
  toast({
    title: "Error",
    description: errorMessage,
    variant: "destructive"
  });
}
```

---

## State Management

### Zustand Stores

#### 1. Session Count Store
**Purpose**: Track driving session counts per student

**Location**: `src/services/stores/sessionCountStore.js`

**State**:
```javascript
{
  sessionCounts: Map<studentId, count>,
  isLoaded: boolean,
  isLoading: boolean
}
```

**Actions**:
- `setSessionCounts(counts)` - Initialize counts from API
- `getStudentSessionCount(studentId)` - Get count for student
- `hasCompletedSessions(studentId)` - Check if >= 7 sessions
- `hasReachedSessionLimit(studentId)` - Check if at limit
- `incrementSessionCount(studentId)` - Add 1 to count
- `decrementSessionCount(studentId)` - Subtract 1 from count
- `incrementMultipleStudents(studentIds)` - Bulk increment
- `clearCounts()` - Reset store

**Usage**:
```javascript
import useSessionCountStore from '@/services/stores/sessionCountStore';

function Component() {
  const { 
    getStudentSessionCount, 
    hasReachedSessionLimit 
  } = useSessionCountStore();
  
  const count = getStudentSessionCount(studentId);
  const atLimit = hasReachedSessionLimit(studentId);
  
  return <div>Sessions: {count}/7</div>;
}
```

**When to Update**:
- Load on dashboard mount
- Increment after creating session
- Decrement after deleting session
- Clear on logout

---

#### 2. User Store
**Purpose**: Manage authenticated user state

**Location**: `src/services/stores/userStore.js`

**State**:
```javascript
{
  user: {
    id: string,
    email: string,
    role: 'admin' | 'instructor',
    name: string
  },
  token: string,
  isAuthenticated: boolean
}
```

**Actions**:
- `setUser(user)` - Set user data
- `setToken(token)` - Set auth token
- `logout()` - Clear user and token
- `isAdmin()` - Check if user is admin
- `isInstructor()` - Check if user is instructor

**Usage**:
```javascript
import useUserStore from '@/services/stores/userStore';

function Component() {
  const { user, isAdmin } = useUserStore();
  
  return (
    <div>
      Welcome, {user.name}
      {isAdmin() && <AdminPanel />}
    </div>
  );
}
```

---

### Local Component State

#### React Hook Form
Used for all forms in the application

**Example**:
```javascript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  first_name: z.string().min(1, "First name required"),
  last_name: z.string().min(1, "Last name required"),
  email: z.string().email("Invalid email"),
});

function StudentForm() {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema)
  });
  
  const onSubmit = async (data) => {
    await createStudent(data);
  };
  
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("first_name")} />
      {errors.first_name && <span>{errors.first_name.message}</span>}
      {/* ... */}
    </form>
  );
}
```

---

### URL State (React Router)

**Search Params for Filters**:
```javascript
import { useSearchParams } from 'react-router-dom';

function StudentList() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || 'all';
  
  const updateSearch = (value) => {
    setSearchParams({ search: value, status });
  };
  
  return (
    <input 
      value={search}
      onChange={(e) => updateSearch(e.target.value)}
    />
  );
}
```

**Route Params for IDs**:
```javascript
import { useParams } from 'react-router-dom';

function ViewStudent() {
  const { id } = useParams();
  
  useEffect(() => {
    fetchStudent(id);
  }, [id]);
  
  return <div>Student {id}</div>;
}
```

---


## File Structure

### Frontend Structure

```
dw-app/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # Base UI components (Radix + Tailwind)
│   │   │   ├── button.jsx
│   │   │   ├── input.jsx
│   │   │   ├── dialog.jsx
│   │   │   ├── calendar.jsx
│   │   │   └── ...
│   │   └── custom/         # Custom business components
│   │       ├── admin/      # Admin-specific components
│   │       │   ├── Sidebar.jsx
│   │       │   ├── Topbar.jsx
│   │       │   ├── OverviewChart.jsx
│   │       │   └── ...
│   │       ├── instructor/ # Instructor-specific components
│   │       │   ├── Sidebar.jsx
│   │       │   ├── Topbar.jsx
│   │       │   └── ...
│   │       └── dashboard/  # Shared dashboard components
│   │           ├── admin/
│   │           │   └── StudentPicker.jsx
│   │           └── instructor/
│   │               └── StudentPicker.jsx
│   │
│   ├── pages/              # Page components (routes)
│   │   ├── auth/          # Authentication pages
│   │   │   ├── Login.jsx
│   │   │   ├── AdminLogin.jsx
│   │   │   └── RequiresAuth.jsx
│   │   ├── dashboards/    # Dashboard pages
│   │   │   ├── admin/     # Admin pages
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── Students.jsx
│   │   │   │   ├── ViewStudent.jsx
│   │   │   │   ├── UpdateStudent.jsx
│   │   │   │   ├── Instructors.jsx
│   │   │   │   ├── DrivingSessions.jsx
│   │   │   │   ├── Bookkeeping.jsx
│   │   │   │   └── ...
│   │   │   └── instructor/ # Instructor pages
│   │   │       ├── InstructorDashboard.jsx
│   │   │       ├── Students.jsx
│   │   │       ├── ViewStudent.jsx
│   │   │       ├── DrivingSessions.jsx
│   │   │       ├── UpdateDrivingSession.jsx
│   │   │       ├── Calendar.jsx
│   │   │       └── ...
│   │   └── guest/         # Public pages
│   │       ├── ContractForm.jsx
│   │       ├── ViewSchedule.jsx
│   │       ├── Reschedule.jsx
│   │       └── Payment.jsx
│   │
│   ├── services/          # API service layer
│   │   ├── admin/        # Admin API services
│   │   │   ├── studentService.js
│   │   │   ├── instructorService.js
│   │   │   ├── drivingSessionService.js
│   │   │   ├── bookkeepingService.js
│   │   │   └── ...
│   │   ├── instructor/   # Instructor API services
│   │   │   ├── studentService.js
│   │   │   ├── drivingSessionService.js
│   │   │   ├── calendarService.js
│   │   │   ├── dashboardService.js
│   │   │   └── ...
│   │   ├── guest/        # Guest API services
│   │   │   ├── rescheduleService.js
│   │   │   └── signedContractService.js
│   │   └── stores/       # Zustand state stores
│   │       ├── sessionCountStore.js
│   │       └── userStore.js
│   │
│   ├── hooks/            # Custom React hooks
│   │   ├── use-media-query.js
│   │   └── use-toast.js
│   │
│   ├── utils/            # Utility functions
│   │   ├── axios.js      # Axios configuration
│   │   └── cn.js         # className utility
│   │
│   ├── lib/              # Library configurations
│   │   └── utils.js
│   │
│   ├── App.jsx           # Main app component
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
│
├── public/               # Static assets
├── .env                  # Environment variables
├── .env.example          # Environment template
├── vite.config.js        # Vite configuration
├── tailwind.config.js    # Tailwind configuration
├── package.json          # Dependencies
└── README.md             # Project readme
```

---

### Backend Structure

```
drive-well-backend/
├── core/                 # Core Django settings
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
│
├── users/               # User management app
│   ├── models.py
│   ├── views.py
│   ├── serializers.py
│   ├── permissions.py
│   └── management/
│       └── commands/
│           └── seed_data.py
│
├── students/            # Student management app
│   ├── models.py
│   ├── views.py
│   ├── serializers.py
│   ├── choices.py
│   └── api/
│       └── v0/
│           ├── views/
│           └── serializers/
│
├── instructors/         # Instructor management app
│   ├── models.py
│   ├── views.py
│   ├── serializers.py
│   ├── helpers.py
│   └── api/
│       └── v0/
│           ├── views/
│           │   ├── driving_sessions.py
│           │   ├── students.py
│           │   └── ...
│           └── serializers/
│               ├── driving_sessions.py
│               └── ...
│
├── contracts/           # Contract management app
│   ├── models.py
│   ├── views.py
│   └── serializers.py
│
├── payments/            # Payment processing app
│   ├── models.py
│   ├── views.py
│   └── serializers.py
│
├── contractors/         # Contractor management app
│   ├── models.py
│   ├── views.py
│   └── serializers.py
│
├── common/              # Shared utilities
│   ├── models.py
│   ├── utils.py
│   └── validators.py
│
├── templates/           # Email templates
│   └── emails/
│
├── scripts/             # Utility scripts
│
├── requirements/        # Python dependencies
│   ├── base.txt
│   ├── development.txt
│   └── production.txt
│
├── manage.py            # Django management
├── docker-compose.yml   # Docker configuration
└── README.md            # Backend readme
```

---

### Key Configuration Files

#### Frontend Configuration

**vite.config.js**
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
});
```

**tailwind.config.js**
```javascript
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom colors
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('tailwindcss-animate'),
  ],
};
```

**.env.example**
```bash
VITE_API_BASE_URL=http://localhost:8000/api
VITE_DOCUSEAL_URL=https://docuseal.com
VITE_SQUARE_APP_ID=sandbox-sq0idb-xxx
```

---

#### Backend Configuration

**settings.py (key sections)**
```python
# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv('DB_NAME'),
        'USER': os.getenv('DB_USER'),
        'PASSWORD': os.getenv('DB_PASSWORD'),
        'HOST': os.getenv('DB_HOST'),
        'PORT': os.getenv('DB_PORT'),
    }
}

# AWS Configuration
AWS_ACCESS_KEY_ID = os.getenv('AWS_ACCESS_KEY_ID')
AWS_SECRET_ACCESS_KEY = os.getenv('AWS_SECRET_ACCESS_KEY')
AWS_STORAGE_BUCKET_NAME = os.getenv('AWS_STORAGE_BUCKET_NAME')
AWS_REGION_NAME = os.getenv('AWS_REGION_NAME', 'us-east-1')

# Email Configuration
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'email-smtp.us-east-1.amazonaws.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True

# CORS
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
]

# REST Framework
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework.authentication.TokenAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 25,
}
```

---

## Common Workflows

### 1. Creating a Driving Session

**User Flow**:
1. Instructor navigates to "Driving Sessions"
2. Clicks "Create New Session"
3. Selects session date
4. Enters session start time
5. Clicks "Add Students" to open StudentPicker
6. Selects 2+ students (system shows who's unavailable)
7. Clicks "Generate Pairings"
8. System creates optimal student pairs with time slots
9. Instructor reviews/adjusts pairs if needed
10. Clicks "Save Session"
11. System validates and creates session

**Technical Flow**:
```javascript
// 1. Load prerequisites
const { instructor, students } = await fetchPrerequisites();

// 2. Check existing sessions on selected date
const existingSessions = await fetchDrivingSessions({ 
  session_date: selectedDate 
});

// 3. Extract students who already have sessions
const unavailableStudents = extractStudentIds(existingSessions);

// 4. User selects available students
const selectedStudents = [studentId1, studentId2, studentId3];

// 5. Generate pairs with time slots
const pairs = generatePairs(selectedStudents, startTime);

// 6. Validate on frontend
if (hasStudentWithSessionToday(selectedStudents, unavailableStudents)) {
  showError("Student already has session today");
  return;
}

// 7. Submit to backend
const sessionData = {
  session_date: "2024-03-15",
  pairs: [
    {
      student1_id: "uuid1",
      student2_id: "uuid2",
      start_time: "09:00:00",
      end_time: "09:50:00"
    }
  ]
};

await createDrivingSession(sessionData);

// 8. Update session counts
incrementMultipleStudents(selectedStudents);
```

**Backend Validation**:
- Students belong to instructor
- No time conflicts
- 7 session limit not exceeded
- Valid time format
- No overlapping pairs

---

### 2. Student Assignment Flow

**Admin Flow**:
1. Admin creates/imports student
2. Student appears in "Pending Students"
3. Admin assigns student to instructor
4. Instructor receives notification
5. Instructor reviews and approves
6. Student status changes to "Active"
7. Instructor can now schedule sessions

**Technical Flow**:
```javascript
// 1. Create student
const student = await createStudent({
  first_name: "John",
  last_name: "Doe",
  email: "john@example.com",
  status: "PENDING"
});

// 2. Assign to instructor
await assignStudentToInstructor({
  student_id: student.id,
  instructor_id: instructorId
});

// 3. Instructor approves
await approveStudent(student.id);

// 4. Student status updated
student.status = "ACTIVE";
```

---

### 3. Contract Signing Flow

**Flow**:
1. Instructor sends contract to student
2. Student receives email with signing link
3. Student clicks link (opens DocuSeal)
4. Student reviews and signs contract
5. DocuSeal webhook notifies backend
6. Contract marked as signed
7. PDF stored in S3
8. Instructor can view signed contract

**Technical Flow**:
```javascript
// 1. Instructor initiates
await sendContractEmail(studentId, studentEmail);

// 2. Backend creates DocuSeal submission
const submission = await docusealAPI.createSubmission({
  template_id: templateId,
  signer_email: studentEmail,
  signer_name: studentName
});

// 3. Student receives email with signing_url
// 4. Student signs via DocuSeal interface
// 5. DocuSeal sends webhook to backend

// 6. Backend webhook handler
@webhook_handler
def handle_docuseal_webhook(request):
    data = request.data
    if data['status'] == 'completed':
        contract = SignedContract.objects.get(
            submission_id=data['submission_id']
        )
        contract.status = 'SIGNED'
        contract.signed_at = now()
        contract.pdf_url = data['document_url']
        contract.save()

// 7. Frontend fetches updated contract
const contracts = await fetchSignedContracts();
```

---

### 4. Report Generation Flow

**Flow**:
1. Student completes 7 sessions
2. System marks student as eligible
3. Instructor navigates to student profile
4. Clicks "Generate Report"
5. System generates PDF report
6. Report includes:
   - Student information
   - Session history
   - Instructor notes
   - Completion certificate
7. Report stored in S3
8. Student receives email with report

**Technical Flow**:
```javascript
// 1. Check eligibility
const sessionCount = getStudentSessionCount(studentId);
const isEligible = sessionCount >= 7;

// 2. Generate report
if (isEligible) {
  const report = await generateStudentReport(studentId);
  
  // 3. Backend generates PDF
  // - Fetches student data
  // - Fetches session history
  // - Renders PDF template
  // - Uploads to S3
  // - Sends email
  
  // 4. Return report URL
  return report.pdf_url;
}
```

---

## Deployment

### Frontend Deployment

**Build for Production**:
```bash
npm run build
```

**Output**: `dist/` folder with optimized static files

**Deployment Options**:
- Vercel
- Netlify
- AWS S3 + CloudFront
- Nginx static hosting

**Environment Variables**:
```bash
VITE_API_BASE_URL=https://api.drivewell.com/api
VITE_DOCUSEAL_URL=https://docuseal.com
VITE_SQUARE_APP_ID=production-app-id
```

---

### Backend Deployment

**Docker Deployment**:
```bash
docker-compose up -d
```

**Manual Deployment**:
```bash
# Install dependencies
pip install -r requirements/production.txt

# Run migrations
python manage.py migrate

# Collect static files
python manage.py collectstatic --noinput

# Start server
gunicorn core.wsgi:application --bind 0.0.0.0:8000
```

**Environment Variables**:
```bash
DEBUG=False
SECRET_KEY=production-secret-key
DATABASE_URL=postgresql://user:pass@host:5432/dbname
AWS_ACCESS_KEY_ID=xxx
AWS_SECRET_ACCESS_KEY=xxx
AWS_STORAGE_BUCKET_NAME=drivewell-docs
EMAIL_HOST_USER=xxx
EMAIL_HOST_PASSWORD=xxx
DOCUSEAL_API_KEY=xxx
SQUARE_ACCESS_TOKEN=xxx
```

---

## Troubleshooting

### Common Issues

#### 1. Session Count Not Updating
**Symptom**: Session count shows incorrect number

**Solution**:
```javascript
// Reload session counts from API
const { students } = await fetchPrerequisites();
const counts = new Map(
  students.map(s => [s.id, s.session_count])
);
setSessionCounts(counts);
```

#### 2. Student Picker Shows Wrong Availability
**Symptom**: Student marked as unavailable when they're not

**Solution**:
- Check if `existingSessionsOnDate` prop is passed correctly
- Verify date format (YYYY-MM-DD)
- Check if session is excluded when editing

#### 3. Contract Signing Link Expired
**Symptom**: Student can't access signing link

**Solution**:
- Resend contract email
- Check DocuSeal submission status
- Verify email delivery in AWS SES logs

#### 4. Calendar Events Not Showing
**Symptom**: Sessions don't appear on calendar

**Solution**:
- Check date range filter
- Verify session has valid start/end times
- Refresh calendar data
- Check browser console for errors

---

## Future Enhancements

### Planned Features

1. **Mobile App**
   - React Native app for students
   - Push notifications
   - Mobile-optimized scheduling

2. **Advanced Analytics**
   - Instructor performance metrics
   - Student progress predictions
   - Revenue forecasting
   - Custom report builder

3. **Automated Scheduling**
   - AI-powered session scheduling
   - Optimal student pairing algorithm
   - Conflict resolution suggestions

4. **Communication Hub**
   - In-app messaging
   - SMS notifications
   - Video call integration

5. **Multi-Language Support**
   - Spanish translation
   - Other languages as needed

6. **Advanced Reporting**
   - Custom report templates
   - Automated report generation
   - Export to multiple formats

---

## Support & Maintenance

### Getting Help

**Documentation**:
- This system documentation
- API documentation (separate file)
- Code comments and JSDoc

**Contact**:
- Technical issues: dev-team@drivewell.com
- Business questions: admin@drivewell.com

### Maintenance Tasks

**Daily**:
- Monitor error logs
- Check email delivery
- Verify payment processing

**Weekly**:
- Review system performance
- Check database backups
- Update session counts

**Monthly**:
- Security updates
- Dependency updates
- Performance optimization
- User feedback review

---

## Glossary

**BTW**: Behind The Wheel - practical driving sessions

**Session Pair**: Two students paired together (one drives, one observes)

**Package**: A bundle of services (sessions, tests, etc.) purchased by student

**Soft Delete**: Marking record as deleted without removing from database

**DocuSeal**: Third-party service for electronic contract signing

**Square**: Payment processing service

**Zustand**: Lightweight state management library

**Radix UI**: Unstyled, accessible UI component library

**Tailwind CSS**: Utility-first CSS framework

---

## Version History

**v1.0.0** (Current)
- Initial release
- Core features implemented
- Admin and instructor dashboards
- Student management
- Session scheduling
- Contract signing
- Payment processing

---

## License

Proprietary - DriveWell Driving School
All rights reserved.

---

*Last Updated: February 2026*
*Document Version: 1.0*
