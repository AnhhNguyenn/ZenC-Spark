'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Button } from '@/components/ui/button';
import { History, CheckCircle, XCircle, Search, Calendar, FileText } from 'lucide-react';
import Link from 'next/link';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function ExamHistoryPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/exams/history/me');
        setHistory(res.data);
      } catch (error) {
        console.error('Failed to fetch history', error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    }).replace(',', ' -');
  };

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied</div>}>
      <div className="min-h-screen bg-slate-50 py-10 px-6 animate-in fade-in duration-500">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 uppercase">Lịch sử làm bài</h1>
            <div className="flex bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-600 shadow-sm items-center">
              <Calendar className="w-4 h-4 mr-2 text-slate-400" />
              Tất cả bài thi
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            {loading ? (
              <div className="py-20 flex justify-center"><LoadingSpinner text="Đang tải lịch sử..." /></div>
            ) : history.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-500 text-sm">
                      <th className="px-6 py-4 font-semibold">Đề thi</th>
                      <th className="px-6 py-4 font-semibold">Thời gian nộp</th>
                      <th className="px-6 py-4 font-semibold text-center">Điểm số</th>
                      <th className="px-6 py-4 font-semibold text-center">Trạng thái</th>
                      <th className="px-6 py-4 font-semibold text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {history.map((record) => {
                      // Support both old 'percentage' and new 'score' based calculation
                      let score10 = '0.0';
                      if (record.percentage !== undefined) {
                        score10 = (record.percentage / 10).toFixed(1);
                      } else if (record.score !== undefined && record.totalScore) {
                        score10 = ((record.score / record.totalScore) * 10).toFixed(1);
                      }
                      
                      const isPass = parseFloat(score10) >= 5.0;

                      return (
                        <tr key={record._id} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="px-6 py-5">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                <FileText className="w-5 h-5" />
                              </div>
                              <span className="font-bold text-slate-800 group-hover:text-primary transition-colors">
                                {record.examId?.title || record.exam?.title || 'Bài thi trắc nghiệm'}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-5 text-sm font-medium text-slate-500">
                            {formatDate(record.submittedAt || record.createdAt)}
                          </td>
                          <td className="px-6 py-5 text-center">
                            <span className={`text-lg font-black ${isPass ? 'text-emerald-600' : 'text-red-500'}`}>
                              {score10}
                            </span>
                            <span className="text-sm font-bold text-slate-300 ml-1">/10</span>
                          </td>
                          <td className="px-6 py-5">
                            <div className="flex justify-center">
                              {isPass ? (
                                <div className="flex items-center text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-lg w-fit">
                                  <CheckCircle className="w-3.5 h-3.5 mr-1.5" /> Đạt
                                </div>
                              ) : (
                                <div className="flex items-center text-xs font-bold text-red-700 bg-red-100 px-3 py-1.5 rounded-lg w-fit">
                                  <XCircle className="w-3.5 h-3.5 mr-1.5" /> Chưa đạt
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-5 text-right">
                            <Link href={`/results/${record.examId?._id || record.exam?._id || record._id}`}>
                              <Button variant="outline" className="h-9 px-4 rounded-xl border-primary/20 text-primary hover:bg-primary/5 font-semibold">
                                Xem chi tiết
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <History className="w-8 h-8 text-slate-300" />
                </div>
                <p className="font-medium text-slate-500">Bạn chưa hoàn thành bài thi nào.</p>
                <Link href="/exams">
                  <Button className="mt-6 rounded-xl">Đi đến danh sách bài thi</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </PermissionProtect>
  );
}
