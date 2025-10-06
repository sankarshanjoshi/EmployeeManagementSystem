// server.js
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Database connection
let db;

async function initializeDatabase() {
  db = await open({
    filename: path.join(__dirname, 'database.sqlite'),
    driver: sqlite3.Database
  });

  // Enable foreign keys
  await db.exec('PRAGMA foreign_keys = ON;');

  // Create tables
  const schema = `
    CREATE TABLE IF NOT EXISTS employees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        position TEXT NOT NULL,
        department TEXT NOT NULL,
        salary REAL NOT NULL,
        hire_date TEXT NOT NULL,
        phone TEXT,
        address TEXT,
        role TEXT DEFAULT 'employee' CHECK (role IN ('employee', 'admin')),
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'employee' CHECK (role IN ('employee', 'admin')),
        employee_id INTEGER,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS time_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        clock_in TEXT NOT NULL,
        clock_out TEXT,
        total_hours REAL DEFAULT 0,
        status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed')),
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
    );

    -- Create leaves table
CREATE TABLE IF NOT EXISTS leaves (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL,
    leave_type TEXT NOT NULL CHECK (leave_type IN ('sick', 'vacation', 'personal', 'maternity', 'paternity', 'unpaid')),
    from_date TEXT NOT NULL,
    to_date TEXT NOT NULL,
    days INTEGER NOT NULL,
    reason TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    approved_by INTEGER,
    approved_at TEXT,
    rejection_reason TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES employees(id) ON DELETE SET NULL
);

-- Create leave_balance table to track available leave days
CREATE TABLE IF NOT EXISTS leave_balance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL,
    year INTEGER NOT NULL,
    sick_days_total INTEGER DEFAULT 10,
    sick_days_used INTEGER DEFAULT 0,
    vacation_days_total INTEGER DEFAULT 15,
    vacation_days_used INTEGER DEFAULT 0,
    personal_days_total INTEGER DEFAULT 5,
    personal_days_used INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(employee_id, year),
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_leaves_employee_id ON leaves(employee_id);
CREATE INDEX IF NOT EXISTS idx_leaves_status ON leaves(status);
CREATE INDEX IF NOT EXISTS idx_leaves_dates ON leaves(from_date, to_date);
CREATE INDEX IF NOT EXISTS idx_leave_balance_employee_year ON leave_balance(employee_id, year);

-- Create trigger to automatically update updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_leaves_timestamp 
AFTER UPDATE ON leaves
BEGIN
    UPDATE leaves SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_leave_balance_timestamp 
AFTER UPDATE ON leave_balance
BEGIN
    UPDATE leave_balance SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Create trigger to initialize leave balance for new employees
CREATE TRIGGER IF NOT EXISTS initialize_leave_balance_for_new_employee
AFTER INSERT ON employees
BEGIN
    INSERT INTO leave_balance (employee_id, year, sick_days_total, vacation_days_total, personal_days_total)
    VALUES (NEW.id, CAST(strftime('%Y', 'now') AS INTEGER), 10, 15, 5);
END;



    CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
    CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_time_logs_employee_date ON time_logs(employee_id, date);
    CREATE INDEX IF NOT EXISTS idx_time_logs_status ON time_logs(status);

    CREATE TRIGGER IF NOT EXISTS update_employees_timestamp 
    AFTER UPDATE ON employees
    BEGIN
        UPDATE employees SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

    CREATE TRIGGER IF NOT EXISTS update_users_timestamp 
    AFTER UPDATE ON users
    BEGIN
        UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

    CREATE TRIGGER IF NOT EXISTS update_time_logs_timestamp 
    AFTER UPDATE ON time_logs
    BEGIN
        UPDATE time_logs SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;
  `;

  await db.exec(schema);
  console.log('✅ Database initialized successfully');
}

// Middleware
app.use(cors());
app.use(express.json());

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Admin middleware
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// ============ AUTH ROUTES ============

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Get user with employee data
    const user = await db.get(
      `SELECT u.*, e.name, e.position, e.department, e.salary, e.hire_date, 
              e.phone, e.address, e.role as emp_role
       FROM users u 
       JOIN employees e ON u.employee_id = e.id 
       WHERE u.email = ?`,
      [email]
    );

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role,
        employeeId: user.employee_id 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        employeeId: user.employee_id
      },
      employee: {
        id: user.employee_id,
        name: user.name,
        email: user.email,
        position: user.position,
        department: user.department,
        salary: user.salary,
        hireDate: user.hire_date,
        phone: user.phone,
        address: user.address,
        role: user.emp_role
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, position, department, salary, phone, address } = req.body;

    // Check if email exists
    const existingUser = await db.get('SELECT id FROM users WHERE email = ?', [email]);

    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // Start transaction
    await db.run('BEGIN TRANSACTION');

    try {
      // Create employee
      const employeeResult = await db.run(
        `INSERT INTO employees (name, email, position, department, salary, hire_date, phone, address, role)
         VALUES (?, ?, ?, ?, ?, date('now'), ?, ?, 'employee')`,
        [name, email, position || 'New Employee', department || 'General', 
         salary || 50000, phone || '', address || '']
      );

      const employeeId = employeeResult.lastID;

      // Hash password
      const passwordHash = await bcrypt.hash(password, 10);

      // Create user
      const userResult = await db.run(
        `INSERT INTO users (email, password_hash, role, employee_id)
         VALUES (?, ?, 'employee', ?)`,
        [email, passwordHash, employeeId]
      );

      await db.run('COMMIT');

      // Get created employee data
      const newEmployee = await db.get('SELECT * FROM employees WHERE id = ?', [employeeId]);

      // Generate token
      const token = jwt.sign(
        { 
          id: userResult.lastID, 
          email: email, 
          role: 'employee',
          employeeId: employeeId 
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.status(201).json({
        user: {
          id: userResult.lastID,
          email: email,
          role: 'employee',
          employeeId: employeeId
        },
        employee: {
          id: newEmployee.id,
          name: newEmployee.name,
          email: newEmployee.email,
          position: newEmployee.position,
          department: newEmployee.department,
          salary: newEmployee.salary,
          hireDate: newEmployee.hire_date,
          phone: newEmployee.phone,
          address: newEmployee.address,
          role: newEmployee.role
        },
        token
      });
    } catch (error) {
      await db.run('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============ EMPLOYEE ROUTES ============

// Get all employees (admin only)
app.get('/api/employees', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const employees = await db.all('SELECT * FROM employees ORDER BY id ASC');
    
    const formattedEmployees = employees.map(emp => ({
      id: emp.id.toString(),
      name: emp.name,
      email: emp.email,
      position: emp.position,
      department: emp.department,
      salary: emp.salary,
      hireDate: emp.hire_date,
      phone: emp.phone,
      address: emp.address,
      role: emp.role
    }));

    res.json(formattedEmployees);
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get employee by ID
app.get('/api/employees/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is admin or accessing their own data
    if (req.user.role !== 'admin' && req.user.employeeId !== parseInt(id)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const employee = await db.get('SELECT * FROM employees WHERE id = ?', [id]);

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json({
      id: employee.id.toString(),
      name: employee.name,
      email: employee.email,
      position: employee.position,
      department: employee.department,
      salary: employee.salary,
      hireDate: employee.hire_date,
      phone: employee.phone,
      address: employee.address,
      role: employee.role
    });
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create employee (admin only)
app.post('/api/employees', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, email, position, department, salary, hireDate, phone, address } = req.body;

    const result = await db.run(
      `INSERT INTO employees (name, email, position, department, salary, hire_date, phone, address, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'employee')`,
      [name, email, position, department, salary, hireDate, phone || '', address || '']
    );

    const employee = await db.get('SELECT * FROM employees WHERE id = ?', [result.lastID]);

    res.status(201).json({
      id: employee.id.toString(),
      name: employee.name,
      email: employee.email,
      position: employee.position,
      department: employee.department,
      salary: employee.salary,
      hireDate: employee.hire_date,
      phone: employee.phone,
      address: employee.address,
      role: employee.role
    });
  } catch (error) {
    console.error('Create employee error:', error);
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update employee (admin only)
app.put('/api/employees/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, position, department, salary, hireDate, phone, address } = req.body;

    const result = await db.run(
      `UPDATE employees 
       SET name = ?, email = ?, position = ?, department = ?, 
           salary = ?, hire_date = ?, phone = ?, address = ?
       WHERE id = ?`,
      [name, email, position, department, salary, hireDate, phone, address, id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const employee = await db.get('SELECT * FROM employees WHERE id = ?', [id]);

    res.json({
      id: employee.id.toString(),
      name: employee.name,
      email: employee.email,
      position: employee.position,
      department: employee.department,
      salary: employee.salary,
      hireDate: employee.hire_date,
      phone: employee.phone,
      address: employee.address,
      role: employee.role
    });
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete employee (admin only)
app.delete('/api/employees/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.run('DELETE FROM employees WHERE id = ?', [id]);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============ TIME TRACKING ROUTES ============

// Get time logs
app.get('/api/time-logs', authenticateToken, async (req, res) => {
  try {
    const { employeeId, startDate, endDate } = req.query;

    let query = `
      SELECT tl.*, e.name as employee_name 
      FROM time_logs tl
      JOIN employees e ON tl.employee_id = e.id
      WHERE 1=1
    `;
    const params = [];

    // Non-admin users can only see their own logs
    if (req.user.role !== 'admin') {
      query += ` AND tl.employee_id = ?`;
      params.push(req.user.employeeId);
    } else if (employeeId) {
      query += ` AND tl.employee_id = ?`;
      params.push(employeeId);
    }

    if (startDate) {
      query += ` AND tl.date >= ?`;
      params.push(startDate);
    }

    if (endDate) {
      query += ` AND tl.date <= ?`;
      params.push(endDate);
    }

    query += ' ORDER BY tl.date DESC, tl.clock_in DESC';

    const logs = await db.all(query, params);

    const formattedLogs = logs.map(log => ({
      id: log.id.toString(),
      employeeId: log.employee_id.toString(),
      employeeName: log.employee_name,
      date: log.date,
      clockIn: log.clock_in,
      clockOut: log.clock_out,
      totalHours: log.total_hours,
      status: log.status
    }));

    res.json(formattedLogs);
  } catch (error) {
    console.error('Get time logs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Clock in
app.post('/api/time-logs/clock-in', authenticateToken, async (req, res) => {
  try {
    const employeeId = req.user.employeeId;
    const today = new Date().toISOString().split('T')[0];
    const currentTime = new Date().toTimeString().split(' ')[0].substring(0, 5);

    // Check if already clocked in
    const existing = await db.get(
      'SELECT * FROM time_logs WHERE employee_id = ? AND date = ? AND status = ?',
      [employeeId, today, 'active']
    );

    if (existing) {
      return res.status(400).json({ error: 'Already clocked in today' });
    }

    const result = await db.run(
      `INSERT INTO time_logs (employee_id, date, clock_in, status)
       VALUES (?, ?, ?, 'active')`,
      [employeeId, today, currentTime]
    );

    const log = await db.get('SELECT * FROM time_logs WHERE id = ?', [result.lastID]);

    res.status(201).json({
      id: log.id.toString(),
      employeeId: log.employee_id.toString(),
      date: log.date,
      clockIn: log.clock_in,
      clockOut: log.clock_out,
      totalHours: log.total_hours,
      status: log.status
    });
  } catch (error) {
    console.error('Clock in error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Clock out
app.post('/api/time-logs/clock-out', authenticateToken, async (req, res) => {
  try {
    const employeeId = req.user.employeeId;
    const today = new Date().toISOString().split('T')[0];
    const currentTime = new Date().toTimeString().split(' ')[0].substring(0, 5);

    // Find active log
    const log = await db.get(
      'SELECT * FROM time_logs WHERE employee_id = ? AND date = ? AND status = ?',
      [employeeId, today, 'active']
    );

    if (!log) {
      return res.status(400).json({ error: 'No active clock-in found for today' });
    }

    // Calculate hours
    const clockInTime = new Date(`${today}T${log.clock_in}:00`);
    const clockOutTime = new Date(`${today}T${currentTime}:00`);
    const totalHours = (clockOutTime - clockInTime) / (1000 * 60 * 60);

    await db.run(
      `UPDATE time_logs 
       SET clock_out = ?, total_hours = ?, status = 'completed'
       WHERE id = ?`,
      [currentTime, Math.round(totalHours * 100) / 100, log.id]
    );

    const updatedLog = await db.get('SELECT * FROM time_logs WHERE id = ?', [log.id]);

    res.json({
      id: updatedLog.id.toString(),
      employeeId: updatedLog.employee_id.toString(),
      date: updatedLog.date,
      clockIn: updatedLog.clock_in,
      clockOut: updatedLog.clock_out,
      totalHours: updatedLog.total_hours,
      status: updatedLog.status
    });
  } catch (error) {
    console.error('Clock out error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get today's log for current user
app.get('/api/time-logs/today', authenticateToken, async (req, res) => {
  try {
    const employeeId = req.user.employeeId;
    const today = new Date().toISOString().split('T')[0];

    const log = await db.get(
      'SELECT * FROM time_logs WHERE employee_id = ? AND date = ?',
      [employeeId, today]
    );

    if (!log) {
      return res.json(null);
    }

    res.json({
      id: log.id.toString(),
      employeeId: log.employee_id.toString(),
      date: log.date,
      clockIn: log.clock_in,
      clockOut: log.clock_out,
      totalHours: log.total_hours,
      status: log.status
    });
  } catch (error) {
    console.error('Get today log error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============ LEAVE MANAGEMENT ROUTES ============

// Get all leaves (admin sees all, employee sees only their own)
app.get('/api/leaves', authenticateToken, async (req, res) => {
  try {
    const { status, employeeId, startDate, endDate } = req.query;

    let query = `
      SELECT 
        l.*,
        e.name as employee_name,
        e.email as employee_email,
        e.department as employee_department,
        a.name as approved_by_name
      FROM leaves l
      JOIN employees e ON l.employee_id = e.id
      LEFT JOIN employees a ON l.approved_by = a.id
      WHERE 1=1
    `;
    const params = [];

    // Non-admin users can only see their own leaves
    if (req.user.role !== 'admin') {
      query += ` AND l.employee_id = ?`;
      params.push(req.user.employeeId);
    } else if (employeeId) {
      query += ` AND l.employee_id = ?`;
      params.push(employeeId);
    }

    if (status) {
      query += ` AND l.status = ?`;
      params.push(status);
    }

    if (startDate) {
      query += ` AND l.to_date >= ?`;
      params.push(startDate);
    }

    if (endDate) {
      query += ` AND l.from_date <= ?`;
      params.push(endDate);
    }

    query += ' ORDER BY l.created_at DESC';

    const leaves = await db.all(query, params);

    const formattedLeaves = leaves.map(leave => ({
      id: leave.id,
      employeeId: leave.employee_id,
      employeeName: leave.employee_name,
      employeeEmail: leave.employee_email,
      employeeDepartment: leave.employee_department,
      leaveType: leave.leave_type,
      fromDate: leave.from_date,
      toDate: leave.to_date,
      days: leave.days,
      reason: leave.reason,
      status: leave.status,
      approvedBy: leave.approved_by,
      approvedByName: leave.approved_by_name,
      approvedAt: leave.approved_at,
      rejectionReason: leave.rejection_reason,
      createdAt: leave.created_at,
      updatedAt: leave.updated_at
    }));

    res.json(formattedLeaves);
  } catch (error) {
    console.error('Get leaves error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get leave by ID
app.get('/api/leaves/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const leave = await db.get(
      `SELECT 
        l.*,
        e.name as employee_name,
        a.name as approved_by_name
      FROM leaves l
      JOIN employees e ON l.employee_id = e.id
      LEFT JOIN employees a ON l.approved_by = a.id
      WHERE l.id = ?`,
      [id]
    );

    if (!leave) {
      return res.status(404).json({ error: 'Leave not found' });
    }

    // Check if user is admin or accessing their own leave
    if (req.user.role !== 'admin' && req.user.employeeId !== leave.employee_id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      id: leave.id,
      employeeId: leave.employee_id,
      employeeName: leave.employee_name,
      leaveType: leave.leave_type,
      fromDate: leave.from_date,
      toDate: leave.to_date,
      days: leave.days,
      reason: leave.reason,
      status: leave.status,
      approvedBy: leave.approved_by,
      approvedByName: leave.approved_by_name,
      approvedAt: leave.approved_at,
      rejectionReason: leave.rejection_reason
    });
  } catch (error) {
    console.error('Get leave error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Apply for leave
app.post('/api/leaves', authenticateToken, async (req, res) => {
  try {
    const { leaveType, fromDate, toDate, reason } = req.body;
    const employeeId = req.user.employeeId;

    // Calculate number of days
    const from = new Date(fromDate);
    const to = new Date(toDate);
    const days = Math.ceil((to - from) / (1000 * 60 * 60 * 24)) + 1;

    if (days <= 0) {
      return res.status(400).json({ error: 'Invalid date range' });
    }

    // Check if employee has sufficient leave balance
    const currentYear = new Date().getFullYear();
    const balance = await db.get(
      'SELECT * FROM leave_balance WHERE employee_id = ? AND year = ?',
      [employeeId, currentYear]
    );

    if (!balance) {
      // Create balance if doesn't exist
      await db.run(
        `INSERT INTO leave_balance (employee_id, year, sick_days_total, vacation_days_total, personal_days_total)
         VALUES (?, ?, 10, 15, 5)`,
        [employeeId, currentYear]
      );
    } else {
      // Check balance based on leave type
      let available = 0;
      if (leaveType === 'sick') {
        available = balance.sick_days_total - balance.sick_days_used;
      } else if (leaveType === 'vacation') {
        available = balance.vacation_days_total - balance.vacation_days_used;
      } else if (leaveType === 'personal') {
        available = balance.personal_days_total - balance.personal_days_used;
      }

      if (leaveType !== 'unpaid' && leaveType !== 'maternity' && leaveType !== 'paternity' && days > available) {
        return res.status(400).json({ 
          error: `Insufficient leave balance. Available: ${available} days, Requested: ${days} days` 
        });
      }
    }

    // Check for overlapping leaves
    const overlapping = await db.get(
      `SELECT id FROM leaves 
       WHERE employee_id = ? 
       AND status IN ('pending', 'approved')
       AND ((from_date <= ? AND to_date >= ?) 
            OR (from_date <= ? AND to_date >= ?)
            OR (from_date >= ? AND to_date <= ?))`,
      [employeeId, toDate, toDate, fromDate, fromDate, fromDate, toDate]
    );

    if (overlapping) {
      return res.status(400).json({ error: 'You have an overlapping leave request' });
    }

    // Create leave request
    const result = await db.run(
      `INSERT INTO leaves (employee_id, leave_type, from_date, to_date, days, reason, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [employeeId, leaveType, fromDate, toDate, days, reason]
    );

    const newLeave = await db.get('SELECT * FROM leaves WHERE id = ?', [result.lastID]);

    res.status(201).json({
      id: newLeave.id,
      employeeId: newLeave.employee_id,
      leaveType: newLeave.leave_type,
      fromDate: newLeave.from_date,
      toDate: newLeave.to_date,
      days: newLeave.days,
      reason: newLeave.reason,
      status: newLeave.status
    });
  } catch (error) {
    console.error('Apply leave error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Approve/Reject leave (Admin only)
app.put('/api/leaves/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const leave = await db.get('SELECT * FROM leaves WHERE id = ?', [id]);

    if (!leave) {
      return res.status(404).json({ error: 'Leave not found' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ error: 'Leave request has already been processed' });
    }

    await db.run('BEGIN TRANSACTION');

    try {
      // Update leave status
      await db.run(
        `UPDATE leaves 
         SET status = ?, approved_by = ?, approved_at = CURRENT_TIMESTAMP, rejection_reason = ?
         WHERE id = ?`,
        [status, req.user.employeeId, rejectionReason || null, id]
      );

      // If approved, update leave balance
      if (status === 'approved' && ['sick', 'vacation', 'personal'].includes(leave.leave_type)) {
        const currentYear = new Date().getFullYear();
        
        let updateColumn = '';
        if (leave.leave_type === 'sick') {
          updateColumn = 'sick_days_used';
        } else if (leave.leave_type === 'vacation') {
          updateColumn = 'vacation_days_used';
        } else if (leave.leave_type === 'personal') {
          updateColumn = 'personal_days_used';
        }

        await db.run(
          `UPDATE leave_balance 
           SET ${updateColumn} = ${updateColumn} + ?
           WHERE employee_id = ? AND year = ?`,
          [leave.days, leave.employee_id, currentYear]
        );
      }

      await db.run('COMMIT');

      const updatedLeave = await db.get(
        `SELECT 
          l.*,
          e.name as employee_name,
          a.name as approved_by_name
        FROM leaves l
        JOIN employees e ON l.employee_id = e.id
        LEFT JOIN employees a ON l.approved_by = a.id
        WHERE l.id = ?`,
        [id]
      );

      res.json({
        id: updatedLeave.id,
        employeeId: updatedLeave.employee_id,
        employeeName: updatedLeave.employee_name,
        leaveType: updatedLeave.leave_type,
        fromDate: updatedLeave.from_date,
        toDate: updatedLeave.to_date,
        days: updatedLeave.days,
        reason: updatedLeave.reason,
        status: updatedLeave.status,
        approvedBy: updatedLeave.approved_by,
        approvedByName: updatedLeave.approved_by_name,
        approvedAt: updatedLeave.approved_at,
        rejectionReason: updatedLeave.rejection_reason
      });

      // TODO: Send email notification to employee
      console.log(`Leave ${status} for employee ${updatedLeave.employee_name}`);
    } catch (error) {
      await db.run('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Update leave status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Cancel leave request (Employee can cancel their own pending leave)
app.delete('/api/leaves/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const leave = await db.get('SELECT * FROM leaves WHERE id = ?', [id]);

    if (!leave) {
      return res.status(404).json({ error: 'Leave not found' });
    }

    // Check if user is admin or the employee who created the leave
    if (req.user.role !== 'admin' && req.user.employeeId !== leave.employee_id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ error: 'Can only cancel pending leave requests' });
    }

    await db.run(
      'UPDATE leaves SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      ['cancelled', id]
    );

    res.json({ message: 'Leave request cancelled successfully' });
  } catch (error) {
    console.error('Cancel leave error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get leave balance for employee
app.get('/api/leaves/balance/:employeeId', authenticateToken, async (req, res) => {
  try {
    const { employeeId } = req.params;

    // Check if user is admin or accessing their own balance
    if (req.user.role !== 'admin' && req.user.employeeId !== parseInt(employeeId)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const currentYear = new Date().getFullYear();
    
    let balance = await db.get(
      'SELECT * FROM leave_balance WHERE employee_id = ? AND year = ?',
      [employeeId, currentYear]
    );

    // Create balance if doesn't exist
    if (!balance) {
      await db.run(
        `INSERT INTO leave_balance (employee_id, year, sick_days_total, vacation_days_total, personal_days_total)
         VALUES (?, ?, 10, 15, 5)`,
        [employeeId, currentYear]
      );

      balance = await db.get(
        'SELECT * FROM leave_balance WHERE employee_id = ? AND year = ?',
        [employeeId, currentYear]
      );
    }

    res.json({
      year: balance.year,
      sick: {
        total: balance.sick_days_total,
        used: balance.sick_days_used,
        remaining: balance.sick_days_total - balance.sick_days_used
      },
      vacation: {
        total: balance.vacation_days_total,
        used: balance.vacation_days_used,
        remaining: balance.vacation_days_total - balance.vacation_days_used
      },
      personal: {
        total: balance.personal_days_total,
        used: balance.personal_days_used,
        remaining: balance.personal_days_total - balance.personal_days_used
      }
    });
  } catch (error) {
    console.error('Get leave balance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get leave statistics (Admin only)
app.get('/api/leaves/stats/overview', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    
    // Total leaves by status
    const statusStats = await db.all(
      `SELECT status, COUNT(*) as count 
       FROM leaves 
       WHERE strftime('%Y', from_date) = ?
       GROUP BY status`,
      [currentYear.toString()]
    );

    // Total leaves by type
    const typeStats = await db.all(
      `SELECT leave_type, COUNT(*) as count 
       FROM leaves 
       WHERE strftime('%Y', from_date) = ? AND status = 'approved'
       GROUP BY leave_type`,
      [currentYear.toString()]
    );

    // Pending leaves count
    const pendingCount = await db.get(
      'SELECT COUNT(*) as count FROM leaves WHERE status = ?',
      ['pending']
    );

    // Upcoming leaves
    const today = new Date().toISOString().split('T')[0];
    const upcomingLeaves = await db.all(
      `SELECT l.*, e.name as employee_name
       FROM leaves l
       JOIN employees e ON l.employee_id = e.id
       WHERE l.status = 'approved' AND l.from_date >= ?
       ORDER BY l.from_date ASC
       LIMIT 10`,
      [today]
    );

    res.json({
      byStatus: statusStats.reduce((acc, stat) => {
        acc[stat.status] = stat.count;
        return acc;
      }, {}),
      byType: typeStats.reduce((acc, stat) => {
        acc[stat.leave_type] = stat.count;
        return acc;
      }, {}),
      pendingCount: pendingCount.count,
      upcomingLeaves: upcomingLeaves.map(leave => ({
        id: leave.id,
        employeeName: leave.employee_name,
        leaveType: leave.leave_type,
        fromDate: leave.from_date,
        toDate: leave.to_date,
        days: leave.days
      }))
    });
  } catch (error) {
    console.error('Get leave stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Initialize database and start server
initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 Database: ${path.join(__dirname, 'database.sqlite')}`);
    });
  })
  .catch(error => {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  });