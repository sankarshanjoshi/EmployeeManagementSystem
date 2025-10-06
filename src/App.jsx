import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import AuthPage from '@/components/auth/AuthPage'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import Layout from '@/components/layout/Layout'
import EmployeeDashboard from '@/components/dashboard/EmployeeDashboard'
import TimeTracking from '@/components/timetracking/TimeTracking'
import Settings from '@/components/settings/Settings'
import LeaveManagementAdmin from './components/dashboard/AdminLeaveDashboard'
import EmployeeLeaveManagement from './components/dashboard/EmployeeLeaveManagement'

const AppRoutes = () => {
  const { isAuthenticated, loading, isAdmin } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Public Auth Route */}
      <Route 
        path="/auth" 
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <AuthPage />
        } 
      />
      
      {/* Protected Routes with Layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<EmployeeDashboard />} />
        <Route path="time-tracking" element={<TimeTracking />} />
        <Route path="settings" element={<Settings />} />
        
        {/* Leave Management Route - Inside Layout */}
        <Route 
          path="leaves" 
          element={
            isAdmin() 
              ? <LeaveManagementAdmin /> 
              : <EmployeeLeaveManagement />
          } 
        />
      </Route>

      {/* Catch all - redirect to dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  )
}

export default App