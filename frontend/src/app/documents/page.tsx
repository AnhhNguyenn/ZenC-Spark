'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Button } from '@/components/ui/button';
import { FileText, Download, File, FileIcon, Presentation } from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function DocumentLibraryPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const response = await api.get('/documents');
        setDocuments(response.data.data);
      } catch (error) {
        console.error('Failed to fetch documents', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
  }, []);

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <FileText className="w-10 h-10 text-red-500" />;
      case 'doc': return <FileIcon className="w-10 h-10 text-blue-500" />;
      case 'ppt': return <Presentation className="w-10 h-10 text-orange-500" />;
      default: return <File className="w-10 h-10 text-slate-500" />;
    }
  };

  const formatSize = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const filteredDocs = documents.filter(doc => {
    if (filter === 'all') return true;
    return doc.category === filter || doc.type === filter;
  });

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied</div>}>
      <div className="min-h-screen bg-slate-50 py-10 px-6 animate-in fade-in duration-500">
        <div className="max-w-5xl mx-auto space-y-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 border-b pb-4 uppercase">Tài liệu</h1>
          <div className="flex space-x-2 overflow-x-auto pb-2 custom-scrollbar">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'learning', label: 'Tài liệu học tập' },
              { id: 'exam', label: 'Đề thi' },
              { id: 'answer', label: 'Đáp án' },
              { id: 'other', label: 'Khác' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${
                  filter === tab.id 
                    ? 'bg-primary text-white shadow-sm shadow-primary/20' 
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

        {loading ? (
          <div className="py-20"><LoadingSpinner text="Đang tải thư viện..." /></div>
        ) : filteredDocs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <File className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium">Chưa có tài liệu nào trong danh mục này.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="divide-y divide-slate-100">
              {filteredDocs.map((doc) => (
                <div key={doc._id} className="p-4 px-6 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center shrink-0">
                      {getFileIcon(doc.fileType)}
                    </div>
                    <div className="flex flex-col">
                      <h3 className="font-bold text-slate-800 group-hover:text-primary transition-colors text-sm sm:text-base line-clamp-1">{doc.title}</h3>
                      <div className="flex items-center mt-1 text-xs font-medium text-slate-400 space-x-3">
                        <span className="flex items-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300 mr-2"></span>
                          {new Date(doc.createdAt || Date.now()).toLocaleDateString('vi-VN')}
                        </span>
                        <span className="flex items-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300 mr-2"></span>
                          {formatSize(doc.fileSize)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="shrink-0 ml-4">
                    <a href={doc.fileUrl || `http://localhost:3001/api/documents/${doc._id}/download`} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="h-10 w-10 p-0 sm:w-auto sm:px-4 sm:py-2 rounded-xl border-primary/20 text-primary hover:bg-primary/5">
                        <Download className="w-4 h-4 sm:mr-2" />
                        <span className="hidden sm:inline font-semibold">Tải xuống</span>
                      </Button>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
    </PermissionProtect>
  );
}
