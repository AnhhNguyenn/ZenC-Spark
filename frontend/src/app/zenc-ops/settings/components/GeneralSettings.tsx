'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Globe } from 'lucide-react';

interface GeneralSettingsProps {
  settings: {
    siteName: string;
    siteDescription: string;
    adminEmail: string;
  };
  setSettings: any;
}

export function GeneralSettings({ settings, setSettings }: GeneralSettingsProps) {
  return (
    <Card className="rounded-2xl border border-slate-100 shadow-sm bg-white">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4 pt-6 px-6">
        <CardTitle className="text-base font-bold text-slate-800 flex items-center">
          <Globe className="w-5 h-5 mr-2 text-blue-600" />
          Thông tin chung
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        <div className="space-y-2">
          <Label className="font-semibold text-slate-700">Tên hệ thống</Label>
          <Input 
            className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
            value={settings.siteName} 
            onChange={e => setSettings({ ...settings, siteName: e.target.value })} 
          />
        </div>
        <div className="space-y-2">
          <Label className="font-semibold text-slate-700">Mô tả</Label>
          <Input 
            className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
            value={settings.siteDescription} 
            onChange={e => setSettings({ ...settings, siteDescription: e.target.value })} 
          />
        </div>
        <div className="space-y-2">
          <Label className="font-semibold text-slate-700">Email quản trị</Label>
          <Input 
            className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
            type="email" 
            value={settings.adminEmail} 
            onChange={e => setSettings({ ...settings, adminEmail: e.target.value })} 
          />
        </div>
      </CardContent>
    </Card>
  );
}
