// seed.js - Updated script to seed database with leave management data
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const bcrypt = require('bcrypt');
const path = require('path');
require('dotenv').config();

async function seed() {
  console.log('🌱 Starting database seeding...');
  
  const db = await open({
    filename: path.join(__dirname, 'database.sqlite'),
    driver: sqlite3.Database
  });

  await db.exec('PRAGMA foreign_keys = ON;');

  try {
    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await db.exec(`
      DELETE FROM leave_balance;
      DELETE FROM leaves;
      DELETE FROM time_logs;
      DELETE FROM users;
      DELETE FROM employees;
      DELETE FROM sqlite_sequence WHERE name IN ('employees', 'users', 'time_logs', 'leaves', 'leave_balance');
    `);

    // Insert employees (trigger will automatically create leave_balance)
    console.log('👥 Inserting employees...');
    const employees = [
      ['John Doe', 'john.doe@example.com', 'Software Engineer', 'Engineering', 75000, '2022-01-15', '+1-555-0123', '123 Main St, City, State 12345', 'employee'],
      ['Jane Smith', 'jane.smith@example.com', 'Product Manager', 'Product', 85000, '2021-03-10', '+1-555-0124', '456 Oak Ave, City, State 12346', 'employee'],
      ['Mike Johnson', 'mike.johnson@example.com', 'DevOps Engineer', 'Engineering', 80000, '2022-06-01', '+1-555-0125', '789 Pine St, City, State 12347', 'employee'],
      ['Sarah Wilson', 'sarah.wilson@example.com', 'UX Designer', 'Design', 70000, '2023-02-20', '+1-555-0126', '321 Elm Dr, City, State 12348', 'employee'],
      ['Admin User', 'admin@example.com', 'System Administrator', 'IT', 95000, '2020-01-01', '+1-555-0127', '654 Cedar Ln, City, State 12349', 'admin']
    ];

    for (const emp of employees) {
      await db.run(
        `INSERT INTO employees (name, email, position, department, salary, hire_date, phone, address, role)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        emp
      );
    }
    console.log(`   ✅ Inserted ${employees.length} employees`);

    // Hash passwords
    const adminPassword = await bcrypt.hash('admin123', 10);
    const userPassword = await bcrypt.hash('user123', 10);

    // Insert users
    console.log('🔐 Inserting users...');
    const users = [
      ['admin@example.com', adminPassword, 'admin', 5],
      ['john.doe@example.com', userPassword, 'employee', 1],
      ['jane.smith@example.com', userPassword, 'employee', 2],
      ['mike.johnson@example.com', userPassword, 'employee', 3],
      ['sarah.wilson@example.com', userPassword, 'employee', 4]
    ];

    for (const user of users) {
      await db.run(
        `INSERT INTO users (email, password_hash, role, employee_id)
         VALUES (?, ?, ?, ?)`,
        user
      );
    }
    console.log(`   ✅ Inserted ${users.length} users`);

    // Insert sample time logs
    console.log('⏰ Inserting sample time logs...');
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    const timeLogs = [
      [1, today, '09:00', '17:00', 8.0, 'completed'],
      [1, yesterday, '09:15', '17:30', 8.25, 'completed'],
      [2, today, '08:45', '17:00', 8.25, 'completed'],
      [3, today, '09:30', null, 0, 'active']
    ];

    for (const log of timeLogs) {
      await db.run(
        `INSERT INTO time_logs (employee_id, date, clock_in, clock_out, total_hours, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        log
      );
    }
    console.log(`   ✅ Inserted ${timeLogs.length} time logs`);

    // Update leave balances with some used days (trigger created them with 0 used)
    console.log('📊 Updating leave balances with usage...');
    const currentYear = new Date().getFullYear();
    
    await db.run('UPDATE leave_balance SET sick_days_used = 2, vacation_days_used = 5 WHERE employee_id = 1');
    await db.run('UPDATE leave_balance SET vacation_days_used = 8, personal_days_used = 1 WHERE employee_id = 2');
    await db.run('UPDATE leave_balance SET sick_days_used = 1, vacation_days_used = 3, personal_days_used = 2 WHERE employee_id = 3');
    await db.run('UPDATE leave_balance SET vacation_days_used = 10 WHERE employee_id = 5');
    
    console.log('   ✅ Updated leave balances');

    // Insert sample leave requests
    console.log('🏖️  Inserting sample leave requests...');
    const futureDate1 = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const futureDate2 = new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const futureDate3 = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const futureDate4 = new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const futureDate5 = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const pastDate1 = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const pastDate2 = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const leaves = [
      // Pending leaves
      [1, 'sick', futureDate1, futureDate2, 3, 'Medical checkup', 'pending', null, null, null],
      [2, 'vacation', futureDate3, futureDate4, 5, 'Family vacation', 'pending', null, null, null],
      [4, 'personal', futureDate1, futureDate1, 1, 'Personal matters', 'pending', null, null, null],
      
      // Approved leaves
      [3, 'vacation', futureDate3, futureDate5, 3, 'Weekend trip', 'approved', 5, new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), null],
      [1, 'vacation', new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], 6, 'Summer vacation', 'approved', 5, new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), null],
      
      // Rejected leave
      [2, 'personal', futureDate1, futureDate2, 3, 'Personal day off', 'rejected', 5, new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), 'Team is understaffed during this period'],
      
      // Past approved leaves (already taken)
      [1, 'sick', pastDate1, pastDate2, 3, 'Flu recovery', 'approved', 5, new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), null],
      [2, 'vacation', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], 6, 'Holiday break', 'approved', 5, new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString(), null],
      [3, 'sick', new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], 1, 'Doctor appointment', 'approved', 5, new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(), null]
    ];

    for (const leave of leaves) {
      await db.run(
        `INSERT INTO leaves 
         (employee_id, leave_type, from_date, to_date, days, reason, status, approved_by, approved_at, rejection_reason)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        leave
      );
    }
    console.log(`   ✅ Inserted ${leaves.length} leave requests`);

    console.log('\n✨ Database seeding completed successfully!\n');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📋 Test Credentials:');
    console.log('───────────────────────────────────────────────────────────');
    console.log('   👑 Admin:');
    console.log('      Email:    admin@example.com');
    console.log('      Password: admin123');
    console.log('   ');
    console.log('   👤 Employee:');
    console.log('      Email:    john.doe@example.com');
    console.log('      Password: user123');
    console.log('───────────────────────────────────────────────────────────');
    console.log('📊 Sample Data Summary:');
    console.log(`   • ${employees.length} employees`);
    console.log(`   • ${timeLogs.length} time logs`);
    console.log(`   • ${employees.length} leave balance records (auto-created)`);
    console.log(`   • ${leaves.length} leave requests`);
    console.log('      - 3 pending');
    console.log('      - 2 upcoming approved');
    console.log('      - 1 rejected');
    console.log('      - 3 past approved');
    console.log('═══════════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await db.close();
  }
}

seed()
  .then(() => {
    console.log('✅ Seeding process completed successfully\n');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Seeding process failed:', error);
    process.exit(1);
  });