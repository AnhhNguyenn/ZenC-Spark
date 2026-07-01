'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Trophy, ArrowRight, Bell, FileText, ChevronRight, Clock, Calendar } from 'lucide-react';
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

  const formatDate = (date: any) => {
    if (!date) return '';
    try {
      return new Intl.DateTimeFormat('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date(date));
    } catch (e) {
      return date;
    }
  };

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied. Please log in.</div>}>
      <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        {/* Futuristic Hero Section */}
        <section className="relative group">
           <div className="absolute -inset-1 bg-gradient-to-r from-primary to-blue-600 rounded-[3rem] blur opacity-10 group-hover:opacity-20 transition duration-1000 group-hover:duration-200"></div>
           <div className="relative glass-card rounded-[3rem] p-10 md:p-14 overflow-hidden border-white/50">
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full premium-gradient blur-[100px] opacity-10 animate-pulse"></div>
              <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 rounded-full bg-cyan-500 blur-[100px] opacity-10"></div>
              
              <div className="flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
                 <div className="space-y-6 text-center lg:text-left max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10">
                       <div className="w-2 h-2 rounded-full bg-primary animate-ping"></div>
                       <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Hệ thống đã sẵn sàng</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none uppercase">
                       Chào buổi sáng, <br/>
                       <span className="text-gradient">{user?.fullName?.split(' ').pop() || 'Học viên'}!</span>
                    </h1>
                    <p className="text-slate-500 font-bold text-lg leading-relaxed">
                       Hôm nay là một ngày tuyệt vời để chinh phục những thử thách mới. Bạn đã sẵn sàng để nâng hạng chưa?
                    </p>
                    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4">
                       <Link href="/learning">
                          <Button className="h-16 px-10 rounded-2xl bg-slate-900 hover:bg-primary text-white font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-200 hover:shadow-primary/40 transition-all active:scale-95 gap-3">
                             Tiếp tục học <ArrowRight className="w-5 h-5" />
                          </Button>
                       </Link>
                       <Button variant="ghost" className="h-16 px-8 rounded-2xl border-2 border-slate-100 hover:border-primary hover:bg-primary/5 text-slate-600 font-black text-xs uppercase tracking-[0.2em] transition-all">
                          Xem lịch thi
                       </Button>
                    </div>
                 </div>

                 {/* High-fidelity Upcoming Exam Widget */}
                 <div className="w-full lg:w-[400px]">
                    <div className="glass-card rounded-[2.5rem] p-8 border-white bg-white/40 shadow-2xl shadow-slate-100 relative overflow-hidden group/exam transition-transform hover:-translate-y-2 duration-500">
                       <div className="absolute top-0 right-0 w-32 h-32 premium-gradient blur-[60px] opacity-10"></div>
                       {upcomingExam ? (
                         <>
                           <div className="flex justify-between items-start mb-8">
                              <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-xl shadow-slate-200">
                                 <Calendar className="w-6 h-6" />
                              </div>
                              <Badge className="bg-primary/10 text-primary border-none rounded-full font-black text-[10px] uppercase tracking-widest px-4 py-1.5">Sắp diễn ra</Badge>
                           </div>
                           <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-2 leading-tight">{upcomingExam.title}</h3>
                           <div className="space-y-4">
                              <div className="flex items-center gap-3 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                                 <Clock className="w-4 h-4 text-primary" /> {upcomingExam.date}
                              </div>
                              <div className="p-4 bg-slate-50/50 rounded-2xl border border-white flex items-center justify-between">
                                 <div className="flex -space-x-2">
                                    {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200"></div>)}
                                    <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-900 text-white text-[8px] font-black flex items-center justify-center">+42</div>
                                 </div>
                                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Học viên tham gia</p>
                              </div>
                           </div>
                         </>
                       ) : (
                         <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                            <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center text-slate-200">
                               <Trophy className="w-10 h-10" />
                            </div>
                            <div>
                               <p className="text-sm font-black text-slate-900 uppercase tracking-tight">Kỳ thi trống</p>
                               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Chưa có lịch thi nào được xếp</p>
                            </div>
                         </div>
                       )}
                    </div>
                 </div>
              </div>
           </div>
        </section>

        {/* Dynamic Stats Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
           <div className="glass-card p-8 rounded-[2.5rem] border-white group/stat hover:border-primary/20 transition-all duration-500">
              <div className="flex items-center justify-between mb-6">
                 <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover/stat:bg-indigo-600 group-hover/stat:text-white transition-all duration-500 shadow-inner group-hover/stat:shadow-lg group-hover/stat:shadow-indigo-200">
                    <FileText className="w-6 h-6" />
                 </div>
                 <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Exams Completed</div>
              </div>
              <div className="flex items-baseline gap-2">
                 <span className="text-5xl font-black text-slate-900 tracking-tighter">{stats.totalExams}</span>
                 <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">+12% Since last week</span>
              </div>
              <div className="w-full h-1.5 bg-slate-50 rounded-full mt-6 overflow-hidden">
                 <div className="h-full bg-indigo-600 w-2/3 rounded-full"></div>
              </div>
           </div>

           <div className="glass-card p-8 rounded-[2.5rem] border-white group/stat hover:border-primary/20 transition-all duration-500">
              <div className="flex items-center justify-between mb-6">
                 <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover/stat:bg-emerald-600 group-hover/stat:text-white transition-all duration-500 shadow-inner group-hover/stat:shadow-lg group-hover/stat:shadow-emerald-200">
                    <BookOpen className="w-6 h-6" />
                 </div>
                 <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Average Score</div>
              </div>
              <div className="flex items-baseline gap-2">
                 <span className="text-5xl font-black text-slate-900 tracking-tighter">{stats.avgScore.toFixed(1)}</span>
                 <span className="text-xl font-black text-slate-300">/ 10</span>
              </div>
              <div className="w-full h-1.5 bg-slate-50 rounded-full mt-6 overflow-hidden">
                 <div className="h-full bg-emerald-500 w-[85%] rounded-full"></div>
              </div>
           </div>

           <div className="glass-card p-8 rounded-[2.5rem] border-white group/stat hover:border-primary/20 transition-all duration-500 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover/stat:opacity-10 transition-opacity">
                 <Trophy className="w-32 h-32" />
              </div>
              <div className="flex items-center justify-between mb-6 relative z-10">
                 <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover/stat:bg-amber-600 group-hover/stat:text-white transition-all duration-500 shadow-inner group-hover/stat:shadow-lg group-hover/stat:shadow-amber-200">
                    <Trophy className="w-6 h-6" />
                 </div>
                 <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Global Ranking</div>
              </div>
              <div className="flex items-baseline gap-2 relative z-10">
                 <span className="text-5xl font-black text-slate-900 tracking-tighter">#{stats.rank || 'N/A'}</span>
                 <span className="text-sm font-black text-slate-400">/ {stats.totalUsers || 0}</span>
              </div>
              <div className="mt-6 flex items-center gap-2 relative z-10">
                 <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Top 5% of all users</p>
              </div>
           </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Notifications Widget */}
          <div className="glass-card rounded-[3rem] border-white flex flex-col h-[550px] overflow-hidden shadow-2xl shadow-slate-200/50">
            <div className="p-10 border-b border-slate-50 flex items-center justify-between bg-white/40 backdrop-blur-md">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20">
                    <Bell className="w-6 h-6" />
                 </div>
                 <div>
                    <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Thông báo</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cập nhật mới nhất</p>
                 </div>
              </div>
              <Button variant="ghost" size="sm" className="rounded-full text-[10px] font-black uppercase tracking-widest text-primary px-4">Đánh dấu đã đọc</Button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {loading ? (
                <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-50">
                   <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang kết nối...</p>
                </div>
              ) : notifications.length > 0 ? (
                notifications.map((note: any) => (
                  <div key={note._id || note.id} className="group p-6 rounded-[2rem] hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all duration-300 relative overflow-hidden">
                    <div className="flex items-start gap-5 relative z-10">
                       <div className={cn(
                          "w-3 h-3 rounded-full mt-2 shrink-0 transition-transform group-hover:scale-150",
                          note.isRead ? "bg-slate-200" : "bg-primary glow-shadow"
                       )}></div>
                       <div className="space-y-3">
                          <p className="text-lg font-black text-slate-800 leading-tight group-hover:text-primary transition-colors uppercase tracking-tight">{note.title}</p>
                          <p className="text-sm text-slate-500 font-medium leading-relaxed line-clamp-2">{note.message}</p>
                          <div className="flex items-center gap-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
                             <Clock className="w-3.5 h-3.5" /> {formatDate(note.createdAt)}
                          </div>
                       </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 opacity-30">
                   <Bell className="w-20 h-20 mb-4 text-slate-200" />
                   <p className="text-xs font-black uppercase tracking-widest">Mọi thứ đều ổn!</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Results Widget */}
          <div className="glass-card rounded-[3rem] border-white flex flex-col h-[550px] overflow-hidden shadow-2xl shadow-slate-200/50">
            <div className="p-10 border-b border-slate-50 flex items-center justify-between bg-white/40 backdrop-blur-md">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-lg shadow-slate-900/20">
                    <Trophy className="w-6 h-6" />
                 </div>
                 <div>
                    <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Hoạt động</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kết quả thi gần đây</p>
                 </div>
              </div>
              <Link href="/results">
                 <Button variant="ghost" size="sm" className="rounded-full text-[10px] font-black uppercase tracking-widest text-primary px-4 gap-2">
                    Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
                 </Button>
              </Link>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {loading ? (
                <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-50">
                   <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang đồng bộ...</p>
                </div>
              ) : recentResults.length > 0 ? (
                recentResults.map((result: any) => (
                  <Link href={`/results/${result._id}`} key={result._id || result.id} className="block group">
                    <div className="p-6 rounded-[2.5rem] bg-white border border-slate-50 group-hover:border-primary/20 group-hover:shadow-2xl group-hover:shadow-slate-100 transition-all duration-500 flex items-center justify-between relative overflow-hidden">
                       <div className="flex items-center gap-6 relative z-10">
                          <div className="w-16 h-16 rounded-[1.5rem] bg-slate-50 text-slate-400 flex items-center justify-center font-black text-xl group-hover:bg-primary group-hover:text-white transition-all duration-700 shadow-inner group-hover:-rotate-6">
                             {result.examId?.subject?.charAt(0) || 'E'}
                          </div>
                          <div className="space-y-2">
                             <p className="text-lg font-black text-slate-800 uppercase tracking-tighter group-hover:text-primary transition-colors">{result.examId?.title || 'BÀI THI'}</p>
                             <div className="flex items-center gap-4">
                                <span className="flex items-center text-[9px] font-black text-slate-300 uppercase tracking-widest">
                                   <Calendar className="w-3.5 h-3.5 mr-2" /> {formatDate(result.submittedAt)}
                                </span>
                             </div>
                          </div>
                       </div>
                       <div className="flex flex-col items-end gap-1 relative z-10">
                          <div className={cn(
                             "text-4xl font-black tracking-tighter",
                             parseFloat(result.score) >= 8 ? "text-emerald-500" : parseFloat(result.score) >= 5 ? "text-primary" : "text-rose-500"
                          )}>
                             {result.score}
                          </div>
                          <div className="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em]">Score / 10</div>
                       </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 opacity-30">
                   <FileText className="w-20 h-20 mb-4 text-slate-200" />
                   <p className="text-xs font-black uppercase tracking-widest">Bắt đầu bài thi đầu tiên ngay!</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </PermissionProtect>
  );
}
