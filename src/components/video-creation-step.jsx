'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Play, Download, Loader2, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { contentTypeTemplates, getContentTypeTemplate } from '@/lib/prompt-templates';

export default function VideoCreationStep({ step }) {
  const router = useRouter();
  
  // Get data from sessionStorage to persist across steps
  const getStoredData = () => {
    if (typeof window === 'undefined') return {};
    // Only persist data within the same session, clear when starting fresh
    return JSON.parse(sessionStorage.getItem('videoCreationData') || '{}');
  };

  const [data, setData] = useState({
    image: null,
    imagePreview: '',
    selectedContentType: '',
    customPrompt: '',
    mode: 'fast',
    generatedVideo: null,
    imageOwnershipConfirmed: false,
    ...getStoredData()
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  // Save data to sessionStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('videoCreationData', JSON.stringify(data));
    }
  }, [data]);

  const updateData = (updates) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64Result = e.target.result;
        updateData({ 
          image: base64Result, // Store base64 instead of File object
          imagePreview: base64Result 
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleContentTypeSelect = (contentType) => {
    updateData({ selectedContentType: contentType });
    const template = getContentTypeTemplate(contentType);
    if (template) {
      updateData({ customPrompt: template.prompt });
    }
  };

  const canProceedFromStep1 = () => {
    return data.image && typeof data.image === 'string' && data.image.startsWith('data:image/') && data.imageOwnershipConfirmed;
  };

  const canProceedFromStep2 = () => {
    return data.selectedContentType && data.customPrompt.trim();
  };

  const nextStep = () => {
    const stepMap = {
      'upload-photo': '/create-video/add-script',
      'add-script': '/create-video/generate'
    };
    const nextUrl = stepMap[step];
    if (nextUrl) {
      router.push(nextUrl);
    }
  };

  const prevStep = () => {
    const stepMap = {
      'add-script': '/create-video/upload-photo',
      'generate': '/create-video/add-script'
    };
    const prevUrl = stepMap[step];
    if (prevUrl) {
      router.push(prevUrl);
    }
  };

  const generateVideo = async () => {
    if (!data.image || !data.customPrompt.trim()) {
      toast.error('Please upload your photo and provide script content');
      return;
    }

    // Start generation and immediately redirect to dashboard
    toast.success('Video generation started! Check your dashboard for progress.');
    
    // Store generation data in localStorage for dashboard to track
    const generationData = {
      id: Date.now().toString(),
      title: data.selectedContentType || 'Untitled Video',
      status: 'generating',
      startTime: Date.now(),
      image: data.imagePreview,
      prompt: data.customPrompt,
      mode: data.mode,
      contentType: data.selectedContentType
    };
    
    localStorage.setItem('currentGeneration', JSON.stringify(generationData));

    // Start generation in background
    const imageBase64 = data.image;
    
    fetch('/api/generate-ugc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: imageBase64,
        prompt: data.customPrompt,
        mode: data.mode,
        contentType: data.selectedContentType,
      }),
    }).then(async (response) => {
      if (response.ok) {
        const videoData = await response.json();
        // Update generation status
        const updatedData = {
          ...generationData,
          status: 'completed',
          videoData,
          completedTime: Date.now()
        };
        localStorage.setItem('currentGeneration', JSON.stringify(updatedData));
      } else {
        const errorData = await response.json();
        const updatedData = {
          ...generationData,
          status: 'failed',
          error: errorData.error || 'Failed to generate video',
          completedTime: Date.now()
        };
        localStorage.setItem('currentGeneration', JSON.stringify(updatedData));
      }
    }).catch((error) => {
      const updatedData = {
        ...generationData,
        status: 'failed',
        error: error.message,
        completedTime: Date.now()
      };
      localStorage.setItem('currentGeneration', JSON.stringify(updatedData));
    });

    // Clear session data and redirect to dashboard
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('videoCreationData');
    }
    router.push('/dashboard');
  };

  const downloadVideo = () => {
    if (data.generatedVideo?.video_url) {
      const link = document.createElement('a');
      link.href = data.generatedVideo.video_url;
      link.download = `ugc-video-${Date.now()}.mp4`;
      link.click();
    }
  };

  const startOver = () => {
    // Clear session storage and redirect to first step
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('videoCreationData');
    }
    router.push('/create-video/upload-photo');
  };

  // Clear data when starting upload-photo step fresh
  useEffect(() => {
    if (step === 'upload-photo' && typeof window !== 'undefined') {
      const hasExistingData = sessionStorage.getItem('videoCreationData');
      if (!hasExistingData) {
        // If no existing data, make sure we start fresh
        setData({
          image: null,
          imagePreview: '',
          selectedContentType: '',
          customPrompt: '',
          mode: 'fast',
          generatedVideo: null,
          imageOwnershipConfirmed: false,
        });
      }
    }
  }, [step]);

  // Step 1: Upload Photo
  if (step === 'upload-photo') {
    return (
      <div className="space-y-6">
        <Card className="p-6 border border-border shadow-none">
          <div className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              {data.imagePreview ? (
                <div className="space-y-4">
                  <img
                    src={data.imagePreview}
                    alt="Preview"
                    className="max-w-full max-h-48 mx-auto rounded-lg"
                  />
                  <Button
                    variant="outline"
                    onClick={() => document.getElementById('image-upload').click()}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Change Image
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <ImageIcon className="w-12 h-12 mx-auto text-muted-foreground" />
                  <div>
                    <Button
                      variant="outline"
                      onClick={() => document.getElementById('image-upload').click()}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Image
                    </Button>
                    <p className="text-sm text-muted-foreground mt-2">
                      JPG/PNG up to 10MB
                    </p>
                  </div>
                </div>
              )}
            </div>
            <Input
              id="image-upload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        </Card>

        {/* Image Ownership Verification */}
        {data.imagePreview && (
          <Card className="p-4 border border-border shadow-none">
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="ownership-confirm"
                checked={data.imageOwnershipConfirmed}
                onChange={(e) => updateData({ imageOwnershipConfirmed: e.target.checked })}
                className="mt-1"
              />
              <div className="flex-1">
                <label htmlFor="ownership-confirm" className="text-sm font-medium cursor-pointer">
                  I confirm that this is my own image and I have the right to use it
                </label>
                <p className="text-xs text-muted-foreground mt-1">
                  By checking this box, you confirm that you own this image or have permission to use it for AI video generation. 
                  Using images of other people without permission may violate their privacy rights and our{' '}
                  <a href="/terms" target="_blank" className="underline hover:text-foreground">
                    terms of service
                  </a>.
                </p>
              </div>
            </div>
          </Card>
        )}

        {canProceedFromStep1() && (
          <div className="flex justify-end">
            <Button onClick={nextStep}>
              Next Step →
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Step 2: Add Script
  if (step === 'add-script') {
    return (
      <div className="space-y-6">
        <Button variant="outline" onClick={prevStep} className="mb-4">
          ← Back to Photo Upload
        </Button>
        
        <Card className="p-6 border border-border shadow-none">
          <div className="space-y-4">
            <Label>Content Type</Label>
            <Select value={data.selectedContentType} onValueChange={handleContentTypeSelect}>
              <SelectTrigger>
                <SelectValue placeholder="Select content type" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(contentTypeTemplates).map(([key, template]) => (
                  <SelectItem key={key} value={key}>
                    {template.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="space-y-2">
              <Label htmlFor="custom-prompt">Script Content</Label>
              <Textarea
                id="custom-prompt"
                value={data.customPrompt}
                onChange={(e) => updateData({ customPrompt: e.target.value })}
                placeholder="Describe your business, product, or service that your AI avatar will present..."
                rows={6}
              />
            </div>
          </div>
        </Card>

        {canProceedFromStep2() && (
          <div className="flex justify-end">
            <Button onClick={nextStep}>
              Next Step →
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Step 3: Generate
  if (step === 'generate') {
    return (
      <div className="space-y-6">
        {!data.generatedVideo && (
          <Button variant="outline" onClick={prevStep} className="mb-4">
            ← Back to Add Script
          </Button>
        )}
        
        {!data.generatedVideo && (
          <>
            <Card className="p-6 border border-border shadow-none">
              <div className="space-y-4">
                <Label>Quality Mode</Label>
                <Select value={data.mode} onValueChange={(value) => updateData({ mode: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fast">Fast ($0.40) - 2 minutes (8s video)</SelectItem>
                    <SelectItem value="quality">Quality ($2.00) - 5 minutes (8s video)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </Card>

            <Button
              onClick={generateVideo}
              disabled={isGenerating}
              className="w-full h-12"
              size="lg"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Your AI Avatar Demo...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Generate Professional Demo
                </>
              )}
            </Button>

            {isGenerating && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} className="w-full" />
              </div>
            )}
          </>
        )}

        {data.generatedVideo && (
          <Card className="p-6 border border-border shadow-none">
            <h3 className="text-lg font-semibold mb-4">Your Professional Demo Video</h3>
            <div className="space-y-4">
              <video
                src={data.generatedVideo.video_url}
                controls
                className="w-full rounded-lg"
                poster={data.imagePreview}
              >
                Your browser does not support the video tag.
              </video>
              
              <div className="flex justify-between items-center">
                <div className="text-sm text-muted-foreground">
                  <p>Duration: {data.generatedVideo.duration}s</p>
                  <p>Cost: ${data.generatedVideo.cost.toFixed(2)}</p>
                  <p>Mode: {data.generatedVideo.mode}</p>
                  <p className="text-green-600">✓ Professional AI avatar presentation (60 seconds)</p>
                </div>
                <div className="flex space-x-2">
                  <Button onClick={downloadVideo} variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  <Button onClick={startOver} variant="outline">
                    Create Another
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Pricing Info */}
        <Card className="p-4 border border-border shadow-none">
          <div className="text-center space-y-2 text-sm">
            <div className="flex justify-center space-x-8">
              <div>
                <span className="font-medium">Fast Mode:</span> $0.40
              </div>
              <div>
                <span className="font-medium">Quality Mode:</span> $2.00
              </div>
            </div>
            <p className="text-muted-foreground text-xs">
              95% cheaper than traditional video production
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return <div>Invalid step</div>;
}