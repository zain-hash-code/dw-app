# DriveWell Frontend - Setup Guide

Complete guide to set up and run the DriveWell frontend application locally.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [System Requirements](#system-requirements)
3. [Installation Steps](#installation-steps)
4. [Environment Configuration](#environment-configuration)
5. [Running the Application](#running-the-application)
6. [Development Workflow](#development-workflow)
7. [Build for Production](#build-for-production)
8. [Troubleshooting](#troubleshooting)
9. [IDE Setup](#ide-setup)
10. [Useful Commands](#useful-commands)

---

## Prerequisites

### Required Software

1. **Node.js** (v18.0.0 or higher)
   - Download: https://nodejs.org/
   - Verify installation:
     ```bash
     node --version
     # Should output: v18.x.x or higher
     ```

2. **npm** (v9.0.0 or higher) or **yarn** (v1.22.0 or higher)
   - npm comes with Node.js
   - Verify installation:
     ```bash
     npm --version
     # Should output: 9.x.x or higher
     ```

3. **Git** (for version control)
   - Download: https://git-scm.com/
   - Verify installation:
     ```bash
     git --version
     ```

### Optional but Recommended

- **VS Code** (recommended IDE)
- **Chrome** or **Firefox** (for development)
- **React Developer Tools** (browser extension)
- **Redux DevTools** (browser extension for Zustand)

---

## System Requirements

### Minimum Requirements
- **OS**: Windows 10, macOS 10.15+, or Linux
- **RAM**: 4 GB
- **Disk Space**: 2 GB free space
- **Internet**: Required for initial setup

### Recommended Requirements
- **OS**: Windows 11, macOS 12+, or Linux (Ubuntu 20.04+)
- **RAM**: 8 GB or more
- **Disk Space**: 5 GB free space
- **Internet**: Stable connection for development

---

## Installation Steps

### Step 1: Clone the Repository

```bash
# Clone the repository
git clone <repository-url>

# Navigate to the frontend directory
cd dw-app
```

### Step 2: Install Dependencies

```bash
# Using npm (recommended)
npm install

# OR using yarn
yarn install
```

**Note**: This will install all dependencies listed in `package.json`. The installation may take 3-5 minutes depending on your internet speed.

### Step 3: Verify Installation

```bash
# Check if node_modules folder was created
ls -la node_modules

# Verify key packages are installed
npm list react react-dom vite
```

---

## Environment Configuration

### Step 1: Create Environment File

```bash
# Copy the example environment file
cp .env.example .env

# OR manually create .env file
touch .env
```

### Step 2: Configure Environment Variables

Open `.env` file and configure the following variables:

```bash
# ============================================
# BACKEND API CONFIGURATION
# ============================================

# Backend API Base URL
# Development: http://127.0.0.1:8000/api/v0
# Production: https://api.drivewell.com/api/v0
VITE_BACKEND_URL=http://127.0.0.1:8000/api/v0

# ============================================
# FRONTEND CONFIGURATION
# ============================================

# Frontend URL (used for redirects and CORS)
# Development: http://localhost:5173
# Production: https://app.drivewell.com
VITE_FRONTEND_URL=http://localhost:5173

# ============================================
# SQUARE PAYMENT CONFIGURATION
# ============================================

# Square Application ID
# Get from: https://developer.squareup.com/apps
# Sandbox: sandbox-sq0idb-xxxxx
# Production: sq0idp-xxxxx
VITE_SQUARE_APP_ID=sandbox-sq0idb-your-app-id-here

# Square Location ID
# Get from Square Dashboard
VITE_SQUARE_LOCATION_ID=your-location-id-here

# ============================================
# OPTIONAL CONFIGURATIONS
# ============================================

# DocuSeal Configuration (if using custom instance)
# VITE_DOCUSEAL_URL=https://docuseal.com

# Google Analytics (if enabled)
# VITE_GA_TRACKING_ID=UA-XXXXXXXXX-X

# Sentry Error Tracking (if enabled)
# VITE_SENTRY_DSN=https://xxxxx@sentry.io/xxxxx

# Feature Flags (optional)
# VITE_ENABLE_ANALYTICS=true
# VITE_ENABLE_DEBUG_MODE=false
```

### Environment Variables Explained

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `VITE_BACKEND_URL` | ✅ Yes | Backend API base URL | `http://127.0.0.1:8000/api/v0` |
| `VITE_FRONTEND_URL` | ✅ Yes | Frontend application URL | `http://localhost:5173` |
| `VITE_SQUARE_APP_ID` | ⚠️ For payments | Square payment app ID | `sandbox-sq0idb-xxxxx` |
| `VITE_SQUARE_LOCATION_ID` | ⚠️ For payments | Square location ID | `LXXXXXXXXXXXXX` |
| `VITE_DOCUSEAL_URL` | ❌ Optional | Custom DocuSeal instance | `https://docuseal.com` |

**Important Notes**:
- All Vite environment variables must start with `VITE_`
- Never commit `.env` file to version control
- Use `.env.example` as a template
- Different environments (dev/staging/prod) should have different values

### Step 3: Verify Environment Configuration

Create a test file to verify environment variables are loaded:

```bash
# Create a test script
echo "console.log('Backend URL:', import.meta.env.VITE_BACKEND_URL);" > test-env.js

# Run with Node (won't work, just for reference)
# Environment variables are only available in Vite build process
```

---

## Running the Application

### Development Mode

```bash
# Start the development server
npm run dev

# OR with yarn
yarn dev
```

**Expected Output**:
```
  VITE v5.2.0  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.100:5173/
  ➜  press h to show help
```

**Access the Application**:
- Open browser and navigate to: http://localhost:5173
- The app will automatically reload when you make changes (Hot Module Replacement)

### Development Server Features

- **Hot Module Replacement (HMR)**: Changes reflect instantly without full page reload
- **Fast Refresh**: React components update without losing state
- **Error Overlay**: Compilation errors shown in browser
- **Port**: Default 5173 (configurable in `vite.config.js`)

### Stopping the Server

```bash
# Press Ctrl+C in the terminal
# OR
# Close the terminal window
```

---

## Development Workflow

### Typical Development Flow

1. **Start Backend Server** (if not already running)
   ```bash
   # In backend directory
   cd ../drive-well-backend
   python manage.py runserver
   ```

2. **Start Frontend Server**
   ```bash
   # In frontend directory
   cd dw-app
   npm run dev
   ```

3. **Open Browser**
   - Navigate to http://localhost:5173
   - Open DevTools (F12)

4. **Make Changes**
   - Edit files in `src/` directory
   - Changes auto-reload in browser

5. **Test Changes**
   - Verify functionality
   - Check console for errors
   - Test in different browsers

### File Watching

Vite automatically watches for file changes in:
- `src/**/*` - All source files
- `index.html` - Entry HTML file
- `public/**/*` - Static assets

**Note**: Changes to `.env` file require server restart.

---

## Build for Production

### Step 1: Build the Application

```bash
# Create production build
npm run build

# OR with yarn
yarn build
```

**Expected Output**:
```
vite v5.2.0 building for production...
✓ 1234 modules transformed.
dist/index.html                   0.45 kB
dist/assets/index-abc123.css     45.67 kB │ gzip: 12.34 kB
dist/assets/index-def456.js     234.56 kB │ gzip: 78.90 kB
✓ built in 12.34s
```

### Step 2: Preview Production Build

```bash
# Preview the production build locally
npm run preview

# OR with yarn
yarn preview
```

**Access Preview**:
- Open browser: http://localhost:4173

### Step 3: Deploy

The `dist/` folder contains the production-ready files:

```
dist/
├── index.html          # Entry HTML file
├── assets/            # Optimized JS, CSS, and images
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── [other-assets]
└── [other-files]
```

**Deployment Options**:
- **Vercel**: `vercel deploy`
- **Netlify**: Drag & drop `dist/` folder
- **AWS S3**: Upload `dist/` contents
- **Nginx**: Copy `dist/` to web root

---

## Troubleshooting

### Common Issues and Solutions

#### 1. Port Already in Use

**Error**:
```
Port 5173 is already in use
```

**Solution**:
```bash
# Option 1: Kill the process using the port
# On macOS/Linux:
lsof -ti:5173 | xargs kill -9

# On Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Option 2: Use a different port
npm run dev -- --port 3000
```

#### 2. Module Not Found

**Error**:
```
Error: Cannot find module 'react'
```

**Solution**:
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# OR clear npm cache
npm cache clean --force
npm install
```

#### 3. Environment Variables Not Loading

**Error**:
```
import.meta.env.VITE_BACKEND_URL is undefined
```

**Solution**:
```bash
# 1. Verify .env file exists
ls -la .env

# 2. Check variable names start with VITE_
cat .env

# 3. Restart dev server (required after .env changes)
# Press Ctrl+C and run npm run dev again
```

#### 4. CORS Errors

**Error**:
```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution**:
```bash
# 1. Verify backend is running
curl http://localhost:8000/api/v0/

# 2. Check VITE_BACKEND_URL in .env
cat .env | grep VITE_BACKEND_URL

# 3. Ensure backend CORS settings allow frontend URL
# In Django settings.py:
# CORS_ALLOWED_ORIGINS = ["http://localhost:5173"]
```

#### 5. Build Fails

**Error**:
```
Build failed with errors
```

**Solution**:
```bash
# 1. Check for TypeScript/ESLint errors
npm run lint

# 2. Clear Vite cache
rm -rf node_modules/.vite

# 3. Rebuild
npm run build
```

#### 6. Slow Development Server

**Issue**: Dev server is slow or unresponsive

**Solution**:
```bash
# 1. Disable file watching polling (if enabled)
# Remove CHOKIDAR_USEPOLLING from package.json dev script

# 2. Exclude node_modules from file watching
# Add to vite.config.js:
# server: {
#   watch: {
#     ignored: ['**/node_modules/**']
#   }
# }

# 3. Increase Node memory limit
NODE_OPTIONS=--max-old-space-size=4096 npm run dev
```

#### 7. Authentication Issues

**Issue**: Can't log in or token not working

**Solution**:
```bash
# 1. Clear browser localStorage
# Open DevTools Console:
localStorage.clear()

# 2. Check backend is running
curl http://localhost:8000/api/v0/auth/login

# 3. Verify token in localStorage
# Open DevTools Console:
console.log(localStorage.getItem('token'))
```

---

## IDE Setup

### Visual Studio Code (Recommended)

#### Required Extensions

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",           // ESLint
    "esbenp.prettier-vscode",           // Prettier
    "bradlc.vscode-tailwindcss",        // Tailwind CSS IntelliSense
    "dsznajder.es7-react-js-snippets",  // React snippets
    "formulahendry.auto-rename-tag",    // Auto rename tags
    "christian-kohler.path-intellisense" // Path autocomplete
  ]
}
```

#### VS Code Settings

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "eslint.validate": [
    "javascript",
    "javascriptreact"
  ],
  "tailwindCSS.experimental.classRegex": [
    ["cn\\(([^)]*)\\)", "[\"'`]([^\"'`]*).*?[\"'`]"]
  ]
}
```

#### Keyboard Shortcuts

- `Ctrl/Cmd + P`: Quick file open
- `Ctrl/Cmd + Shift + P`: Command palette
- `Ctrl/Cmd + B`: Toggle sidebar
- `Ctrl/Cmd + /`: Toggle comment
- `Alt + Shift + F`: Format document

### WebStorm / IntelliJ IDEA

1. Enable ESLint: `Settings → Languages & Frameworks → JavaScript → Code Quality Tools → ESLint`
2. Enable Prettier: `Settings → Languages & Frameworks → JavaScript → Prettier`
3. Enable Tailwind CSS: Install Tailwind CSS plugin

---

## Useful Commands

### Development Commands

```bash
# Start development server
npm run dev

# Start with custom port
npm run dev -- --port 3000

# Start with host exposed (for mobile testing)
npm run dev -- --host

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint

# Fix linting errors automatically
npm run lint -- --fix
```

### Package Management

```bash
# Install a new package
npm install <package-name>

# Install as dev dependency
npm install -D <package-name>

# Update all packages
npm update

# Check for outdated packages
npm outdated

# Remove a package
npm uninstall <package-name>

# Clean install (removes node_modules first)
rm -rf node_modules package-lock.json && npm install
```

### Debugging Commands

```bash
# Check Node version
node --version

# Check npm version
npm --version

# List installed packages
npm list --depth=0

# Check for security vulnerabilities
npm audit

# Fix security vulnerabilities
npm audit fix

# Clear npm cache
npm cache clean --force

# Verify npm cache
npm cache verify
```

### Git Commands (Quick Reference)

```bash
# Check current branch
git branch

# Create new branch
git checkout -b feature/my-feature

# Stage changes
git add .

# Commit changes
git commit -m "Description of changes"

# Push to remote
git push origin feature/my-feature

# Pull latest changes
git pull origin main

# Check status
git status
```

---

## Project Structure Quick Reference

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
├── package.json        # Dependencies and scripts
├── vite.config.js      # Vite configuration
├── tailwind.config.js  # Tailwind CSS configuration
└── index.html          # HTML entry point
```

---

## Next Steps

After successful setup:

1. ✅ **Read Documentation**
   - [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) - Quick start guide
   - [SYSTEM_DOCUMENTATION.md](./SYSTEM_DOCUMENTATION.md) - Complete system docs
   - [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture

2. ✅ **Explore the Codebase**
   - Start with `src/App.jsx`
   - Check routing in `src/App.jsx`
   - Explore components in `src/components/`

3. ✅ **Make Your First Change**
   - Edit a component
   - See hot reload in action
   - Commit your changes

4. ✅ **Join the Team**
   - Ask questions in team chat
   - Review code documentation
   - Start contributing!

---

## Support

### Getting Help

- **Documentation**: Check [DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)
- **Technical Issues**: dev-team@drivewell.com
- **Setup Problems**: Create an issue in the repository

### Useful Resources

- **React**: https://react.dev
- **Vite**: https://vitejs.dev
- **Tailwind CSS**: https://tailwindcss.com
- **Radix UI**: https://www.radix-ui.com

---

## Checklist

Before starting development, ensure:

- [ ] Node.js v18+ installed
- [ ] npm v9+ installed
- [ ] Repository cloned
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created and configured
- [ ] Backend server running (if needed)
- [ ] Frontend server running (`npm run dev`)
- [ ] Application accessible at http://localhost:5173
- [ ] No console errors in browser
- [ ] IDE configured with recommended extensions

---

*Last Updated: February 2026*
*For issues or questions, contact the development team*
