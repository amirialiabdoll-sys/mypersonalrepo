'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, BookOpenCheck, Calendar, BarChart } from 'lucide-react';
import { format } from 'date-fns';
import { HistoryItem } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function HistoryPage() {
  const { history } = useApp();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Your Learning History</h1>
        <p className="text-lg text-muted-foreground">Review your past analyses and quizzes.</p>
      </header>

      {history.length === 0 ? (
        <Alert className="max-w-2xl mx-auto">
            <FileText className="h-4 w-4" />
            <AlertTitle className="font-headline">No History Yet!</AlertTitle>
            <AlertDescription>
                You haven't analyzed any content. <Link href="/dashboard/upload" className="font-bold text-primary hover:underline">Upload a file</Link> to get started.
            </AlertDescription>
        </Alert>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {history.map((item: HistoryItem) => (
            <Card key={item.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between">
                    <div>
                        <CardTitle className="font-headline text-xl truncate" title={item.fileName}>
                            {item.fileName}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2 pt-1">
                            <Calendar className="h-4 w-4" />
                            {format(new Date(item.createdAt), 'MMM d, yyyy')}
                        </CardDescription>
                    </div>
                    <FileText className="h-8 w-8 text-muted-foreground flex-shrink-0 ml-4" />
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {item.summary}
                </p>
              </CardContent>
              <div className="p-6 pt-0 mt-auto grid grid-cols-2 gap-2">
                <Button asChild variant="outline">
                    <Link href={`/dashboard/analysis/${item.id}`}><BookOpenCheck className="mr-2 h-4 w-4" /> Summary</Link>
                </Button>
                <Button asChild>
                    <Link href={`/dashboard/results/${item.id}`}><BarChart className="mr-2 h-4 w-4" /> Results</Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
