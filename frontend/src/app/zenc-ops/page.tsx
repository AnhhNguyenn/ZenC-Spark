'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, BookOpen, FileText, LayoutTemplate, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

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
          results: 0, // Will be populated when /api/results endpoint exists
          docs: docs.length,
        });

        // Build chart from real exam creation dates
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

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner text="Đang tải Dashboard..." /></div>;

  const cards = [
    { label: 'Người dùng', value: stats.users, icon: Users, bg: 'bg-blue-50', color: 'text-blue-500' },
    { label: 'Đề thi', value: stats.exams, icon: LayoutTemplate, bg: 'bg-green-50', color: 'text-green-500' },
    { label: 'Bài làm', value: stats.results, icon: FileText, bg: 'bg-orange-50', color: 'text-orange-500' },
    { label: 'Tài liệu', value: stats.docs, icon: BookOpen, bg: 'bg-red-50', color: 'text-red-500' },
  ];

  return (
    <PermissionProtect allowedPermissions={['ROLE_MANAGE', 'USER_MANAGE', 'COURSE_CREATE', 'COURSE_READ']} fallback={<div className="p-8 text-center text-red-500 font-semibold">Access Denied. Admin Privileges Required.</div>}>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Tổng quan hệ thống</h1>
          <p className="text-slate-500 mt-1">Các chỉ số quan trọng của ZenC-Spark</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <Card key={c.label} className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold text-slate-500">{c.label}</CardTitle>
                  <div className={`w-8 h-8 rounded-full ${c.bg} flex items-center justify-center`}>
                    <Icon className={`h-4 w-4 ${c.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-black text-slate-800">{c.value.toLocaleString()}</div>
                  <p className="text-xs text-slate-500 font-medium mt-1">{c.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4 pt-6 px-6">
            <CardTitle className="text-lg font-bold text-slate-800 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-purple-600" />
              Lượt tạo đề thi theo ngày trong tuần
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                    itemStyle={{color: '#7e22ce', fontWeight: 'bold'}}
                    cursor={{stroke: '#f1f5f9', strokeWidth: 2}}
                  />
                  <Line type="monotone" dataKey="value" stroke="#7e22ce" strokeWidth={4} dot={{r: 4, fill: '#fff', stroke: '#7e22ce', strokeWidth: 2}} activeDot={{r: 6, fill: '#7e22ce', stroke: '#fff', strokeWidth: 2}} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </PermissionProtect>
  );
}
