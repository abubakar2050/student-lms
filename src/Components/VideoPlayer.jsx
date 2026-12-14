import React, { useState, useRef, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize,
  RotateCcw,
  X,
  Settings
} from 'lucide-react';
import videoProgressService from '../services/videoProgressService';

const VideoPlayer = ({ video, onClose, courseId, chapterId }) => {
  const videoRef = useRef(null);
  const playerContainerRef = useRef(null);
  const controlsTimeoutRef = useRef(null);
  const progressSaveIntervalRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [videoError, setVideoError] = useState(null);
  const [isSeeking, setIsSeeking] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [savedProgress, setSavedProgress] = useState(null);
  const [videoReady, setVideoReady] = useState(false);
  const positionSetRef = useRef(false);

  // Debug props on mount
  useEffect(() => {
    console.log('📺 VideoPlayer mounted with:', {
      videoId: video?._id,
      videoTitle: video?.title,
      courseId,
      chapterId
    });
  }, []);

  // Helper function to get video source and type
  const getVideoSource = () => {
    if (video.cloudinaryUrl) {
      return { src: video.cloudinaryUrl, type: 'video/mp4' };
    } else if (video.videoUrl) {
      // Check if it's a YouTube URL
      if (video.videoUrl.includes('youtube.com') || video.videoUrl.includes('youtu.be')) {
        const videoId = video.videoUrl.includes('youtu.be') 
          ? video.videoUrl.split('youtu.be/')[1]?.split('?')[0]
          : video.videoUrl.split('v=')[1]?.split('&')[0];
        return { 
          src: `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`, 
          type: 'youtube' 
        };
      }
      // Check if it's a Vimeo URL
      else if (video.videoUrl.includes('vimeo.com')) {
        const videoId = video.videoUrl.split('vimeo.com/')[1]?.split('?')[0];
        return { 
          src: `https://player.vimeo.com/video/${videoId}?autoplay=1`, 
          type: 'vimeo' 
        };
      }
      // Check if it's a Google Drive URL
      else if (video.videoUrl.includes('drive.google.com')) {
        // Extract file ID from Google Drive URL
        const fileIdMatch = video.videoUrl.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
        if (fileIdMatch) {
          const fileId = fileIdMatch[1];
          // Convert to direct download URL
          const directUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
          return { src: directUrl, type: 'video/mp4' };
        }
        // If we can't extract file ID, return original URL
        return { src: video.videoUrl, type: 'video/mp4' };
      }
      // Direct video URL
      else {
        return { src: video.videoUrl, type: 'video/mp4' };
      }
    }
    return null;
  };

  // Load saved progress when component mounts
  useEffect(() => {
    const loadProgress = async () => {
      if (!video?._id) {
        setSavedProgress(null);
        return;
      }
      
      try {
        console.log('🔄 Loading progress for video:', video._id);
        const response = await videoProgressService.getVideoProgress(video._id);
        console.log('📥 Progress response:', response);
        
        if (response?.data?.currentTime && response.data.currentTime > 0) {
          const watchedPercentage = response.data.watchedPercentage || 0;
          
          // If completed, start from beginning; otherwise resume
          if (watchedPercentage >= 90) {
            console.log('✅ Video completed, starting from beginning');
            setSavedProgress({ startTime: 0 });
          } else {
            console.log('⏱️ Resuming from:', response.data.currentTime);
            setSavedProgress({ startTime: response.data.currentTime });
          }
        } else {
          console.log('🆕 No progress, starting from beginning');
          setSavedProgress({ startTime: 0 });
        }
      } catch (error) {
        console.error('❌ Error loading progress:', error);
        setSavedProgress({ startTime: 0 });
      }
    };

    loadProgress();
  }, [video?._id]);

  // Apply saved position when both video is ready and progress is loaded
  useEffect(() => {
    const videoElement = videoRef.current;
    
    if (!videoElement || videoElement.tagName !== 'VIDEO') return;
    if (!videoReady || savedProgress === null || positionSetRef.current) return;
    
    const startTime = savedProgress.startTime || 0;
    
    console.log('🎯 Applying saved position:', {
      startTime,
      duration: videoElement.duration,
      readyState: videoElement.readyState
    });
    
    if (startTime > 0 && videoElement.duration && startTime < videoElement.duration - 5) {
      console.log('🎬 Setting video position to:', startTime);
      videoElement.currentTime = startTime;
      setCurrentTime(startTime);
      
      // Wait for seek to complete before playing
      const onSeeked = () => {
        console.log('✅ Seek completed, current time:', videoElement.currentTime);
        videoElement.removeEventListener('seeked', onSeeked);
        videoElement.play().catch(err => console.log('Play error:', err));
      };
      videoElement.addEventListener('seeked', onSeeked);
    } else {
      console.log('▶️ Starting from beginning');
      videoElement.play().catch(err => console.log('Play error:', err));
    }
    
    positionSetRef.current = true;
  }, [videoReady, savedProgress]);

  useEffect(() => {
    // Reset all state when video changes
    setIsInitialLoading(true);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setVideoError(null);
    setIsSeeking(false);
    setShowControls(true);
    setVideoReady(false);
    positionSetRef.current = false;
    
    if (!video || (!video.cloudinaryUrl && !video.videoUrl)) {
      setVideoError('Video not available');
      setIsInitialLoading(false);
      return;
    }

    const videoElement = videoRef.current;
    if (videoElement && videoElement.tagName === 'VIDEO') {
      videoElement.load();
    }

    // Auto-enter fullscreen when video loads
    const enterFullscreen = () => {
      const container = playerContainerRef.current;
      if (!container) return;

      if (!document.fullscreenElement) {
        // Enter fullscreen
        if (container.requestFullscreen) {
          container.requestFullscreen();
        } else if (container.webkitRequestFullscreen) {
          // Safari
          container.webkitRequestFullscreen();
        } else if (container.mozRequestFullScreen) {
          // Firefox
          container.mozRequestFullScreen();
        } else if (container.msRequestFullscreen) {
          // IE/Edge
          container.msRequestFullscreen();
        }
        setIsFullscreen(true);
      }
    };

    // Enter fullscreen after a short delay to ensure video is ready
    setTimeout(enterFullscreen, 1000);

    // Handle fullscreen change events
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    // Auto-save progress every 10 seconds while playing (only for video elements)
    progressSaveIntervalRef.current = setInterval(() => {
      const video = videoRef.current;
      if (video && video.tagName === 'VIDEO' && !video.paused && video.currentTime > 0) {
        console.log('⏰ Auto-saving progress (interval)');
        saveVideoProgress();
      }
    }, 10000); // Save every 10 seconds

    // Cleanup on unmount
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      if (progressSaveIntervalRef.current) {
        clearInterval(progressSaveIntervalRef.current);
      }
      // Save final progress before unmounting (only for video elements)
      if (videoRef.current && videoRef.current.tagName === 'VIDEO') {
        console.log('👋 Component unmounting, saving final progress');
        saveVideoProgress();
        // Reset video element
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
        videoRef.current.load();
      }
      
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, [video]);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    // Check if it's an iframe (YouTube/Vimeo) or video element
    const isIframe = videoElement.tagName === 'IFRAME';
    
    if (isIframe) {
      // For iframes, we can't track progress or control playback
      // Just set basic state and skip progress tracking
      setDuration(0);
      setCurrentTime(0);
      setIsPlaying(true); // Assume iframe is playing
      setIsInitialLoading(false); // Hide loading for iframes
      return;
    }

    // Only add event listeners for actual video elements
    const updateTime = () => setCurrentTime(videoElement.currentTime);
    
    const updateDuration = () => {
      const newDuration = videoElement.duration;
      setDuration(newDuration);
      console.log('📏 Video duration loaded:', newDuration);
    };
    
    const handleLoadedMetadata = () => {
      console.log('📦 Video metadata loaded');
      setVideoReady(true);
    };
    
    const handleCanPlay = () => {
      console.log('▶️ Video can play');
      setIsInitialLoading(false);
      setVideoReady(true);
    };
    
    const handleEnded = () => {
      setIsPlaying(false);
      console.log('🏁 Video ended, saving final progress');
      saveVideoProgress();
    };
    
    const handleSeeked = () => {
      console.log('⏩ User seeked, saving progress');
      saveVideoProgress();
    };

    videoElement.addEventListener('timeupdate', updateTime);
    videoElement.addEventListener('durationchange', updateDuration);
    videoElement.addEventListener('loadedmetadata', handleLoadedMetadata);
    videoElement.addEventListener('canplay', handleCanPlay);
    videoElement.addEventListener('ended', handleEnded);
    videoElement.addEventListener('seeked', handleSeeked);

    return () => {
      videoElement.removeEventListener('timeupdate', updateTime);
      videoElement.removeEventListener('durationchange', updateDuration);
      videoElement.removeEventListener('loadedmetadata', handleLoadedMetadata);
      videoElement.removeEventListener('canplay', handleCanPlay);
      videoElement.removeEventListener('ended', handleEnded);
      videoElement.removeEventListener('seeked', handleSeeked);
    };
  }, [video]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      // Prevent download shortcuts (Ctrl+S, Cmd+S)
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        return false;
      }
      
      // Prevent DevTools (F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U)
      if (
        e.key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
        ((e.ctrlKey || e.metaKey) && e.key === 'U')
      ) {
        e.preventDefault();
        return false;
      }
      
      // Space to toggle play - only if video container is focused or video is playing
      if (e.code === 'Space' && (isPlaying || document.activeElement === playerContainerRef.current)) {
        e.preventDefault();
        togglePlay();
      }
    };

    // Disable right-click context menu
    const disableContextMenu = (e) => {
      e.preventDefault();
      return false;
    };

    // Disable drag and drop
    const disableDrag = (e) => {
      e.preventDefault();
      return false;
    };

    document.addEventListener('keydown', handleKeyPress);
    document.addEventListener('contextmenu', disableContextMenu);
    document.addEventListener('dragstart', disableDrag);
    
    return () => {
      document.removeEventListener('keydown', handleKeyPress);
      document.removeEventListener('contextmenu', disableContextMenu);
      document.removeEventListener('dragstart', disableDrag);
    };
  }, []);

  const togglePlay = async () => {
    const videoElement = videoRef.current;
    if (!videoElement || videoElement.tagName === 'IFRAME') return;

    try {
      if (isPlaying) {
        console.log('⏸️ Pausing video, saving progress...');
        videoElement.pause();
        await saveVideoProgress();
      } else {
        console.log('▶️ Playing video');
        await videoElement.play();
      }
    } catch (error) {
      console.error('Play/pause error:', error);
    }
  };

  const handleSeek = (e) => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    // Check if it's an iframe (YouTube/Vimeo)
    const isIframe = videoElement.tagName === 'IFRAME';
    if (isIframe) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newTime = (clickX / rect.width) * duration;
    
    setIsSeeking(true);
    videoElement.currentTime = newTime;
    setCurrentTime(newTime);
    
    // Reset seeking state after a short delay
    setTimeout(() => {
      setIsSeeking(false);
    }, 100);
  };

  const handleVolumeChange = (e) => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    // Check if it's an iframe (YouTube/Vimeo)
    const isIframe = videoElement.tagName === 'IFRAME';
    if (isIframe) {
      return;
    }

    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
    videoElement.volume = newVolume;
  };

  const toggleMute = () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    // Check if it's an iframe (YouTube/Vimeo)
    const isIframe = videoElement.tagName === 'IFRAME';
    if (isIframe) {
      return;
    }

    if (isMuted) {
      videoElement.volume = volume;
      setIsMuted(false);
    } else {
      videoElement.volume = 0;
      setIsMuted(true);
    }
  };

  const toggleFullscreen = () => {
    const container = playerContainerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      // Enter fullscreen
      if (container.requestFullscreen) {
        container.requestFullscreen();
      } else if (container.webkitRequestFullscreen) {
        // Safari
        container.webkitRequestFullscreen();
      } else if (container.mozRequestFullScreen) {
        // Firefox
        container.mozRequestFullScreen();
      } else if (container.msRequestFullscreen) {
        // IE/Edge
        container.msRequestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      // Exit fullscreen
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  const changePlaybackRate = (rate) => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    // Check if it's an iframe (YouTube/Vimeo)
    const isIframe = videoElement.tagName === 'IFRAME';
    if (isIframe) {
      return;
    }

    setPlaybackRate(rate);
    videoElement.playbackRate = rate;
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleVideoError = (e) => {
    console.error('Video error:', e);
    
    // Hide initial loading state on error
    setIsInitialLoading(false);
    
    // Check if it's a Google Drive URL and provide specific error message
    if (video?.videoUrl?.includes('drive.google.com')) {
      setVideoError('Google Drive video failed to load. Please ensure the video is publicly accessible or try a different video format.');
    } else {
      setVideoError('Failed to load video. Please try again.');
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);
    
    // Clear existing timeout
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    
    // Set new timeout to hide controls after 3 seconds of inactivity
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  const handleMouseEnterControls = () => {
    // Keep controls visible when hovering over them
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
  };

  const handleMouseLeaveControls = () => {
    // Hide controls after leaving if video is playing
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 1000);
    }
  };


  // Save video progress
  const saveVideoProgress = async () => {
    if (!video?._id || !videoRef.current) return;
    if (videoRef.current.tagName === 'IFRAME') return;

    if (!courseId || !chapterId) {
      console.warn('⚠️ Missing courseId or chapterId, cannot save progress');
      return;
    }

    try {
      const currentTime = videoRef.current.currentTime;
      const duration = videoRef.current.duration;

      if (!duration || isNaN(duration)) return;

      console.log('💾 Saving progress:', { 
        time: currentTime.toFixed(2), 
        duration: duration.toFixed(2),
        videoId: video._id,
        courseId,
        chapterId
      });
      
      await videoProgressService.updateVideoProgress(video._id, {
        currentTime,
        duration,
        courseId,
        chapterId
      });
      
      console.log('✅ Progress saved successfully');
    } catch (error) {
      console.error('❌ Save error:', error);
    }
  };

  if (!video || (!video.cloudinaryUrl && !video.videoUrl)) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-md w-full mx-4 p-6">
          <div className="text-center">
            <div className="text-lg text-gray-600 mb-4">Video not available</div>
            <button
              onClick={onClose}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (videoError) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-md w-full mx-4 p-6">
          <div className="text-center">
            <div className="text-lg text-red-600 mb-4">{videoError}</div>
            <div className="space-x-4">
              <button
                onClick={() => {
                  setVideoError(null);
                  if (videoRef.current) {
                    videoRef.current.load();
                  }
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Retry
              </button>
              <button
                onClick={onClose}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center z-50 select-none">
      <div 
        ref={playerContainerRef}
        className="bg-black w-full h-full flex items-center justify-center relative"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 text-white p-2 hover:text-gray-300 transition-colors"
          title="Close Video Player"
        >
          <X className="h-8 w-8" />
        </button>

        {/* Video Element Container */}
        <div 
          className="relative w-full select-none"
          onContextMenu={(e) => {
            e.preventDefault();
            return false;
          }}
          onDragStart={(e) => {
            e.preventDefault();
            return false;
          }}
          onMouseMove={handleMouseMove}
          onClick={(e) => {
            // Only handle click if it's not on controls or buttons
            if (e.target.tagName === 'VIDEO' || e.target.closest('.video-container')) {
              togglePlay();
            }
          }}
        >
          {(() => {
            const videoSource = getVideoSource();
            if (!videoSource) return null;

            if (videoSource.type === 'youtube' || videoSource.type === 'vimeo') {
              return (
                <iframe
                  ref={videoRef}
                  src={videoSource.src}
                  className="w-full h-full"
                  style={{ 
                    minHeight: '100vh',
                    aspectRatio: '16/9'
                  }}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  title={video.title}
                />
              );
            } else {
              return (
                <video
                  ref={videoRef}
                  className="video-container w-full h-full cursor-pointer"
                  style={{ 
                    minHeight: '100vh',
                    objectFit: 'contain' 
                  }}
                  onPlay={() => {
                    setIsPlaying(true);
                  }}
                  onPause={() => {
                    setIsPlaying(false);
                  }}
                  onWaiting={() => {}}
                  onCanPlay={() => {}}
                  onError={handleVideoError}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    return false;
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlay();
                  }}
                  controlsList="nodownload noremoteplayback"
                  disablePictureInPicture
                  playsInline
                  preload="auto"
                >
                  <source src={videoSource.src} type={videoSource.type} />
                  Your browser does not support the video tag.
                </video>
              );
            }
          })()}

          {/* Initial Loading State */}
          {isInitialLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black z-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-300 border-t-blue-600 mx-auto mb-4"></div>
                <div className="text-white text-lg font-medium mb-2">Loading Video...</div>
                <div className="text-gray-400 text-sm">Please wait while we prepare your content</div>
                {savedProgress !== null && (
                  <div className="text-green-400 text-sm mt-2">
                    {savedProgress.startTime > 0 
                      ? `Resuming from ${Math.floor(savedProgress.startTime)}s`
                      : 'Starting from beginning'}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Video Title - Overlay at top - Only show when not loading */}
          {!isInitialLoading && (
            <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black via-black/70 to-transparent p-6 pt-20 z-10">
              <h3 className="text-2xl font-bold text-white drop-shadow-lg">{video.title}</h3>
              {video.description && (
                <p className="text-base text-gray-200 mt-2 drop-shadow">{video.description}</p>
              )}
            </div>
          )}

          {/* Watermark - Visual protection - Only show when not loading */}
          {!isInitialLoading && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none opacity-5 text-5xl md:text-8xl text-white font-bold rotate-[-30deg] z-10 whitespace-nowrap">
              PROTECTED CONTENT
            </div>
          )}

          {/* Protection Notice - Only show when not loading */}
          
          {/* Click to Play Overlay - Only show when not playing and not in initial loading state */}
          {!isPlaying && !isInitialLoading && videoRef.current && videoRef.current.tagName === 'VIDEO' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-20 cursor-pointer" onClick={togglePlay}>
              <div className="bg-black/80 text-white p-8 rounded-full hover:bg-black/90 transition-colors">
                <Play className="h-16 w-16" />
              </div>
            </div>
          )}

          {/* Controls Overlay - Only show for direct video files, not YouTube/Vimeo, and not during initial loading */}
          {(() => {
            const videoSource = getVideoSource();
            if (videoSource && (videoSource.type === 'youtube' || videoSource.type === 'vimeo')) {
              return null; // YouTube/Vimeo have their own controls
            }
            
            // Don't show controls during initial loading
            if (isInitialLoading) {
              return null;
            }
            
            return (
              <div 
                className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-6 z-10 transition-opacity duration-300 ${
                  showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onMouseEnter={handleMouseEnterControls}
                onMouseLeave={handleMouseLeaveControls}
              >
            {/* Progress Bar */}
            <div 
              className="w-full h-2 bg-gray-700 rounded-full mb-4 cursor-pointer hover:h-3 transition-all"
              onClick={handleSeek}
            >
              <div 
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${(currentTime / duration) * 100}%` }}
              />
            </div>

            {/* Control Buttons */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={togglePlay}
                    disabled={isSeeking}
                    className={`text-white hover:text-blue-400 transition-colors p-2 hover:bg-white/10 rounded-full ${
                      isSeeking ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                    title={isSeeking ? "Loading..." : (isPlaying ? "Pause" : "Play")}
                  >
                    {isSeeking ? (
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    ) : isPlaying ? (
                      <Pause className="h-6 w-6" />
                    ) : (
                      <Play className="h-6 w-6" />
                    )}
                  </button>

                  <button
                    onClick={toggleMute}
                    className="text-white hover:text-blue-400 transition-colors p-2 hover:bg-white/10 rounded-full"
                    title={isMuted ? "Unmute" : "Mute"}
                  >
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </button>

                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-20 accent-blue-500"
                    title="Volume"
                  />

                  <span className="text-white text-sm font-mono">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-white text-sm">Speed:</span>
                    <select
                      value={playbackRate}
                      onChange={(e) => changePlaybackRate(parseFloat(e.target.value))}
                      className="bg-gray-800 text-white border border-gray-600 rounded-lg px-3 py-1.5 text-sm cursor-pointer hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                      title="Playback Speed"
                    >
                      <option value={0.5}>0.5x</option>
                      <option value={0.75}>0.75x</option>
                      <option value={1}>Normal</option>
                      <option value={1.25}>1.25x</option>
                      <option value={1.5}>1.5x</option>
                      <option value={2}>2x</option>
                    </select>
                  </div>

                  <button
                    onClick={toggleFullscreen}
                    className="text-white hover:text-blue-400 transition-colors p-2 hover:bg-white/10 rounded-full"
                    title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                  >
                    {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
