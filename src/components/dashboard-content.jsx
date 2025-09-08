'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Video, Play, Settings, Clock, DollarSign, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Progress } from '@/components/ui/progress';
import VideoThumbnail from '@/components/video-thumbnail';

export default function DashboardContent() {
  const [currentGeneration, setCurrentGeneration] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [completedVideos, setCompletedVideos] = useState([]);

  useEffect(() => {
    // Load completed videos from localStorage
    const loadCompletedVideos = () => {
      const stored = localStorage.getItem('completedVideos');
      if (stored) {
        setCompletedVideos(JSON.parse(stored));
      }
    };

    // Check for ongoing generation
    const checkGeneration = () => {
      const stored = localStorage.getItem('currentGeneration');
      if (stored) {
        const data = JSON.parse(stored);
        setCurrentGeneration(data);
      }
    };

    loadCompletedVideos();
    checkGeneration();
    
    // Poll for updates every 1 second for smoother progress
    const interval = setInterval(() => {
      const stored = localStorage.getItem('currentGeneration');
      if (stored) {
        const data = JSON.parse(stored);
        const previousStatus = currentGeneration?.status;
        setCurrentGeneration(data);
        
        // Update elapsed time if generating
        if (data.status === 'generating') {
          const elapsed = Math.round((Date.now() - data.startTime) / 1000);
          setElapsedTime(elapsed);
        }
        
        // If just completed, move to completed videos
        if (previousStatus === 'generating' && data.status === 'completed') {
          const completedVideo = {
            id: data.id,
            title: data.title,
            prompt: data.prompt,
            image: data.image,
            videoData: data.videoData,
            contentType: data.contentType,
            mode: data.mode,
            completedTime: data.completedTime,
            dateAdded: new Date(data.completedTime).toLocaleDateString()
          };
          
          // Add to completed videos
          const existingVideos = JSON.parse(localStorage.getItem('completedVideos') || '[]');
          const updatedVideos = [completedVideo, ...existingVideos];
          localStorage.setItem('completedVideos', JSON.stringify(updatedVideos));
          setCompletedVideos(updatedVideos);
        }
        
        // Stop polling if completed or failed
        if (data.status !== 'generating') {
          clearInterval(interval);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [currentGeneration?.status]);

  const downloadVideo = (videoUrl) => {
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = `ugc-video-${Date.now()}.mp4`;
    link.click();
  };

  const clearGeneration = () => {
    localStorage.removeItem('currentGeneration');
    setCurrentGeneration(null);
  };

  const playVideoModal = (videoUrl) => {
    // Create video element to play the video
    const video = document.createElement('video');
    video.src = videoUrl;
    video.controls = true;
    video.style.width = '100%';
    video.style.maxWidth = '800px';
    video.style.height = 'auto';
    
    // Create modal-like overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    `;
    
    // Close on overlay click
    overlay.onclick = (e) => {
      if (e.target === overlay) {
        document.body.removeChild(overlay);
      }
    };
    
    overlay.appendChild(video);
    document.body.appendChild(overlay);
    video.play();
  };
  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Welcome Section */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">Welcome to UGCBuddie</h1>
          <p className="text-muted-foreground">
            Create professional demo videos with AI
          </p>
        </div>

        {/* Video Generation Progress */}
        {currentGeneration && (
          <Card className="p-6 border border-border shadow-none">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Video Generation</h2>
                {currentGeneration.status === 'completed' && (
                  <Button onClick={clearGeneration} variant="outline" size="sm">
                    Clear
                  </Button>
                )}
              </div>
              
              <div className="flex items-center space-x-4">
                {currentGeneration.status === 'completed' ? (
                  <VideoThumbnail
                    videoUrl={currentGeneration.videoData?.video_url}
                    className="w-24 h-24 rounded-lg overflow-hidden"
                    playIconSize="w-8 h-8"
                    onPlay={() => playVideoModal(currentGeneration.videoData?.video_url)}
                  />
                ) : (
                  <img
                    src={currentGeneration.image}
                    alt="Video thumbnail"
                    className="w-24 h-24 rounded-lg object-cover"
                  />
                )}
                <div className="flex-1">
                  <h3 className="font-semibold">{currentGeneration.title}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {currentGeneration.prompt?.substring(0, 100)}...
                  </p>
                  
                  {currentGeneration.status === 'generating' && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Generating video...</span>
                        <span>{elapsedTime}s</span>
                      </div>
                      <Progress value={Math.min((elapsedTime / 120) * 100, 95)} className="w-full" />
                    </div>
                  )}
                  
                  {currentGeneration.status === 'completed' && (
                    <div className="flex items-center space-x-2">
                      <Button
                        onClick={() => downloadVideo(currentGeneration.videoData?.video_url)}
                        size="sm"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download Video
                      </Button>
                      <span className="text-sm text-green-600">✓ Complete</span>
                    </div>
                  )}
                  
                  {currentGeneration.status === 'failed' && (
                    <div className="text-sm text-red-600">
                      ✗ Failed: {currentGeneration.error}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Videos Section */}
        <Card className="p-6 border border-border shadow-none">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Your Videos</h2>
            
            {completedVideos.length === 0 ? (
              /* No videos state */
              <div className="text-center py-12">
                <Video className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">No videos created yet</p>
                <Link 
                  href="/create-video"
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      sessionStorage.removeItem('videoCreationData');
                    }
                  }}
                >
                  <Button>
                    <Play className="w-4 h-4 mr-2" />
                    Create Your First Video
                  </Button>
                </Link>
              </div>
            ) : (
              /* Videos grid */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completedVideos.map((video) => (
                  <Card key={video.id} className="p-4 border border-border shadow-none hover:shadow-md transition-shadow">
                    <div className="space-y-3">
                      {/* Video Preview */}
                      <VideoThumbnail
                        videoUrl={video.videoData?.video_url}
                        className="aspect-video bg-muted rounded-lg overflow-hidden"
                        playIconSize="w-12 h-12"
                        onPlay={() => playVideoModal(video.videoData?.video_url)}
                      />

                      {/* Video Info */}
                      <div className="space-y-2">
                        <h3 className="font-semibold text-sm">{video.title}</h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {video.prompt?.substring(0, 80)}...
                        </p>
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                          <span>{video.dateAdded}</span>
                          <span className="capitalize">{video.mode} mode</span>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex space-x-2 pt-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => downloadVideo(video.videoData?.video_url)}
                            className="flex-1 text-xs"
                          >
                            <Download className="w-3 h-3 mr-1" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}