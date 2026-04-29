'use client';

import { Clock, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface LogEntry {
  _id: string;
  message: string;
  userId?: string;
  level: 'info' | 'warning' | 'error' | 'success';
  createdAt: string;
  context?: string;
}

interface LogItemProps {
  log: LogEntry;
}

export function LogItem({ log }: LogItemProps) {
  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'info': return <Info className="w-4 h-4 text-blue-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'success': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      default: return <Info className="w-4 h-4 text-slate-500" />;
    }
  };

  const getLevelBadge = (level: string) => {
    const styles: Record<string, string> = {
      info: 'bg-blue-100 text-blue-700 border-blue-200',
      warning: 'bg-amber-100 text-amber-700 border-amber-200',
      error: 'bg-red-100 text-red-700 border-red-200',
      success: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    };
    return styles[level] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50/30 transition-colors">
      <div className="mt-1 flex-shrink-0">{getLevelIcon(log.level)}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-semibold text-sm text-slate-800 leading-tight">
            {log.message}
          </span>
          <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getLevelBadge(log.level)}`}>
            {log.level}
          </span>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-500">
          {log.context && (
            <span>
              Khu vực: <span className="font-medium text-slate-700">{log.context}</span>
            </span>
          )}
          {log.userId && (
            <span>
              ID Người dùng: <span className="font-mono text-slate-600 bg-slate-100 px-1 py-0.5 rounded text-[10px]">{log.userId}</span>
            </span>
          )}
        </div>
      </div>
      <div className="text-xs text-slate-400 shrink-0 flex items-center gap-1 self-center">
        <Clock className="w-3.5 h-3.5" />
        {new Date(log.createdAt).toLocaleString('vi-VN')}
      </div>
    </div>
  );
}
