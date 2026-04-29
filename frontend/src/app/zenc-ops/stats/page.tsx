'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Users, FileText, BookOpen, TrendingUp, Award } from 'lucide-react';

const PIE_COLORS = ['#7e22ce', '#3b82f6', '#f59e0b', '#10b981', '#ef4444'];

export default function AdminStatsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const [usersRes, examsRes, docsRes] = await Promise.allSettled([
          api.get('/users'), api.get('/exams'), api.get('/documents'),
        ]);
        const users = usersRes.status === 'fulfilled' ? (usersRes.value.data || []) : [];
        const exams = examsRes.status === 'fulfilled' ? (examsRes.value.data?.data || []) : [];
        const docs = docsRes.status === 'fulfilled' ? (docsRes.value.data?.data || []) : [];

        const roleDist: Record<string, number> = {};
        users.forEach((u: any) => {
          const r = u.roleId?.name || 'N/A';
          roleDist[r] = (roleDist[r] || 0) + 1;
        });
        const pieData = Object.entries(roleDist).map(([name, value]) => ({ name, value }));

        const examsByMonth: Record<string, number> = {};
        exams.forEach((ex: any) => {
          const m = new Date(ex.createdAt || Date.now()).toLocaleDateString('vi-VN', { month: 'short' });
          examsByMonth[m] = (examsByMonth[m] || 0) + 1;
        });
        const barData = Object.entries(examsByMonth).map(([name, count]) => ({ name, count }));

        setStats({
          totalUsers: users.length, totalExams: exams.length, totalDocs: docs.length,
          publishedExams: exams.filter((e: any) => e.status === 'published').length,
          pieData: pieData.length > 0 ? pieData : [{ name: 'N/A', value: 1 }],
          barData: barData.length > 0 ? barData : [{ name: 'N/A', count: 0 }],
        });
      } catch { setStats(null); } finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner text="Đang tải thống kê..." /></div>;

  return (
    <PermissionProtect allowedPermissions={['USER_MANAGE', 'ROLE_MANAGE']} fallback={<div className="p-8 text-center text-red-500 font-semibold">Access Denied.</div>}>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 uppercase">Thống kê Hệ thống</h1>
          <p className="text-muted-foreground mt-1 text-sm">Tổng quan dữ liệu và phân tích hoạt động.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Người dùng', val: stats?.totalUsers || 0, icon: Users, color: 'purple' },
            { label: 'Bài thi', val: stats?.totalExams || 0, icon: FileText, color: 'blue' },
            { label: 'Đã xuất bản', val: stats?.publishedExams || 0, icon: Award, color: 'emerald' },
            { label: 'Tài liệu', val: stats?.totalDocs || 0, icon: BookOpen, color: 'amber' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} className={`rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-${item.color}-50 to-white`}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold text-slate-500">{item.label}</CardTitle>
                  <div className={`w-10 h-10 rounded-xl bg-${item.color}-100 flex items-center justify-center`}>
                    <Icon className={`h-5 w-5 text-${item.color}-600`} />
                  </div>
                </CardHeader>
                <CardContent><div className="text-3xl font-black text-slate-800">{item.val}</div></CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4 pt-6 px-6">
              <CardTitle className="text-lg font-bold text-slate-800 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />Bài thi theo tháng
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats?.barData || []}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="count" name="Số bài thi" fill="#7e22ce" radius={[8, 8, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4 pt-6 px-6">
              <CardTitle className="text-lg font-bold text-slate-800 flex items-center">
                <Users className="w-5 h-5 mr-2 text-purple-600" />Phân bổ vai trò
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stats?.pieData || []} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value" stroke="none">
                      {(stats?.pieData || []).map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                    <Legend verticalAlign="bottom" iconType="circle" formatter={(v: string) => <span className="text-sm font-medium text-slate-600 capitalize">{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PermissionProtect>
  );
}
