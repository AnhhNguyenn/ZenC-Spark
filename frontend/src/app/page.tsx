'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/axios';
import { Search, BookOpen, Users, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function Home() {
  const [exams, setExams] = useState([]);
  
  useEffect(() => {
    api.get('/exams').then(res => setExams(res.data.data.slice(0, 3))).catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
       {/* Beautiful Sticky Header */}
       <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-100/80 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
         <div className="w-full max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
           <Link href="/" className="font-black text-2xl tracking-tight text-blue-600 flex items-center gap-2">
             <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-sm">Z</div>
             <span>ZenC-Spark</span>
           </Link>
           <div className="flex items-center gap-2">
             <Link href="/login">
               <Button variant="ghost" className="rounded-xl text-slate-700 hover:text-blue-600 hover:bg-blue-50 px-5 font-bold">Đăng nhập</Button>
             </Link>
             <Link href="/register">
               <Button className="rounded-xl bg-blue-600 text-white hover:bg-blue-700 px-5 font-bold shadow-md shadow-blue-600/20">Đăng ký</Button>
             </Link>
           </div>
         </div>
       </header>

       {/* Hero Section */}
       <div className="w-full bg-gradient-to-b from-blue-600 to-indigo-800 text-white pt-24 pb-28 px-6 rounded-b-[3.5rem] shadow-lg relative overflow-hidden">
         <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white/5 blur-3xl"></div>
         <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 rounded-full bg-indigo-500/10 blur-2xl"></div>

         <div className="max-w-3xl mx-auto text-center space-y-6 relative z-10">
           <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">Nền tảng ôn thi<br/>trắc nghiệm hiệu quả</h1>
           <p className="text-lg text-blue-100/90 font-medium mt-3">Học mọi lúc, thi mọi nơi, nâng cao kiến thức</p>
           
           <div className="relative max-w-xl mx-auto mt-10 text-slate-900">
             <div className="relative">
               <Search className="absolute left-5 top-4 h-5 w-5 text-slate-400" />
               <Input 
                 placeholder="Tìm kiếm..." 
                 className="w-full pl-14 pr-6 py-7 rounded-full text-lg shadow-xl border-none focus-visible:ring-4 focus-visible:ring-blue-300 bg-white"
               />
             </div>
           </div>
         </div>
       </div>

       {/* Stats Section */}
       <div className="max-w-4xl w-full mx-auto px-6 -mt-12 relative z-10">
         <div className="bg-white rounded-2xl shadow-xl p-8 flex justify-around items-center divide-x divide-slate-100 border border-slate-100">
           <div className="text-center px-4 w-full">
             <h3 className="text-3xl font-extrabold text-blue-600">120+</h3>
             <p className="text-sm font-semibold text-slate-500 mt-2 flex justify-center items-center gap-1.5"><FileText className="w-4 h-4"/> Đề thi</p>
           </div>
           <div className="text-center px-4 w-full">
             <h3 className="text-3xl font-extrabold text-blue-600">20+</h3>
             <p className="text-sm font-semibold text-slate-500 mt-2 flex justify-center items-center gap-1.5"><BookOpen className="w-4 h-4"/> Môn học</p>
           </div>
           <div className="text-center px-4 w-full">
             <h3 className="text-3xl font-extrabold text-blue-600">5000+</h3>
             <p className="text-sm font-semibold text-slate-500 mt-2 flex justify-center items-center gap-1.5"><Users className="w-4 h-4"/> Học viên</p>
           </div>
         </div>
       </div>

       {/* Latest Exams */}
       <div className="max-w-3xl w-full mx-auto px-6 mt-16 mb-24 space-y-6">
         <h2 className="text-xl font-extrabold text-slate-800">Đề thi mới nhất</h2>
         <div className="space-y-4">
           {exams.length > 0 ? exams.map((exam: any) => (
             <div key={exam._id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-all hover:-translate-y-0.5">
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                   <FileText className="w-6 h-6" />
                 </div>
                 <div>
                   <h4 className="font-bold text-slate-800">{exam.title}</h4>
                   <p className="text-sm font-medium text-slate-500 mt-0.5">{exam.questionIds?.length || 0} câu</p>
                 </div>
               </div>
               <Link href={`/exams/${exam._id}`}>
                 <Button className="rounded-full bg-blue-600 hover:bg-blue-700 px-6 font-semibold">Làm bài</Button>
               </Link>
             </div>
           )) : (
             <div className="text-center text-slate-500 py-12 bg-white rounded-2xl border border-slate-100">Chưa có đề thi nào.</div>
           )}
         </div>
       </div>
    </div>
  );
}
