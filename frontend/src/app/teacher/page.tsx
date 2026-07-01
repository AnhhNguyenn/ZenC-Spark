'use client';

import { Button } from '@/components/ui/button';
import { Activity } from 'lucide-react';

export default function TeacherDashboardPage() {
  return (
    <div className="teacher-theme min-h-screen bg-[#fcfdfe] animate-in fade-in duration-700">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Educator Hero Section */}
        <div className="relative overflow-hidden rounded-[3.5rem] bg-slate-900 p-12 md:p-16 text-white shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/20 blur-[100px] rounded-full -mr-20 -mt-20"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-500/10 blur-[80px] rounded-full -ml-20 -mb-20"></div>
          
          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em]">Educator Command Center</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase leading-none">
               Chào mừng, <span className="text-emerald-400">Giảng viên!</span>
            </h1>
            <p className="text-slate-400 text-lg font-bold max-w-2xl leading-relaxed">
               Hệ thống đã sẵn sàng. Hôm nay bạn muốn kiến tạo nội dung mới hay đánh giá tiến độ của sinh viên?
            </p>
            
            <div className="flex gap-6 pt-4">
               <div className="text-center">
                  <p className="text-2xl font-black text-white">24</p>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Courses</p>
               </div>
               <div className="w-px h-10 bg-white/10"></div>
               <div className="text-center">
                  <p className="text-2xl font-black text-white">856</p>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Questions Bank</p>
               </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Quick Action: Course Management */}
          <div className="group glass-card p-10 rounded-[3rem] border-white/50 shadow-2xl shadow-slate-100 hover:shadow-emerald-500/5 transition-all duration-500 hover:-translate-y-2">
             <div className="w-20 h-20 rounded-[2rem] bg-emerald-50 text-emerald-600 flex items-center justify-center mb-10 shadow-inner group-hover:bg-emerald-500 group-hover:text-white transition-all duration-500 group-hover:rotate-6">
                <BookOpen className="w-8 h-8" />
             </div>
             <div className="space-y-4">
                <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Courses</h3>
                <p className="text-sm font-bold text-slate-500 leading-relaxed">Quản lý lộ trình học tập, tài liệu và phân phối nội dung cho sinh viên.</p>
                <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:bg-emerald-50 w-full rounded-2xl h-14 mt-4">Manage Academy</Button>
             </div>
          </div>

          {/* Quick Action: Question Bank */}
          <div className="group glass-card p-10 rounded-[3rem] border-white/50 shadow-2xl shadow-slate-100 hover:shadow-emerald-500/5 transition-all duration-500 hover:-translate-y-2">
             <div className="w-20 h-20 rounded-[2rem] bg-teal-50 text-teal-600 flex items-center justify-center mb-10 shadow-inner group-hover:bg-teal-500 group-hover:text-white transition-all duration-500 group-hover:rotate-6">
                <HelpCircle className="w-8 h-8" />
             </div>
             <div className="space-y-4">
                <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Library</h3>
                <p className="text-sm font-bold text-slate-500 leading-relaxed">Xây dựng ngân hàng câu hỏi thông minh, hỗ trợ nhập liệu hàng loạt và AI tagging.</p>
                <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest text-teal-600 hover:bg-teal-50 w-full rounded-2xl h-14 mt-4">Open Library</Button>
             </div>
          </div>

          {/* Quick Action: Exams */}
          <div className="group glass-card p-10 rounded-[3rem] border-white/50 shadow-2xl shadow-slate-100 hover:shadow-emerald-500/5 transition-all duration-500 hover:-translate-y-2">
             <div className="w-20 h-20 rounded-[2rem] bg-slate-900 text-white flex items-center justify-center mb-10 shadow-2xl group-hover:bg-emerald-600 transition-all duration-500 group-hover:rotate-6">
                <FileText className="w-8 h-8" />
             </div>
             <div className="space-y-4">
                <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Assessments</h3>
                <p className="text-sm font-bold text-slate-500 leading-relaxed">Tổ chức các kỳ thi trực tuyến, thiết lập thời gian và giám sát kết quả trực tiếp.</p>
                <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest text-slate-900 hover:bg-slate-50 w-full rounded-2xl h-14 mt-4">Launch Mission</Button>
             </div>
          </div>
        </div>

        {/* Activity Preview Section */}
        <div className="glass-card p-12 rounded-[4rem] border-white/50 shadow-2xl shadow-slate-100">
           <div className="flex items-center justify-between mb-12">
              <div className="space-y-2">
                 <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Performance Overview</h2>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Real-time engagement metrics</p>
              </div>
              <Button variant="outline" className="rounded-2xl border-slate-100 font-black text-[10px] uppercase tracking-widest h-12 px-8">Full Reports</Button>
           </div>
           
           <div className="h-64 flex items-center justify-center bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-100">
              <div className="text-center space-y-4">
                 <Activity className="w-12 h-12 text-slate-200 mx-auto" />
                 <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Biểu đồ hiệu suất đang được đồng bộ...</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
