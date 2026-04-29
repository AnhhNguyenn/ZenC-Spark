'use client';

import { Clock } from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { LogItem } from './LogItem';

interface LogEntry {
  _id: string;
  message: string;
  userId?: string;
  level: 'info' | 'warning' | 'error' | 'success';
  createdAt: string;
  context?: string;
}

interface LogListProps {
  logs: LogEntry[];
  loading: boolean;
}

export function LogList({ logs, loading }: LogListProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <LoadingSpinner className="text-purple-600" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <div className="w-16 h-16 bg-slate-50/80 rounded-2xl flex items-center justify-center mb-4 border border-slate-100 shadow-sm">
          <Clock className="w-8 h-8 text-slate-400" />
        </div>
        <p className="font-semibold text-slate-700">Chưa có nhật ký nào</p>
        <p className="text-xs mt-1 text-slate-400 text-center max-w-xs">
          Các hoạt động sẽ được hệ thống ghi nhận tự động khi có sự kiện.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-100/60">
      {logs.map((log) => (
        <LogItem key={log._id} log={log} />
      ))}
    </div>
  );
}
