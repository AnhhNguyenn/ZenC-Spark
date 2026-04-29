'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { api } from '@/lib/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from 'sonner';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Camera, Lock, User } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user } = useAuthStore();
  
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    phone: '',
    dob: '',
    address: ''
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: (user as any).phone || '',
        dob: (user as any).dob || '',
        address: (user as any).address || ''
      });
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.patch('/users/me', profileData);
      toast.success('Cập nhật thông tin cá nhân thành công');
      // Ideally update auth store here or refetch user
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Cập nhật thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    
    setLoading(true);
    try {
      await api.patch('/users/me/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });
      toast.success('Password updated successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <PermissionProtect fallback={<div className="p-8 text-center">Please login to view your profile.</div>}>
      <div className="container mx-auto p-6 max-w-5xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Tài khoản của tôi</h1>
          <p className="text-muted-foreground mt-1">Quản lý thông tin cá nhân và lịch sử học tập.</p>
        </div>

        <Tabs defaultValue="personal" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-8 bg-slate-100 p-1 rounded-xl">
            <TabsTrigger value="personal" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm font-semibold">Thông tin cá nhân</TabsTrigger>
            <TabsTrigger value="password" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm font-semibold">Đổi mật khẩu</TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="mt-0">
            <Card className="border-none shadow-sm border border-slate-100 rounded-2xl overflow-hidden">
              <CardHeader className="bg-white border-b border-slate-100 pb-6">
                <CardTitle className="text-xl">Thông tin cá nhân</CardTitle>
              </CardHeader>
              <form onSubmit={handleUpdateProfile}>
                <CardContent className="p-8">
                  <div className="flex flex-col md:flex-row gap-10">
                    {/* Avatar Upload */}
                    <div className="flex flex-col items-center space-y-4 shrink-0">
                      <div className="relative w-32 h-32 rounded-full bg-slate-100 border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
                        {user?.avatar ? (
                          <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-4xl font-bold text-slate-400">{profileData.fullName.charAt(0) || 'U'}</span>
                        )}
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                          <Camera className="w-8 h-8 text-white" />
                        </div>
                      </div>
                      <Button variant="outline" type="button" className="text-sm font-semibold h-9 rounded-full">
                        Đổi ảnh đại diện
                      </Button>
                    </div>

                    {/* Form Fields */}
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="fullName" className="font-semibold text-slate-700">Họ và tên</Label>
                        <Input id="fullName" className="h-11 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:border-primary" value={profileData.fullName} onChange={e => setProfileData({...profileData, fullName: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="font-semibold text-slate-700">Email</Label>
                        <Input id="email" type="email" className="h-11 rounded-xl bg-slate-100 border-transparent text-slate-500" value={profileData.email} disabled />
                        <p className="text-xs text-slate-400 mt-1">Không thể thay đổi email đã đăng ký.</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone" className="font-semibold text-slate-700">Số điện thoại</Label>
                        <Input id="phone" type="tel" className="h-11 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:border-primary" value={profileData.phone} onChange={e => setProfileData({...profileData, phone: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="dob" className="font-semibold text-slate-700">Ngày sinh</Label>
                        <Input id="dob" type="date" className="h-11 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:border-primary" value={profileData.dob} onChange={e => setProfileData({...profileData, dob: e.target.value})} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="address" className="font-semibold text-slate-700">Địa chỉ</Label>
                        <Input id="address" className="h-11 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:border-primary" value={profileData.address} onChange={e => setProfileData({...profileData, address: e.target.value})} />
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-slate-50 border-t border-slate-100 p-6 flex justify-end">
                  <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary/90 text-white font-semibold px-8 h-11 rounded-xl shadow-md shadow-primary/20">
                    {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="password" className="mt-0">
            <Card className="border-none shadow-sm border border-slate-100 rounded-2xl max-w-2xl">
              <CardHeader className="bg-white border-b border-slate-100 pb-6">
                <CardTitle className="text-xl">Đổi mật khẩu</CardTitle>
                <CardDescription>Đảm bảo tài khoản của bạn đang sử dụng một mật khẩu mạnh và an toàn.</CardDescription>
              </CardHeader>
              <form onSubmit={handleChangePassword}>
                <CardContent className="space-y-6 pt-8 pb-8 px-8">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword" className="font-semibold text-slate-700">Mật khẩu hiện tại</Label>
                    <Input 
                      id="currentPassword" 
                      type="password" 
                      className="h-11 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:border-primary"
                      value={passwords.currentPassword}
                      onChange={e => setPasswords({...passwords, currentPassword: e.target.value})}
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword" className="font-semibold text-slate-700">Mật khẩu mới</Label>
                    <Input 
                      id="newPassword" 
                      type="password" 
                      className="h-11 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:border-primary"
                      value={passwords.newPassword}
                      onChange={e => setPasswords({...passwords, newPassword: e.target.value})}
                      required 
                      minLength={6}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="font-semibold text-slate-700">Xác nhận mật khẩu mới</Label>
                    <Input 
                      id="confirmPassword" 
                      type="password" 
                      className="h-11 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:border-primary"
                      value={passwords.confirmPassword}
                      onChange={e => setPasswords({...passwords, confirmPassword: e.target.value})}
                      required 
                    />
                  </div>
                </CardContent>
                <CardFooter className="bg-slate-50 border-t border-slate-100 p-6 flex justify-end">
                  <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary/90 text-white font-semibold px-8 h-11 rounded-xl shadow-md shadow-primary/20">
                    {loading ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PermissionProtect>
  );
}
