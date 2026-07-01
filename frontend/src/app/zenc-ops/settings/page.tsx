'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { toast } from 'sonner';
import { Save, Globe, Mail, ShieldCheck, Database, Settings as SettingsIcon } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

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
      toast.success('Đã lưu cấu hình hệ thống thành công!');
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
      <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Cài đặt hệ thống</h1>
            <p className="text-muted-foreground mt-1 font-medium">Cấu hình toàn diện cho nền tảng ZenC-Spark.</p>
          </div>
          <Button
            className="gap-2 h-12 px-8 bg-primary hover:bg-primary/90 text-white rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95"
            onClick={handleSave}
            disabled={saving}
          >
            <Save className="w-5 h-5" />
            {saving ? 'ĐANG LƯU...' : 'LƯU TẤT CẢ CẤU HÌNH'}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {/* General Settings Section */}
          <Card className="rounded-[2.5rem] border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden bg-white">
            <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-sm">
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Cấu hình chung</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">Thông tin cơ bản về website</p>
              </div>
            </div>
            <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Tên hệ thống</Label>
                <Input
                  className="h-12 rounded-xl border-slate-200 text-sm focus-visible:ring-primary font-bold text-slate-700"
                  value={settings.siteName}
                  onChange={e => setSettings({ ...settings, siteName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Email Admin</Label>
                <Input
                  className="h-12 rounded-xl border-slate-200 text-sm focus-visible:ring-primary font-bold text-slate-700"
                  type="email"
                  value={settings.adminEmail}
                  onChange={e => setSettings({ ...settings, adminEmail: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Số điện thoại liên hệ</Label>
                <Input
                  className="h-12 rounded-xl border-slate-200 text-sm focus-visible:ring-primary font-bold text-slate-700"
                  value={settings.phoneNumber}
                  onChange={e => setSettings({ ...settings, phoneNumber: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Số lượng mục mỗi trang</Label>
                <Input
                  className="h-12 rounded-xl border-slate-200 text-sm focus-visible:ring-primary font-bold text-slate-700"
                  type="number"
                  value={settings.itemsPerPage}
                  onChange={e => setSettings({ ...settings, itemsPerPage: parseInt(e.target.value) || 10 })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Email Settings Section */}
          <Card className="rounded-[2.5rem] border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden bg-white">
            <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 shadow-sm">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Cấu hình Email (SMTP)</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">Thiết lập gửi email thông báo</p>
              </div>
            </div>
            <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400">SMTP Host</Label>
                <Input
                  className="h-12 rounded-xl border-slate-200 text-sm focus-visible:ring-primary font-bold text-slate-700"
                  value={settings.mailHost}
                  onChange={e => setSettings({ ...settings, mailHost: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400">SMTP Port</Label>
                <Input
                  className="h-12 rounded-xl border-slate-200 text-sm focus-visible:ring-primary font-bold text-slate-700"
                  type="number"
                  value={settings.mailPort}
                  onChange={e => setSettings({ ...settings, mailPort: parseInt(e.target.value) || 587 })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400">SMTP Username</Label>
                <Input
                  className="h-12 rounded-xl border-slate-200 text-sm focus-visible:ring-primary font-bold text-slate-700"
                  value={settings.mailUser}
                  onChange={e => setSettings({ ...settings, mailUser: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400">SMTP Password</Label>
                <Input
                  className="h-12 rounded-xl border-slate-200 text-sm focus-visible:ring-primary font-bold text-slate-700"
                  type="password"
                  value={settings.mailPass}
                  onChange={e => setSettings({ ...settings, mailPass: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Security & Backup Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <Card className="rounded-[2.5rem] border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden bg-white">
                <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600 shadow-sm">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Bảo mật</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">Quản lý phiên & Đăng nhập</p>
                  </div>
                </div>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Số lần đăng nhập sai tối đa</Label>
                    <Input
                      className="h-12 rounded-xl border-slate-200 text-sm focus-visible:ring-primary font-bold text-slate-700"
                      type="number"
                      value={settings.maxLoginAttempts}
                      onChange={e => setSettings({ ...settings, maxLoginAttempts: parseInt(e.target.value) || 5 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Thời gian hết hạn phiên (phút)</Label>
                    <Input
                      className="h-12 rounded-xl border-slate-200 text-sm focus-visible:ring-primary font-bold text-slate-700"
                      type="number"
                      value={settings.sessionTimeout}
                      onChange={e => setSettings({ ...settings, sessionTimeout: parseInt(e.target.value) || 60 })}
                    />
                  </div>
                </CardContent>
             </Card>

             <Card className="rounded-[2.5rem] border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden bg-white">
                <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-sm">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Dữ liệu & Sao lưu</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">Bảo trì hệ thống tự động</p>
                  </div>
                </div>
                <CardContent className="p-8">
                  <div className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] border-2 border-white shadow-inner">
                    <div className="space-y-1">
                      <Label className="text-sm font-black text-slate-700 block uppercase tracking-tight">Tự động sao lưu</Label>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Thực hiện vào 00:00 hàng ngày</span>
                    </div>
                    <Switch 
                      checked={settings.autoBackup}
                      onCheckedChange={(val) => setSettings({ ...settings, autoBackup: val })}
                    />
                  </div>
                  
                  <div className="mt-8">
                     <Button variant="outline" className="w-full h-14 rounded-2xl border-slate-200 font-black text-xs uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all">
                        Tải về bản sao lưu hiện tại
                     </Button>
                  </div>
                </CardContent>
             </Card>
          </div>
        </div>
      </div>
    </PermissionProtect>
  );
}