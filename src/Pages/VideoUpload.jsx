import React, { useState } from "react";
import { toast } from 'react-toastify';

export default function MediaUpload() {
    const [videoUrl, setVideoUrl] = useState("");
    const [status, setStatus] = useState("");
    const [isUploading, setIsUploading] = useState(false);

    const handleUrlChange = (e) => {
        const url = e.target.value;
        setVideoUrl(url);
        setStatus("");

        if (url) {
            // Basic URL validation
            try {
                new URL(url);
                setStatus("✅ Valid URL format");
            } catch (error) {
                setStatus("❌ Please enter a valid URL");
            }
        }
    };

  const handleSubmit = () => {
    if (!videoUrl.trim()) return toast.error("Please enter a video URL!");

    setIsUploading(true);
    setStatus("Processing URL...");

    // For now, just show success message
    // In a real implementation, this would call an API to save the URL
    setTimeout(() => {
        setIsUploading(false);
        setStatus("✅ Video URL saved successfully!");
    }, 1000);
};


    const resetForm = () => {
        setVideoUrl("");
        setStatus("");
        setIsUploading(false);
    };

    const renderPreview = () => {
        if (!videoUrl.trim()) return null;

        // Check if it's a YouTube URL
        if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
            const videoId = videoUrl.includes('youtu.be') 
                ? videoUrl.split('youtu.be/')[1]?.split('?')[0]
                : videoUrl.split('v=')[1]?.split('&')[0];
            
            if (videoId) {
                return (
                    <iframe
                        width="100%"
                        height="315"
                        src={`https://www.youtube.com/embed/${videoId}`}
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="rounded-md shadow-sm"
                    ></iframe>
                );
            }
        }

        // Check if it's a Vimeo URL
        if (videoUrl.includes('vimeo.com')) {
            const videoId = videoUrl.split('vimeo.com/')[1]?.split('?')[0];
            if (videoId) {
                return (
                    <iframe
                        src={`https://player.vimeo.com/video/${videoId}`}
                        width="100%"
                        height="315"
                        frameBorder="0"
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                        className="rounded-md shadow-sm"
                    ></iframe>
                );
            }
        }

        // For direct video URLs
        if (videoUrl.match(/\.(mp4|webm|ogg|avi|mov)$/i)) {
            return (
                <video controls className="w-full rounded-md shadow-sm" style={{ maxHeight: '400px' }}>
                    <source src={videoUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
            );
        }

        return <p className="text-gray-500">Preview not available for this URL type.</p>;
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="bg-white shadow-lg rounded-lg p-6 w-full max-w-2xl">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
                    🎥 Add Video URL
                </h2>

                <div className="space-y-4">
                    {/* URL Input */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Video URL
                        </label>
                        <input
                            type="url"
                            value={videoUrl}
                            onChange={handleUrlChange}
                            disabled={isUploading}
                            placeholder="https://example.com/video.mp4 or YouTube/Vimeo URL"
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Enter a direct video URL (MP4, WebM, etc.) or YouTube/Vimeo URL
                        </p>
                    </div>

                    {/* Submit Button */}
                    <button
                        onClick={handleSubmit}
                        disabled={!videoUrl.trim() || isUploading}
                        className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                    >
                        {isUploading ? "Processing..." : "Add Video"}
                    </button>

                    {/* Reset Button */}
                    {(videoUrl || status) && (
                        <button
                            onClick={resetForm}
                            disabled={isUploading}
                            className="w-full bg-gray-600 text-white py-2 px-4 rounded-md font-medium hover:bg-gray-700 disabled:bg-gray-400 transition-colors"
                        >
                            Reset
                        </button>
                    )}

                    {/* Status */}
                    {status && (
                        <div className={`p-3 rounded-md text-sm ${
                            status.includes('Error') || status.includes('❌')
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : status.includes('✅')
                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}>
                            {status}
                        </div>
                    )}

                    {/* Video Preview */}
                    {videoUrl && (
                        <div className="mt-6">
                            <h3 className="text-lg font-semibold mb-3 text-gray-800">
                                Video Preview
                            </h3>
                            {renderPreview()}
                            <p className="text-sm text-gray-600 mt-2">
                                URL: <code className="bg-gray-100 px-1 rounded text-xs">{videoUrl}</code>
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
