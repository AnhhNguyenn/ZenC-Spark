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
    { href: '/exams', label: 'Thi trắc nghiệm', icon: FileText },
    { href: '/documents', label: 'Tài liệu', icon: BookOpen },
    { href: '/profile', label: 'Tài khoản', icon: Users },
    { href: '/notifications', label: 'Thông báo', icon: Bell },
    { href: '/results', label: 'Lịch sử làm bài', icon: History },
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
    <aside className="w-64 border-r bg-sidebar flex-shrink-0 flex flex-col transition-all duration-300 shadow-[2px_0_8px_rgba(0,0,0,0.02)] z-20">
      <div className="h-16 flex items-center justify-center border-b">
        <Link href={isZencOps ? '/zenc-ops' : '/dashboard'} className="flex items-center space-x-2">
          <span className={cn("text-2xl font-black tracking-tight", isZencOps ? "text-purple-700" : "text-blue-600")}>
            {isZencOps ? (isAdmin ? 'ADMIN' : 'TEACHER') : 'ZEN C-SPARK'}
          </span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5 custom-scrollbar">
        {links.map((link) => {
          const isActive = pathname === link.href || (pathname.startsWith(`${link.href}/`) && link.href !== '/dashboard' && link.href !== '/zenc-ops');
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center space-x-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                  : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
              )}
            >
              <Icon className={cn("h-5 w-5", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t">
        <button
          onClick={() => { logout(); window.location.href = '/login'; }}
          className="flex w-full items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
}
