# 🏢 Employee Management System (EMS)

[Features](#-features) • [Installation](#-installation-guide) • [Usage](#-usage) • [Screenshots](#-screenshots)
---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Problem Statement](#-problem-statement)
  - [Initial Requirements](#initial-requirements-basic-crud)
  - [Extended Requirements](#extended-requirements-enterprise-features)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Architecture](#-project-architecture)
- [Installation Guide](#-installation-guide)

---

## 🎯 Project Overview

The **Employee Management System (EMS)** is a modern, full-stack web application that streamlines HR operations and provides comprehensive employee self-service capabilities. Built with React, Node.js, Express, and SQLite, this system evolved from a basic CRUD application into a production-ready enterprise solution.

**What makes this special:**
- 🚀 Evolved from basic requirements to a complete HR solution
- 🔐 Secure authentication with role-based access control
- ⏱️ Real-time time tracking and attendance management
- 📅 Comprehensive leave management system
- 📊 Analytics dashboard with meaningful insights
- 📱 Responsive design that works on all devices

---

## 📝 Problem Statement

### Initial Requirements (Basic CRUD)

The project began with fundamental requirements to build a simple employee management system:

#### Backend Requirements:
1. ✅ Create a full set of CRUD API endpoints for employees (`/api/employees`)
2. ✅ Each employee should have:
   - Name
   - Email
   - Position
3. ✅ Use SQLite database to persist the data

#### Frontend Requirements:
1. ✅ Display all employees in a table or list
2. ✅ Provide a form to add a new employee
3. ✅ Include buttons to "Edit" and "Delete" each employee in the list
4. ✅ Editing can be done via a modal or a separate page

**Status:** ✅ **ALL BASIC REQUIREMENTS COMPLETED**

---

### Extended Requirements (Enterprise Features)

After successfully implementing the basic CRUD operations, the project was extended to include real-world enterprise features:

#### 1. Authentication & Authorization System
**Problem:** System needed secure access control to differentiate between administrators and employees

**Solution Implemented:**
- ✅ JWT-based authentication
- ✅ Role-based access control (Admin/Employee)
- ✅ Secure password hashing with bcrypt
- ✅ Protected routes and API endpoints
- ✅ Session management

#### 2. Time Tracking System
**Problem:** Need to track employee work hours and attendance

**Solution Implemented:**
- ✅ Clock in/out functionality
- ✅ Real-time work session tracking
- ✅ Historical time logs with date range filtering
- ✅ Work statistics (total hours, average hours, days worked)
- ✅ Daily attendance reports

**Features:**
- Employees can clock in at the start of their workday
- Clock out at the end with automatic hour calculation
- View personal attendance history
- Admins can monitor all employee time logs

#### 3. Leave Management System
**Problem:** Manual leave request handling is inefficient and error-prone

**Solution Implemented:**
- ✅ Digital leave request submission
- ✅ Multiple leave types:
  - Sick Leave (10 days/year)
  - Vacation Leave (15 days/year)
  - Personal Leave (5 days/year)
  - Maternity/Paternity Leave
  - Unpaid Leave
- ✅ Automated leave balance tracking
- ✅ Admin approval/rejection workflow
- ✅ Overlapping leave detection
- ✅ Leave calendar and statistics

**Workflow:**
1. Employee submits leave request with dates and reason
2. System validates against available balance
3. Admin reviews and approves/rejects
4. Balance automatically updates upon approval
5. Employee receives status update

#### 4. Enhanced Employee Management
**Problem:** Basic employee data wasn't sufficient for real HR needs

**Extended Employee Model:**
- ✅ Department
- ✅ Salary
- ✅ Hire date
- ✅ Phone number
- ✅ Address
- ✅ Employment role
- ✅ Years of service calculation
- ✅ Comprehensive employee profiles

#### 5. Dashboard & Analytics
**Problem:** Need visibility into organizational metrics

**Solution Implemented:**
- ✅ Admin dashboard with key metrics
- ✅ Employee personal dashboard
- ✅ Real-time statistics
- ✅ Leave trends and patterns
- ✅ Department-wise breakdowns
- ✅ Upcoming leave calendar

---
## Screenshot
- ADMIN PAGES
<img width="1897" height="868" alt="image" src="https://github.com/user-attachments/assets/0d4f22df-c315-438b-8eda-458009be7461" />
<img width="1919" height="865" alt="image" src="https://github.com/user-attachments/assets/10fdf8b0-4949-4617-bada-cbd28f9296f4" />
<img width="1901" height="867" alt="image" src="https://github.com/user-attachments/assets/6ff9dc45-aee0-4023-8319-4ad91693f28c" />

- EMPLOYEE PAGES
<img width="1895" height="865" alt="image" src="https://github.com/user-attachments/assets/b791b531-813a-456d-8a44-da40ffd9d743" />
<img width="1905" height="867" alt="image" src="https://github.com/user-attachments/assets/f8444181-a98c-4042-b134-63a96efec23a" />
<img width="1681" height="863" alt="image" src="https://github.com/user-attachments/assets/10f475af-8fd9-4e92-a8c7-c800006a0de6" />
<img width="1918" height="862" alt="image" src="https://github.com/user-attachments/assets/0d6d8678-b747-467b-ba37-f41f5ae08186" />
- FROMS
<img width="632" height="657" alt="image" src="https://github.com/user-attachments/assets/5a952401-3598-4f44-ab45-ffdad9bf6fc0" />
<img width="625" height="548" alt="image" src="https://github.com/user-attachments/assets/2324f650-a767-4b39-83b8-cb585b0794af" />

  
---

## ✨ Features

### 👑 Administrator Features

<details>
<summary><b>Click to expand Administrator capabilities</b></summary>

#### Employee Management
- View all employees in searchable, sortable table
- Add new employees with complete information
- Edit employee details with validation
- Delete employees (with confirmation)
- View detailed employee profiles
- Search by name, email, position, or department
- Export employee data
- Dashboard with workforce statistics

#### Leave Management
- Review pending leave requests
- Approve or reject with reasons
- View all leaves with status filters
- Track leave trends and statistics
- View upcoming scheduled leaves
- Department-wise leave analytics
- Automatic balance updates

#### Time Tracking
- View all employee time logs
- Filter by employee and date range
- Monitor attendance patterns
- Track total organizational work hours
- Identify attendance issues

#### System Administration
- Manage user roles and permissions
- View system statistics
- Access audit logs
- Configure leave policies

</details>

### 👤 Employee Features

<details>
<summary><b>Click to expand Employee capabilities</b></summary>

#### Personal Dashboard
- View personal and employment information
- Quick access to key actions
- Today's work status at a glance
- Recent activity summary
- Work statistics overview

#### Time Tracking
- **Clock In/Out:** Simple one-click time tracking
- **Live Session:** See current work duration
- **History:** View past 30 days of time logs
- **Statistics:** 
  - Total hours worked
  - Average daily hours
  - Number of days worked
  - Current status indicator

#### Leave Management
- **Leave Balance:** Real-time view of available days
  - Sick leave remaining
  - Vacation days available
  - Personal days left
- **Request Leave:**
  - Select leave type
  - Choose date range
  - Add reason
  - See automatic day calculation
  - Balance validation
- **Track Requests:**
  - View all leave history
  - Check status (pending/approved/rejected)
  - Cancel pending requests
  - View rejection reasons

#### Profile
- View employment details
- Update personal information
- Change password
- View work anniversary

</details>

---

## 🛠 Tech Stack

### Frontend
```
React 18.x          - UI library
React Router v6     - Client-side routing
Tailwind CSS        - Utility-first CSS framework
shadcn/ui           - Re-usable component library
Lucide React        - Beautiful icons
date-fns            - Modern date utility library
Vite                - Next generation frontend tooling
```

### Backend
```
Node.js (v16+)      - JavaScript runtime
Express.js          - Web application framework
SQLite3             - Lightweight database
JWT                 - JSON Web Tokens for auth
bcrypt              - Password hashing
CORS                - Cross-origin resource sharing
dotenv              - Environment variable management
```

### Development Tools
```
nodemon             - Auto-restart development server
ESLint              - Code quality and consistency
Git                 - Version control
```

---

## 🏗 Project Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (React)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Auth UI    │  │  Dashboard   │  │   Settings   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Employee   │  │ Time Track   │  │    Leave     │      │
│  │ Management   │  │     UI       │  │ Management   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                    REST API (HTTP/JSON)
                            │
┌─────────────────────────────────────────────────────────────┐
│                    Backend (Express.js)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Auth Routes  │  │   Employee   │  │  Time Track  │      │
│  │   + JWT      │  │   Routes     │  │    Routes    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │    Leave     │  │ Middleware   │  │ Validation   │      │
│  │   Routes     │  │   + CORS     │  │    Layer     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                    SQLite Database
                            │
┌─────────────────────────────────────────────────────────────┐
│                    Database (SQLite)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  employees   │  │    users     │  │  time_logs   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐                        │
│  │    leaves    │  │leave_balance │                        │
│  └──────────────┘  └──────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
employee-management-system/
│
├── backend/                        # Backend server code
│   ├── server.js                  # Main Express application
│   ├── seed.js                    # Database seeding script
│   ├── package.json               # Backend dependencies
│   ├── .env                       # Environment variables (not in repo)
│   ├── .gitignore                 # Git ignore rules
│   └── database.sqlite            # SQLite database (auto-generated)
│
├── frontend/                       # Frontend React application
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   ├── AuthPage.jsx              # Login/Register page
│   │   │   │   └── ProtectedRoute.jsx        # Route protection
│   │   │   ├── dashboard/
│   │   │   │   ├── EmployeeDashboard.jsx     # Dashboard router
│   │   │   │   ├── EmployeeManagementDashboard.jsx    # Admin employee view
│   │   │   │   ├── EmployeePersonalDashboard.jsx      # Employee personal view
│   │   │   │   ├── AdminLeaveDashboard.jsx            # Admin leave management
│   │   │   │   └── EmployeeLeaveManagement.jsx        # Employee leave view
│   │   │   ├── timetracking/
│   │   │   │   └── TimeTracking.jsx          # Time clock interface
│   │   │   ├── settings/
│   │   │   │   └── Settings.jsx              # User settings
│   │   │   ├── layout/
│   │   │   │   ├── Layout.jsx                # Main layout wrapper
│   │   │   │   └── Sidebar.jsx               # Navigation sidebar
│   │   │   ├── EmployeeForm.jsx              # Employee create/edit form
│   │   │   ├── EmployeeDetails.jsx           # Employee profile view
│   │   │   └── LeaveRequestForm.jsx          # Leave request form
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx               # Authentication context
│   │   ├── lib/
│   │   │   └── utils.js                      # Utility functions
│   │   ├── App.jsx                           # Root component
│   │   └── main.jsx                          # Entry point
│   ├── public/                     # Static assets
│   ├── package.json               # Frontend dependencies
│   ├── vite.config.js             # Vite configuration
│   ├── tailwind.config.js         # Tailwind CSS config
│   ├── postcss.config.js          # PostCSS config
│   └── .gitignore                 # Git ignore rules
│
├── README.md                       # This file
└── LICENSE                         # MIT License
```

---

## 🚀 Installation Guide

### Prerequisites

Ensure you have the following installed on your system:

| Tool | Version | Download Link |
|------|---------|---------------|
| Node.js | v16.0.0 or higher | [nodejs.org](https://nodejs.org/) |
| npm | v8.0.0 or higher | Comes with Node.js |
| Git | Latest | [git-scm.com](https://git-scm.com/) |

Check your versions:
```bash
node --version   # Should be v16+
npm --version    # Should be v8+
git --version    # Any recent version
```

---

### Step-by-Step Installation

#### 1️⃣ Clone the Repository

```bash
# Clone the repository
git clone https://github.com/yourusername/employee-management-system.git

# Navigate to project directory
cd employee-management-system
```

#### 2️⃣ Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install all dependencies
npm install
```

**Expected packages installed:**
- express
- cors
- bcrypt
- jsonwebtoken
- sqlite, sqlite3
- dotenv

#### 3️⃣ Configure Environment Variables

Create a `.env` file in the backend directory:

```bash
# Create .env file
touch .env    # On Mac/Linux
# OR
type nul > .env    # On Windows
```

Add the following configuration:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# JWT Secret (Change this in production!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-12345

# Database (SQLite - auto-configured)
# DB_FILE=database.sqlite
```

⚠️ **Important:** Never commit the `.env` file to version control!

#### 4️⃣ Initialize Database

```bash
# Run the seed script to create database and populate with sample data
npm run seed
```

**Expected Output:**
```
🌱 Starting database seeding...
🗑️  Clearing existing data...
👥 Inserting employees...
   ✅ Inserted 5 employees
🔐 Inserting users...
   ✅ Inserted 5 users
⏰ Inserting sample time logs...
   ✅ Inserted 4 time logs
📊 Updating leave balances...
   ✅ Updated leave balances
🏖️  Inserting sample leave requests...
   ✅ Inserted 9 leave requests

✨ Database seeding completed successfully!

═══════════════════════════════════════════════════════════
📋 Test Credentials:
───────────────────────────────────────────────────────────
   👑 Admin:
      Email:    admin@example.com
      Password: admin123
   
   👤 Employee:
      Email:    john.doe@example.com
      Password: user123
═══════════════════════════════════════════════════════════
```

This creates:
- ✅ Database file (`database.sqlite`)
- ✅ 5 employees
- ✅ 5 user accounts
- ✅ Sample time logs
- ✅ Leave balances
- ✅ Sample leave requests

#### 5️⃣ Start Backend Server

```bash
# Start the server
npm start

# OR for development with auto-reload
npm run dev
```

**Expected Output:**
```
✅ Database initialized successfully
🚀 Server running on http://localhost:3001
📊 Database: /path/to/backend/database.sqlite
```

✅ **Backend is now running on `http://localhost:3001`**

#### 6️⃣ Frontend Setup

Open a **new terminal window** and navigate to the frontend:

```bash
# From project root
cd frontend

# Install all dependencies
npm install
```

**Expected packages installed:**
- react, react-dom
- react-router-dom
- tailwindcss
- @shadcn/ui components
- lucide-react
- date-fns

#### 7️⃣ Start Frontend Development Server

```bash
# Start the development server
npm run dev
```

**Expected Output:**
```
  VITE v4.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

✅ **Frontend is now running on `http://localhost:5173`**

#### 8️⃣ Access the Application

Open your web browser and navigate to:

```
http://localhost:5173
```

You should see the login page! 🎉

---

### Quick Start with Docker (Optional)

If you prefer Docker, here's a quick setup:

```bash
# Build and run with Docker Compose
docker-compose up --build

# Access the application
# Frontend: http://localhost:5173
# Backend: http://localhost:3001
```

---

### Troubleshooting Installation

<details>
<summary><b>Common Issues and Solutions</b></summary>

#### Issue: Port 3001 or 5173 already in use

**Solution:**
```bash
# Find and kill the process
# On Mac/Linux:
lsof -ti:3001 | xargs kill -9
lsof -ti:5173 | xargs kill -9

# On Windows:
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

#### Issue: Database locked error

**Solution:**
```bash
# Stop the server and delete the database
rm database.sqlite

# Re-run the seed script
npm run seed
```

#### Issue: Module not found errors

**Solution:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Issue: CORS errors in browser

**Solution:**
- Ensure backend is running on port 3001
- Check frontend is configured to use `http://localhost:3001/api`
- Verify CORS is enabled in `server.js`

</details>

---

## 🎮 Usage

### Default Login Credentials

#### 🔑 Admin Account
```
Email: admin@example.com
Password: admin123

Access Level: Full system access
Capabilities:
- Manage all employees
- Approve/reject leave requests
- View all time logs
- System administration
```

#### 🔑 Employee Account
```
Email: john.doe@example.com
Password: user123

Access Level: Self-service
Capabilities:
- View personal information
- Clock in/out
- Request leaves
- View own history
```

**Other Test Accounts:**
- `jane.smith@example.com` / `user123` (Employee)
- `mike.johnson@example.com` / `user123` (Employee)
- `sarah.wilson@example.com` / `user123` (Employee)

---

### User Guides

#### 📘 For Administrators

<details>
<summary><b>Admin Quick Start Guide</b></summary>

**Step 1: Login**
1. Navigate to `http://localhost:5173`
2. Enter admin credentials
3. Click "Sign In"

**Step 2: Dashboard Overview**
- View total employees count
- Check total payroll
- See number of departments
- Quick stats at a glance

**Step 3: Manage Employees**
1. Click "Dashboard" in sidebar
2. Use search bar to find employees
3. Click "Add Employee" to create new
4. Use Edit/Delete icons for each employee
5. Click eye icon to view full details

**Step 4: Review Leave Requests**
1. Click "Leave Management" in sidebar
2. View pending requests (default view)
3. Click "Approve" or "Reject" for each request
4. Add rejection reason if denying
5. View statistics and upcoming leaves

**Step 5: Monitor Time Tracking**
1. Navigate to "Time Tracking"
2. Filter by employee or date range
3. View attendance patterns
4. Export reports if needed

</details>

#### 📗 For Employees

<details>
<summary><b>Employee Quick Start Guide</b></summary>

**Step 1: Login**
1. Open the application
2. Enter your employee credentials
3. Access your personal dashboard

**Step 2: Clock In/Out**
1. Dashboard shows current time
2. Click "Clock In" at start of day
3. Click "Clock Out" when leaving
4. View today's hours worked

**Step 3: Request Leave**
1. Click "Leave Management" in sidebar
2. Check your leave balance
3. Click "Request Leave" button
4. Fill in the form:
   - Select leave type
   - Choose start and end dates
   - Add reason (optional)
5. Submit request
6. Track status in leave history

**Step 4: View History**
1. Time logs: See past 30 days
2. Leave requests: Track all requests
3. Statistics: View your work patterns

</details>

---
