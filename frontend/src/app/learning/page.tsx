'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, 
  FileText, 
  ChevronRight, 
  Download, 
  PlayCircle, 
  CheckCircle2, 
  Lock,
  Search,
  Layout,
  Clock,
  Sparkles,
  MessageCircle
} from 'lucide-react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DocumentChat } from '@/components/student/DocumentChat';

export default function LearningPathPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [courseContent, setCourseContent] = useState<{ documents: any[], exams: any[] }>({ documents: [], exams: [] });
  const [loading, setLoading] = useState(true);
  const [contentLoading, setContentLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [chatDoc, setChatDoc] = useState<{ title: string; content: string } | null>(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/courses');
        const data = res.data.data || [];
        setCourses(data);
        if (data.length > 0) {
          handleSelectCourse(data[0]);
        }
      } catch (error) {
        console.error('Failed to fetch courses:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const handleSelectCourse = async (course: any) => {
    setSelectedCourse(course);
    setContentLoading(true);
    try {
      const [docRes, examRes] = await Promise.all([
        api.get(`/documents?courseId=${course._id}`),
        api.get(`/exams?courseId=${course._id}`)
      ]);
      setCourseContent({
        documents: docRes.data.data || [],
        exams: examRes.data.data || []
      });
    } catch (error) {
      console.error('Failed to fetch course content:', error);
    } finally {
      setContentLoading(false);
    }
  };

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-120px)] gap-6 animate-in fade-in duration-500">
      {/* Sidebar: Course List */}
      <div className="w-full lg:w-96 flex flex-col glass-card rounded-[3rem] border-white/40 shadow-2xl shadow-slate-200/50 overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
           <Search className="w-32 h-32" />
        </div>
        
        <div className="p-8 border-b border-slate-50 space-y-6 relative z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Thư viện học tập</h2>
            <div className="w-2 h-2 rounded-full bg-primary animate-ping"></div>
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Tìm kiếm khóa học..." 
              className="pl-11 h-14 rounded-2xl border-slate-100 bg-slate-50 focus-visible:ring-primary font-bold text-xs"
              value={search}
              onChange={e => setSearch(search)}
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar relative z-10">
          {loading ? (
             <div className="p-12 text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] animate-pulse">Đang đồng bộ dữ liệu...</div>
          ) : filteredCourses.map(course => (
            <button
              key={course._id}
              onClick={() => handleSelectCourse(course)}
              className={cn(
                "w-full flex items-center gap-4 p-5 rounded-[2rem] transition-all duration-500 text-left relative overflow-hidden group/item",
                selectedCourse?._id === course._id 
                  ? "bg-slate-900 text-white shadow-2xl shadow-slate-300 scale-[1.02]" 
                  : "hover:bg-white hover:shadow-xl hover:shadow-slate-100 text-slate-600"
              )}
            >
              <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-500",
                selectedCourse?._id === course._id 
                  ? "bg-white/10 group-hover/item:rotate-12" 
                  : "bg-slate-50 text-slate-400 group-hover/item:bg-primary/10 group-hover/item:text-primary"
              )}>
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-black text-sm uppercase tracking-tight truncate">{course.title}</p>
                <div className="flex items-center gap-2 mt-1">
                   <Badge className={cn(
                     "text-[8px] font-black uppercase tracking-widest px-2 py-0 border-none",
                     selectedCourse?._id === course._id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-400"
                   )}>
                     {course.category || 'General'}
                   </Badge>
                   <span className={cn(
                     "text-[9px] font-bold",
                     selectedCourse?._id === course._id ? "text-slate-400" : "text-slate-300"
                   )}>0% Complete</span>
                </div>
              </div>
              {selectedCourse?._id === course._id && (
                <div className="absolute right-0 top-0 bottom-0 w-1 premium-gradient"></div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Main Area: Learning Path Content */}
      <div className="flex-1 glass-card rounded-[3rem] border-white/40 shadow-2xl shadow-slate-200/50 flex flex-col overflow-hidden relative">
        {selectedCourse ? (
          <>
            <div className="p-10 border-b border-slate-50 bg-slate-50/20 backdrop-blur-sm relative overflow-hidden">
               <div className="absolute -top-12 -right-12 p-8 opacity-5">
                  <Layout className="w-64 h-64" />
               </div>
               <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                  <div className="space-y-4">
                    <Badge className="premium-gradient text-white rounded-full font-black text-[10px] uppercase tracking-[0.3em] px-5 py-1.5 shadow-lg shadow-blue-200">Lộ trình hiện tại</Badge>
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter uppercase leading-none">{selectedCourse.title}</h1>
                    <div className="flex items-center gap-6">
                       <p className="text-slate-500 font-bold text-sm max-w-lg leading-relaxed">{selectedCourse.description || 'Hệ thống đã sẵn sàng cho hành trình chinh phục kiến thức của bạn.'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 bg-white p-6 rounded-[2.5rem] shadow-xl shadow-slate-100 border border-slate-50">
                     <div className="text-right hidden md:block space-y-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tiến độ tổng thể</p>
                        <p className="text-2xl font-black text-slate-900">0<span className="text-sm opacity-30">%</span></p>
                     </div>
                     <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-primary flex items-center justify-center font-black text-xs shadow-inner">0%</div>
                  </div>
               </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-16 custom-scrollbar scroll-smooth">
              {contentLoading ? (
                 <div className="h-full flex flex-col items-center justify-center space-y-4 py-20">
                    <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Đang tải nội dung học tập...</p>
                 </div>
              ) : (
                <>
                  {/* Documents Section */}
                  <section className="space-y-8">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner">
                          <BookOpen className="w-6 h-6" />
                       </div>
                       <div>
                          <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Thư viện tài liệu</h3>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Tải về hoặc trao đổi với AI</p>
                       </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {courseContent.documents.length > 0 ? courseContent.documents.map(doc => (
                        <div key={doc._id} className="group p-6 rounded-[2.5rem] border border-slate-100 bg-white hover:border-primary/30 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 flex items-center justify-between relative overflow-hidden">
                          <div className="absolute top-0 left-0 w-2 h-full bg-slate-50 group-hover:bg-primary transition-colors"></div>
                          <div className="flex items-center gap-5">
                            <div className="w-16 h-16 rounded-[1.5rem] bg-slate-50 text-slate-400 flex items-center justify-center group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all duration-500 group-hover:rotate-6">
                              <FileText className="w-8 h-8" />
                            </div>
                            <div>
                              <p className="font-black text-slate-800 group-hover:text-primary transition-colors line-clamp-1 uppercase text-sm tracking-tight">{doc.title}</p>
                              <div className="flex items-center gap-3 mt-2">
                                 <Badge className="bg-slate-100 text-slate-400 text-[8px] font-black uppercase tracking-widest px-2 py-0 border-none group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">PDF</Badge>
                                 <span className="text-[9px] font-bold text-slate-300 uppercase">{Math.round(doc.fileSize / 1024)} KB</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 relative z-10">
                             <Button 
                               size="sm" 
                               variant="ghost" 
                               className="h-12 px-5 rounded-2xl hover:bg-purple-50 text-purple-600 font-black text-[10px] gap-2 uppercase tracking-widest border border-transparent hover:border-purple-100 transition-all"
                               onClick={() => setChatDoc({ title: doc.title, content: `Tài liệu về: ${doc.title}. ${selectedCourse.title}` })}
                             >
                                <Sparkles className="w-4 h-4" /> Hỏi trợ lý AI
                             </Button>
                             <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                               <Button size="icon" variant="ghost" className="w-12 h-12 rounded-2xl bg-slate-50 hover:bg-indigo-600 text-slate-400 hover:text-white shadow-sm transition-all duration-300">
                                 <Download className="w-5 h-5" />
                               </Button>
                             </a>
                          </div>
                        </div>
                      )) : (
                        <div className="col-span-full py-20 text-center bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-100 text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">
                          Chưa có tài liệu số cho khóa học này
                        </div>
                      )}
                    </div>
                  </section>

                  {/* Exams Section */}
                  <section className="space-y-8">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                          <FileText className="w-6 h-6" />
                       </div>
                       <div>
                          <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Hệ thống bài thi</h3>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Đánh giá & Chinh phục</p>
                       </div>
                    </div>

                    <div className="space-y-4">
                      {courseContent.exams.length > 0 ? courseContent.exams.map((exam, idx) => (
                        <div key={exam._id} className="group p-8 rounded-[3rem] border border-slate-100 bg-white hover:border-primary/20 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-12 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity pointer-events-none">
                             <CheckCircle2 className="w-48 h-48" />
                          </div>
                          
                          <div className="flex items-center gap-8 w-full md:w-auto relative z-10">
                            <div className="w-20 h-20 rounded-[2rem] bg-slate-50 text-slate-300 flex items-center justify-center font-black text-3xl group-hover:bg-primary group-hover:text-white transition-all duration-700 shadow-inner group-hover:shadow-2xl group-hover:shadow-primary/40 group-hover:-rotate-6">
                              {idx + 1}
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center gap-3">
                                 <h4 className="text-2xl font-black text-slate-900 group-hover:text-primary transition-colors uppercase tracking-tighter">{exam.title}</h4>
                                 <Badge className="bg-emerald-50 text-emerald-600 border-none font-black text-[8px] uppercase tracking-widest px-2 py-0.5 rounded-full">Available</Badge>
                              </div>
                              <div className="flex items-center gap-6">
                                <span className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">
                                  <Clock className="w-4 h-4 mr-2 text-slate-300" /> {exam.duration} Phút
                                </span>
                                <span className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">
                                  <FileText className="w-4 h-4 mr-2 text-slate-300" /> {exam.questionIds?.length || 0} Câu hỏi
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4 w-full md:w-auto justify-end relative z-10">
                            <Link href={`/exams/${exam._id}`} className="w-full md:w-auto">
                              <Button className="w-full md:w-auto h-16 px-12 rounded-[1.5rem] bg-slate-900 hover:bg-primary text-white font-black text-xs uppercase tracking-[0.2em] gap-3 transition-all active:scale-95 shadow-xl shadow-slate-200 hover:shadow-primary/40">
                                <PlayCircle className="w-5 h-5" /> Bắt đầu ngay
                              </Button>
                            </Link>
                          </div>
                        </div>
                      )) : (
                        <div className="py-20 text-center bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-100 text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">
                          Chưa có thử thách nào được thiết lập
                        </div>
                      )}
                    </div>
                  </section>
                </>
              )}
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-6">
            <div className="w-24 h-24 rounded-full bg-slate-50 flex items-center justify-center text-slate-200">
               <Layout className="w-12 h-12" />
            </div>
            <div className="max-w-md space-y-2">
              <h3 className="text-xl font-black text-slate-900 uppercase">Chọn khóa học để bắt đầu</h3>
              <p className="text-slate-500 font-medium">Lựa chọn một khóa học từ danh sách bên trái để xem tài liệu và các bài thi liên quan.</p>
            </div>
          </div>
        )}
      </div>

      {chatDoc && (
        <DocumentChat 
          documentTitle={chatDoc.title}
          context={chatDoc.content}
          onClose={() => setChatDoc(null)}
        />
      )}
    </div>
  );
}
