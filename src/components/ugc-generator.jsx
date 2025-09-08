'use client';

import { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Upload, Play, Download, Loader2, Image as ImageIcon, Video, Settings, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { contentTypeTemplates, getContentTypeTemplate, getAllContentTypes } from '@/lib/prompt-templates';

export default function UGCGenerator() {
  const { 
    user, 
    subscription, 
    loading: subscriptionLoading, 
    canGenerateVideo, 
    getQualityModes, 
    getUsageText,
    getPlanName,
    incrementUsage 
  } = useSubscription();
  
  // Step navigation state
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;
  
  // Form data state
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [selectedContentType, setSelectedContentType] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [mode, setMode] = useState('fast');
  
  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [generatedVideo, setGeneratedVideo] = useState(null);

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Step navigation functions
  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleContentTypeSelect = (contentType) => {
    setSelectedContentType(contentType);
    const template = getContentTypeTemplate(contentType);
    if (template) {
      setCustomPrompt(template.prompt);
    }
  };

  // Validation functions
  const canProceedFromStep1 = () => {
    return image !== null;
  };

  const canProceedFromStep2 = () => {
    return selectedContentType && customPrompt.trim();
  };

  const generateVideo = async () => {
    if (!image || !customPrompt.trim()) {
      toast.error('Please upload your photo and provide script content');
      return;
    }

    if (!user) {
      toast.error('Please sign in to generate videos');
      return;
    }

    if (!canGenerateVideo()) {
      toast.error(`You've reached your monthly limit of ${subscription?.limits?.videosPerMonth || 0} videos. Upgrade your plan to generate more.`);
      return;
    }

    // Check if selected mode is available for user's plan
    const availableModes = getQualityModes();
    if (!availableModes.includes(mode)) {
      toast.error(`${mode} mode is not available in your current plan. Please upgrade or select a different mode.`);
      return;
    }

    setIsGenerating(true);
    setProgress(0);
    setGeneratedVideo(null);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 500);

      // Convert image to base64 for API
      const imageBase64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.readAsDataURL(image);
      });

      const response = await fetch('/api/generate-ugc', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: imageBase64,
          prompt: customPrompt,
          mode,
          contentType: selectedContentType,
        }),
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate video');
      }

      const data = await response.json();
      setGeneratedVideo(data);
      
      // Increment usage after successful generation
      await incrementUsage();
      
      toast.success('Video generated successfully!');

    } catch (error) {
      console.error('Generation error:', error);
      toast.error(`Failed to generate video: ${error.message}`);
    } finally {
      setIsGenerating(false);
      setProgress(0);
    }
  };

  const downloadVideo = () => {
    if (generatedVideo?.video_url) {
      const link = document.createElement('a');
      link.href = generatedVideo.video_url;
      link.download = `ugc-video-${Date.now()}.mp4`;
      link.click();
    }
  };

  // Step 1 Component: Photo Upload
  const renderStep1 = () => (
    <div className="space-y-6">
      <Card className="p-6 border border-border shadow-none">
        <div className="space-y-4">
          <Label htmlFor="image-upload">Your Headshot Photo</Label>
          <p className="text-sm text-muted-foreground">Upload a clear photo of yourself to create your personalized AI avatar</p>
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            {imagePreview ? (
              <div className="space-y-4">
                <img
                  src={imagePreview}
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
                    Clear headshot photo, JPG/PNG up to 10MB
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
    </div>
  );

  // Step 2 Component: Content Type Selection
  const renderStep2 = () => (
    <div className="space-y-6">
      <Button
        variant="outline"
        onClick={prevStep}
        className="mb-4"
      >
        ← Back to Photo Upload
      </Button>
      
      <Card className="p-6 border border-border shadow-none">
        <div className="space-y-4">
          <Label>Content Type</Label>
          <p className="text-sm text-muted-foreground">Choose what type of professional demo your AI avatar will present</p>
          <Select value={selectedContentType} onValueChange={handleContentTypeSelect}>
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
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Describe your business, product, or service that your AI avatar will present..."
              rows={6}
            />
            <p className="text-xs text-muted-foreground">
              Your AI avatar will present this information in a professional, branded video
            </p>
          </div>
        </div>
      </Card>
    </div>
  );

  // Step 3 Component: Generation Settings & Result
  const renderStep3 = () => (
    <div className="space-y-6">
      {!generatedVideo && (
        <Button
          variant="outline"
          onClick={prevStep}
          className="mb-4"
        >
          ← Back to Content Type
        </Button>
      )}
      
      {!generatedVideo && (
        <>
          <Card className="p-6 border border-border shadow-none">
            <div className="space-y-4">
              <Label>Quality Mode</Label>
              <p className="text-sm text-muted-foreground">Choose generation speed and quality level</p>
              <Select value={mode} onValueChange={setMode}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {getQualityModes().includes('fast') && (
                    <SelectItem value="fast">Fast ($0.95) - 2 minutes</SelectItem>
                  )}
                  {getQualityModes().includes('quality') && (
                    <SelectItem value="quality">Quality ($4.15) - 5 minutes</SelectItem>
                  )}
                  {getQualityModes().includes('premium') && (
                    <SelectItem value="premium">Premium ($6.95) - 8 minutes</SelectItem>
                  )}
                </SelectContent>
              </Select>
              {!user && (
                <p className="text-xs text-muted-foreground text-center">
                  Sign in to access all quality modes
                </p>
              )}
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

      {generatedVideo && (
        <Card className="p-6 border border-border shadow-none">
          <h3 className="text-lg font-semibold mb-4">Your Professional Demo Video</h3>
          <div className="space-y-4">
            <video
              src={generatedVideo.video_url}
              controls
              className="w-full rounded-lg"
              poster={imagePreview}
            >
              Your browser does not support the video tag.
            </video>
            
            <div className="flex justify-between items-center">
              <div className="text-sm text-muted-foreground">
                <p>Duration: {generatedVideo.duration}s</p>
                <p>Cost: ${generatedVideo.cost.toFixed(2)}</p>
                <p>Mode: {generatedVideo.mode}</p>
                <p className="text-green-600">✓ Professional AI avatar presentation</p>
              </div>
              <Button onClick={downloadVideo} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">
            Create personalized AI avatar videos showcasing your business in under 5 minutes
          </p>
        </div>

        {/* Step Title */}
        <div className="text-center mb-6">
          <h2 className="text-xl font-semibold">
            {currentStep === 1 && 'Step 1: Upload Your Photo'}
            {currentStep === 2 && 'Step 2: Select Content Type'}
            {currentStep === 3 && 'Step 3: Generate Professional Demo'}
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            {currentStep === 1 && 'Upload a clear headshot to create your AI avatar'}
            {currentStep === 2 && 'Choose your presentation style and write your script'}
            {currentStep === 3 && 'Generate your professional demo video'}
          </p>
        </div>

        {/* Step Content */}
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}

        {/* Next Button */}
        {!isGenerating && !generatedVideo && currentStep < totalSteps && (
          <div className="flex justify-end pt-6">
            <Button
              onClick={nextStep}
              disabled={
                (currentStep === 1 && !canProceedFromStep1()) ||
                (currentStep === 2 && !canProceedFromStep2())
              }
            >
              Next Step →
            </Button>
          </div>
        )}

        {/* Usage & Pricing Info */}
        <Card className="p-4 border border-border shadow-none">
          <div className="text-center space-y-2 text-sm">
            {user && subscription && (
              <div className="mb-4 p-3 bg-muted rounded-lg">
                <div className="font-medium text-primary mb-1">
                  {getPlanName()} Plan
                </div>
                <div className="text-xs text-muted-foreground">
                  {getUsageText()}
                </div>
                {!canGenerateVideo() && (
                  <div className="text-xs text-destructive mt-1">
                    Monthly limit reached. 
                    <a href="/pricing" className="underline ml-1">Upgrade plan</a>
                  </div>
                )}
              </div>
            )}
            <div className="flex justify-center space-x-8">
              <div>
                <span className="font-medium">Fast Mode:</span> $0.95
              </div>
              <div>
                <span className="font-medium">Quality Mode:</span> $4.15
              </div>
            </div>
            <p className="text-muted-foreground text-xs">
              95% cheaper than traditional video production
            </p>
            {!user && (
              <p className="text-xs text-center mt-2">
                <a href="/auth" className="text-primary underline">Sign in</a> to track usage and access all features
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}