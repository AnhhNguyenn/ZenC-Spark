'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { BookOpen, HelpCircle, FileText, LayoutDashboard, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

import { MobileNav } from '@/components/common/MobileNav';

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const links = [
    { href: '/teacher', label: 'Overview', icon: LayoutDashboard },
    { href: '/teacher/courses', label: 'Academy', icon: BookOpen },
    { href: '/teacher/questions', label: 'Intelligence', icon: HelpCircle },
    { href: '/teacher/exams', label: 'Missions', icon: FileText },
  ];

  return (
    <PermissionProtect 
      allowedPermissions={['COURSE_CREATE', 'ROLE_MANAGE']} 
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center bg-white text-slate-900">
           <BookOpen className="w-20 h-20 mb-8 text-emerald-500 animate-bounce" />
           <h2 className="text-2xl font-black uppercase tracking-widest">Unauthorized Access</h2>
           <p className="text-slate-400 text-xs font-bold mt-4">Please contact support if you believe this is an error.</p>
           <Link href="/dashboard" className="mt-10">
              <Button className="rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 h-14 px-10 font-black uppercase tracking-widest text-[10px]">Return to Student Area</Button>
           </Link>
        </div>
      }
    >
      <div className="teacher-theme min-h-screen bg-[#fcfdfe]">
        <MobileNav links={links} themeClass="teacher-theme" portalName="Educator" />
        
        <div className="flex min-h-screen">
          {/* Premium Sidebar - Desktop Only */}
          <aside className="w-80 border-r border-slate-100 bg-white p-8 hidden lg:flex flex-col sticky top-0 h-screen">
            <div className="mb-12 flex items-center gap-4">
               <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-black text-xl shadow-xl shadow-emerald-200">T</div>
               <div>
                  <p className="font-black text-slate-900 tracking-tighter uppercase leading-none">Educator</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Command Console</p>
               </div>
            </div>

            <nav className="flex-1 space-y-2">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link 
                    key={link.href} 
                    href={link.href} 
                    className={`flex items-center gap-4 px-6 py-4 rounded-[1.5rem] transition-all duration-300 group ${isActive ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-200 translate-x-2' : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'animate-pulse' : 'group-hover:rotate-12 transition-transform'}`} /> 
                    <span className="font-black text-[10px] uppercase tracking-widest">{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-8 border-t border-slate-50">
               <Button variant="ghost" className="w-full justify-start gap-4 h-14 rounded-2xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all px-6">
                  <LogOut className="w-5 h-5" />
                  <span className="font-black text-[10px] uppercase tracking-widest">Terminate Session</span>
               </Button>
            </div>
          </aside>

          <main className="flex-1 p-6 md:p-12 lg:p-20 overflow-y-auto pt-28 lg:pt-20">
            {children}
          </main>
        </div>
      </div>
    </PermissionProtect>
  );
}
