'use client';

import { usePathname } from 'next/navigation';
import AppLayout from '@/components/app-layout';

export default function VideoCreationLayout({ children }) {
  const pathname = usePathname();

  const getStepFromPath = () => {
    if (pathname.includes('upload-photo')) return 1;
    if (pathname.includes('add-script')) return 2;
    if (pathname.includes('generate')) return 3;
    return 1;
  };

  const currentStep = getStepFromPath();

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'Upload Your Photo';
      case 2: return 'Add Your Script';
      case 3: return 'Generate Video';
      default: return 'Create Video';
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 1: return 'Upload a clear headshot to create your AI avatar';
      case 2: return 'Choose your presentation style and write your script';
      case 3: return 'Generate your professional demo video';
      default: return '';
    }
  };

  return (
    <AppLayout>

      {/* Main Content */}
      <div className="p-6">
        <div className="max-w-2xl mx-auto">
          {children}
        </div>
      </div>
    </AppLayout>
  );
}