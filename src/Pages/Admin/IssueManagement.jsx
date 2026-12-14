import React, { useState, useEffect } from 'react';
import { 
  Search, 
  AlertCircle, 
  Filter, 
  Eye, 
  X, 
  CheckCircle, 
  Clock, 
  RefreshCw,
  Image as ImageIcon,
  Video,
  FileText,
  User,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { toast } from 'react-toastify';
import issueService from '../../services/issueService';

const IssueManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    loadIssues();
  }, [currentPage, statusFilter, searchTerm]);

  const loadIssues = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        ...(statusFilter !== 'all' && { status: statusFilter })
      };

      const response = await issueService.getIssues(params);
      if (response.success) {
        let filteredIssues = response.data.issues;
        
        // Client-side search filtering
        if (searchTerm) {
          filteredIssues = filteredIssues.filter(issue =>
            issue.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            issue.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            issue.reportedBy?.name?.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }

        setIssues(filteredIssues);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Error loading issues:', error);
      toast.error('Failed to load issues');
    } finally {
      setLoading(false);
    }
  };

  const handleViewIssue = (issue) => {
    setSelectedIssue(issue);
    setAdminNotes(issue.adminNotes || '');
    setShowModal(true);
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!selectedIssue) return;

    try {
      setUpdating(true);
      const response = await issueService.updateIssueStatus(
        selectedIssue._id,
        newStatus,
        adminNotes || null
      );

      if (response.success) {
        toast.success(`Issue status updated to ${newStatus}`);
        setShowModal(false);
        setSelectedIssue(null);
        setAdminNotes('');
        loadIssues();
      }
    } catch (error) {
      console.error('Error updating issue:', error);
      toast.error('Failed to update issue status');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteIssue = async () => {
    if (!selectedIssue) return;

    if (!window.confirm('Are you sure you want to delete this issue?')) {
      return;
    }

    try {
      setUpdating(true);
      const response = await issueService.deleteIssue(selectedIssue._id);

      if (response.success) {
        toast.success('Issue deleted successfully');
        setShowModal(false);
        setSelectedIssue(null);
        loadIssues();
      }
    } catch (error) {
      console.error('Error deleting issue:', error);
      toast.error('Failed to delete issue');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      'in-progress': { color: 'bg-blue-100 text-blue-800', icon: RefreshCw },
      resolved: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      closed: { color: 'bg-gray-100 text-gray-800', icon: X }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}>
        <Icon className="w-3 h-3" />
        {status.replace('-', ' ').toUpperCase()}
      </span>
    );
  };

  const stats = {
    total: pagination.total,
    pending: issues.filter(i => i.status === 'pending').length,
    inProgress: issues.filter(i => i.status === 'in-progress').length,
    resolved: issues.filter(i => i.status === 'resolved' || i.status === 'closed').length
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <AlertCircle className="w-8 h-8 text-orange-500" />
            Issue Management
          </h1>
          <p className="text-gray-600 mt-1">View and manage all reported issues</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Issues</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-gray-400" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-400" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
            </div>
            <RefreshCw className="w-8 h-8 text-blue-400" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Resolved</p>
              <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title, description, or reporter..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Issues List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading issues...</p>
          </div>
        </div>
      ) : issues.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center border border-gray-200">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No issues found</h3>
          <p className="text-gray-600">There are no issues matching your criteria.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reporter</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {issues.map((issue) => (
                  <tr key={issue._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{issue.title}</p>
                          <p className="text-sm text-gray-600 line-clamp-2 mt-1">{issue.description}</p>
                          <div className="flex items-center gap-4 mt-2">
                            {issue.image && (
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <ImageIcon className="w-3 h-3" />
                                Image
                              </span>
                            )}
                            {issue.video && (
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Video className="w-3 h-3" />
                                Video
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{issue.reportedBy?.name || 'Unknown'}</p>
                          <p className="text-xs text-gray-500">{issue.reportedBy?.email || ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(issue.status)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        {new Date(issue.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleViewIssue(issue)}
                        className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing page {pagination.current} of {pagination.pages}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={pagination.current === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(pagination.pages, prev + 1))}
                  disabled={pagination.current === pagination.pages}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Issue Detail Modal */}
      {showModal && selectedIssue && (
        <div className="fixed inset-0    flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">{selectedIssue.title}</h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setSelectedIssue(null);
                    setAdminNotes('');
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Issue Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Reporter</p>
                  <p className="font-medium">{selectedIssue.reportedBy?.name || 'Unknown'}</p>
                  <p className="text-sm text-gray-500">{selectedIssue.reportedBy?.email || ''}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Status</p>
                  {getStatusBadge(selectedIssue.status)}
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Reported On</p>
                  <p className="font-medium">{new Date(selectedIssue.createdAt).toLocaleString()}</p>
                </div>
                {selectedIssue.resolvedAt && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Resolved On</p>
                    <p className="font-medium">{new Date(selectedIssue.resolvedAt).toLocaleString()}</p>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <p className="text-sm text-gray-600 mb-2">Description</p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-900 whitespace-pre-wrap">{selectedIssue.description}</p>
                </div>
              </div>

              {/* Media */}
              {(selectedIssue.image || selectedIssue.video) && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Attachments</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedIssue.image && (
                      <div>
                        <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                          <ImageIcon className="w-4 h-4" />
                          Image
                        </p>
                        <img
                          src={selectedIssue.image}
                          alt="Issue attachment"
                          className="w-full h-48 object-contain bg-gray-100 rounded-lg border border-gray-200"
                        />
                      </div>
                    )}
                    {selectedIssue.video && (
                      <div>
                        <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                          <Video className="w-4 h-4" />
                          Video
                        </p>
                        <video
                          src={selectedIssue.video}
                          controls
                          className="w-full h-48 bg-gray-100 rounded-lg border border-gray-200"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Admin Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Notes
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Add notes about this issue..."
                />
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
                {selectedIssue.status !== 'in-progress' && (
                  <button
                    onClick={() => handleStatusUpdate('in-progress')}
                    disabled={updating}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Mark In Progress
                  </button>
                )}
                {selectedIssue.status !== 'resolved' && (
                  <button
                    onClick={() => handleStatusUpdate('resolved')}
                    disabled={updating}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Mark Resolved
                  </button>
                )}
                {selectedIssue.status !== 'closed' && (
                  <button
                    onClick={() => handleStatusUpdate('closed')}
                    disabled={updating}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Close Issue
                  </button>
                )}
                <button
                  onClick={handleDeleteIssue}
                  disabled={updating}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2 ml-auto"
                >
                  <X className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IssueManagement;
