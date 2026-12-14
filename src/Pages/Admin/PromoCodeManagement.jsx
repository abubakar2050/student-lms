import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Tag, X, AlertCircle, Calendar, Percent, DollarSign, Users, CheckCircle, XCircle, Copy } from 'lucide-react';
import { toast } from 'react-toastify';
import apiService from '../../services/api';

const PromoCodeManagement = () => {
    const [promoCodes, setPromoCodes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingPromo, setEditingPromo] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [newPromo, setNewPromo] = useState({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: 0,
        minPurchaseAmount: 0,
        maxDiscountAmount: null,
        usageLimit: null,
        validFrom: '',
        validUntil: '',
        isActive: true,
        applicableTo: 'all'
    });

    const [editPromo, setEditPromo] = useState({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: 0,
        minPurchaseAmount: 0,
        maxDiscountAmount: null,
        usageLimit: null,
        validFrom: '',
        validUntil: '',
        isActive: true,
        applicableTo: 'all'
    });

    useEffect(() => {
        loadPromoCodes();
    }, []);

    const loadPromoCodes = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await apiService.get('/promo-codes');
            if (response.success) {
                setPromoCodes(response.data);
            } else {
                setError('Failed to load promo codes');
            }
        } catch (error) {
            console.error('Error loading promo codes:', error);
            setError('Error loading promo codes: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCreatePromo = async (e) => {
        e.preventDefault();

        // Validation
        if (!newPromo.code.trim()) {
            toast.error('Promo code is required');
            return;
        }
        if (newPromo.discountValue <= 0) {
            toast.error('Discount value must be greater than 0');
            return;
        }
        if (newPromo.discountType === 'percentage' && newPromo.discountValue > 100) {
            toast.error('Percentage discount cannot exceed 100%');
            return;
        }
        if (!newPromo.validFrom || !newPromo.validUntil) {
            toast.error('Valid from and valid until dates are required');
            return;
        }
        // Normalize dates to compare only the date part (ignore time)
        const fromDate = new Date(newPromo.validFrom);
        const untilDate = new Date(newPromo.validUntil);
        fromDate.setHours(0, 0, 0, 0);
        untilDate.setHours(0, 0, 0, 0);

        if (fromDate > untilDate) {
            toast.error('Valid until date must be on or after valid from date');
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await apiService.post('/promo-codes', newPromo);
            if (response.success) {
                await loadPromoCodes();
                setNewPromo({
                    code: '',
                    description: '',
                    discountType: 'percentage',
                    discountValue: 0,
                    minPurchaseAmount: 0,
                    maxDiscountAmount: null,
                    usageLimit: null,
                    validFrom: '',
                    validUntil: '',
                    isActive: true,
                    applicableTo: 'all'
                });
                setShowCreateModal(false);
                toast.success('Promo code created successfully!');
            } else {
                toast.error('Failed to create promo code: ' + response.message);
            }
        } catch (error) {
            console.error('Error creating promo code:', error);
            toast.error('Error creating promo code: ' + error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditPromo = (promo) => {
        setEditingPromo(promo);
        setEditPromo({
            code: promo.code,
            description: promo.description || '',
            discountType: promo.discountType,
            discountValue: promo.discountValue,
            minPurchaseAmount: promo.minPurchaseAmount || 0,
            maxDiscountAmount: promo.maxDiscountAmount || null,
            usageLimit: promo.usageLimit || null,
            validFrom: promo.validFrom ? new Date(promo.validFrom).toISOString().split('T')[0] : '',
            validUntil: promo.validUntil ? new Date(promo.validUntil).toISOString().split('T')[0] : '',
            isActive: promo.isActive,
            applicableTo: promo.applicableTo || 'all'
        });
        setShowEditModal(true);
    };

    const handleUpdatePromo = async (e) => {
        e.preventDefault();

        // Validation
        if (editPromo.discountValue <= 0) {
            toast.error('Discount value must be greater than 0');
            return;
        }
        if (editPromo.discountType === 'percentage' && editPromo.discountValue > 100) {
            toast.error('Percentage discount cannot exceed 100%');
            return;
        }
        if (!editPromo.validFrom || !editPromo.validUntil) {
            toast.error('Valid from and valid until dates are required');
            return;
        }
        // Normalize dates to compare only the date part (ignore time)
        const fromDate = new Date(editPromo.validFrom);
        const untilDate = new Date(editPromo.validUntil);
        fromDate.setHours(0, 0, 0, 0);
        untilDate.setHours(0, 0, 0, 0);

        if (fromDate > untilDate) {
            toast.error('Valid until date must be on or after valid from date');
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await apiService.put(`/promo-codes/${editingPromo._id}`, editPromo);
            if (response.success) {
                await loadPromoCodes();
                setShowEditModal(false);
                setEditingPromo(null);
                toast.success('Promo code updated successfully!');
            } else {
                toast.error('Failed to update promo code: ' + response.message);
            }
        } catch (error) {
            console.error('Error updating promo code:', error);
            toast.error('Error updating promo code: ' + error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeletePromo = async (promoId) => {
        const promo = promoCodes.find(p => p._id === promoId);
        const promoCode = promo ? promo.code : 'this promo code';

        toast.warning(
            <div>
                <p className="font-semibold">Delete Promo Code</p>
                <p className="text-sm mt-1">Are you sure you want to delete "{promoCode}"? This action cannot be undone.</p>
                <div className="flex gap-2 mt-3">
                    <button
                        onClick={() => {
                            toast.dismiss();
                            confirmDeletePromo(promoId);
                        }}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                    >
                        Delete
                    </button>
                    <button
                        onClick={() => toast.dismiss()}
                        className="px-3 py-1 bg-gray-300 text-gray-700 text-sm rounded hover:bg-gray-400"
                    >
                        Cancel
                    </button>
                </div>
            </div>,
            {
                autoClose: false,
                closeOnClick: false,
                draggable: false,
                closeButton: false,
            }
        );
    };

    const confirmDeletePromo = async (promoId) => {
        try {
            const response = await apiService.delete(`/promo-codes/${promoId}`);
            if (response.success) {
                await loadPromoCodes();
                toast.success('Promo code deleted successfully!');
            } else {
                toast.error('Failed to delete promo code: ' + response.message);
            }
        } catch (error) {
            console.error('Error deleting promo code:', error);
            toast.error('Error deleting promo code: ' + error.message);
        }
    };

    const handleCopyCode = (code) => {
        navigator.clipboard.writeText(code);
        toast.success(`Copied "${code}" to clipboard!`);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const isExpired = (validUntil) => {
        return new Date(validUntil) < new Date();
    };

    const isNotYetValid = (validFrom) => {
        return new Date(validFrom) > new Date();
    };

    const getStatusBadge = (promo) => {
        if (!promo.isActive) {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Inactive</span>;
        }
        if (isExpired(promo.validUntil)) {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Expired</span>;
        }
        if (isNotYetValid(promo.validFrom)) {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Scheduled</span>;
        }
        if (promo.usageLimit && promo.usedCount >= promo.usageLimit) {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">Limit Reached</span>;
        }
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Promo Code Management</h1>
                    <p className="text-gray-600">Create and manage discount vouchers for courses</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Add Promo Code</span>
                    <span className="sm:hidden">Add</span>
                </button>
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-2">
                    <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                    <p className="text-red-700">{error}</p>
                    <button onClick={() => setError('')} className="ml-auto">
                        <X className="h-4 w-4 text-red-500" />
                    </button>
                </div>
            )}

            {/* Loading State */}
            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600">Loading promo codes...</span>
                </div>
            ) : promoCodes.length === 0 ? (
                <div className="text-center py-12">
                    <Tag className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No promo codes found</h3>
                    <p className="mt-1 text-sm text-gray-500">Get started by creating your first promo code.</p>
                    <div className="mt-6">
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Create Promo Code
                        </button>
                    </div>
                </div>
            ) : (
                /* Promo Codes List */
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900">Promo Codes ({promoCodes.length})</h3>
                    </div>
                    <div className="divide-y divide-gray-200">
                        {promoCodes.map((promo) => (
                            <div key={promo._id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <div className="flex items-center space-x-2">
                                                <Tag className="h-5 w-5 text-blue-600" />
                                                <h4 className="text-lg font-bold text-gray-900">{promo.code}</h4>
                                                <button
                                                    onClick={() => handleCopyCode(promo.code)}
                                                    className="p-1 text-gray-400 hover:text-gray-600 rounded"
                                                    title="Copy code"
                                                >
                                                    <Copy className="h-4 w-4" />
                                                </button>
                                            </div>
                                            {getStatusBadge(promo)}
                                        </div>

                                        {promo.description && (
                                            <p className="text-sm text-gray-600 mb-3">{promo.description}</p>
                                        )}

                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                            <div>
                                                <p className="text-gray-500">Discount</p>
                                                <p className="font-medium text-gray-900 flex items-center">
                                                    {promo.discountType === 'percentage' ? (
                                                        <>
                                                            <Percent className="h-4 w-4 mr-1 text-green-600" />
                                                            {promo.discountValue}%
                                                        </>
                                                    ) : (
                                                        <>
                                                            <DollarSign className="h-4 w-4 mr-1 text-green-600" />
                                                            €{promo.discountValue}
                                                        </>
                                                    )}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-500">Usage</p>
                                                <p className="font-medium text-gray-900 flex items-center">
                                                    <Users className="h-4 w-4 mr-1 text-blue-600" />
                                                    {promo.usedCount} {promo.usageLimit ? `/ ${promo.usageLimit}` : ''}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-500">Valid From</p>
                                                <p className="font-medium text-gray-900 flex items-center">
                                                    <Calendar className="h-4 w-4 mr-1 text-purple-600" />
                                                    {formatDate(promo.validFrom)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-500">Valid Until</p>
                                                <p className="font-medium text-gray-900 flex items-center">
                                                    <Calendar className="h-4 w-4 mr-1 text-purple-600" />
                                                    {formatDate(promo.validUntil)}
                                                </p>
                                            </div>
                                        </div>

                                        {(promo.minPurchaseAmount > 0 || promo.maxDiscountAmount) && (
                                            <div className="mt-3 flex flex-wrap gap-2 text-xs">
                                                {promo.minPurchaseAmount > 0 && (
                                                    <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded">
                                                        Min: €{promo.minPurchaseAmount}
                                                    </span>
                                                )}
                                                {promo.maxDiscountAmount && (
                                                    <span className="bg-purple-50 text-purple-700 px-2 py-1 rounded">
                                                        Max Discount: €{promo.maxDiscountAmount}
                                                    </span>
                                                )}
                                                <span className="bg-gray-50 text-gray-700 px-2 py-1 rounded capitalize">
                                                    {promo.applicableTo === 'all' ? 'All Products' : promo.applicableTo.replace('_', ' ')}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center space-x-2 ml-4">
                                        {/* <button
                                            onClick={() => handleEditPromo(promo)}
                                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                                            title="Edit Promo Code"
                                        >
                                            <Edit className="h-4 w-4" />
                                        </button> */}
                                        <button
                                            onClick={() => handleDeletePromo(promo._id)}
                                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                            title="Delete Promo Code"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Create Promo Code Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-semibold text-gray-900">Create New Promo Code</h2>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <X className="h-6 w-6" />
                                </button>
                            </div>

                            <form onSubmit={handleCreatePromo} className="space-y-4">
                                {/* Code */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Promo Code *
                                    </label>
                                    <input
                                        type="text"
                                        value={newPromo.code}
                                        onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 uppercase"
                                        placeholder="e.g., WELCOME100"
                                        required
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Code will be automatically converted to uppercase</p>
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        value={newPromo.description}
                                        onChange={(e) => setNewPromo({ ...newPromo, description: e.target.value })}
                                        rows={2}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="e.g., 100% off for new students"
                                    />
                                </div>

                                {/* Discount Type and Value */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Discount Type *
                                        </label>
                                        <select
                                            value={newPromo.discountType}
                                            onChange={(e) => setNewPromo({ ...newPromo, discountType: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="percentage">Percentage (%)</option>
                                            <option value="fixed">Fixed Amount (£)</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Discount Value *
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={newPromo.discountValue}
                                            onChange={(e) => setNewPromo({ ...newPromo, discountValue: parseFloat(e.target.value) || 0 })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder={newPromo.discountType === 'percentage' ? '0-100' : '0.00'}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Min Purchase and Max Discount */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Min Purchase Amount (£)
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={newPromo.minPurchaseAmount}
                                            onChange={(e) => setNewPromo({ ...newPromo, minPurchaseAmount: parseFloat(e.target.value) || 0 })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="0.00"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Max Discount Amount (€)
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={newPromo.maxDiscountAmount || ''}
                                            onChange={(e) => setNewPromo({ ...newPromo, maxDiscountAmount: e.target.value ? parseFloat(e.target.value) : null })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Optional"
                                        />
                                    </div>
                                </div>

                                {/* Usage Limit */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Usage Limit
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={newPromo.usageLimit || ''}
                                        onChange={(e) => setNewPromo({ ...newPromo, usageLimit: e.target.value ? parseInt(e.target.value) : null })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Unlimited"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Leave empty for unlimited usage</p>
                                </div>

                                {/* Valid Dates */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Valid From *
                                        </label>
                                        <input
                                            type="date"
                                            value={newPromo.validFrom}
                                            onChange={(e) => setNewPromo({ ...newPromo, validFrom: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Valid Until *
                                        </label>
                                        <input
                                            type="date"
                                            value={newPromo.validUntil}
                                            onChange={(e) => setNewPromo({ ...newPromo, validUntil: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Applicable To */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Applicable To
                                    </label>
                                    <select
                                        value={newPromo.applicableTo}
                                        onChange={(e) => setNewPromo({ ...newPromo, applicableTo: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="all">All Products</option>
                                        <option value="courses">Courses Only</option>
                                        <option value="live_sessions">Live Sessions Only</option>
                                    </select>
                                </div>

                                {/* Active Status */}
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="newIsActive"
                                        checked={newPromo.isActive}
                                        onChange={(e) => setNewPromo({ ...newPromo, isActive: e.target.checked })}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                    />
                                    <label htmlFor="newIsActive" className="ml-2 block text-sm text-gray-900">
                                        Active (users can use this code immediately)
                                    </label>
                                </div>

                                <div className="flex justify-end space-x-4 pt-6 border-t">
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateModal(false)}
                                        className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                                        disabled={isSubmitting}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitting ? 'Creating...' : 'Create Promo Code'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Promo Code Modal */}
            {showEditModal && editingPromo && (
                <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-semibold text-gray-900">Edit Promo Code</h2>
                                <button
                                    onClick={() => setShowEditModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <X className="h-6 w-6" />
                                </button>
                            </div>

                            <form onSubmit={handleUpdatePromo} className="space-y-4">
                                {/* Code (Read-only) */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Promo Code
                                    </label>
                                    <input
                                        type="text"
                                        value={editPromo.code}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 cursor-not-allowed"
                                        disabled
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Code cannot be changed after creation</p>
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        value={editPromo.description}
                                        onChange={(e) => setEditPromo({ ...editPromo, description: e.target.value })}
                                        rows={2}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="e.g., 100% off for new students"
                                    />
                                </div>

                                {/* Discount Type and Value */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Discount Type *
                                        </label>
                                        <select
                                            value={editPromo.discountType}
                                            onChange={(e) => setEditPromo({ ...editPromo, discountType: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="percentage">Percentage (%)</option>
                                            <option value="fixed">Fixed Amount (£)</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Discount Value *
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={editPromo.discountValue}
                                            onChange={(e) => setEditPromo({ ...editPromo, discountValue: parseFloat(e.target.value) || 0 })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder={editPromo.discountType === 'percentage' ? '0-100' : '0.00'}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Min Purchase and Max Discount */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Min Purchase Amount (£)
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={editPromo.minPurchaseAmount}
                                            onChange={(e) => setEditPromo({ ...editPromo, minPurchaseAmount: parseFloat(e.target.value) || 0 })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="0.00"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Max Discount Amount (€)
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={editPromo.maxDiscountAmount || ''}
                                            onChange={(e) => setEditPromo({ ...editPromo, maxDiscountAmount: e.target.value ? parseFloat(e.target.value) : null })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Optional"
                                        />
                                    </div>
                                </div>

                                {/* Usage Limit */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Usage Limit
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={editPromo.usageLimit || ''}
                                        onChange={(e) => setEditPromo({ ...editPromo, usageLimit: e.target.value ? parseInt(e.target.value) : null })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Unlimited"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Current usage: {editingPromo.usedCount || 0}</p>
                                </div>

                                {/* Valid Dates */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Valid From *
                                        </label>
                                        <input
                                            type="date"
                                            value={editPromo.validFrom}
                                            onChange={(e) => setEditPromo({ ...editPromo, validFrom: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Valid Until *
                                        </label>
                                        <input
                                            type="date"
                                            value={editPromo.validUntil}
                                            onChange={(e) => setEditPromo({ ...editPromo, validUntil: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Applicable To */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Applicable To
                                    </label>
                                    <select
                                        value={editPromo.applicableTo}
                                        onChange={(e) => setEditPromo({ ...editPromo, applicableTo: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="all">All Products</option>
                                        <option value="courses">Courses Only</option>
                                        <option value="live_sessions">Live Sessions Only</option>
                                    </select>
                                </div>

                                {/* Active Status */}
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="editIsActive"
                                        checked={editPromo.isActive}
                                        onChange={(e) => setEditPromo({ ...editPromo, isActive: e.target.checked })}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                    />
                                    <label htmlFor="editIsActive" className="ml-2 block text-sm text-gray-900">
                                        Active
                                    </label>
                                </div>

                                <div className="flex justify-end space-x-4 pt-6 border-t">
                                    <button
                                        type="button"
                                        onClick={() => setShowEditModal(false)}
                                        className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                                        disabled={isSubmitting}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitting ? 'Updating...' : 'Update Promo Code'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PromoCodeManagement;
