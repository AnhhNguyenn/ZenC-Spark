'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Bell } from 'lucide-react';

interface NotificationSettingsProps {
  settings: {
    enableNotifications: boolean;
  };
  setSettings: any;
}

export function NotificationSettings({ settings, setSettings }: NotificationSettingsProps) {
  return (
    <Card className="rounded-2xl border border-slate-100 shadow-sm bg-white">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4 pt-6 px-6">
        <CardTitle className="text-base font-bold text-slate-800 flex items-center">
          <Bell className="w-5 h-5 mr-2 text-amber-600" />
          Thông báo
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 pt-6">
        <div className="flex items-center justify-between p-4 bg-slate-50/80 border border-slate-100/50 rounded-xl">
          <div>
            <p className="text-sm font-bold text-slate-800">Gửi thông báo Email</p>
            <p className="text-xs text-slate-500 mt-0.5">Tự động gửi email khi có bài thi mới hoặc kết quả.</p>
          </div>
          <Switch 
            checked={settings.enableNotifications} 
            onCheckedChange={v => setSettings({ ...settings, enableNotifications: v })} 
            className="data-[state=checked]:bg-purple-600" 
          />
        </div>
      </CardContent>
    </Card>
  );
}
