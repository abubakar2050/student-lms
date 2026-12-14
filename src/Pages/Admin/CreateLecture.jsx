import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  Upload, 
  Calendar, 
  Clock, 
  FileText,
  Link,
  AlertCircle
} from 'lucide-react';
import liveSessionService from '../../services/liveSessionService';
import { toast } from 'react-toastify';

const CreateLecture = () => {
  const { id, lectureId } = useParams();
  const navigate = useNavigate();
  const isEdit = !!lectureId;
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [liveSession, setLiveSession] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dayNumber: '',
    scheduledDate: '',
    duration: '',
    materials: []
  });
  
  const [materialInput, setMaterialInput] = useState({
    title: '',
    type: 'PDF',
    url: ''
  });
  const [errors, setErrors] = useState({});

  const materialTypes = ['PDF', 'Document', 'Link', 'Other'];

  useEffect(() => {
    loadLiveSession();
    if (isEdit) {
      loadLecture();
    }
  }, [id, lectureId, isEdit]);

  const loadLiveSession = async () => {
    try {
      setLoading(true);
      const response = await liveSessionService.admin.getLiveSession(id);
      if (response) {
        setLiveSession(response.data);
        // Set default day number if creating new lecture
        if (!isEdit) {
          const nextDayNumber = (response.data.lectures?.length || 0) + 1;
          setFormData(prev => ({
            ...prev,
            dayNumber: nextDayNumber
          }));
        }
      }
    } catch (error) {
      console.error('Error loading live session:', error);
      toast.error('Failed to load live session');
    } finally {
      setLoading(false);
    }
  };

  const loadLecture = async () => {
    try {
      // This would need to be implemented in the service
      // For now, we'll show a placeholder
      toast.info('Lecture editing functionality will be implemented');
    } catch (error) {
      console.error('Error loading lecture:', error);
      toast.error('Failed to load lecture');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const addMaterial = () => {
    if (materialInput.title.trim() && materialInput.url.trim()) {
      setFormData(prev => ({
        ...prev,
        materials: [...prev.materials, { ...materialInput }]
      }));
      setMaterialInput({ title: '', type: 'PDF', url: '' });
    }
  };

  const removeMaterial = (index) => {
    setFormData(prev => ({
      ...prev,
      materials: prev.materials.filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.dayNumber || formData.dayNumber <= 0) newErrors.dayNumber = 'Valid day number is required';
    if (!formData.scheduledDate) newErrors.scheduledDate = 'Scheduled date is required';
    if (!formData.duration || formData.duration <= 0) newErrors.duration = 'Valid duration is required';

    // Validate date is within live session period
    if (liveSession && formData.scheduledDate) {
      const lectureDate = new Date(formData.scheduledDate);
      const startDate = new Date(liveSession.startDate);
      const endDate = new Date(liveSession.endDate);
      
      if (lectureDate < startDate || lectureDate > endDate) {
        newErrors.scheduledDate = 'Lecture date must be within the live session period';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    try {
      setSaving(true);
      
      const submitData = {
        ...formData,
        dayNumber: parseInt(formData.dayNumber),
        duration: parseInt(formData.duration)
      };

      let response;
      if (isEdit) {
        response = await liveSessionService.admin.updateLecture(id, lectureId, submitData);
      } else {
        response = await liveSessionService.admin.createLecture(id, submitData);
      }

      if (response) {
        toast.success(`Lecture ${isEdit ? 'updated' : 'created'} successfully`);
        navigate(`/admin/live-sessions/${id}`);
      } else {
        toast.error(response.message || `Failed to ${isEdit ? 'update' : 'create'} lecture`);
      }
    } catch (error) {
      console.error('Error saving lecture:', error);
      toast.error(`Failed to ${isEdit ? 'update' : 'create'} lecture`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(`/admin/live-sessions/${id}`)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Live Session</span>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEdit ? 'Edit Lecture' : 'Create Lecture'}
            </h1>
            <p className="text-gray-600">
              {liveSession && `For: ${liveSession.title}`}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Lecture Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.title ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter lecture title"
                  />
                  {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe what will be covered in this lecture"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Day Number *
                    </label>
                    <input
                      type="number"
                      name="dayNumber"
                      value={formData.dayNumber}
                      onChange={handleInputChange}
                      min="1"
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.dayNumber ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.dayNumber && <p className="text-red-500 text-sm mt-1">{errors.dayNumber}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Scheduled Date *
                    </label>
                    <input
                      type="date"
                      name="scheduledDate"
                      value={formData.scheduledDate}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.scheduledDate ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.scheduledDate && <p className="text-red-500 text-sm mt-1">{errors.scheduledDate}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration (minutes) *
                    </label>
                    <input
                      type="number"
                      name="duration"
                      value={formData.duration}
                      onChange={handleInputChange}
                      min="1"
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.duration ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.duration && <p className="text-red-500 text-sm mt-1">{errors.duration}</p>}
                  </div>
                </div>
              </div>
            </div>

            {/* Materials */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Lecture Materials</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title
                    </label>
                    <input
                      type="text"
                      value={materialInput.title}
                      onChange={(e) => setMaterialInput(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Material title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type
                    </label>
                    <select
                      value={materialInput.type}
                      onChange={(e) => setMaterialInput(prev => ({ ...prev, type: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      {materialTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      URL
                    </label>
                    <input
                      type="url"
                      value={materialInput.url}
                      onChange={(e) => setMaterialInput(prev => ({ ...prev, url: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="https://example.com"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={addMaterial}
                      className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                      Add Material
                    </button>
                  </div>
                </div>

                {formData.materials.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-gray-900">Added Materials</h3>
                    {formData.materials.map((material, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <FileText className="h-4 w-4 text-gray-400" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{material.title}</p>
                            <p className="text-xs text-gray-500">{material.type} • {material.url}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeMaterial(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Live Session Info */}
            {liveSession && (
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Live Session Info</h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Title</p>
                    <p className="text-gray-900">{liveSession.title}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Duration</p>
                    <p className="text-gray-900">{liveSession.duration} days</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Period</p>
                    <p className="text-gray-900">
                      {new Date(liveSession.startDate).toLocaleDateString()} - {new Date(liveSession.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Schedule</p>
                    <p className="text-gray-900">
                      {liveSession.schedule?.time} ({liveSession.schedule?.timezone})
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>{saving ? 'Saving...' : (isEdit ? 'Update Lecture' : 'Create Lecture')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/admin/live-sessions/${id}`)}
                  className="w-full bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-blue-50 p-6 rounded-lg">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
                <div>
                  <h3 className="text-sm font-medium text-blue-900">Tips</h3>
                  <ul className="mt-2 text-sm text-blue-700 space-y-1">
                    <li>• Day numbers should be sequential</li>
                    <li>• Schedule lectures within the live session period</li>
                    <li>• Add materials to help students prepare</li>
                    <li>• You can upload recordings after the lecture</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateLecture;
