import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Calendar, Plus, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import LeaveRequestForm from './LeaveRequestForm'

const EmployeeLeaveManagement = () => {
  const [leaves, setLeaves] = useState([])
  const [balance, setBalance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showRequestForm, setShowRequestForm] = useState(false)

  useEffect(() => {
    loadLeaves()
    loadBalance()
  }, [])

  const loadLeaves = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/leaves', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (response.ok) {
        setLeaves(data)
      }
    } catch (err) {
      console.error('Failed to load leaves:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadBalance = async () => {
    try {
      const token = localStorage.getItem('token')
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      
      const response = await fetch(`http://localhost:3001/api/leaves/balance/${user.employeeId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (response.ok) {
        setBalance(data)
      }
    } catch (err) {
      console.error('Failed to load balance:', err)
    }
  }

  const handleSubmitLeave = async (leaveData) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/leaves', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(leaveData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit leave request')
      }

      setLeaves(prev => [data, ...prev])
      setShowRequestForm(false)
      loadBalance()
      alert('Leave request submitted successfully!')
    } catch (err) {
      throw err
    }
  }

  const handleCancelLeave = async (leaveId) => {
    if (!confirm('Are you sure you want to cancel this leave request?')) {
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:3001/api/leaves/${leaveId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to cancel leave')
      }

      setLeaves(prev => prev.map(leave => 
        leave.id === leaveId ? { ...leave, status: 'cancelled' } : leave
      ))
      alert('Leave request cancelled successfully')
    } catch (err) {
      alert(err.message || 'Failed to cancel leave')
    }
  }

  const getStatusBadge = (status) => {
    const variants = {
      pending: { variant: 'secondary', icon: <Clock className="h-3 w-3" />, color: 'text-yellow-600 bg-yellow-50' },
      approved: { variant: 'default', icon: <CheckCircle className="h-3 w-3" />, color: 'text-green-600 bg-green-50' },
      rejected: { variant: 'destructive', icon: <XCircle className="h-3 w-3" />, color: 'text-red-600 bg-red-50' },
      cancelled: { variant: 'outline', icon: <AlertCircle className="h-3 w-3" />, color: 'text-gray-600 bg-gray-50' }
    }

    const config = variants[status] || variants.pending

    return (
      <Badge className={`${config.color} border-0 flex items-center gap-1`}>
        {config.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  const getLeaveTypeColor = (type) => {
    const colors = {
      sick: 'bg-red-100 text-red-800',
      vacation: 'bg-blue-100 text-blue-800',
      personal: 'bg-purple-100 text-purple-800',
      maternity: 'bg-pink-100 text-pink-800',
      paternity: 'bg-indigo-100 text-indigo-800',
      unpaid: 'bg-gray-100 text-gray-800'
    }
    return colors[type] || colors.personal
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
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Leave Management</h1>
          <p className="text-gray-600 mt-1">Request and track your leave applications</p>
        </div>
        <Dialog open={showRequestForm} onOpenChange={setShowRequestForm}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Request Leave
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Request Leave</DialogTitle>
              <DialogDescription>
                Submit a new leave request. Your manager will review and respond.
              </DialogDescription>
            </DialogHeader>
            <LeaveRequestForm
              onSubmit={handleSubmitLeave}
              onCancel={() => setShowRequestForm(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Leave Balance Cards */}
      {balance && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sick Leave</CardTitle>
              <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="h-4 w-4 text-red-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{balance.sick.remaining}</div>
              <p className="text-xs text-muted-foreground">
                of {balance.sick.total} days available
              </p>
              <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-red-500 transition-all"
                  style={{ width: `${(balance.sick.remaining / balance.sick.total) * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vacation Leave</CardTitle>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Calendar className="h-4 w-4 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{balance.vacation.remaining}</div>
              <p className="text-xs text-muted-foreground">
                of {balance.vacation.total} days available
              </p>
              <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all"
                  style={{ width: `${(balance.vacation.remaining / balance.vacation.total) * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Personal Leave</CardTitle>
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <Clock className="h-4 w-4 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{balance.personal.remaining}</div>
              <p className="text-xs text-muted-foreground">
                of {balance.personal.total} days available
              </p>
              <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-purple-500 transition-all"
                  style={{ width: `${(balance.personal.remaining / balance.personal.total) * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Leave History */}
      <Card>
        <CardHeader>
          <CardTitle>Leave History</CardTitle>
          <CardDescription>
            Your leave requests and their status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>From</TableHead>
                  <TableHead>To</TableHead>
                  <TableHead>Days</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaves.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      No leave requests found
                    </TableCell>
                  </TableRow>
                ) : (
                  leaves.map((leave) => (
                    <TableRow key={leave.id}>
                      <TableCell>
                        <Badge className={`${getLeaveTypeColor(leave.leaveType)} border-0`}>
                          {leave.leaveType}
                        </Badge>
                      </TableCell>
                      <TableCell>{format(new Date(leave.fromDate), 'MMM dd, yyyy')}</TableCell>
                      <TableCell>{format(new Date(leave.toDate), 'MMM dd, yyyy')}</TableCell>
                      <TableCell className="font-semibold">{leave.days}</TableCell>
                      <TableCell>{getStatusBadge(leave.status)}</TableCell>
                      <TableCell className="max-w-xs truncate" title={leave.reason}>
                        {leave.reason || '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        {leave.status === 'pending' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCancelLeave(leave.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            Cancel
                          </Button>
                        )}
                        {leave.status === 'rejected' && leave.rejectionReason && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => alert(`Rejection Reason: ${leave.rejectionReason}`)}
                          >
                            View Reason
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default EmployeeLeaveManagement