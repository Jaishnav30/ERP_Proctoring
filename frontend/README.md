# ERP Frontend Application

React-based frontend for the ERP system managing students, staff, examinations, and marks.

## Technology Stack

- React 18
- React Router v6
- Material-UI (MUI) v5
- Axios for API calls
- Formik & Yup for form validation
- Vite as build tool

## Prerequisites

- Node.js 16+ and npm/yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
Create a `.env` file in the root directory:
```
VITE_API_BASE_URL=http://localhost:8080/api
```

## Running the Application

### Development Mode
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Production Build
```bash
npm run build
npm run preview
```

## Project Structure

```
frontend/
├── public/              # Static files
├── src/
│   ├── components/      # Reusable components
│   │   ├── Layout.jsx   # Main layout with sidebar
│   │   └── PrivateRoute.jsx
│   ├── context/         # React context providers
│   │   └── AuthContext.jsx
│   ├── pages/          # Page components
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Students.jsx
│   │   ├── Staff.jsx
│   │   ├── Examinations.jsx
│   │   └── Settings.jsx
│   ├── services/       # API services
│   │   ├── api.js
│   │   └── authService.js
│   ├── App.jsx         # Main app component
│   ├── main.jsx        # Entry point
│   └── index.css       # Global styles
├── index.html
├── vite.config.js
└── package.json
```

## Features

### Authentication
- User login with JWT
- User registration
- Protected routes
- Role-based access control

### Modules
1. **Dashboard** - Overview and statistics
2. **Student Management** - CRUD operations for students
3. **Staff Management** - CRUD operations for staff
4. **Examination & Marks** - Exam setup, marks entry, approval workflow
5. **Settings** - Admin configuration and system settings

## API Integration

The frontend communicates with the backend REST API running on port 8080.
All API requests include JWT token authentication via Authorization header.

## Available Routes

- `/login` - Login page
- `/register` - Registration page
- `/dashboard` - Dashboard (protected)
- `/students` - Student management (protected)
- `/staff` - Staff management (protected)
- `/examinations` - Examination management (protected)
- `/settings` - System settings (protected, admin only)

## Build and Deployment

Build for production:
```bash
npm run build
```

The build output will be in the `dist/` directory, ready to be served by any static file server.
