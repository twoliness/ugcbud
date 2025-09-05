import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

export async function GET() {
  try {
    console.log('Testing local file storage...');
    
    // Test 1: Create a small test image (1x1 PNG in base64)
    const testImageBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
    const [header, base64Data] = testImageBase64.split(',');
    const buffer = Buffer.from(base64Data, 'base64');
    
    // Test 2: Save image locally
    const filename = `test-${Date.now()}.png`;
    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    
    if (!existsSync(uploadsDir)) {
      mkdirSync(uploadsDir, { recursive: true });
      console.log('✅ Created uploads directory');
    }
    
    const filePath = join(uploadsDir, filename);
    writeFileSync(filePath, buffer);
    console.log('✅ Image saved locally:', filePath);
    
    // Test 3: Generate public URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const publicUrl = `${baseUrl}/uploads/${filename}`;
    console.log('✅ Generated public URL:', publicUrl);
    
    return NextResponse.json({
      success: true,
      message: 'Local file storage test passed!',
      results: {
        filePath: filePath,
        publicUrl: publicUrl,
        note: 'For Kie.ai to access this image, you need to expose localhost via ngrok or deploy to a staging environment'
      }
    });
    
  } catch (error) {
    console.error('❌ Storage test failed:', error);
    return NextResponse.json({
      success: false,
      error: 'Storage test failed',
      details: error.message
    }, { status: 500 });
  }
}