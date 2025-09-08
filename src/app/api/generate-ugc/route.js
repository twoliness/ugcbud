import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { createClient } from '@supabase/supabase-js';

const KIE_API_KEY = '7543dae782fd610a75346382216b7ed9';
const KIE_BASE_URL = 'https://api.kie.ai/api/v1';

// Initialize Supabase client - use production from .env
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Helper function to download and save video to Supabase storage
async function saveVideoToStorage(videoUrl, originalFilename = null) {
  try {
    console.log('Downloading and saving video to storage...');
    console.log('Video URL:', videoUrl);
    
    // Download the video
    const videoResponse = await fetch(videoUrl);
    if (!videoResponse.ok) {
      throw new Error(`Failed to download video: ${videoResponse.status}`);
    }
    
    const videoBuffer = await videoResponse.arrayBuffer();
    console.log(`✅ Video downloaded, size: ${videoBuffer.byteLength} bytes`);
    
    // Generate unique filename in videos/test folder
    const filename = `test/${originalFilename || randomUUID()}.mp4`;
    
    // Upload to Supabase storage
    const { data, error } = await supabase.storage
      .from('videos')
      .upload(filename, videoBuffer, {
        contentType: 'video/mp4',
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Video upload error:', error);
      throw error;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('videos')
      .getPublicUrl(filename);
    
    console.log(`✅ Video uploaded to storage: ${filename}`);
    console.log(`✅ Video public URL: ${publicUrl}`);
    
    return { url: publicUrl, path: filename };
    
  } catch (error) {
    console.error('Failed to save video to storage:', error);
    return null;
  }
}

// Helper function to upload image to Supabase storage and return public URL
async function uploadImageToStorage(base64Image) {
  try {
    console.log('Uploading image to Supabase storage...');
    
    // Extract the base64 data without the data URL prefix
    const [header, base64Data] = base64Image.split(',');
    const mimeType = header.match(/data:image\/(\w+)/)[1];
    const extension = mimeType === 'jpeg' ? 'jpg' : mimeType;
    
    // Convert base64 to buffer
    const buffer = Buffer.from(base64Data, 'base64');
    
    // Generate unique filename in test folder
    const filename = `test/${randomUUID()}.${extension}`;
    
    // Upload to Supabase storage
    const { data, error } = await supabase.storage
      .from('images')
      .upload(filename, buffer, {
        contentType: `image/${mimeType}`,
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Supabase upload error:', error);
      throw error;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('images')
      .getPublicUrl(filename);
    
    console.log(`✅ Image uploaded to storage: ${filename}`);
    console.log(`✅ Public URL: ${publicUrl}`);
    
    return publicUrl;
    
  } catch (error) {
    console.error('Failed to upload image to storage:', error);
    return null;
  }
}

// Helper function to poll for video completion
async function pollVideoStatus(taskId, maxAttempts = 30, interval = 10000) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await fetch(`${KIE_BASE_URL}/veo/record-info?taskId=${taskId}`, {
        headers: {
          'Authorization': `Bearer ${KIE_API_KEY}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log(`Polling attempt ${attempt + 1}:`, data);
        
        // Check if the task is completed successfully
        if (data.code === 200 && data.data) {
          // Check for successful completion using successFlag
          if (data.data.successFlag === 1 && data.data.response && data.data.response.resultUrls) {
            console.log('Video generation completed successfully!');
            return {
              ...data.data,
              video_url: data.data.response.resultUrls[0], // Get the first result URL
              generation_time: (data.data.completeTime - data.data.createTime) / 1000 + 's'
            };
          } else if (data.data.successFlag === 3 || data.data.errorCode) {
            // Failed generation
            const errorMsg = data.data.errorMessage || 'Video generation failed';
            throw new Error(errorMsg);
          } else {
            // Still processing (successFlag === 0 or other values)
            console.log('Video still processing... successFlag:', data.data.successFlag);
          }
        }
      }

      // Wait before next poll
      await new Promise(resolve => setTimeout(resolve, interval));
    } catch (error) {
      console.error(`Polling attempt ${attempt + 1} failed:`, error);
    }
  }
  
  throw new Error('Video generation timed out');
}

export async function POST(request) {
  try {
    const { image, prompt, mode = 'fast', contentType = 'welcome_message' } = await request.json();

    if (!image || !prompt) {
      return NextResponse.json(
        { error: 'Image and prompt are required' },
        { status: 400 }
      );
    }

    console.log('Starting UGC generation workflow...');
    console.log('Mode:', mode, 'Content Type:', contentType);

    // Generate video using Kie.ai Veo3 API
    console.log('Generating video with Veo3...');
    
    // Prepare request body - Kie.ai expects actual URLs, not base64 data
    const requestBody = {
      prompt: `Create a professional business demo video: ${prompt}. Show a person presenting their business, product, or service in a professional, engaging manner. Professional presentation style, clear communication, business-appropriate setting.`,
      model: mode === 'quality' ? 'veo3' : 'veo3_fast', // Default to veo3_fast for cost optimization (80 vs 400 credits)
      aspectRatio: '16:9',
      enableFallback: true, // Enable fallback to handle content policy issues
    };
    
    // Handle image input
    console.log('Processing image input. Image provided:', !!image);
    console.log('Image type:', image ? (image.startsWith('data:image/') ? 'base64' : 'url') : 'none');
    
    if (image && !image.startsWith('data:image/')) {
      // If it's already a URL, use it directly
      requestBody.imageUrls = [image];
      console.log('Using existing image URL:', image);
    } else if (image && image.startsWith('data:image/')) {
      console.log('Base64 image detected - uploading to storage...');
      console.log('Base64 length:', image.length, 'chars');
      
      // Upload base64 image to Supabase storage and get public URL
      const storageImageUrl = await uploadImageToStorage(image);
      
      if (storageImageUrl) {
        requestBody.imageUrls = [storageImageUrl];
        console.log('✅ Successfully added image URL to request:', storageImageUrl);
      } else {
        console.log('❌ Failed to upload image to storage - generating text-only video');
        // Enhance the prompt to be more descriptive since we can't use the image
        requestBody.prompt = `Create a professional business testimonial video: ${prompt}. Show a person enthusiastically presenting their business, product, or service. Professional setting, clear communication, engaging presentation style, business-appropriate attire and environment.`;
      }
    } else {
      console.log('No image provided - generating text-only video');
    }
    
    console.log('Request body:', JSON.stringify(requestBody, null, 2));
    
    const videoResponse = await fetch(`${KIE_BASE_URL}/veo/generate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${KIE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const videoData = await videoResponse.json();
    console.log('Video generation response:', JSON.stringify(videoData, null, 2));

    // Check if the request was successful based on Kie.ai response format
    if (videoData.code !== 200) {
      console.error('Video generation failed:', videoData);
      throw new Error(`Video generation failed: ${videoData.msg || 'Unknown error'}`);
    }

    // Extract task ID from the response data
    const taskId = videoData.data?.taskId || videoData.data?.task_id;
    
    if (!taskId) {
      console.error('No task ID found in response. Response data:', videoData);
      throw new Error('No task ID returned from video generation');
    }
    
    console.log('Video generation started, task ID:', taskId);

    // Poll for completion
    console.log('Polling for video completion...');
    const completedVideo = await pollVideoStatus(taskId);
    
    console.log('Video generation completed successfully');

    // Get 1080p video URL if needed
    let finalVideoUrl = completedVideo.video_url;
    
    if (taskId) {
      try {
        const hqResponse = await fetch(`${KIE_BASE_URL}/veo/get-1080p-video?taskId=${taskId}`, {
          headers: {
            'Authorization': `Bearer ${KIE_API_KEY}`,
          },
        });
        
        if (hqResponse.ok) {
          const hqData = await hqResponse.json();
          if (hqData.code === 200 && hqData.data?.video_url) {
            finalVideoUrl = hqData.data.video_url;
            console.log('Got 1080p video URL');
          }
        }
      } catch (error) {
        console.warn('Could not get 1080p video, using standard quality:', error.message);
      }
    }

    // Save video to persistent storage
    console.log('Saving video to persistent storage...');
    const videoResult = await saveVideoToStorage(finalVideoUrl, taskId);
    
    // Prepare persistent URLs
    const persistentUrls = {
      video: videoResult ? videoResult.url : null,
      video_path: videoResult ? videoResult.path : null,
      original_video: finalVideoUrl // Keep original Kie.ai URL as backup
    };

    // Calculate costs based on mode (Kie.ai pricing: $0.005 per credit)
    const creditsUsed = mode === 'quality' ? 400 : 80; // veo3 = 400 credits, veo3_fast = 80 credits
    const costPerVideo = creditsUsed * 0.005; // $0.40 for fast, $2.00 for quality
    
    return NextResponse.json({
      success: true,
      video_url: videoResult ? videoResult.url : finalVideoUrl, // Use persistent URL if available
      task_id: taskId,
      duration: 8,
      cost: costPerVideo,
      credits_used: creditsUsed,
      mode: mode,
      contentType,
      prompt_used: prompt,
      generation_time: completedVideo.generation_time || 'N/A',
      persistent_urls: persistentUrls,
    });

  } catch (error) {
    console.error('UGC Generation Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate UGC video', details: error.message },
      { status: 500 }
    );
  }
}