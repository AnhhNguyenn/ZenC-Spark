'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Clock, CheckCircle } from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function ExamList() {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await api.get('/exams');
        setExams(response.data.data);
      } catch (err: any) {
        setError(new Error(err.response?.data?.message || 'Failed to fetch exams'));
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  if (error) {
    throw error; // Let the ErrorBoundary catch it
  }

  if (loading) {
    return <LoadingSpinner text="Loading your exams..." />;
  }

  if (exams.length === 0) {
    return <div className="text-center p-12 border rounded-lg bg-card">No exams available at the moment.</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {exams.map((exam) => (
        <Card key={exam._id} className="flex flex-col hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>{exam.title}</CardTitle>
            <CardDescription>Course ID: {exam.courseId}</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center">
                <Clock className="mr-2 h-4 w-4" />
                <span>{exam.duration} minutes</span>
              </div>
              <div className="flex items-center">
                <CheckCircle className="mr-2 h-4 w-4" />
                <span>{exam.questionIds?.length || 0} questions</span>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Link href={`/exams/${exam._id}`} className="w-full">
              <Button className="w-full">View Details</Button>
            </Link>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
