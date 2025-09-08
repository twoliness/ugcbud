import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Settings } from 'lucide-react';

export default function SettingsContent() {
  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Settings className="h-6 w-6" />
            <h1 className="text-2xl font-bold">Settings</h1>
          </div>
          <p className="text-muted-foreground">
            Manage your account settings and preferences
          </p>
        </div>

        {/* Settings Cards */}
        <Card className="p-6 border border-border shadow-none">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Account Information</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  disabled
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Your Name"
                />
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6 border border-border shadow-none">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Video Generation Settings</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Default Quality Mode</Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option value="fast">Fast ($0.40) - 2 minutes</option>
                  <option value="quality">Quality ($2.00) - 5 minutes</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Auto-save to Storage</Label>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="autosave" className="rounded" defaultChecked />
                  <label htmlFor="autosave" className="text-sm">
                    Automatically save generated videos to your storage
                  </label>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button>Save Changes</Button>
        </div>
      </div>
    </div>
  );
}