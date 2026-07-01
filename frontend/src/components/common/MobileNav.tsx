'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';

interface MobileNavProps {
  links: { href: string; label: string; icon: any }[];
  themeClass?: string;
  portalName: string;
}

export function MobileNav({ links, themeClass, portalName }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className={`lg:hidden fixed top-0 left-0 w-full z-[100] ${themeClass}`}>
      <div className="flex items-center justify-between px-6 h-20 bg-white/80 backdrop-blur-xl border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl premium-gradient flex items-center justify-center text-white font-black">
            {portalName[0]}
          </div>
          <span className="font-black text-sm tracking-tighter text-slate-900 uppercase">
            {portalName}
          </span>
        </div>
        
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-900 shadow-sm"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Fullscreen Mobile Menu */}
      <div className={`fixed inset-0 top-20 bg-white z-[99] transition-all duration-500 transform ${isOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
        <div className="p-8 space-y-4">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link 
                key={link.href} 
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-6 p-6 rounded-[2rem] bg-slate-50 hover:bg-slate-100 transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-slate-400 group-hover:text-primary shadow-sm">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="font-black text-xs uppercase tracking-[0.2em] text-slate-900">{link.label}</span>
              </Link>
            );
          })}
          
          <Button 
            variant="ghost" 
            onClick={() => { logout(); setIsOpen(false); }}
            className="w-full justify-start gap-6 p-8 rounded-[2.5rem] text-rose-500 hover:bg-rose-50 h-20 mt-8"
          >
            <LogOut className="w-6 h-6" />
            <span className="font-black text-xs uppercase tracking-[0.2em]">Logout Session</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
