import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import {
  CalendarDays,
  Mail,
  Phone,
  MapPin,
  DollarSign,
  Briefcase,
  Building2,
  User
} from 'lucide-react'
import { format } from 'date-fns'

const EmployeeDetails = ({ employee, onClose }) => {
  if (!employee) {
    return (
      <div className="flex items-center justify-center p-8 text-gray-500">
        No employee data available.
      </div>
    )
  }

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount || 0)

  const yearsOfService = employee.hireDate
    ? Math.floor((new Date() - new Date(employee.hireDate)) / (365.25 * 24 * 60 * 60 * 1000))
    : 0

  const monthsOfService = employee.hireDate
    ? Math.floor((new Date() - new Date(employee.hireDate)) / (30.44 * 24 * 60 * 60 * 1000)) % 12
    : 0

  const formattedHireDate = employee.hireDate
    ? format(new Date(employee.hireDate), 'MMMM dd, yyyy')
    : 'N/A'

  const serviceText = yearsOfService > 0 
    ? `${yearsOfService} year${yearsOfService !== 1 ? 's' : ''}${monthsOfService > 0 ? `, ${monthsOfService} month${monthsOfService !== 1 ? 's' : ''}` : ''}`
    : monthsOfService > 0 
    ? `${monthsOfService} month${monthsOfService !== 1 ? 's' : ''}`
    : 'Less than a month'

  return (
    <div className="space-y-6 max-h-[80vh] overflow-y-auto px-2 md:px-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{employee.name || 'Unnamed Employee'}</h2>
          <p className="text-sm text-gray-500 mt-1">Employee ID: EMP-{employee.id?.toString().padStart(4, '0')}</p>
          <div className="flex items-center gap-2 mt-3">
            <Badge variant={employee.role === 'admin' ? 'default' : 'secondary'} className="text-xs">
              {employee.role === 'admin' ? 'Administrator' : 'Employee'}
            </Badge>
            <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
              Active
            </Badge>
          </div>
        </div>
      </div>

      {/* Job Info Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoCard 
          icon={<Briefcase className="h-5 w-5" />} 
          title="Position" 
          value={employee.position} 
          bgColor="bg-blue-50"
          iconColor="text-blue-600"
        />
        <InfoCard 
          icon={<Building2 className="h-5 w-5" />} 
          title="Department" 
          value={employee.department}
          bgColor="bg-purple-50"
          iconColor="text-purple-600"
        />
        <InfoCard 
          icon={<DollarSign className="h-5 w-5" />} 
          title="Annual Salary" 
          value={formatCurrency(employee.salary)}
          bgColor="bg-green-50"
          iconColor="text-green-600"
        />
        <InfoCard 
          icon={<CalendarDays className="h-5 w-5" />} 
          title="Hire Date" 
          value={formattedHireDate}
          bgColor="bg-orange-50"
          iconColor="text-orange-600"
        />
      </div>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-gray-600" />
            Contact Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ContactRow 
            icon={<Mail className="h-5 w-5" />} 
            label="Email Address" 
            value={employee.email}
            copyable={true}
          />
          <ContactRow 
            icon={<Phone className="h-5 w-5" />} 
            label="Phone Number" 
            value={employee.phone || 'Not provided'}
            copyable={!!employee.phone}
          />
          <ContactRow 
            icon={<MapPin className="h-5 w-5" />} 
            label="Address" 
            value={employee.address || 'Not provided'}
            multiline={true}
          />
        </CardContent>
      </Card>

      {/* Employment Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-gray-600" />
            Employment Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <DetailRow 
              label="Length of Service" 
              value={serviceText}
              highlight={true}
            />
            <DetailRow 
              label="Monthly Salary" 
              value={formatCurrency((employee.salary || 0) / 12)}
              highlight={true}
            />
            <DetailRow 
              label="Weekly Salary" 
              value={formatCurrency((employee.salary || 0) / 52)}
            />
            <DetailRow 
              label="Hourly Rate" 
              value={formatCurrency((employee.salary || 0) / 2080)}
              description="(Based on 40 hrs/week)"
            />
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <DialogFooter className="gap-2">
        <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
          Close
        </Button>
      </DialogFooter>
    </div>
  )
}

/* ------------------------
   Reusable Subcomponents
------------------------ */
const InfoCard = ({ icon, title, value, bgColor = "bg-gray-50", iconColor = "text-gray-600" }) => (
  <Card className="border-none shadow-sm">
    <CardContent className="p-6">
      <div className="flex items-start gap-4">
        <div className={`${bgColor} ${iconColor} p-3 rounded-lg`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <p className="text-lg font-semibold text-gray-900 truncate" title={value}>
            {value || 'N/A'}
          </p>
        </div>
      </div>
    </CardContent>
  </Card>
)

const ContactRow = ({ icon, label, value, copyable = false, multiline = false }) => {
  const handleCopy = () => {
    if (copyable && value && value !== 'Not provided') {
      navigator.clipboard.writeText(value)
      // You could add a toast notification here
      alert('Copied to clipboard!')
    }
  }

  return (
    <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
      <span className="text-gray-400 mt-1">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-700">{label}</p>
        <p className={`text-sm text-gray-900 ${multiline ? '' : 'truncate'} ${copyable && value !== 'Not provided' ? 'cursor-pointer hover:text-blue-600' : ''}`}
           onClick={copyable ? handleCopy : undefined}
           title={value}>
          {value || 'N/A'}
        </p>
      </div>
      {copyable && value !== 'Not provided' && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleCopy}
          className="h-8 w-8 p-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </Button>
      )}
    </div>
  )
}

const DetailRow = ({ label, value, description = '', highlight = false }) => (
  <div className={`p-4 rounded-lg ${highlight ? 'bg-blue-50 border border-blue-100' : 'bg-gray-50'}`}>
    <p className={`text-sm font-medium mb-1 ${highlight ? 'text-blue-900' : 'text-gray-700'}`}>
      {label}
    </p>
    <p className={`text-lg font-semibold ${highlight ? 'text-blue-700' : 'text-gray-900'}`}>
      {value}
    </p>
    {description && (
      <p className="text-xs text-gray-500 mt-1">{description}</p>
    )}
  </div>
)

export default EmployeeDetails