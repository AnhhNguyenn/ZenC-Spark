'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  FileText, 
  BookOpen, 
  History, 
  Settings,
  Users,
  Database,
  Shield,
  Activity,
  LogOut,
  Bell
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

export function Sidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuthStore();
  const isZencOps = pathname.startsWith('/zenc-ops');
  
  const userRole = user?.role?.toLowerCase() || 'student';
  const isTeacher = userRole === 'teacher';
  const isAdmin = userRole === 'admin';

  const studentLinks = [
    { href: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { href: '/learning', label: 'Lộ trình học tập', icon: BookOpen },
    { href: '/results', label: 'Lịch sử làm bài', icon: History },
    { href: '/notifications', label: 'Thông báo', icon: Bell },
    { href: '/profile', label: 'Tài khoản', icon: Users },
  ];

  const zencOpsLinks = [
    { href: '/zenc-ops', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'teacher'] },
    { href: '/zenc-ops/users', label: 'Quản lý người dùng', icon: Users, roles: ['admin'] },
    { href: '/zenc-ops/subjects', label: 'Quản lý môn học', icon: BookOpen, roles: ['admin', 'teacher'] },
    { href: '/zenc-ops/exams', label: 'Quản lý bài thi', icon: FileText, roles: ['admin', 'teacher'] },
    { href: '/zenc-ops/tests', label: 'Quản lý đề thi', icon: Database, roles: ['admin', 'teacher'] },
    { href: '/zenc-ops/documents', label: 'Quản lý tài liệu', icon: FileText, roles: ['admin', 'teacher'] },
    { href: '/zenc-ops/stats', label: 'Thống kê', icon: Activity, roles: ['admin'] },
    { href: '/zenc-ops/roles', label: 'Quản lý vai trò', icon: Shield, roles: ['admin'] },
    { href: '/zenc-ops/logs', label: 'Nhật ký hệ thống', icon: Activity, roles: ['admin'] },
    { href: '/zenc-ops/settings', label: 'Cài đặt hệ thống', icon: Settings, roles: ['admin'] },
  ];

  const links = isZencOps 
    ? zencOpsLinks.filter(link => link.roles.includes(userRole))
    : studentLinks;

  return (
    <aside className="w-72 glass-card m-4 rounded-[2.5rem] flex-shrink-0 flex flex-col transition-all duration-500 shadow-2xl shadow-slate-200/50 z-20 border-white/40">
      <div className="h-24 flex items-center px-8 relative">
        <Link href={isZencOps ? '/zenc-ops' : '/dashboard'} className="flex items-center space-x-3 group">
          <div className={cn(
            "w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-500 group-hover:scale-110 group-hover:rotate-6",
            isZencOps ? "premium-gradient shadow-purple-200" : "bg-primary shadow-blue-200"
          )}>
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className={cn(
            "text-xl font-black tracking-tighter uppercase font-sans",
            isZencOps ? "text-slate-900" : "text-primary"
          )}>
            {isZencOps ? (isAdmin ? 'Admin' : 'Teacher') : 'ZenC-Spark'}
          </span>
          <div className={cn(
            "absolute -top-4 -left-4 w-24 h-24 blur-3xl opacity-20 pointer-events-none rounded-full",
            isZencOps ? "bg-purple-600" : "bg-blue-600"
          )}></div>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto py-2 px-6 space-y-2 custom-scrollbar">
        <div className="mb-4">
           <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-4 mb-3">Menu chính</p>
           {links.map((link) => {
             const isActive = pathname === link.href || (pathname.startsWith(`${link.href}/`) && link.href !== '/dashboard' && link.href !== '/zenc-ops');
             const Icon = link.icon;
             return (
               <Link
                 key={link.href}
                 href={link.href}
                 className={cn(
                   "flex items-center space-x-3 px-5 py-3.5 rounded-[1.25rem] text-sm font-bold transition-all duration-300 group",
                   isActive 
                     ? "bg-slate-900 text-white shadow-xl shadow-slate-200 scale-[1.02]" 
                     : "text-slate-500 hover:bg-white hover:text-primary hover:shadow-lg hover:shadow-slate-100"
                 )}
               >
                 <div className={cn(
                   "w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300",
                   isActive ? "bg-white/10" : "bg-slate-50 group-hover:bg-primary/10"
                 )}>
                   <Icon className={cn("h-4 w-4", isActive ? "text-white" : "text-slate-400 group-hover:text-primary")} />
                 </div>
                 <span className="flex-1">{link.label}</span>
                 {isActive && <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>}
               </Link>
             );
           })}
        </div>
      </nav>

      <div className="p-6 mt-auto">
        <div className="p-4 bg-slate-50 rounded-[2rem] border border-white space-y-4">
           <div className="flex items-center gap-3 px-2">
              <div className="w-8 h-8 rounded-full bg-white border border-slate-100 shadow-sm flex items-center justify-center text-[10px] font-black text-primary">
                 {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                 <p className="text-xs font-black text-slate-900 truncate">{user?.name || 'Guest'}</p>
                 <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{userRole}</p>
              </div>
           </div>
           <button
             onClick={() => { logout(); window.location.href = '/login'; }}
             className="flex w-full items-center justify-center space-x-2 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-white bg-slate-900 hover:bg-rose-600 transition-all duration-300 shadow-lg shadow-slate-200 hover:shadow-rose-100 active:scale-95"
           >
             <LogOut className="h-3.5 w-3.5" />
             <span>Đăng xuất</span>
           </button>
        </div>
      </div>
    </aside>
  );
}
