'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { BookOpen, HelpCircle, FileText, LayoutDashboard } from 'lucide-react';

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const links = [
    { href: '/teacher', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/teacher/courses', label: 'Courses', icon: BookOpen },
    { href: '/teacher/questions', label: 'Question Bank', icon: HelpCircle },
    { href: '/teacher/exams', label: 'Exams', icon: FileText },
  ];

  return (
    <PermissionProtect allowedPermissions={['COURSE_CREATE', 'ROLE_MANAGE']} fallback={<div className="p-8 text-center text-red-500 font-semibold text-xl">Access Denied. Teacher Privileges Required.</div>}>
      <div className="flex min-h-[calc(100vh-64px)] bg-slate-50">
        <aside className="w-64 border-r bg-white p-4 shadow-sm">
          <div className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-4 px-2">Teacher Panel</div>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link 
                  key={link.href} 
                  href={link.href} 
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm font-medium ${isActive ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
                >
                  <Icon className="w-5 h-5" /> 
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </PermissionProtect>
  );
}
