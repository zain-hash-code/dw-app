# DriveWell - Frontend Application

Modern React-based driving school management system built with Vite, React 18, and Tailwind CSS.

---

## 🚀 Quick Start

### For New Developers

**👉 Start here: [FRONTEND_SETUP_GUIDE.md](./FRONTEND_SETUP_GUIDE.md)**

Complete step-by-step guide to set up your development environment.

### Quick Setup (TL;DR)

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.example .env
# Edit .env and add your configuration

# 3. Start development server
npm run dev

# 4. Open browser
# Navigate to http://localhost:5173
```

---

## 📚 Documentation

- **[FRONTEND_SETUP_GUIDE.md](./FRONTEND_SETUP_GUIDE.md)** - Complete setup guide ⭐ START HERE
- **[DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)** - Documentation index and navigation
- **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Quick reference for common tasks
- **[SYSTEM_DOCUMENTATION.md](./SYSTEM_DOCUMENTATION.md)** - Complete system documentation
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - System architecture and diagrams
- **[COMMENTING_GUIDE.md](./COMMENTING_GUIDE.md)** - Code documentation standards

---

## 🛠️ Tech Stack

- **Framework**: React 18.2
- **Build Tool**: Vite 5.2
- **Routing**: React Router DOM v6
- **UI Components**: Radix UI + Tailwind CSS
- **State Management**: Zustand
- **Form Handling**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Calendar**: FullCalendar
- **Charts**: Recharts
- **Icons**: Lucide React

---

## 📋 Prerequisites

- Node.js v18.0.0 or higher
- npm v9.0.0 or higher
- Backend API running (Django)

---

## 🔧 Available Scripts

```bash
# Development
npm run dev          # Start dev server (http://localhost:5173)

# Production
npm run build        # Build for production
npm run preview      # Preview production build

# Code Quality
npm run lint         # Run ESLint
npm run lint -- --fix # Fix linting errors
```

---

## 🌍 Environment Variables

Create a `.env` file in the root directory:

```bash
# Required
VITE_BACKEND_URL=http://127.0.0.1:8000/api/v0
VITE_FRONTEND_URL=http://localhost:5173

# Optional (for payments)
VITE_SQUARE_APP_ID=your-square-app-id
VITE_SQUARE_LOCATION_ID=your-location-id
```

See [.env.example](./.env.example) for complete configuration options.

---

## 📁 Project Structure

```
dw-app/
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/          # Page components (routes)
│   ├── services/       # API service layer
│   ├── hooks/          # Custom React hooks
│   ├── utils/          # Utility functions
│   ├── App.jsx         # Main app component
│   └── main.jsx        # Entry point
├── public/             # Static assets
├── .env                # Environment variables (create this)
├── .env.example        # Environment template
└── package.json        # Dependencies
```

---

## 🎯 Key Features

### For Administrators
- Complete system management
- Instructor and student oversight
- Financial tracking and reporting
- Calendar and schedule management
- Document and contract handling

### For Instructors
- Student management
- Driving session scheduling
- One-on-one session booking
- Progress tracking
- Document management
- Calendar integration

### For Students (Guest Access)
- View personal schedule
- Sign contracts electronically
- Request reschedules
- Make payments

---

## 🔐 Authentication

The application uses token-based authentication:

1. User logs in with credentials
2. Backend returns JWT token
3. Token stored in localStorage
4. Token included in all API requests
5. Automatic redirect on token expiration

---

## 🚦 Development Workflow

1. **Start Backend** (in separate terminal)
   ```bash
   cd ../drive-well-backend
   python manage.py runserver
   ```

2. **Start Frontend**
   ```bash
   npm run dev
   ```

3. **Make Changes**
   - Edit files in `src/`
   - Changes auto-reload (HMR)

4. **Test**
   - Verify in browser
   - Check console for errors

5. **Commit**
   ```bash
   git add .
   git commit -m "Description"
   git push
   ```

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5173
lsof -ti:5173 | xargs kill -9

# Or use different port
npm run dev -- --port 3000
```

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Environment Variables Not Loading
```bash
# Restart dev server after .env changes
# Press Ctrl+C and run npm run dev again
```

For more troubleshooting, see [FRONTEND_SETUP_GUIDE.md](./FRONTEND_SETUP_GUIDE.md#troubleshooting).

---

## 📖 Learning Resources

- **React**: https://react.dev
- **Vite**: https://vitejs.dev
- **Tailwind CSS**: https://tailwindcss.com
- **Radix UI**: https://www.radix-ui.com
- **React Router**: https://reactrouter.com
- **Zustand**: https://github.com/pmndrs/zustand

---

## 🤝 Contributing

1. Read [COMMENTING_GUIDE.md](./COMMENTING_GUIDE.md) for code standards
2. Create a feature branch
3. Make your changes
4. Write/update documentation
5. Submit pull request

---

## 📞 Support

- **Documentation**: [DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)
- **Setup Issues**: [FRONTEND_SETUP_GUIDE.md](./FRONTEND_SETUP_GUIDE.md)
- **Technical Support**: dev-team@drivewell.com

---

## 📄 License

Proprietary - DriveWell Driving School. All rights reserved.

---

*For complete documentation, see [DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)*
