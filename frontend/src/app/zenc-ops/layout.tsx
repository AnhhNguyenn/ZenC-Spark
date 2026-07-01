'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Users, FileText, LayoutDashboard, LogOut, Settings, ShieldCheck, Activity, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';

import { MobileNav } from '@/components/common/MobileNav';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const links = [
    { href: '/zenc-ops', label: 'Command Hub', icon: LayoutDashboard },
    { href: '/zenc-ops/users', label: 'Personnel', icon: Users },
    { href: '/zenc-ops/exams', label: 'Operations', icon: FileText },
    { href: '/zenc-ops/roles', label: 'Security', icon: ShieldCheck },
    { href: '/zenc-ops/stats', label: 'Analytics', icon: Activity },
  ];

  return (
    <PermissionProtect 
      allowedPermissions={['ROLE_MANAGE']} 
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#020617] text-purple-500 overflow-hidden relative">
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent"></div>
           <ShieldCheck className="w-24 h-24 mb-8 animate-pulse" />
           <h2 className="text-3xl font-black uppercase tracking-[0.6em] text-center">Access Denied</h2>
           <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-4">System Encryption Active // Administrator Privileges Required</p>
           <Link href="/dashboard" className="mt-12">
              <Button variant="outline" className="rounded-full border-purple-500/20 text-purple-400 hover:bg-purple-500/10 h-14 px-12 font-black uppercase tracking-widest text-[10px]">Back to Civilian Area</Button>
           </Link>
        </div>
      }
    >
      <div className="admin-theme min-h-screen bg-[#020617]">
        <MobileNav links={links} themeClass="admin-theme" portalName="Superadmin" />

        <div className="flex min-h-screen">
          {/* Royal Admin Sidebar - Desktop Only */}
          <aside className="w-80 border-r border-white/5 bg-[#020617] p-8 hidden lg:flex flex-col sticky top-0 h-screen">
            <div className="mb-16 flex items-center gap-4">
               <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center text-white font-black text-2xl shadow-[0_0_40px_rgba(147,51,234,0.3)] rotate-12">SA</div>
               <div>
                  <p className="font-black text-white tracking-tighter uppercase leading-none text-lg">Superadmin</p>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Level 4 Clearance</p>
               </div>
            </div>

            <nav className="flex-1 space-y-3">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link 
                    key={link.href} 
                    href={link.href} 
                    className={`flex items-center gap-4 px-6 py-5 rounded-[1.5rem] transition-all duration-500 group ${isActive ? 'bg-purple-600 text-white shadow-[0_20px_40px_rgba(147,51,234,0.3)] translate-x-2' : 'text-slate-500 hover:bg-white/5 hover:text-purple-400'}`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'animate-pulse' : 'group-hover:rotate-12 transition-transform'}`} /> 
                    <span className="font-black text-[10px] uppercase tracking-widest">{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-8 border-t border-white/5">
               <Button variant="ghost" className="w-full justify-start gap-4 h-16 rounded-2xl text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-all px-6">
                  <LogOut className="w-5 h-5" />
                  <span className="font-black text-[10px] uppercase tracking-widest">Abort Session</span>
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
