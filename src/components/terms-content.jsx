import { Card } from '@/components/ui/card';
import { FileText } from 'lucide-react';

export default function TermsContent() {
  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <FileText className="h-6 w-6" />
            <h1 className="text-2xl font-bold">Terms of Service</h1>
          </div>
          <p className="text-muted-foreground">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>

        {/* Image Rights and Usage */}
        <Card className="p-6 border border-border shadow-none">
          <h2 className="text-xl font-semibold mb-4">Image Rights and Usage</h2>
          <div className="space-y-4 text-sm">
            <h3 className="font-medium">1. Image Ownership Requirements</h3>
            <p>
              By uploading an image to UGCBuddie, you represent and warrant that:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>You are the owner of the image or have explicit permission to use it</li>
              <li>The image does not infringe on any third party's rights of privacy, publicity, or intellectual property</li>
              <li>You have the legal right to create AI-generated content using this image</li>
              <li>The image is not of a minor without proper parental consent</li>
            </ul>

            <h3 className="font-medium mt-6">2. Prohibited Content</h3>
            <p>You may not upload images containing:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Images of other people without their explicit consent</li>
              <li>Public figures, celebrities, or prominent individuals (unless you are that person)</li>
              <li>Copyrighted or trademarked material you don't own</li>
              <li>Images obtained without permission from social media, stock photo sites, or other sources</li>
            </ul>

            <h3 className="font-medium mt-6">3. Content Policy Compliance</h3>
            <p>
              UGCBuddie uses Google's Veo3 AI technology, which includes content safety measures. 
              Your images and generated content must comply with Google's content policies. 
              Content that violates these policies may be rejected or removed.
            </p>

            <h3 className="font-medium mt-6">4. User Responsibility</h3>
            <p>
              You are solely responsible for ensuring you have the rights to use any uploaded images. 
              UGCBuddie is not liable for any legal issues arising from unauthorized use of images, 
              including but not limited to privacy violations, publicity rights infringement, or copyright violations.
            </p>

            <h3 className="font-medium mt-6">5. Verification Process</h3>
            <p>
              By checking the "I confirm that this is my own image" checkbox, you are making a legally binding 
              statement about your rights to use the image. False statements may result in account termination 
              and potential legal action.
            </p>
          </div>
        </Card>

        {/* Platform Usage */}
        <Card className="p-6 border border-border shadow-none">
          <h2 className="text-xl font-semibold mb-4">Platform Usage</h2>
          <div className="space-y-4 text-sm">
            <h3 className="font-medium">1. Acceptable Use</h3>
            <p>
              UGCBuddie is designed for creating professional demo videos for legitimate business purposes. 
              You agree to use the platform responsibly and ethically.
            </p>

            <h3 className="font-medium mt-6">2. Generated Content</h3>
            <p>
              You retain ownership of content you generate using UGCBuddie, subject to your compliance with these terms. 
              You are responsible for how you use and distribute generated videos.
            </p>

            <h3 className="font-medium mt-6">3. Account Termination</h3>
            <p>
              We reserve the right to terminate accounts that violate these terms, upload unauthorized content, 
              or engage in harmful activities.
            </p>
          </div>
        </Card>

        {/* Contact */}
        <Card className="p-6 border border-border shadow-none">
          <h2 className="text-xl font-semibold mb-4">Contact</h2>
          <p className="text-sm">
            If you have questions about these terms or need to report unauthorized use of images, 
            please contact us at legal@ugcbuddie.com
          </p>
        </Card>
      </div>
    </div>
  );
}