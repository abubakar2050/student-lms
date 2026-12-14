import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Download, Calendar, Clock, User, FileText, Video, AlertCircle } from 'lucide-react';
import liveSessionService from '../../services/liveSessionService';
import { toast } from 'react-toastify';

const LectureDetail = () => {
  const { id, lectureId } = useParams();
  const navigate = useNavigate();
  const [lecture, setLecture] = useState(null);
  const [liveSession, setLiveSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadLectureDetails();
  }, [id, lectureId]);

  const loadLectureDetails = async () => {
    try {
      setLoading(true);
      setError('');

      console.log('Loading lecture details for:', { id, lectureId });

      // Load live session details
      const sessionResponse = await liveSessionService.admin.getLiveSession(id);
      console.log('Session response:', sessionResponse);
      if (sessionResponse.success) {
        setLiveSession(sessionResponse.data);
      }

      // Load lecture details
      const lectureResponse = await liveSessionService.admin.getLecture(id, lectureId);
      console.log('Lecture response:', lectureResponse);
      if (lectureResponse.success) {
        setLecture(lectureResponse.data);
      } else {
        setError('Failed to load lecture details');
      }
    } catch (error) {
      console.error('Error loading lecture details:', error);
      setError('Failed to load lecture details');
      toast.error('Failed to load lecture details');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getVideoEmbedUrl = (videoUrl) => {
    if (!videoUrl) return null;
    
    // Handle YouTube URLs
    if (videoUrl.includes('youtube.com/watch') || videoUrl.includes('youtu.be/')) {
      const videoId = videoUrl.includes('youtu.be/') 
        ? videoUrl.split('youtu.be/')[1].split('?')[0]
        : videoUrl.split('v=')[1].split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    
    // Handle Vimeo URLs
    if (videoUrl.includes('vimeo.com/')) {
      const videoId = videoUrl.split('vimeo.com/')[1].split('?')[0];
      return `https://player.vimeo.com/video/${videoId}`;
    }
    
    // For direct video files, return the URL as is
    return videoUrl;
  };

  const isEmbeddableVideo = (videoUrl) => {
    return videoUrl && (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be') || videoUrl.includes('vimeo.com'));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading lecture details...</p>
        </div>
      </div>
    );
  }

  if (error || !lecture) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Lecture Not Found</h2>
          <p className="text-gray-600 mb-4">{error || 'The requested lecture could not be found.'}</p>
          <div className="text-xs text-gray-500 mb-4">
            <p>ID: {id}</p>
            <p>Lecture ID: {lectureId}</p>
            <p>Lecture data: {JSON.stringify(lecture)}</p>
          </div>
          <button
            onClick={() => navigate(`/admin/live-sessions/${id}`)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Live Session
          </button>
        </div>
      </div>
    );
  }

  // Debug logging
  console.log('LectureDetail render:', { lecture, liveSession, loading, error });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(`/admin/live-sessions/${id}`)}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Live Session
          </button>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{lecture.title}</h1>
                {liveSession && (
                  <p className="text-lg text-gray-600 mb-4">
                    From: <span className="font-semibold">{liveSession.title}</span>
                  </p>
                )}
                {lecture.description && (
                  <p className="text-gray-700 mb-4">{lecture.description}</p>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  lecture.status === 'Completed' ? 'bg-green-100 text-green-800' :
                  lecture.status === 'Live' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {lecture.status}
                </span>
                {lecture.recordedVideoUrl && (
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 flex items-center space-x-1">
                    <Video className="h-4 w-4" />
                    <span>Recorded</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - Video Player */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <Play className="h-5 w-5 mr-2" />
                  Video Recording
                </h2>
                
                {lecture.recordedVideoUrl ? (
                  <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden">
                    {isEmbeddableVideo(lecture.recordedVideoUrl) ? (
                      <iframe
                        src={getVideoEmbedUrl(lecture.recordedVideoUrl)}
                        className="w-full h-full"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={lecture.title}
                      />
                    ) : (
                      <video
                        controls
                        className="w-full h-full"
                        preload="metadata"
                        onError={(e) => console.error('Video load error:', e)}
                        onLoadStart={() => console.log('Video loading started')}
                        onCanPlay={() => console.log('Video can play')}
                      >
                        <source src={lecture.recordedVideoUrl} type="video/mp4" />
                        <source src={lecture.recordedVideoUrl} type="video/webm" />
                        <source src={lecture.recordedVideoUrl} type="video/ogg" />
                        Your browser does not support the video tag.
                        <p>Video URL: {lecture.recordedVideoUrl}</p>
                      </video>
                    )}
                  </div>
                ) : (
                  <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <Video className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 text-lg">No recording available</p>
                      <p className="text-gray-500 text-sm">Upload a recording to view it here</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Materials Section */}
            {lecture.materials && lecture.materials.length > 0 && (
              <div className="bg-white rounded-lg shadow mt-6">
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Lecture Materials
                  </h3>
                  <div className="space-y-3">
                    {lecture.materials.map((material, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{material.title}</p>
                          <p className="text-sm text-gray-500">{material.url}</p>
                        </div>
                        <a
                          href={material.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 flex items-center space-x-1"
                        >
                          <Download className="h-4 w-4" />
                          <span>Download</span>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Lecture Info */}
          <div className="space-y-6">
            {/* Lecture Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Lecture Details</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Scheduled Date</p>
                    <p className="text-sm text-gray-600">{formatDate(lecture.scheduledDate)}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Duration</p>
                    <p className="text-sm text-gray-600">{lecture.duration} minutes</p>
                  </div>
                </div>
                
                {lecture.recordingDuration > 0 && (
                  <div className="flex items-center space-x-3">
                    <Video className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Recording Duration</p>
                      <p className="text-sm text-gray-600">{lecture.recordingDuration} minutes</p>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Instructor</p>
                    <p className="text-sm text-gray-600">{liveSession?.instructor || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
           
          </div>
        </div>
      </div>
    </div>
  );
};

export default LectureDetail;
