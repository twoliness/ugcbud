import { NextResponse } from 'next/server';
import { writeFileSync } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';

export async function POST(request) {
  try {
    const { image } = await request.json();
    
    if (!image || !image.startsWith('data:image/')) {
      return NextResponse.json(
        { error: 'Valid base64 image required' },
        { status: 400 }
      );
    }
    
    // Extract image data and extension
    const [header, base64Data] = image.split(',');
    const mimeType = header.match(/data:image\/(\w+)/)[1];
    const extension = mimeType === 'jpeg' ? 'jpg' : mimeType;
    
    // Generate unique filename
    const filename = `${randomUUID()}.${extension}`;
    
    // Create public/uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    try {
      const fs = await import('fs');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
    } catch (error) {
      // Directory might already exist, continue
    }
    
    // Save image file
    const filePath = join(uploadsDir, filename);
    const buffer = Buffer.from(base64Data, 'base64');
    writeFileSync(filePath, buffer);
    
    // Return local URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const imageUrl = `${baseUrl}/uploads/${filename}`;
    
    console.log('Image saved to:', filePath);
    console.log('Accessible at:', imageUrl);
    
    return NextResponse.json({
      success: true,
      imageUrl: imageUrl,
      filename: filename
    });
    
  } catch (error) {
    console.error('Image upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload image', details: error.message },
      { status: 500 }
    );
  }
}