// src/pages/DashboardRouter.jsx
import React from 'react'
import EmployeeManagementDashboard from './EmployeeManagementDashboard'
import EmployeePersonalDashboard from './EmployeePersonalDashBoard'
import { useAuth } from '@/contexts/AuthContext'

const EmployeeDashboard = () => {
  const { user, isAdmin } = useAuth()

  if (!user) return null

  return isAdmin() ? <EmployeeManagementDashboard /> : <EmployeePersonalDashboard />
}

export default EmployeeDashboard
