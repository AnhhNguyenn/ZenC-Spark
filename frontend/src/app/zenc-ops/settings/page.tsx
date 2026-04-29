'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { toast } from 'sonner';
import { Save } from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, any>>({
    siteName: 'Hệ thống ôn thi trắc nghiệm',
    adminEmail: 'admin@example.com',
    phoneNumber: '0123456789',
    itemsPerPage: 10,
    mailHost: 'smtp.example.com',
    mailPort: 587,
    mailUser: 'no-reply@example.com',
    mailPass: '••••••••',
    maxLoginAttempts: 5,
    sessionTimeout: 60,
    autoBackup: true
  });
  const [saving, setSaving] = useState(false);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      const data = res.data;
      if (Array.isArray(data)) {
        const merged = { ...settings };
        data.forEach((item: any) => {
          merged[item.key] = item.value;
        });
        setSettings(merged);
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const promises = Object.entries(settings).map(([key, value]) => 
        api.patch(`/settings/${key}`, { value })
      );
      await Promise.all(promises);
      toast.success('Đã lưu cấu hình hệ thống');
    } catch {
      toast.error('Lỗi khi lưu cấu hình');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PermissionProtect 
      allowedPermissions={['ROLE_MANAGE']} 
      fallback={<div className="p-8 text-center text-red-500 font-semibold">Access Denied.</div>}
    >
      <div className="space-y-6 animate-in fade-in duration-500">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 uppercase">A8. Cài đặt hệ thống</h1>
          <p className="text-muted-foreground mt-1 text-sm">Quản lý cấu hình toàn diện cho nền tảng ZenC-Spark.</p>
        </div>

        <Card className="rounded-2xl border border-slate-100 bg-white shadow-sm">
          <CardContent className="p-6">
            <Tabs defaultValue="general" className="w-full">
              <TabsList className="grid grid-cols-4 w-[400px] bg-slate-100 rounded-xl p-1 mb-6">
                <TabsTrigger value="general" className="rounded-lg font-bold text-xs">Cấu hình chung</TabsTrigger>
                <TabsTrigger value="email" className="rounded-lg font-bold text-xs">Email</TabsTrigger>
                <TabsTrigger value="security" className="rounded-lg font-bold text-xs">Bảo mật</TabsTrigger>
                <TabsTrigger value="backup" className="rounded-lg font-bold text-xs">Sao lưu</TabsTrigger>
              </TabsList>

              <TabsContent value="general" className="space-y-4 max-w-md pt-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-600">Tên hệ thống</Label>
                  <Input 
                    className="h-10 rounded-xl border-slate-200 text-sm focus-visible:ring-purple-500" 
                    value={settings.siteName} 
                    onChange={e => setSettings({ ...settings, siteName: e.target.value })} 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-600">Email liên hệ admin</Label>
                  <Input 
                    className="h-10 rounded-xl border-slate-200 text-sm focus-visible:ring-purple-500" 
                    type="email"
                    value={settings.adminEmail} 
                    onChange={e => setSettings({ ...settings, adminEmail: e.target.value })} 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-600">Số điện thoại</Label>
                  <Input 
                    className="h-10 rounded-xl border-slate-200 text-sm focus-visible:ring-purple-500" 
                    value={settings.phoneNumber} 
                    onChange={e => setSettings({ ...settings, phoneNumber: e.target.value })} 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-600">Số lượng bài thi mỗi trang</Label>
                  <Input 
                    className="h-10 rounded-xl border-slate-200 text-sm focus-visible:ring-purple-500" 
                    type="number"
                    value={settings.itemsPerPage} 
                    onChange={e => setSettings({ ...settings, itemsPerPage: parseInt(e.target.value) || 10 })} 
                  />
                </div>
              </TabsContent>

              <TabsContent value="email" className="space-y-4 max-w-md pt-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-600">SMTP Host</Label>
                  <Input 
                    className="h-10 rounded-xl border-slate-200 text-sm focus-visible:ring-purple-500" 
                    value={settings.mailHost} 
                    onChange={e => setSettings({ ...settings, mailHost: e.target.value })} 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-600">SMTP Port</Label>
                  <Input 
                    className="h-10 rounded-xl border-slate-200 text-sm focus-visible:ring-purple-500" 
                    type="number"
                    value={settings.mailPort} 
                    onChange={e => setSettings({ ...settings, mailPort: parseInt(e.target.value) || 587 })} 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-600">SMTP Username</Label>
                  <Input 
                    className="h-10 rounded-xl border-slate-200 text-sm focus-visible:ring-purple-500" 
                    value={settings.mailUser} 
                    onChange={e => setSettings({ ...settings, mailUser: e.target.value })} 
                  />
                </div>
              </TabsContent>

              <TabsContent value="security" className="space-y-4 max-w-md pt-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-600">Số lần đăng nhập sai tối đa</Label>
                  <Input 
                    className="h-10 rounded-xl border-slate-200 text-sm focus-visible:ring-purple-500" 
                    type="number"
                    value={settings.maxLoginAttempts} 
                    onChange={e => setSettings({ ...settings, maxLoginAttempts: parseInt(e.target.value) || 5 })} 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-600">Hết hạn phiên đăng nhập (phút)</Label>
                  <Input 
                    className="h-10 rounded-xl border-slate-200 text-sm focus-visible:ring-purple-500" 
                    type="number"
                    value={settings.sessionTimeout} 
                    onChange={e => setSettings({ ...settings, sessionTimeout: parseInt(e.target.value) || 60 })} 
                  />
                </div>
              </TabsContent>

              <TabsContent value="backup" className="space-y-4 max-w-md pt-2">
                <div className="flex items-center justify-between p-4 bg-slate-50 border rounded-xl border-slate-100">
                  <div>
                    <Label className="text-sm font-bold text-slate-700 block">Tự động sao lưu dữ liệu</Label>
                    <span className="text-xs text-slate-500">Thực hiện sao lưu vào 00:00 hàng ngày.</span>
                  </div>
                  <Input 
                    type="checkbox"
                    className="w-4 h-4 text-purple-600"
                    checked={settings.autoBackup}
                    onChange={e => setSettings({ ...settings, autoBackup: e.target.checked })} 
                  />
                </div>
              </TabsContent>

              <div className="pt-6 border-t border-slate-100 mt-6 flex justify-start">
                <Button 
                  className="gap-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-md shadow-purple-600/20" 
                  onClick={handleSave} 
                  disabled={saving}
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Đang lưu...' : 'Lưu cấu hình'}
                </Button>
              </div>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </PermissionProtect>
  );
}