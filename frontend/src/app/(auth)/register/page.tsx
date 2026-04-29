'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api } from '@/lib/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import Cookies from 'js-cookie';

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      toast.error('Vui lòng đồng ý với Điều khoản và Chính sách');
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { fullName, email, password });
      const { accessToken, user } = response.data;
      setAuth(accessToken, user);
      Cookies.set('zenc_token', accessToken, { expires: 7 });
      Cookies.set('zenc_role', JSON.stringify(user.permissions || []), { expires: 7 });
      toast.success('Tạo tài khoản thành công!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-[420px] bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-8 sm:p-10 my-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Đăng ký tài khoản</h1>
          <p className="text-sm text-slate-500">
            Điền thông tin của bạn để tạo tài khoản mới
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName" className="text-sm font-semibold text-slate-700">Họ và tên</Label>
            <Input
              id="fullName"
              placeholder="Nhập họ và tên"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="h-11 rounded-xl bg-slate-50/50 border-slate-200 focus-visible:ring-primary/20"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-semibold text-slate-700">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="Nhập email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11 rounded-xl bg-slate-50/50 border-slate-200 focus-visible:ring-primary/20"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-semibold text-slate-700">Số điện thoại</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Nhập số điện thoại"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-11 rounded-xl bg-slate-50/50 border-slate-200 focus-visible:ring-primary/20"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-semibold text-slate-700">Mật khẩu</Label>
            <Input
              id="password"
              type="password"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="h-11 rounded-xl bg-slate-50/50 border-slate-200 focus-visible:ring-primary/20"
            />
          </div>
          
          <div className="flex items-center space-x-2 pt-2">
            <input 
              type="checkbox" 
              id="terms" 
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary/20" 
            />
            <label htmlFor="terms" className="text-sm text-slate-600">
              Tôi đồng ý với <a href="#" className="font-semibold text-primary hover:underline">Điều khoản và Chính sách</a>
            </label>
          </div>
          
          <Button 
            className="w-full h-11 text-base font-semibold rounded-xl bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20 transition-all mt-4" 
            type="submit" 
            disabled={loading}
          >
            {loading ? 'Đang xử lý...' : 'Đăng ký'}
          </Button>
        </form>

        <div className="mt-8 text-center text-sm">
          <span className="text-slate-500">Đã có tài khoản? </span>
          <Link href="/login" className="font-semibold text-primary hover:text-primary/80 transition-colors">
            Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
}
