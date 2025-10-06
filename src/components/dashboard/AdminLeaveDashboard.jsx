import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar, CheckCircle, XCircle, Clock, AlertCircle, Users, TrendingUp } from 'lucide-react'

const LeaveManagementAdmin = () => {
  const [leaves, setLeaves] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedLeave, setSelectedLeave] = useState(null)
  const [showReviewDialog, setShowReviewDialog] = useState(false)
  const [reviewAction, setReviewAction] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [filterStatus, setFilterStatus] = useState('pending')

  useEffect(() => {
    loadLeaves()
    loadStats()
  }, [filterStatus])

  const loadLeaves = async () => {
    try {
      const token = localStorage.getItem('token')
      const url = filterStatus 
        ? `http://localhost:3001/api/leaves?status=${filterStatus}`
        : 'http://localhost:3001/api/leaves'
      
      const response = await fetch(url, {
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

  const loadStats = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/leaves/stats/overview', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (response.ok) {
        setStats(data)
      }
    } catch (err) {
      console.error('Failed to load stats:', err)
    }
  }

  const handleReview = (leave, action) => {
    setSelectedLeave(leave)
    setReviewAction(action)
    setRejectionReason('')
    setShowReviewDialog(true)
  }

  const handleSubmitReview = async () => {
    if (reviewAction === 'rejected' && !rejectionReason.trim()) {
      alert('Please provide a reason for rejection')
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:3001/api/leaves/${selectedLeave.id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: reviewAction,
          rejectionReason: rejectionReason || undefined
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update leave status')
      }

      setLeaves(prev => prev.map(leave => 
        leave.id === selectedLeave.id ? data : leave
      ))
      setShowReviewDialog(false)
      alert(`Leave ${reviewAction} successfully`)
      loadStats()
    } catch (err) {
      alert(err.message || 'Failed to update leave')
    }
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const getStatusBadge = (status) => {
    const variants = {
      pending: { icon: <Clock className="h-3 w-3" />, color: 'text-yellow-600 bg-yellow-50' },
      approved: { icon: <CheckCircle className="h-3 w-3" />, color: 'text-green-600 bg-green-50' },
      rejected: { icon: <XCircle className="h-3 w-3" />, color: 'text-red-600 bg-red-50' },
      cancelled: { icon: <AlertCircle className="h-3 w-3" />, color: 'text-gray-600 bg-gray-50' }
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
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Leave Management</h1>
        <p className="text-gray-600 mt-1">Review and manage employee leave requests</p>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingCount || 0}</div>
              <p className="text-xs text-muted-foreground">Awaiting review</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.byStatus?.approved || 0}</div>
              <p className="text-xs text-muted-foreground">This year</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rejected</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.byStatus?.rejected || 0}</div>
              <p className="text-xs text-muted-foreground">This year</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(stats.byStatus?.pending || 0) + (stats.byStatus?.approved || 0) + (stats.byStatus?.rejected || 0)}
              </div>
              <p className="text-xs text-muted-foreground">This year</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6">
        <Tabs value={filterStatus} onValueChange={setFilterStatus}>
          <TabsList>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="approved">Approved</TabsTrigger>
            <TabsTrigger value="rejected">Rejected</TabsTrigger>
            <TabsTrigger value="">All</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Leave Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Leave Requests</CardTitle>
          <CardDescription>
            {leaves.length} {filterStatus ? filterStatus : 'total'} requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr className="text-left">
                  <th className="pb-3 px-4 font-medium text-sm">Employee</th>
                  <th className="pb-3 px-4 font-medium text-sm">Department</th>
                  <th className="pb-3 px-4 font-medium text-sm">Type</th>
                  <th className="pb-3 px-4 font-medium text-sm">From</th>
                  <th className="pb-3 px-4 font-medium text-sm">To</th>
                  <th className="pb-3 px-4 font-medium text-sm">Days</th>
                  <th className="pb-3 px-4 font-medium text-sm">Status</th>
                  <th className="pb-3 px-4 font-medium text-sm text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-gray-500">
                      No leave requests found
                    </td>
                  </tr>
                ) : (
                  leaves.map((leave) => (
                    <tr key={leave.id} className="border-b hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium">{leave.employeeName}</p>
                          <p className="text-xs text-gray-500">{leave.employeeEmail}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">{leave.employeeDepartment}</td>
                      <td className="py-4 px-4">
                        <Badge className={`${getLeaveTypeColor(leave.leaveType)} border-0`}>
                          {leave.leaveType}
                        </Badge>
                      </td>
                      <td className="py-4 px-4">{formatDate(leave.fromDate)}</td>
                      <td className="py-4 px-4">{formatDate(leave.toDate)}</td>
                      <td className="py-4 px-4 font-semibold">{leave.days}</td>
                      <td className="py-4 px-4">{getStatusBadge(leave.status)}</td>
                      <td className="py-4 px-4">
                        <div className="flex justify-end gap-2">
                          {leave.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleReview(leave, 'approved')}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleReview(leave, 'rejected')}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                          {leave.reason && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => alert(`Reason: ${leave.reason}`)}
                            >
                              View
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {reviewAction === 'approved' ? 'Approve Leave Request' : 'Reject Leave Request'}
            </DialogTitle>
            <DialogDescription>
              {selectedLeave && (
                <div className="space-y-2 mt-4">
                  <p><strong>Employee:</strong> {selectedLeave.employeeName}</p>
                  <p><strong>Type:</strong> {selectedLeave.leaveType}</p>
                  <p><strong>Duration:</strong> {formatDate(selectedLeave.fromDate)} - {formatDate(selectedLeave.toDate)}</p>
                  <p><strong>Days:</strong> {selectedLeave.days}</p>
                  {selectedLeave.reason && (
                    <p><strong>Reason:</strong> {selectedLeave.reason}</p>
                  )}
                </div>
              )}
            </DialogDescription>
          </DialogHeader>

          {reviewAction === 'rejected' && (
            <div className="space-y-2">
              <Label htmlFor="rejectionReason">Rejection Reason *</Label>
              <Textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a reason for rejection..."
                rows={4}
                required
              />
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReviewDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmitReview}
              className={reviewAction === 'approved' ? 'bg-green-600 hover:bg-green-700' : ''}
              variant={reviewAction === 'rejected' ? 'destructive' : 'default'}
            >
              Confirm {reviewAction === 'approved' ? 'Approval' : 'Rejection'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upcoming Leaves */}
      {stats?.upcomingLeaves && stats.upcomingLeaves.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Leaves
            </CardTitle>
            <CardDescription>Approved leaves starting soon</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.upcomingLeaves.map((leave) => (
                <div
                  key={leave.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">{leave.employeeName}</p>
                      <p className="text-sm text-gray-500">
                        {formatDate(leave.fromDate)} - {formatDate(leave.toDate)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={`${getLeaveTypeColor(leave.leaveType)} border-0 mb-1`}>
                      {leave.leaveType}
                    </Badge>
                    <p className="text-sm text-gray-600">{leave.days} days</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default LeaveManagementAdmin