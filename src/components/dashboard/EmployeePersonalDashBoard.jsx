import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/contexts/AuthContext'
import { Clock, Calendar, User, Mail, Phone, MapPin, Briefcase, DollarSign, Timer, CheckCircle, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'

const EmployeePersonalDashboard = () => {
  const [employee, setEmployee] = useState(null)
  const [todayLog, setTodayLog] = useState(null)
  const [recentLogs, setRecentLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [clockLoading, setClockLoading] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    loadEmployeeData()
    loadTodayLog()
    loadRecentLogs()
  }, [])

  const loadEmployeeData = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:3001/api/employees/${user.employeeId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (response.ok) {
        setEmployee(data)
      }
    } catch (err) {
      console.error('Failed to load employee data:', err)
    }
  }

  const loadTodayLog = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/time-logs/today', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (response.ok) {
        setTodayLog(data)
      }
    } catch (err) {
      console.error('Failed to load today log:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadRecentLogs = async () => {
    try {
      const token = localStorage.getItem('token')
      const endDate = new Date().toISOString().split('T')[0]
      const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      
      const response = await fetch(
        `http://localhost:3001/api/time-logs?startDate=${startDate}&endDate=${endDate}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()
      if (response.ok) {
        setRecentLogs(data.slice(0, 10))
      }
    } catch (err) {
      console.error('Failed to load recent logs:', err)
    }
  }

  const handleClockIn = async () => {
    setClockLoading(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/time-logs/clock-in', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to clock in')
      }

      setTodayLog(data)
      loadRecentLogs()
      alert('Successfully clocked in!')
    } catch (err) {
      alert(err.message || 'Failed to clock in')
    } finally {
      setClockLoading(false)
    }
  }

  const handleClockOut = async () => {
    setClockLoading(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/time-logs/clock-out', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to clock out')
      }

      setTodayLog(data)
      loadRecentLogs()
      alert('Successfully clocked out!')
    } catch (err) {
      alert(err.message || 'Failed to clock out')
    } finally {
      setClockLoading(false)
    }
  }

  const calculateTotalHours = () => {
    return recentLogs.reduce((sum, log) => sum + (log.totalHours || 0), 0)
  }

  const calculateAverageHours = () => {
    const completedLogs = recentLogs.filter(log => log.status === 'completed')
    if (completedLogs.length === 0) return 0
    return (calculateTotalHours() / completedLogs.length).toFixed(2)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back, {employee?.name}</p>
      </div>

      {/* Clock In/Out Section */}
      <Card className="mb-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Time Clock</h2>
              <p className="text-blue-100 mb-4">
                {todayLog?.status === 'active' 
                  ? `Clocked in at ${todayLog.clockIn}` 
                  : todayLog?.status === 'completed'
                  ? `Completed ${todayLog.totalHours} hours today`
                  : 'Ready to start your day?'}
              </p>
              <div className="flex gap-3">
                {!todayLog ? (
                  <Button 
                    onClick={handleClockIn} 
                    disabled={clockLoading}
                    size="lg"
                    className="bg-white text-blue-600 hover:bg-blue-50"
                  >
                    <Clock className="mr-2 h-5 w-5" />
                    Clock In
                  </Button>
                ) : todayLog.status === 'active' ? (
                  <Button 
                    onClick={handleClockOut} 
                    disabled={clockLoading}
                    size="lg"
                    className="bg-white text-blue-600 hover:bg-blue-50"
                  >
                    <CheckCircle className="mr-2 h-5 w-5" />
                    Clock Out
                  </Button>
                ) : (
                  <Badge variant="secondary" className="text-lg px-4 py-2">
                    <CheckCircle className="mr-2 h-5 w-5" />
                    Day Complete
                  </Badge>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="text-5xl font-bold">
                {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="text-blue-100 mt-2">
                {format(new Date(), 'EEEE, MMMM dd, yyyy')}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Hours (30 days)</CardTitle>
            <Timer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{calculateTotalHours().toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Last {recentLogs.length} work days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{calculateAverageHours()}</div>
            <p className="text-xs text-muted-foreground">
              Per working day
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Days Worked</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {recentLogs.filter(log => log.status === 'completed').length}
            </div>
            <p className="text-xs text-muted-foreground">
              In last 30 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Status</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {todayLog?.status === 'active' ? (
                <Badge className="bg-green-500">Active</Badge>
              ) : todayLog?.status === 'completed' ? (
                <Badge className="bg-blue-500">Complete</Badge>
              ) : (
                <Badge variant="outline">Not Started</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Today's status
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Your profile details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Full Name</p>
                <p className="font-medium">{employee?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{employee?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">{employee?.phone || 'Not provided'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Address</p>
                <p className="font-medium">{employee?.address || 'Not provided'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Employment Information */}
        <Card>
          <CardHeader>
            <CardTitle>Employment Details</CardTitle>
            <CardDescription>Your position and department</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Briefcase className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Position</p>
                <p className="font-medium">{employee?.position}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Briefcase className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Department</p>
                <p className="font-medium">{employee?.department}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Hire Date</p>
                <p className="font-medium">
                  {employee?.hireDate ? format(new Date(employee.hireDate), 'MMMM dd, yyyy') : 'N/A'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <DollarSign className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Salary</p>
                <p className="font-medium">${employee?.salary?.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Time Logs */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Recent Time Logs</CardTitle>
          <CardDescription>Your attendance history for the last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentLogs.length === 0 ? (
              <p className="text-center py-8 text-gray-500">No time logs found</p>
            ) : (
              recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-full ${
                      log.status === 'completed' ? 'bg-green-100' : 'bg-yellow-100'
                    }`}>
                      {log.status === 'completed' ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <Clock className="h-5 w-5 text-yellow-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">
                        {format(new Date(log.date), 'EEEE, MMMM dd, yyyy')}
                      </p>
                      <p className="text-sm text-gray-500">
                        {log.clockIn} {log.clockOut ? `- ${log.clockOut}` : '(Active)'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">
                      {log.totalHours > 0 ? `${log.totalHours}h` : '-'}
                    </p>
                    <Badge variant={log.status === 'completed' ? 'default' : 'secondary'}>
                      {log.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default EmployeePersonalDashboard