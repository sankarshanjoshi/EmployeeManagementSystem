import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Calendar, AlertCircle } from 'lucide-react'

const LeaveRequestForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    leaveType: '',
    fromDate: '',
    toDate: '',
    reason: ''
  })
  const [balance, setBalance] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [days, setDays] = useState(0)

  useEffect(() => {
    loadBalance()
  }, [])

  useEffect(() => {
    calculateDays()
  }, [formData.fromDate, formData.toDate])

  const loadBalance = async () => {
    try {
      const token = localStorage.getItem('token')
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      
      const response = await fetch(`http://localhost:3001/api/leaves/balance/${user.employeeId}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      })

      const data = await response.json()
      if (response.ok) setBalance(data)
    } catch (err) {
      console.error('Failed to load balance:', err)
    }
  }

  const calculateDays = () => {
    if (formData.fromDate && formData.toDate) {
      const from = new Date(formData.fromDate)
      const to = new Date(formData.toDate)
      const calculatedDays = Math.ceil((to - from) / (1000 * 60 * 60 * 24)) + 1
      setDays(calculatedDays > 0 ? calculatedDays : 0)
    } else setDays(0)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!formData.leaveType || !formData.fromDate || !formData.toDate)
        throw new Error('Please fill in all required fields')

      if (days <= 0) throw new Error('Invalid date range')

      await onSubmit(formData)
    } catch (err) {
      setError(err.message || 'Failed to submit leave request')
    } finally {
      setLoading(false)
    }
  }

  const getAvailableDays = () => {
    if (!balance || !formData.leaveType) return null
    switch (formData.leaveType) {
      case 'sick': return balance.sick.remaining
      case 'vacation': return balance.vacation.remaining
      case 'personal': return balance.personal.remaining
      default: return null
    }
  }

  const availableDays = getAvailableDays()

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Leave Balance Overview */}
      {balance && (
        <Card>
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-3">Your Leave Balance ({balance.year})</h3>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-gray-600">Sick Leave</p>
                <p className="text-2xl font-bold text-blue-600">{balance.sick.remaining}</p>
                <p className="text-xs text-gray-500">of {balance.sick.total} days</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-gray-600">Vacation</p>
                <p className="text-2xl font-bold text-green-600">{balance.vacation.remaining}</p>
                <p className="text-xs text-gray-500">of {balance.vacation.total} days</p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <p className="text-gray-600">Personal</p>
                <p className="text-2xl font-bold text-purple-600">{balance.personal.remaining}</p>
                <p className="text-xs text-gray-500">of {balance.personal.total} days</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Leave Type */}
      <div className="space-y-2">
        <Label htmlFor="leaveType">Leave Type *</Label>
        <Select
          value={formData.leaveType}
          onValueChange={(value) => setFormData({ ...formData, leaveType: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select leave type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="sick">Sick Leave</SelectItem>
            <SelectItem value="vacation">Vacation Leave</SelectItem>
            <SelectItem value="personal">Personal Leave</SelectItem>
            <SelectItem value="maternity">Maternity Leave</SelectItem>
            <SelectItem value="paternity">Paternity Leave</SelectItem>
            <SelectItem value="unpaid">Unpaid Leave</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Dates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fromDate">From Date *</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="fromDate"
              type="date"
              value={formData.fromDate}
              onChange={(e) => setFormData({ ...formData, fromDate: e.target.value })}
              className="pl-10"
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="toDate">To Date *</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="toDate"
              type="date"
              value={formData.toDate}
              onChange={(e) => setFormData({ ...formData, toDate: e.target.value })}
              className="pl-10"
              min={formData.fromDate || new Date().toISOString().split('T')[0]}
              required
            />
          </div>
        </div>
      </div>

      {/* Day Count */}
      {days > 0 && (
        <Alert>
          <AlertDescription className="flex items-center justify-between">
            <span>Total Days Requested: <strong>{days} day{days !== 1 ? 's' : ''}</strong></span>
            {availableDays !== null && (
              <span className={availableDays >= days ? 'text-green-600' : 'text-red-600'}>
                Available: <strong>{availableDays} day{availableDays !== 1 ? 's' : ''}</strong>
              </span>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Reason */}
      <div className="space-y-2">
        <Label htmlFor="reason">Reason</Label>
        <Textarea
          id="reason"
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          placeholder="Provide a reason for your leave request..."
          rows={4}
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading || days <= 0}>
          {loading ? 'Submitting...' : 'Submit Request'}
        </Button>
      </div>
    </form>
  )
}

export default LeaveRequestForm
