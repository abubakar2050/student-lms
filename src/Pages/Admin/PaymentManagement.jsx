import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  PoundSterling, 
  TrendingUp, 
  Users, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Filter,
  Search,
  Download,
  Eye
} from 'lucide-react';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx';
import paymentService from '../../services/paymentService';

export default function PaymentManagement() {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadPayments();
    loadStats();
  }, [currentPage, statusFilter]);

  const loadPayments = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10
      };
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      
      console.log('Loading payments with params:', params);
      const response = await paymentService.getAllPayments(params);
      console.log('Payment response:', response);
      
      if (response && response.success) {
        setPayments(response.data || []);
        setTotalPages(response.pagination?.pages || 1);
        console.log('Payments loaded:', response.data?.length || 0);
      } else {
        console.error('Payment response not successful:', response);
        setPayments([]);
        setTotalPages(1);
      }
    } catch (error) {
      console.error('Error loading payments:', error);
      toast.error('Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      console.log('Loading payment stats...');
      const response = await paymentService.getPaymentStats();
      console.log('Stats response:', response);
      if (response && response.success) {
        setStats(response.data || {});
        console.log('Stats loaded:', response.data);
      } else {
        console.error('Stats response not successful:', response);
        setStats({});
      }
    } catch (error) {
      console.error('Failed to load payment stats:', error);
      setStats({});
    }
  };

  const filteredPayments = payments.filter(payment => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      payment.student?.name?.toLowerCase().includes(searchLower) ||
      payment.student?.email?.toLowerCase().includes(searchLower) ||
      payment.course?.title?.toLowerCase().includes(searchLower) ||
      payment.stripePaymentIntentId?.toLowerCase().includes(searchLower)
    );
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'succeeded':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'succeeded':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const exportToExcel = async () => {
    try {
      // Show loading state
      toast.info('Preparing export...');
      
      // Get all payments (not just current page)
      const response = await paymentService.getAllPayments({ 
        page: 1, 
        limit: 1000 // Get a large number to export all
      });
      
      if (!response.success) {
        toast.error('Failed to fetch payment data for export');
        return;
      }

      const allPayments = response.data;
      
      // Prepare data for Excel
      const excelData = allPayments.map(payment => ({
        'Student Name': payment.student?.name || 'Unknown',
        'Student Email': payment.student?.email || 'No email',
        'Course Title': payment.course?.title || 'Unknown Course',
        'Instructor': payment.course?.instructor || 'Unknown',
        'Amount': payment.amount,
        'Currency': payment.currency?.toUpperCase() || 'USD',
        'Status': payment.status,
        'Payment Intent ID': payment.stripePaymentIntentId || 'N/A',
        'Created Date': formatDate(payment.createdAt),
        'Updated Date': formatDate(payment.updatedAt)
      }));

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(excelData);

      // Set column widths
      const colWidths = [
        { wch: 20 }, // Student Name
        { wch: 30 }, // Student Email
        { wch: 30 }, // Course Title
        { wch: 20 }, // Instructor
        { wch: 10 }, // Amount
        { wch: 8 },  // Currency
        { wch: 12 }, // Status
        { wch: 25 }, // Payment Intent ID
        { wch: 20 }, // Created Date
        { wch: 20 }  // Updated Date
      ];
      ws['!cols'] = colWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Payments');

      // Generate filename with current date
      const currentDate = new Date().toISOString().split('T')[0];
      const filename = `payments_export_${currentDate}.xlsx`;

      // Save file
      XLSX.writeFile(wb, filename);
      
      toast.success(`Payment data exported successfully as ${filename}`);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export payment data');
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className={`text-2xl font-bold ${color}`}>{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-full ${color.replace('text-', 'bg-').replace('-600', '-100')}`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payment Management</h1>
          <p className="text-gray-600">Monitor and manage course payments</p>
        </div>
        <button 
          onClick={exportToExcel}
          className="flex items-center space-x-2 bg-[#D5AF72] text-[#0C2340] px-4 py-2 rounded-lg hover:bg-[#0C2340] hover:text-[#F8F8F4] transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Revenue"
          value={`$${stats.totalRevenue?.toFixed(2) || '0.00'}`}
          icon={PoundSterling}
          color="text-green-600"
          subtitle="All successful payments"
        />
        <StatCard
          title="Total Payments"
          value={stats.total || 0}
          icon={CreditCard}
          color="text-blue-600"
          subtitle="All payment attempts"
        />
        <StatCard
          title="Successful"
          value={stats.succeeded || 0}
          icon={CheckCircle}
          color="text-green-600"
          subtitle={`${stats.total ? Math.round((stats.succeeded / stats.total) * 100) : 0}% success rate`}
        />
        <StatCard
          title="Pending"
          value={stats.pending || 0}
          icon={Clock}
          color="text-yellow-600"
          subtitle="Awaiting completion"
        />
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search payments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D5AF72] focus:border-[#D5AF72]"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#D5AF72] focus:border-[#D5AF72]"
            >
              <option value="all">All Status</option>
              <option value="succeeded">Successful</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Payments</h3>
        </div>
        
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D5AF72] mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading payments...</p>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-8 text-center">
            <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No payments found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Course
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPayments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {payment.student?.name || 'Unknown'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {payment.student?.email || 'No email'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {payment.course?.title || 'Unknown Course'}
                      </div>
                      <div className="text-sm text-gray-500">
                        by {payment.course?.instructor || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ${payment.amount}
                      </div>
                      <div className="text-sm text-gray-500">
                        {payment.currency?.toUpperCase()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(payment.status)}
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(payment.status)}`}>
                          {payment.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(payment.createdAt)}
                    </td>
                    
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

