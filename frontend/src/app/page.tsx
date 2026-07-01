'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/axios';
import { Search, BookOpen, Users, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function Home() {
  const [exams, setExams] = useState([]);
  const [stats, setStats] = useState({ users: 0, exams: 0, results: 0, docs: 0, satisfaction: 98 });
  
  useEffect(() => {
    api.get('/exams').then(res => setExams(res.data.data.slice(0, 3))).catch(console.error);
    api.get('/system/stats').then(res => setStats(res.data)).catch(console.error);
  }, []);

  return (
      <div className="min-h-screen bg-[#fcfdfe] selection:bg-primary/10">
        {/* Futuristic Transparent Header */}
        <header className="fixed top-0 z-[100] w-full bg-white/40 backdrop-blur-3xl border-b border-white/20 transition-all duration-500">
          <div className="max-w-7xl mx-auto px-6 md:px-12 h-20 flex items-center justify-between">
            <Link href="/" className="group flex items-center gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl premium-gradient flex items-center justify-center text-white font-black text-lg md:text-xl shadow-2xl shadow-primary/20 group-hover:rotate-12 transition-transform duration-500">Z</div>
              <span className="font-black text-xl md:text-2xl tracking-tighter text-slate-900 uppercase">ZenC-Spark</span>
            </Link>
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/login">
                <Button variant="ghost" className="rounded-2xl text-slate-600 hover:text-primary font-black uppercase tracking-widest text-[8px] md:text-[10px] px-4 md:px-8 transition-all">Login</Button>
              </Link>
              <Link href="/register">
                <Button className="rounded-2xl bg-slate-900 text-white hover:bg-primary px-4 md:px-8 font-black uppercase tracking-widest text-[8px] md:text-[10px] shadow-2xl shadow-slate-200 transition-all active:scale-95">Get Started</Button>
              </Link>
            </div>
          </div>
        </header>

        {/* Breakthrough Hero Section */}
        <div className="w-full h-screen min-h-[800px] relative overflow-hidden flex flex-col items-center justify-center text-center px-6">
          <img 
            src="/futuristic_education_bg_1778141331841.png" 
            alt="Hero Background" 
            className="absolute inset-0 w-full h-full object-cover scale-105 animate-pulse duration-[10000ms]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-white/80 to-[#fcfdfe]"></div>
          
          <div className="max-w-4xl mx-auto space-y-10 relative z-10 animate-in fade-in slide-in-from-bottom-12 duration-1000">
            <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-md mb-4">
               <div className="w-2 h-2 rounded-full bg-primary animate-ping"></div>
               <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">AI-Powered Learning Revolution</span>
            </div>
            
            <h1 className="text-4xl md:text-8xl font-black text-slate-900 tracking-tighter leading-[0.9] uppercase">
               Master Your <br/>
               <span className="text-gradient italic">Knowledge.</span>
            </h1>
            
            <p className="text-lg md:text-2xl text-slate-500 font-bold max-w-2xl mx-auto leading-relaxed">
               Nền tảng ôn thi trắc nghiệm thế hệ mới, tích hợp trí tuệ nhân tạo giúp bạn bứt phá điểm số và làm chủ mọi kỳ thi.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-6">
               <Link href="/register">
                  <Button className="h-16 md:h-20 px-12 md:px-16 rounded-[2rem] bg-slate-900 hover:bg-primary text-white font-black uppercase tracking-[0.3em] text-[10px] md:text-xs shadow-[0_40px_80px_-20px_rgba(15,23,42,0.3)] transition-all duration-500 active:scale-95">
                     Start Learning Now
                  </Button>
               </Link>
               <div className="flex items-center gap-4 px-8 py-5 bg-white/50 backdrop-blur-xl rounded-[2rem] border border-white/50 shadow-xl">
                  <Users className="w-6 h-6 text-primary" />
                  <span className="text-sm font-black text-slate-700 tracking-tighter uppercase">{stats.users.toLocaleString()}+ Students Joined</span>
               </div>
            </div>
          </div>
          
          {/* Animated Scroll Indicator */}
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 animate-bounce opacity-50">
             <div className="w-px h-12 bg-slate-300"></div>
             <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.4em] rotate-180 [writing-mode:vertical-lr]">Scroll</span>
          </div>
        </div>

        {/* High-Fidelity Stats Section */}
        <div className="max-w-6xl w-full mx-auto px-6 -mt-32 relative z-50">
          <div className="glass-card rounded-[3rem] md:rounded-[4rem] p-8 md:p-20 grid grid-cols-1 md:grid-cols-3 gap-12 divide-y md:divide-y-0 md:divide-x divide-slate-100 border-white/50 shadow-[0_60px_120px_-30px_rgba(0,0,0,0.08)]">
            <div className="flex flex-col items-center text-center space-y-4 group">
              <div className="w-20 h-20 rounded-[2rem] bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all duration-500">
                 <FileText className="w-8 h-8"/>
              </div>
              <div>
                 <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">{stats.exams}<span className="text-primary">+</span></h3>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Premium Exam Sets</p>
              </div>
            </div>
            <div className="flex flex-col items-center text-center space-y-4 group md:pt-0 pt-12">
              <div className="w-20 h-20 rounded-[2rem] bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-cyan-500/10 group-hover:text-cyan-600 transition-all duration-500">
                 <BookOpen className="w-8 h-8"/>
              </div>
              <div>
                 <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">{stats.docs}<span className="text-cyan-500">+</span></h3>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Elite Subject Categories</p>
              </div>
            </div>
            <div className="flex flex-col items-center text-center space-y-4 group md:pt-0 pt-12">
              <div className="w-20 h-20 rounded-[2rem] bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-rose-500/10 group-hover:text-rose-600 transition-all duration-500">
                 <Users className="w-8 h-8"/>
              </div>
              <div>
                 <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">{stats.satisfaction}<span className="text-rose-500">%</span></h3>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Success Satisfaction</p>
              </div>
            </div>
          </div>
        </div>

        {/* Breakthrough Content Preview */}
        <main className="max-w-7xl mx-auto px-6 md:px-12 py-32 space-y-24">
          <div className="flex flex-col md:flex-row items-end justify-between gap-8">
             <div className="space-y-4">
                <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">New Arrivals</p>
                <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase leading-none">Latest <span className="text-gradient">Challenges.</span></h2>
             </div>
             <Link href="/exams">
                <Button variant="ghost" className="text-[10px] font-black uppercase tracking-[0.3em] hover:text-primary transition-all flex items-center gap-3">
                   View All Exams <div className="w-8 h-px bg-slate-300"></div>
                </Button>
             </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {exams.length > 0 ? exams.map((exam: any) => (
              <div key={exam._id} className="group glass-card rounded-[3.5rem] border-white/50 p-10 space-y-10 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 premium-gradient opacity-0 group-hover:opacity-5 blur-3xl transition-opacity"></div>
                
                <div className="w-20 h-20 rounded-[2rem] bg-slate-900 text-white flex items-center justify-center shadow-xl group-hover:rotate-12 transition-transform duration-500">
                  <FileText className="w-8 h-8" />
                </div>
                
                <div className="space-y-3">
                  <h4 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-tight group-hover:text-primary transition-colors">{exam.title}</h4>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{exam.questionIds?.length || 0} Total Questions</p>
                </div>
                
                <Link href={`/exams/${exam._id}`} className="block">
                  <Button className="w-full h-16 rounded-2xl bg-slate-50 text-slate-900 group-hover:bg-slate-900 group-hover:text-white font-black uppercase tracking-widest text-[10px] transition-all duration-500 shadow-sm group-hover:shadow-xl">Start Mission</Button>
                </Link>
              </div>
            )) : (
              <div className="col-span-full py-32 glass-card rounded-[4rem] text-center">
                 <p className="text-slate-300 font-black uppercase tracking-[0.4em] italic text-lg">No Missions available at this coordinate.</p>
              </div>
            )}
          </div>
        </main>

        {/* Simple Breakthrough Footer */}
        <footer className="w-full py-20 px-6 border-t border-slate-50 bg-white">
           <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-xl premium-gradient flex items-center justify-center text-white font-black">Z</div>
                 <span className="font-black text-lg tracking-tighter text-slate-900 uppercase">ZenC-Spark</span>
              </div>
              <div className="flex gap-12">
                 <Link href="#" className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">Privacy</Link>
                 <Link href="#" className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">Terms</Link>
                 <Link href="#" className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">Security</Link>
              </div>
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">© 2026 ZEN-ENGINEERING GROUP</p>
           </div>
        </footer>
      </div>
  );
}
