'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Button } from '@/components/ui/button';
import { Bell, CheckCircle2, Info, MailOpen } from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await api.get('/users/me/dashboard'); // Use dashboard API for notifications for now
        if (response.data?.data?.notifications) {
          setNotifications(response.data.data.notifications);
        } else {
          setNotifications([]);
        }
      } catch (error) {
        console.error('Failed to fetch notifications', error);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const markAllAsRead = () => {
    // Optimistic UI update
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    // Implement API call here when available
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'system': return <Info className="w-5 h-5 text-blue-600" />;
      case 'guide': return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
      default: return <Bell className="w-5 h-5 text-amber-600" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'system': return 'bg-blue-100';
      case 'guide': return 'bg-emerald-100';
      default: return 'bg-amber-100';
    }
  };

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied</div>}>
      <div className="min-h-screen bg-slate-50 py-10 px-6 animate-in fade-in duration-500">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex justify-between items-center border-b pb-4">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 uppercase">Thông báo</h1>
            <Button 
              variant="outline" 
              className="text-primary border-primary/20 hover:bg-primary/5 rounded-xl font-semibold h-10"
              onClick={markAllAsRead}
              disabled={notifications.length === 0 || notifications.every(n => n.isRead)}
            >
              <MailOpen className="w-4 h-4 mr-2" /> Đánh dấu đã đọc
            </Button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            {loading ? (
              <div className="py-20 flex justify-center"><LoadingSpinner text="Đang tải thông báo..." /></div>
            ) : notifications.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {notifications.map((note) => (
                  <div 
                    key={note._id || note.id} 
                    className={`p-5 px-6 flex items-start gap-4 transition-colors hover:bg-slate-50 cursor-pointer ${!note.isRead ? 'bg-blue-50/30' : ''}`}
                  >
                    <div className={`w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center ${getBgColor(note.type)}`}>
                      {getIcon(note.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className={`text-base font-semibold leading-snug ${!note.isRead ? 'text-slate-900' : 'text-slate-700'}`}>
                          {note.title}
                        </h3>
                        {!note.isRead && (
                          <span className="shrink-0 px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider">Mới</span>
                        )}
                      </div>
                      
                      {note.message && (
                        <p className={`mt-1 text-sm ${!note.isRead ? 'text-slate-600 font-medium' : 'text-slate-500'}`}>
                          {note.message}
                        </p>
                      )}
                      
                      <div className="flex items-center mt-2 text-xs font-medium text-slate-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300 mr-2"></span>
                        {note.createdAt ? new Date(note.createdAt).toLocaleString('vi-VN') : note.date || 'Gần đây'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <Bell className="w-8 h-8 text-slate-300" />
                </div>
                <p className="font-medium text-slate-500">Bạn không có thông báo nào.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </PermissionProtect>
  );
}
