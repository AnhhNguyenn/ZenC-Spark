'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Shield } from 'lucide-react';

interface SecuritySettingsProps {
  settings: {
    allowRegistration: boolean;
    maintenanceMode: boolean;
    sessionTimeout: number;
  };
  setSettings: any;
}

export function SecuritySettings({ settings, setSettings }: SecuritySettingsProps) {
  return (
    <Card className="rounded-2xl border border-slate-100 shadow-sm bg-white">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4 pt-6 px-6">
        <CardTitle className="text-base font-bold text-slate-800 flex items-center">
          <Shield className="w-5 h-5 mr-2 text-purple-600" />
          Bảo mật & Truy cập
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 pt-6">
        <div className="flex items-center justify-between p-4 bg-slate-50/80 border border-slate-100/50 rounded-xl">
          <div>
            <p className="text-sm font-bold text-slate-800">Cho phép đăng ký</p>
            <p className="text-xs text-slate-500 mt-0.5">Người dùng mới có thể tự đăng ký tài khoản.</p>
          </div>
          <Switch 
            checked={settings.allowRegistration} 
            onCheckedChange={v => setSettings({ ...settings, allowRegistration: v })} 
            className="data-[state=checked]:bg-purple-600" 
          />
        </div>
        <div className="flex items-center justify-between p-4 bg-slate-50/80 border border-slate-100/50 rounded-xl">
          <div>
            <p className="text-sm font-bold text-slate-800">Chế độ bảo trì</p>
            <p className="text-xs text-slate-500 mt-0.5">Tạm dừng hệ thống, chỉ Admin truy cập được.</p>
          </div>
          <Switch 
            checked={settings.maintenanceMode} 
            onCheckedChange={v => setSettings({ ...settings, maintenanceMode: v })} 
            className="data-[state=checked]:bg-red-500" 
          />
        </div>
        <div className="space-y-2">
          <Label className="font-semibold text-slate-700">Hết phiên sau (phút)</Label>
          <Input 
            className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
            type="number" 
            min={5} 
            value={settings.sessionTimeout} 
            onChange={e => setSettings({ ...settings, sessionTimeout: parseInt(e.target.value) || 60 })} 
          />
        </div>
      </CardContent>
    </Card>
  );
}
