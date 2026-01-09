'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { File, BookOpenCheck } from 'lucide-react';
import type { HistoryItem } from '@/lib/types';
import { formatFileSize } from '@/lib/utils';
import Link from 'next/link';

export function AnalysisClient({ id }: { id: string }) {
  const router = useRouter();
  const { getAnalysisById } = useApp();
  const [analysis, setAnalysis] = useState<HistoryItem | undefined>(undefined);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const data = getAnalysisById(id);
    if (data) {
      setAnalysis(data);
    } else {
      // If data is not in context (e.g., page refresh), it should be in localStorage
      // useLocalStorage in the context handles this, but we need to wait for hydration
      const timer = setTimeout(() => {
        const freshData = getAnalysisById(id);
        if(freshData) {
          setAnalysis(freshData);
        } else {
          // If still not found, redirect
          router.replace('/dashboard/history');
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [id, getAnalysisById, router]);

  if (!isMounted || !analysis) {
    return (
      <div className="space-y-6">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Analysis Result</h1>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          </div>
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>File Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Quiz Ready</CardTitle>
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-10 w-full" />
                </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">Analysis Result</h1>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Summary</CardTitle>
              <CardDescription>AI-generated summary of your content.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/90 leading-relaxed">{analysis.summary}</p>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <File className="h-5 w-5" />
                File Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm space-y-1">
                <p><strong>Name:</strong> {analysis.fileName}</p>
                <p><strong>Size:</strong> {formatFileSize(analysis.fileSize)}</p>
                <p><strong>Type:</strong> {analysis.fileType}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-secondary">
            <CardHeader>
              <CardTitle className="font-headline">Your Quiz is Ready!</CardTitle>
              <CardDescription>
                Test your knowledge on the content you just uploaded.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild size="lg" className="w-full font-bold">
                <Link href={`/dashboard/quiz/${analysis.id}`}>
                  <BookOpenCheck className="mr-2 h-5 w-5" />
                  Start Quiz
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
