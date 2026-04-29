'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Trophy, ArrowRight, Bell, FileText, ChevronRight } from 'lucide-react';
import { api } from '@/lib/axios';
import Link from 'next/link';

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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Notifications */}
          <Card className="rounded-2xl border-slate-100 shadow-sm overflow-hidden flex flex-col h-[350px]">
            <CardHeader className="border-b border-slate-50 py-4 px-6 flex flex-row items-center justify-between bg-white">
              <CardTitle className="text-lg font-bold text-slate-800">Thông báo</CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-y-auto custom-scrollbar">
              <div className="divide-y divide-slate-50">
                {loading ? (
                  <div className="p-6 text-center text-slate-500">Đang tải...</div>
                ) : notifications.length > 0 ? (
                  notifications.map((note: any) => (
                    <div key={note._id || note.id} className="p-4 px-6 hover:bg-slate-50 transition-colors flex items-start space-x-4 cursor-pointer group">
                      <div className="mt-0.5 p-2 bg-blue-50 rounded-full group-hover:bg-blue-100 transition-colors flex-shrink-0">
                        <Bell className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-700 leading-snug group-hover:text-blue-600 transition-colors">{note.title}</p>
                        <p className="text-xs text-slate-400 mt-1.5 flex items-center">
                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-300 mr-2"></span>
                          {note.createdAt || note.date}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-slate-500">Chưa có thông báo nào.</div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Results */}
          <Card className="rounded-2xl border-slate-100 shadow-sm overflow-hidden flex flex-col h-[350px]">
            <CardHeader className="border-b border-slate-50 py-4 px-6 flex flex-row items-center justify-between bg-white">
              <CardTitle className="text-lg font-bold text-slate-800">Kết quả gần đây</CardTitle>
              <Link href="/results" className="text-sm font-medium text-primary hover:underline flex items-center">
                Xem tất cả <ChevronRight className="h-4 w-4 ml-0.5" />
              </Link>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-y-auto custom-scrollbar">
              <div className="divide-y divide-slate-50">
                {loading ? (
                  <div className="p-6 text-center text-slate-500">Đang tải...</div>
                ) : recentResults.length > 0 ? (
                  recentResults.map((result: any) => (
                    <div key={result._id || result.id} className="p-4 px-6 hover:bg-slate-50 transition-colors flex items-center justify-between cursor-pointer group">
                      <div className="flex items-center space-x-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm bg-primary/10 text-primary`}>
                          {result.exam?.subject?.charAt(0) || 'E'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800 group-hover:text-primary transition-colors">{result.exam?.title || result.subject}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{new Date(result.createdAt || result.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <span className="text-lg font-bold text-slate-700">{result.score}</span>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-slate-500">Chưa có kết quả thi nào.</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PermissionProtect>
  );
}
