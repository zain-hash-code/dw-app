# DriveWell - Quick Reference Guide

## 🚀 Quick Start

### Running the Application

**Frontend**:
```bash
cd dw-app
npm install
npm run dev
# Opens at http://localhost:5173
```

**Backend**:
```bash
cd drive-well-backend
pip install -r requirements/development.txt
python manage.py migrate
python manage.py runserver
# Runs at http://localhost:8000
```

---

## 🔑 Key Concepts

### User Roles
- **Admin**: Full system access, manages instructors and students
- **Instructor**: Manages assigned students, creates sessions
- **Student**: View-only access to personal data

### Session Types
1. **Driving Sessions (BTW)**: Student pairs (driver + observer), 50-min slots
2. **One-on-One Sessions**: Private lessons, flexible duration

### Business Rules
- **7 Session Limit**: Max 7 driving sessions per student per instructor
- **1 Per Day**: Students can only have 1 driving session per day
- **Pairing**: Minimum 2 students needed for driving sessions

---

## 📁 Project Structure

```
dw-app/
├── src/
│   ├── components/     # UI components
│   ├── pages/         # Route pages
│   ├── services/      # API calls
│   ├── hooks/         # Custom hooks
│   └── utils/         # Utilities
```

---

## 🔌 Key API Endpoints

### Instructor
```
GET    /api/instructor/students
POST   /api/instructor/driving-sessions
GET    /api/instructor/calendar/events
```

### Admin
```
GET    /api/v0/admin/instructors
POST   /api/v0/admin/students/:id/assign-instructor
GET    /api/v0/admin/bookkeeping/revenue
```

---

## 🎨 UI Components

### Base Components (Radix UI)
- Button, Input, Select, Dialog, Dropdown
- Calendar, DatePicker, Checkbox, Switch
- Toast, Alert, Badge, Card

### Custom Components
- StudentPicker: Select students for sessions
- Sidebar/Topbar: Navigation
- OverviewChart: Analytics visualization

---

## 📊 State Management

### Zustand Stores

**Session Count Store**:
```javascript
import useSessionCountStore from '@/services/stores/sessionCountStore';

const { getStudentSessionCount, hasReachedSessionLimit } = useSessionCountStore();
```

**User Store**:
```javascript
import useUserStore from '@/services/stores/userStore';

const { user, isAdmin } = useUserStore();
```

---

## 🛠️ Common Tasks

### Creating a Driving Session
1. Navigate to Driving Sessions
2. Click "Create New Session"
3. Select date and start time
4. Add students (system shows unavailable ones)
5. Generate pairings
6. Save session

### Assigning a Student
1. Admin creates student
2. Assign to instructor
3. Instructor approves
4. Student becomes active

### Sending a Contract
1. Go to student profile
2. Click "Send Contract"
3. Student receives email
4. Student signs via DocuSeal
5. Contract stored in system

---

## 🐛 Debugging

### Check Session Counts
```javascript
const store = useSessionCountStore.getState();
console.log('All counts:', store.getAllCounts());
console.log('Stats:', store.getStats());
```

### Check API Calls
```javascript
// All API calls are logged with emojis:
// 📥 Fetching...
// ✅ Success
// ❌ Error
```

### Common Issues
- **Session count wrong**: Reload from API
- **Student unavailable**: Check date and existing sessions
- **Contract link expired**: Resend contract

---

## 📚 Documentation Files

- **SYSTEM_DOCUMENTATION.md**: Complete system guide (this file)
- **COMMENTING_GUIDE.md**: Code documentation standards
- **API_DOCUMENTATION.md**: Backend API reference
- **README.md**: Project setup

---

## 🔗 Important Links

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- Admin: http://localhost:8000/admin
- API Docs: http://localhost:8000/api/docs

---

## 📞 Support

- Technical: dev-team@drivewell.com
- Business: admin@drivewell.com

---

## 🎯 Key Features by Module

### Student Management
✅ CRUD operations
✅ Assignment to instructors
✅ Progress tracking
✅ Document management

### Session Management
✅ Create driving sessions with pairs
✅ Schedule one-on-one sessions
✅ Automatic time slot generation
✅ Conflict detection

### Calendar
✅ Month/week/day views
✅ Google Calendar sync
✅ Event management

### Documents
✅ Upload/download
✅ Electronic signing (DocuSeal)
✅ Contract management

### Payments
✅ Square integration
✅ Revenue tracking
✅ Instructor earnings

### Reports
✅ Student progress reports
✅ Financial reports
✅ Analytics dashboard

---

*For detailed information, see SYSTEM_DOCUMENTATION.md*
