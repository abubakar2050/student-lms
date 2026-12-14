import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Upload, X, Image as ImageIcon, Video, FileText, Send } from 'lucide-react';
import { toast } from 'react-toastify';
import issueService from '../services/issueService';
import s3VideoService from '../services/s3VideoService';

export default function IssueReportPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: null,
    video: null,
    imagePreview: null,
    videoPreview: null
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ image: 0, video: 0 });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        s3VideoService.validateImageFile(file);
        setFormData(prev => ({
          ...prev,
          image: file,
          imagePreview: URL.createObjectURL(file)
        }));
      } catch (error) {
        toast.error(error.message || 'Invalid image file');
        e.target.value = '';
      }
    }
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        // Use video validation but allow larger files for issues (up to 2GB like videos)
        s3VideoService.validateVideoFile(file);
        setFormData(prev => ({
          ...prev,
          video: file,
          videoPreview: URL.createObjectURL(file)
        }));
      } catch (error) {
        toast.error(error.message || 'Invalid video file');
        e.target.value = '';
      }
    }
  };

  const removeImage = () => {
    if (formData.imagePreview) {
      URL.revokeObjectURL(formData.imagePreview);
    }
    setFormData(prev => ({
      ...prev,
      image: null,
      imagePreview: null
    }));
  };

  const removeVideo = () => {
    if (formData.videoPreview) {
      URL.revokeObjectURL(formData.videoPreview);
    }
    setFormData(prev => ({
      ...prev,
      video: null,
      videoPreview: null
    }));
  };

  const uploadImageToS3 = async (file) => {
    try {
      setUploadingImage(true);
      setUploadProgress(prev => ({ ...prev, image: 0 }));
      
      // Generate file key for image
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const randomId = Math.random().toString(36).substr(2, 9);
      const fileKey = `issues/images/${timestamp}-${randomId}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

      // Generate presigned URL and upload
      const presignedData = await s3VideoService.generatePresignedUrl(file.name, file.type, fileKey);
      await s3VideoService.uploadWithPresignedUrl(presignedData.presignedUrl, file, (progress) => {
        setUploadProgress(prev => ({ ...prev, image: progress.percentage }));
      });

      // Construct URL using the bucket from presignedData
      const region = import.meta.env.VITE_AWS_REGION || 'eu-north-1';
      const bucketName = import.meta.env.VITE_S3_BUCKET_NAME || 'rahmafit-storage';
      const imageUrl = `https://${bucketName}.s3.${region}.amazonaws.com/${presignedData.fileKey}`;
      return imageUrl;
    } catch (error) {
      console.error('Image upload error:', error);
      throw error;
    } finally {
      setUploadingImage(false);
    }
  };

  const uploadVideoToS3 = async (file) => {
    try {
      setUploadingVideo(true);
      setUploadProgress(prev => ({ ...prev, video: 0 }));
      
      // Use the existing video upload method
      const result = await s3VideoService.uploadToS3(file, (progress) => {
        setUploadProgress(prev => ({ ...prev, video: progress.percentage }));
      });

      return result.url;
    } catch (error) {
      console.error('Video upload error:', error);
      throw error;
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    
    try {
      let imageUrl = null;
      let videoUrl = null;

      // Upload files to S3
      if (formData.image) {
        toast.info('Uploading image...');
        imageUrl = await uploadImageToS3(formData.image);
        toast.success('Image uploaded successfully!');
      }
      
      if (formData.video) {
        toast.info('Uploading video...');
        videoUrl = await uploadVideoToS3(formData.video);
        toast.success('Video uploaded successfully!');
      }

      const issueData = {
        title: formData.title,
        description: formData.description,
        image: imageUrl,
        video: videoUrl
      };

      const response = await issueService.createIssue(issueData);

      if (response.success) {
        toast.success('Issue reported successfully! We will review it shortly.');
        setFormData({
          title: '',
          description: '',
          image: null,
          video: null,
          imagePreview: null,
          videoPreview: null
        });
        setUploadProgress({ image: 0, video: 0 });
        
        // Navigate back to courses page after 2 seconds
        setTimeout(() => {
          navigate('/CoursesPage');
        }, 2000);
      }
    } catch (error) {
      console.error('Error submitting issue:', error);
      toast.error(error.message || error.response?.data?.message || 'Failed to submit issue. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-[#0C2340] via-[#1a3a5c] to-[#2a4a6c] text-white py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-orange-300/20 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-orange-300" />
              </div>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-4 sm:mb-6">
              Report an Issue
            </h1>
            <p className="text-base sm:text-lg text-white/90">
              Please provide details about the issue you're facing. You can include text, images, and videos to help us understand better.
            </p>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sm:p-8 lg:p-10">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title Field */}
              <div>
                <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
                  Issue Title <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-300 focus:border-transparent outline-none transition-all"
                    placeholder="Brief description of the issue"
                  />
                </div>
              </div>

              {/* Description Field */}
              <div>
                <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                  Detailed Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows="6"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-300 focus:border-transparent outline-none transition-all resize-none"
                  placeholder="Please provide a detailed description of the issue you're experiencing..."
                ></textarea>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Attach Image (Optional)
                </label>
                {!formData.imagePreview ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-orange-300 transition-colors cursor-pointer">
                    <input
                      type="file"
                      id="image-upload"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <label htmlFor="image-upload" className="cursor-pointer">
                      <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 mb-1">Click to upload an image</p>
                      <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                    </label>
                  </div>
                ) : (
                  <div className="relative">
                    <img
                      src={formData.imagePreview}
                      alt="Preview"
                      className="w-full h-64 object-contain rounded-xl border border-gray-200 bg-gray-50"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Video Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Attach Video (Optional)
                </label>
                {!formData.videoPreview ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-orange-300 transition-colors cursor-pointer">
                    <input
                      type="file"
                      id="video-upload"
                      accept="video/*"
                      onChange={handleVideoChange}
                      className="hidden"
                    />
                    <label htmlFor="video-upload" className="cursor-pointer">
                      <Video className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 mb-1">Click to upload a video</p>
                      <p className="text-xs text-gray-500">MP4, MOV, AVI up to 50MB</p>
                    </label>
                  </div>
                ) : (
                  <div className="relative">
                    <video
                      src={formData.videoPreview}
                      controls
                      className="w-full h-64 rounded-xl border border-gray-200 bg-gray-50"
                    />
                    <button
                      type="button"
                      onClick={removeVideo}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => navigate('/CoursesPage')}
                  className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || uploadingImage || uploadingVideo}
                  className={`flex-1 bg-gradient-to-r from-orange-300 to-[#D5AF72] text-[#0C2340] px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-orange-300/30 transition-all duration-300 flex items-center justify-center gap-2 ${
                    (isSubmitting || uploadingImage || uploadingVideo) ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {(isSubmitting || uploadingImage || uploadingVideo) ? (
                    <>
                      <div className="w-5 h-5 border-2 border-[#0C2340] border-t-transparent rounded-full animate-spin"></div>
                      <span>
                        {uploadingImage ? `Uploading image... ${uploadProgress.image}%` :
                         uploadingVideo ? `Uploading video... ${uploadProgress.video}%` :
                         'Submitting...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Submit Issue</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs text-gray-500 text-center pt-2">
                By submitting this form, you agree that we may use the provided information to address your issue.
              </p>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
