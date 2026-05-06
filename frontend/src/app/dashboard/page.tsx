'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Trophy, ArrowRight, Bell, FileText, ChevronRight, Clock, Calendar } from 'lucide-react';
import { api } from '@/lib/axios';
import Link from 'next/link';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function DashboardPage() {
  const { user } = useAuthStore();

  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        // Fetch dashboard statistics, notifications, and recent results
        const response = await api.get('/users/me/dashboard');
        setDashboardData(response.data.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const notifications = dashboardData?.notifications || [];
  const recentResults = dashboardData?.recentResults || [];
  const stats = dashboardData?.stats || { totalExams: 0, avgScore: 0, rank: 0, totalUsers: 0 };
  const upcomingExam = dashboardData?.upcomingExam || null;

  const formatDate = (date: any) => {
    if (!date) return '';
    try {
      return format(new Date(date), 'HH:mm - dd/MM/yyyy', { locale: vi });
    } catch (e) {
      return date;
    }
  };

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied. Please log in.</div>}>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Tổng quan</h1>
            <p className="text-slate-500 mt-1">Chào mừng, <span className="font-semibold text-slate-700">{user?.fullName || 'Học viên'}</span></p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Blue Highlight Card */}
          <div className="lg:col-span-1 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-lg shadow-blue-600/20 relative overflow-hidden flex flex-col justify-between min-h-[180px]">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white/10 blur-2xl"></div>
            <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-24 h-24 rounded-full bg-white/10 blur-xl"></div>
            
            <div className="relative z-10">
            {upcomingExam ? (
              <>
                <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-medium mb-3 backdrop-blur-sm">Kỳ thi sắp tới</span>
                <h3 className="text-xl font-bold leading-tight mb-1">{upcomingExam.title}</h3>
                <p className="text-blue-100 text-sm">{upcomingExam.date}</p>
              </>
            ) : (
              <>
                <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-medium mb-3 backdrop-blur-sm">Kỳ thi</span>
                <h3 className="text-xl font-bold leading-tight mb-1">Chưa có kỳ thi nào sắp tới</h3>
              </>
            )}
            </div>
            
            <div className="relative z-10 mt-6">
              <Button className="bg-white text-blue-700 hover:bg-slate-50 border-0 font-semibold rounded-xl px-6 h-10 shadow-sm">
                Xem chi tiết
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="rounded-2xl border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col justify-center h-full">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-slate-500">Bài thi đã làm</span>
                </div>
                <div className="text-3xl font-bold text-slate-800 mt-2">{stats.totalExams}</div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col justify-center h-full">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-emerald-50 rounded-lg">
                    <BookOpen className="h-5 w-5 text-emerald-600" />
                  </div>
                  <span className="text-sm font-medium text-slate-500">Điểm trung bình</span>
                </div>
                <div className="text-3xl font-bold text-slate-800 mt-2">{stats.avgScore.toFixed(1)}</div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Trophy className="h-20 w-20 text-amber-500" />
              </div>
              <CardContent className="p-6 flex flex-col justify-center h-full relative z-10">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-amber-50 rounded-lg">
                    <Trophy className="h-5 w-5 text-amber-600" />
                  </div>
                  <span className="text-sm font-medium text-slate-500">Xếp hạng</span>
                </div>
                <div className="flex items-baseline space-x-1 mt-2">
                  <span className="text-3xl font-bold text-slate-800">{stats.rank || '-'}</span>
                  {stats.totalUsers > 0 && <span className="text-sm font-medium text-slate-400">/{stats.totalUsers}</span>}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
          {/* Notifications - Premium Style */}
          <Card className="rounded-[2.5rem] border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col h-[450px] bg-white">
            <CardHeader className="border-b border-slate-50 py-6 px-8 flex flex-row items-center justify-between bg-white/50 backdrop-blur-sm sticky top-0 z-10">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-blue-600" />
                </div>
                <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tight">Thông báo</CardTitle>
              </div>
              <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest">Mới nhất</span>
            </CardHeader>
            <CardContent className="p-2 flex-1 overflow-y-auto no-scrollbar">
              <div className="space-y-2 p-2">
                {loading ? (
                  <div className="py-20 flex flex-col items-center justify-center space-y-3">
                    <div className="w-8 h-8 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang tải tin tức...</p>
                  </div>
                ) : notifications.length > 0 ? (
                  notifications.map((note: any) => (
                    <div key={note._id || note.id} className="p-5 rounded-3xl hover:bg-slate-50 transition-all duration-300 flex items-start space-x-4 cursor-pointer group relative overflow-hidden">
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-600 rounded-r-full opacity-0 group-hover:opacity-100 transition-all"></div>
                      <div className="mt-1 flex-shrink-0">
                         <div className={`w-2 h-2 rounded-full ${note.isRead ? 'bg-slate-200' : 'bg-blue-600 animate-pulse'}`}></div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-bold text-slate-800 leading-tight group-hover:text-blue-600 transition-colors mb-2 uppercase tracking-tight">{note.title}</p>
                        <p className="text-sm text-slate-500 line-clamp-2 mb-3 leading-relaxed">{note.message}</p>
                        <div className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          <Clock className="h-3.5 w-3.5 mr-1.5" />
                          {formatDate(note.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-20 flex flex-col items-center justify-center space-y-4 opacity-40">
                    <Bell className="h-12 w-12 text-slate-300" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Hộp thư hiện đang trống</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Results - Dashboard Style */}
          <Card className="rounded-[2.5rem] border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col h-[450px] bg-white">
            <CardHeader className="border-b border-slate-50 py-6 px-8 flex flex-row items-center justify-between bg-white/50 backdrop-blur-sm sticky top-0 z-10">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Trophy className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tight">Kết quả gần đây</CardTitle>
              </div>
              <Link href="/results" className="text-[10px] font-black text-primary hover:text-primary/80 uppercase tracking-widest flex items-center transition-colors">
                Xem tất cả <ChevronRight className="h-3.5 w-3.5 ml-1" />
              </Link>
            </CardHeader>
            <CardContent className="p-2 flex-1 overflow-y-auto no-scrollbar">
              <div className="space-y-2 p-2">
                {loading ? (
                  <div className="py-20 flex flex-col items-center justify-center space-y-3">
                    <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang tính toán điểm số...</p>
                  </div>
                ) : recentResults.length > 0 ? (
                  recentResults.map((result: any) => (
                    <Link href={`/results/${result._id}`} key={result._id || result.id}>
                      <div className="p-5 rounded-3xl hover:bg-slate-50 transition-all duration-300 flex items-center justify-between group cursor-pointer border border-transparent hover:border-slate-100">
                        <div className="flex items-center space-x-4">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg bg-slate-50 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all duration-500 shadow-inner`}>
                            {result.examId?.subject?.charAt(0) || 'E'}
                          </div>
                          <div>
                            <p className="text-lg font-black text-slate-800 group-hover:text-primary transition-colors uppercase tracking-tight">{result.examId?.title || 'BÀI THI'}</p>
                            <div className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                               <Calendar className="w-3.5 h-3.5 mr-1.5" /> {formatDate(result.submittedAt)}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-6">
                          <div className="text-right">
                            <div className={`text-2xl font-black tracking-tighter ${parseFloat(result.score) >= 5 ? 'text-emerald-500' : 'text-rose-500'}`}>
                              {result.score}
                            </div>
                            <div className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Điểm / 10</div>
                          </div>
                          <div className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center group-hover:bg-slate-900 group-hover:border-slate-900 transition-all duration-500">
                             <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-white transition-colors" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="py-20 flex flex-col items-center justify-center space-y-4 opacity-40">
                    <FileText className="h-12 w-12 text-slate-300" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Chưa thực hiện bài thi nào</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PermissionProtect>
  );
}
