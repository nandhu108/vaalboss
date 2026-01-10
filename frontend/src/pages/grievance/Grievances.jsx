import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../services/api'
import { useState } from 'react'
import { useToast } from '../../contexts/ToastContext'
import { Plus, AlertCircle, CheckCircle, Clock, XCircle, Filter } from 'lucide-react'
import Button from '../../components/Button'
import Input from '../../components/Input'
import Select from '../../components/Select'
import Modal from '../../components/Modal'
import { format } from 'date-fns'

const Grievances = () => {
  const { user, isHR, isAdmin } = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const queryClient = useQueryClient()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showStatusModal, setShowStatusModal] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    category: '',
    priority: 'medium'
  })
  const [statusData, setStatusData] = useState({
    status: 'open',
    resolution: ''
  })

  const { data: grievances, isLoading } = useQuery({
    queryKey: ['grievances', statusFilter, priorityFilter],
    queryFn: async () => {
      const params = {}
      if (statusFilter) params.status = statusFilter
      if (priorityFilter) params.priority = priorityFilter
      const response = await api.get('/grievances', { params })
      return response.data.data || []
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data) => {
      return api.post('/grievances', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['grievances'])
      setShowCreateModal(false)
      setFormData({ subject: '', description: '', category: '', priority: 'medium' })
      showToast('Grievance submitted successfully', 'success')
    },
    onError: (error) => {
      showToast(error.response?.data?.message || 'Failed to submit grievance', 'error')
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      return api.put(`/grievances/${id}/status`, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['grievances'])
      setShowStatusModal(null)
      setStatusData({ status: 'open', resolution: '' })
      showToast('Grievance status updated successfully', 'success')
    },
    onError: (error) => {
      showToast(error.response?.data?.message || 'Failed to update status', 'error')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.subject || !formData.description) {
      showToast('Subject and description are required', 'error')
      return
    }
    createMutation.mutate(formData)
  }

  const handleStatusUpdate = (grievanceId) => {
    if (statusData.status === 'resolved' && !statusData.resolution) {
      showToast('Resolution is required for resolved status', 'error')
      return
    }
    updateStatusMutation.mutate({
      id: grievanceId,
      data: statusData
    })
  }

  const getStatusBadge = (status) => {
    const styles = {
      open: 'bg-yellow-100 text-yellow-800',
      in_progress: 'bg-blue-100 text-blue-800',
      resolved: 'bg-green-100 text-green-800',
      closed: 'bg-gray-100 text-gray-800'
    }
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || ''}`}>
        {status?.charAt(0).toUpperCase() + status?.slice(1).replace('_', ' ')}
      </span>
    )
  }

  const getPriorityBadge = (priority) => {
    const styles = {
      low: 'bg-gray-100 text-gray-800',
      medium: 'bg-blue-100 text-blue-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800'
    }
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[priority] || ''}`}>
        {priority?.charAt(0).toUpperCase() + priority?.slice(1)}
      </span>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isHR || isAdmin ? 'Grievance Management' : 'My Grievances'}
          </h1>
          <p className="text-gray-600 mt-1">
            {isHR || isAdmin 
              ? 'Manage and resolve employee grievances' 
              : 'Submit and track your grievances'}
          </p>
        </div>
        {!isHR && !isAdmin && (
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Submit Grievance
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Filter by Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: '', label: 'All Status' },
              { value: 'open', label: 'Open' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'resolved', label: 'Resolved' },
              { value: 'closed', label: 'Closed' }
            ]}
          />
          <Select
            label="Filter by Priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            options={[
              { value: '', label: 'All Priorities' },
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
              { value: 'urgent', label: 'Urgent' }
            ]}
          />
        </div>
      </div>

      {/* Grievances List */}
      <div className="card">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : grievances && grievances.length > 0 ? (
          <div className="space-y-4">
            {grievances.map((grievance) => (
              <div key={grievance._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{grievance.subject}</h3>
                      {getStatusBadge(grievance.status)}
                      {getPriorityBadge(grievance.priority)}
                    </div>
                    
                    {isHR || isAdmin ? (
                      <p className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">Employee:</span> {grievance.employee?.firstName} {grievance.employee?.lastName} ({grievance.employee?.employeeId})
                      </p>
                    ) : null}

                    {grievance.category && (
                      <p className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">Category:</span> {grievance.category}
                      </p>
                    )}

                    <p className="text-sm text-gray-700 mb-3">{grievance.description}</p>

                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>Submitted: {format(new Date(grievance.createdAt), 'MMM dd, yyyy')}</span>
                      {grievance.resolvedAt && (
                        <span>Resolved: {format(new Date(grievance.resolvedAt), 'MMM dd, yyyy')}</span>
                      )}
                    </div>

                    {grievance.resolution && (
                      <div className="mt-3 p-3 bg-green-50 rounded-lg">
                        <p className="text-sm font-medium text-green-800 mb-1">Resolution:</p>
                        <p className="text-sm text-green-700">{grievance.resolution}</p>
                      </div>
                    )}
                  </div>

                  {(isHR || isAdmin) && grievance.status !== 'resolved' && grievance.status !== 'closed' && (
                    <div className="ml-4">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setShowStatusModal(grievance)
                          setStatusData({ status: grievance.status, resolution: '' })
                        }}
                      >
                        Update Status
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No grievances found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {isHR || isAdmin 
                ? 'No grievances to display' 
                : 'You haven\'t submitted any grievances yet.'}
            </p>
          </div>
        )}
      </div>

      {/* Create Grievance Modal */}
      <Modal
        isOpen={showCreateModal}
        title="Submit Grievance"
        onClose={() => {
          setShowCreateModal(false)
          setFormData({ subject: '', description: '', category: '', priority: 'medium' })
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Subject"
            required
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder="Brief subject of your grievance"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              className="input"
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={5}
              placeholder="Describe your grievance in detail"
            />
          </div>

          <Input
            label="Category (Optional)"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            placeholder="e.g., HR, Payroll, Work Environment"
          />

          <Select
            label="Priority"
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            options={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
              { value: 'urgent', label: 'Urgent' }
            ]}
          />

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowCreateModal(false)
                setFormData({ subject: '', description: '', category: '', priority: 'medium' })
              }}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isLoading}>
              Submit Grievance
            </Button>
          </div>
        </form>
      </Modal>

      {/* Update Status Modal */}
      {showStatusModal && (
        <Modal
          isOpen={!!showStatusModal}
          title="Update Grievance Status"
          onClose={() => {
            setShowStatusModal(null)
            setStatusData({ status: 'open', resolution: '' })
          }}
        >
          <div className="space-y-4">
            <Select
              label="Status"
              required
              value={statusData.status}
              onChange={(e) => setStatusData({ ...statusData, status: e.target.value })}
              options={[
                { value: 'open', label: 'Open' },
                { value: 'in_progress', label: 'In Progress' },
                { value: 'resolved', label: 'Resolved' },
                { value: 'closed', label: 'Closed' }
              ]}
            />

            {statusData.status === 'resolved' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Resolution
                </label>
                <textarea
                  className="input"
                  required
                  value={statusData.resolution}
                  onChange={(e) => setStatusData({ ...statusData, resolution: e.target.value })}
                  rows={4}
                  placeholder="Describe how the grievance was resolved"
                />
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowStatusModal(null)
                  setStatusData({ status: 'open', resolution: '' })
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleStatusUpdate(showStatusModal._id)}
                isLoading={updateStatusMutation.isLoading}
              >
                Update Status
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default Grievances

