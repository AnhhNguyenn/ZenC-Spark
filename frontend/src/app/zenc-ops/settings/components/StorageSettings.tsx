'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Database } from 'lucide-react';

interface StorageSettingsProps {
  settings: {
    maxUploadSize: number;
  };
  setSettings: any;
}

export function StorageSettings({ settings, setSettings }: StorageSettingsProps) {
  return (
    <Card className="rounded-2xl border border-slate-100 shadow-sm bg-white">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4 pt-6 px-6">
        <CardTitle className="text-base font-bold text-slate-800 flex items-center">
          <Database className="w-5 h-5 mr-2 text-emerald-600" />
          Lưu trữ
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        <div className="space-y-2">
          <Label className="font-semibold text-slate-700">Giới hạn upload (MB)</Label>
          <Input 
            className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
            type="number" 
            min={1} 
            value={settings.maxUploadSize} 
            onChange={e => setSettings({ ...settings, maxUploadSize: parseInt(e.target.value) || 10 })} 
          />
          <p className="text-xs text-slate-400">Dung lượng tối đa cho mỗi file tải lên.</p>
        </div>
      </CardContent>
    </Card>
  );
}
