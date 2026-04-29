'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Activity } from 'lucide-react';
import { LogFilters } from './components/LogFilters';
import { LogList } from './components/LogList';

interface LogEntry {
  _id: string;
  message: string;
  userId?: string;
  level: 'info' | 'warning' | 'error' | 'success';
  createdAt: string;
  context?: string;
}

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const levelParam = filter !== 'all' ? `?level=${filter}` : '';
      const res = await api.get(`/logs${levelParam}`);
      setLogs(res.data.data || []);
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [filter]);

  return (
    <PermissionProtect 
      allowedPermissions={['ROLE_MANAGE']} 
      fallback={<div className="p-8 text-center text-red-500 font-semibold">Access Denied.</div>}
    >
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 uppercase">Nhật ký Hệ thống</h1>
            <p className="text-muted-foreground mt-1 text-sm">Theo dõi hoạt động và sự kiện trên hệ thống.</p>
          </div>
          <LogFilters filter={filter} setFilter={setFilter} />
        </div>

        <Card className="rounded-2xl border border-slate-100 shadow-sm overflow-hidden bg-white">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4 pt-6 px-6">
            <CardTitle className="text-base font-bold text-slate-800 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-purple-600" />
              Lịch sử hoạt động
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <LogList logs={logs} loading={loading} />
          </CardContent>
        </Card>
      </div>
    </PermissionProtect>
  );
}
