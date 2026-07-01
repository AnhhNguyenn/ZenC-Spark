'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, BookOpen, FileText, LayoutTemplate, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

import { Button } from '@/components/ui/button';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ users: 0, exams: 0, results: 0, docs: 0 });
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const [usersRes, examsRes, docsRes] = await Promise.allSettled([
          api.get('/users'),
          api.get('/exams'),
          api.get('/documents'),
        ]);

        const users = usersRes.status === 'fulfilled' ? (usersRes.value.data || []) : [];
        const exams = examsRes.status === 'fulfilled' ? (examsRes.value.data?.data || []) : [];
        const docs = docsRes.status === 'fulfilled' ? (docsRes.value.data?.data || []) : [];

        setStats({
          users: users.length,
          exams: exams.length,
          results: 0, 
          docs: docs.length,
        });

        const dayMap: Record<string, number> = { 'T2': 0, 'T3': 0, 'T4': 0, 'T5': 0, 'T6': 0, 'T7': 0, 'CN': 0 };
        const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
        exams.forEach((ex: any) => {
          const d = new Date(ex.createdAt || Date.now()).getDay();
          dayMap[dayNames[d]] = (dayMap[dayNames[d]] || 0) + 1;
        });
        setChartData(Object.entries(dayMap).map(([name, value]) => ({ name, value })));
      } catch {
        // Keep defaults
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner text="Connecting to Command Center..." /></div>;

  return (
    <div className="animate-in fade-in duration-700 space-y-12">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Admin Hero Section - Fully Responsive */}
        <div className="relative overflow-hidden rounded-[3rem] md:rounded-[4rem] bg-white/5 border border-white/10 p-8 md:p-20 text-white shadow-2xl">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-600/10 blur-[120px] rounded-full -mr-40 -mt-40"></div>
          
          <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-12">
            <div className="space-y-6 text-center xl:text-left">
              <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 backdrop-blur-md">
                 <div className="w-2 h-2 rounded-full bg-purple-500 animate-ping"></div>
                 <span className="text-[10px] font-black text-purple-400 uppercase tracking-[0.3em]">System Superuser</span>
              </div>
              <h1 className="text-4xl md:text-7xl font-black tracking-tighter uppercase leading-none">
                 ZenC-Spark <br/>
                 <span className="text-gradient italic">Operations</span>
              </h1>
              <p className="text-slate-400 text-sm md:text-lg font-bold max-w-xl leading-relaxed mx-auto xl:mx-0">
                 Trung tâm điều hành cấp cao. Giám sát toàn bộ thực thể hệ thống và thực thi các giao thức quản trị.
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 w-full xl:w-auto">
               <div className="glass-card p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-white/5 border-white/10 text-center flex flex-col items-center justify-center min-w-[160px]">
                  <Users className="w-6 h-6 text-purple-500 mb-4" />
                  <p className="text-3xl md:text-4xl font-black text-white">{stats.users}</p>
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-2">Active Personnel</p>
               </div>
               <div className="glass-card p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-white/5 border-white/10 text-center flex flex-col items-center justify-center min-w-[160px]">
                  <FileText className="w-6 h-6 text-pink-500 mb-4" />
                  <p className="text-3xl md:text-4xl font-black text-white">{stats.exams}</p>
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-2">Deployment Sets</p>
               </div>
            </div>
          </div>
        </div>

        {/* Detailed Analytics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Activity Chart */}
          <div className="lg:col-span-2 group glass-card p-6 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] bg-white/5 border-white/10 shadow-2xl">
             <div className="flex items-center justify-between mb-10">
                <div className="space-y-1">
                   <h3 className="text-xl md:text-2xl font-black text-white tracking-tighter uppercase">Activity Flow</h3>
                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Global engagement metrics</p>
                </div>
                <Activity className="w-6 h-6 text-purple-600 animate-pulse" />
             </div>
             
             <div className="h-64 md:h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 10, fontWeight: 900}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 10, fontWeight: 900}} />
                    <Tooltip
                      contentStyle={{backgroundColor: '#0f172a', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', padding: '20px'}}
                      itemStyle={{color: '#9333ea', fontWeight: 900, fontSize: '14px'}}
                      cursor={{stroke: 'rgba(255,255,255,0.1)', strokeWidth: 4}}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#9333ea" 
                      strokeWidth={6} 
                      dot={{r: 6, fill: '#0f172a', stroke: '#9333ea', strokeWidth: 3}} 
                      activeDot={{r: 10, fill: '#9333ea', stroke: '#fff', strokeWidth: 4}} 
                    />
                  </LineChart>
                </ResponsiveContainer>
             </div>
          </div>

          {/* System Health & Fast Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-8">
             <div className="glass-card p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] bg-white/5 border-white/10 shadow-2xl">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-8">System Integrity</h4>
                <div className="space-y-6">
                   <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-400">Core Network</span>
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
                   </div>
                   <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-400">AI Intelligence</span>
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
                   </div>
                   <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-400">Data Vault</span>
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
                   </div>
                </div>
                <div className="mt-10 pt-8 border-t border-white/5">
                   <div className="flex items-center gap-4">
                      <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                         <div className="w-[99.9%] h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"></div>
                      </div>
                      <span className="text-[9px] font-black text-purple-400 uppercase tracking-widest">Optimized</span>
                   </div>
                </div>
             </div>

             <div className="group glass-card p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] bg-white/5 border-white/10 shadow-2xl hover:bg-purple-600 transition-all duration-500 cursor-pointer">
                <div className="flex items-center justify-between mb-4">
                   <LayoutTemplate className="w-8 h-8 text-purple-500 group-hover:text-white transition-colors" />
                   <span className="text-4xl font-black text-white">{stats.docs}</span>
                </div>
                <p className="text-[9px] font-black text-slate-500 group-hover:text-purple-200 uppercase tracking-widest transition-colors">Knowledge Base Assets</p>
                <div className="mt-8 flex items-center gap-2 text-white/40 group-hover:text-white transition-colors">
                   <span className="text-[10px] font-black uppercase tracking-widest">Sync Active</span>
                   <div className="flex-1 h-px bg-white/10 group-hover:bg-white/20"></div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
