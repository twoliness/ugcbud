import { useState, useRef } from 'react';
import { Play } from 'lucide-react';

export default function VideoThumbnail({ videoUrl, className, playIconSize = "w-12 h-12", onPlay }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const videoRef = useRef(null);

  const handleLoadedData = () => {
    const video = videoRef.current;
    if (video) {
      // Seek to a frame that's likely to have content
      video.currentTime = Math.min(0.5, video.duration * 0.1);
      setLoaded(true);
    }
  };

  const handleError = () => {
    setError(true);
  };

  return (
    <div className={`relative ${className}`}>
      {!error && (
        <video
          ref={videoRef}
          src={videoUrl}
          muted
          playsInline
          preload="metadata"
          onLoadedData={handleLoadedData}
          onError={handleError}
          className={`w-full h-full object-cover transition-opacity ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
      
      {(!loaded || error) && (
        <div className="absolute inset-0 w-full h-full bg-gray-800 flex items-center justify-center">
          {error ? (
            <Play className={`${playIconSize} text-gray-400`} />
          ) : (
            <div className="w-8 h-8 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
          )}
        </div>
      )}
      
      <button
        onClick={onPlay}
        className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 hover:bg-opacity-60 transition-all"
      >
        <Play className={`${playIconSize} text-white`} fill="white" />
      </button>
    </div>
  );
}