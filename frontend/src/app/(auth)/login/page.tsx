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

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { accessToken, user } = response.data;
      setAuth(accessToken, user);
      Cookies.set('zenc_token', accessToken, { expires: 7 });
      Cookies.set('zenc_role', JSON.stringify(user.permissions || []), { expires: 7 });
      toast.success('Đăng nhập thành công!');
      
      if (user.permissions?.includes('ROLE_MANAGE') || user.role?.toUpperCase() === 'ADMIN') {
        router.push('/zenc-ops');
      } else if (user.permissions?.includes('QUESTION_CREATE') || user.role?.toUpperCase() === 'TEACHER') {
        router.push('/teacher');
      } else {
        router.push('/dashboard');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="min-h-screen w-full flex bg-[#fcfdfe] overflow-hidden">
        {/* Left Side - Immersive Futuristic Visual */}
        <div className="hidden lg:flex w-1/2 relative overflow-hidden">
          <img 
            src="/futuristic_education_bg_1778141331841.png" 
            alt="ZenC-Spark Future" 
            className="absolute inset-0 w-full h-full object-cover scale-110 animate-pulse duration-[8000ms]"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-slate-900 via-slate-900/40 to-transparent"></div>
          
          <div className="absolute inset-0 flex flex-col justify-end p-20 space-y-8 relative z-10">
             <div className="w-20 h-20 rounded-[2rem] premium-gradient flex items-center justify-center shadow-2xl shadow-primary/20 rotate-12">
                <span className="text-white font-black text-4xl">Z</span>
             </div>
             <div className="space-y-4">
                <h2 className="text-6xl font-black text-white tracking-tighter uppercase leading-none">
                   The Future of <br/>
                   <span className="text-primary italic">Learning</span> is Here.
                </h2>
                <p className="text-slate-300 text-lg font-bold max-w-md leading-relaxed">
                   ZenC-Spark tích hợp AI đỉnh cao, mang đến trải nghiệm ôn thi cá nhân hóa và đột phá nhất mà bạn từng thấy.
                </p>
             </div>
             <div className="flex items-center gap-12 pt-10">
                <div className="text-center">
                   <p className="text-white font-black text-3xl tracking-tighter">5K+</p>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Learners</p>
                </div>
                <div className="w-px h-10 bg-white/10"></div>
                <div className="text-center">
                   <p className="text-white font-black text-3xl tracking-tighter">120+</p>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Premium Exams</p>
                </div>
             </div>
          </div>
        </div>

        {/* Right Side - Premium Login Form */}
        <div className="flex-1 flex items-center justify-center p-6 md:p-12 relative">
          <div className="absolute top-0 right-0 w-64 h-64 premium-gradient blur-[150px] opacity-10"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500 blur-[150px] opacity-10"></div>
          
          <div className="w-full max-w-[480px] space-y-12 relative z-10">
            <div className="space-y-4 text-center lg:text-left">
              <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter uppercase leading-none">Chào mừng <br/> <span className="text-gradient">trở lại!</span></h1>
              <p className="text-slate-400 font-bold text-sm tracking-widest uppercase">Vui lòng đăng nhập để tiếp tục hành trình</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-8">
              <div className="space-y-4">
                <div className="group space-y-2">
                   <Label htmlFor="email" className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2 group-focus-within:text-primary transition-colors">Access Identifier</Label>
                   <Input
                     id="email"
                     type="email"
                     placeholder="Email hoặc số điện thoại"
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     required
                     className="h-16 px-6 rounded-2xl bg-white border-2 border-slate-50 focus-visible:ring-primary focus-visible:border-primary font-bold text-sm shadow-sm transition-all"
                   />
                </div>
                <div className="group space-y-2">
                   <div className="flex items-center justify-between px-2">
                      <Label htmlFor="password" className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] group-focus-within:text-primary transition-colors">Secure Key</Label>
                      <Link href="#" className="text-[10px] font-black text-primary hover:text-slate-900 uppercase tracking-widest transition-colors">
                        Forgot?
                      </Link>
                   </div>
                   <Input
                     id="password"
                     type="password"
                     placeholder="Mật khẩu của bạn"
                     value={password}
                     onChange={(e) => setPassword(e.target.value)}
                     required
                     className="h-16 px-6 rounded-2xl bg-white border-2 border-slate-50 focus-visible:ring-primary focus-visible:border-primary font-bold text-sm shadow-sm transition-all"
                   />
                </div>
              </div>
              
              <Button 
                className="w-full h-20 text-xs font-black rounded-3xl bg-slate-900 hover:bg-primary text-white shadow-2xl shadow-slate-200 transition-all active:scale-95 uppercase tracking-[0.3em]" 
                type="submit" 
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    AUTHENTICATING...
                  </div>
                ) : 'ENTER DASHBOARD'}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-100"></div>
              </div>
              <div className="relative flex justify-center text-[10px]">
                <span className="px-6 bg-[#fcfdfe] text-slate-400 font-black uppercase tracking-widest">Social Gateway</span>
              </div>
            </div>

            <div className="flex justify-center">
              <button type="button" className="w-20 h-20 rounded-[1.5rem] border-2 border-slate-50 bg-white flex items-center justify-center hover:bg-slate-50 hover:border-primary/20 transition-all shadow-sm active:scale-90">
                <svg className="h-8 w-8" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              </button>
            </div>

            <div className="text-center pt-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                 Chưa có tài khoản?{' '}
                 <Link href="/register" className="text-primary hover:text-slate-900 transition-colors ml-2">
                    Đăng ký ngay
                 </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
  );
}
