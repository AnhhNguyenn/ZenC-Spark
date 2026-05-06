'use client';

import { useAuthStore } from '@/store/useAuthStore';
import { Bell, Search, User as UserIcon, LogOut } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from 'next/link';

export function Header() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <header className="h-20 border-b bg-background flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm">
      <div className="flex-1 max-w-xl">
        <div className="relative group">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            type="search" 
            placeholder="Tìm kiếm..." 
            className="pl-10 h-10 bg-slate-100/50 border-transparent hover:bg-slate-100 focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 rounded-full transition-all" 
          />
        </div>
      </div>

      <div className="flex items-center space-x-6">
        <Link href="/notifications">
          <button className="relative p-2 text-slate-500 hover:text-primary hover:bg-primary/5 rounded-full transition-colors">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive border-2 border-background"></span>
          </button>
        </Link>

        <div className="h-8 w-px bg-border"></div>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center space-x-3 focus:outline-none p-1.5 rounded-full hover:bg-slate-50 transition-colors">
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-sm font-semibold text-slate-700 leading-none">{user?.fullName || 'Người dùng'}</span>
              <span className="text-xs text-muted-foreground mt-1.5">{user?.role === 'ADMIN' ? 'Admin' : 'Học viên'}</span>
            </div>
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20 ring-2 ring-transparent group-hover:ring-primary/20 transition-all">
              {user?.fullName?.charAt(0).toUpperCase() || 'U'}
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl shadow-lg">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal p-2">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user?.fullName}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="my-1" />
            <Link href="/profile">
              <DropdownMenuItem className="cursor-pointer p-2 rounded-lg focus:bg-primary/5">
                <UserIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Thông tin cá nhân</span>
              </DropdownMenuItem>
            </Link>
            <DropdownMenuSeparator className="my-1" />
            <DropdownMenuItem className="cursor-pointer p-2 rounded-lg text-destructive focus:bg-destructive/5 focus:text-destructive" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span className="font-medium">Đăng xuất</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
