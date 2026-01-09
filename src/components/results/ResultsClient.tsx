'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckCircle2, XCircle, BookOpen, History, RefreshCw } from 'lucide-react';
import type { HistoryItem, QuizAttempt } from '@/lib/types';
import { useLocalStorage } from '@/lib/hooks';
import { cn } from '@/lib/utils';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart"
import { PieChart, Pie, Cell } from "recharts"

export function ResultsClient({ id }: { id: string }) {
  const router = useRouter();
  const { getAnalysisById } = useApp();
  const [analysis, setAnalysis] = useState<HistoryItem | undefined>(undefined);
  const [attempt, setAttempt] = useState<QuizAttempt | undefined>(undefined);
  const [isMounted, setIsMounted] = useState(false);
  const [quizAttempts] = useLocalStorage<QuizAttempt[]>('gemini-learn-attempts', []);
  
  useEffect(() => {
    setIsMounted(true);
    const data = getAnalysisById(id);
    if (data) {
      setAnalysis(data);
      const relevantAttempt = [...quizAttempts].reverse().find(a => a.analysisId === id);
      setAttempt(relevantAttempt);
    } else {
      const timer = setTimeout(() => {
        const freshData = getAnalysisById(id);
        if(freshData) {
          setAnalysis(freshData);
          const relevantAttempt = [...quizAttempts].reverse().find(a => a.analysisId === id);
          setAttempt(relevantAttempt);
        } else {
          router.replace('/dashboard/history');
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [id, getAnalysisById, router, quizAttempts]);
  
  const { score, totalQuestions, userAnswers, questions, percentage } = useMemo(() => {
    if (!analysis || !attempt) return { score: 0, totalQuestions: 0, userAnswers: {}, questions: [], percentage: 0 };
    
    return {
      score: attempt.score,
      totalQuestions: attempt.totalQuestions,
      userAnswers: attempt.userAnswers,
      questions: analysis.quiz.questions,
      percentage: Math.round((attempt.score / attempt.totalQuestions) * 100),
    };
  }, [analysis, attempt]);

  const chartData = [
    { name: 'Correct', value: score, fill: 'hsl(var(--primary))' },
    { name: 'Incorrect', value: totalQuestions - score, fill: 'hsl(var(--muted))' },
  ]
  const chartConfig = {
    correct: { label: "Correct", color: "hsl(var(--primary))" },
    incorrect: { label: "Incorrect", color: "hsl(var(--muted))" },
  } satisfies ChartConfig;

  if (!isMounted || !analysis || !attempt) {
    return <Skeleton className="h-[500px] w-full" />;
  }

  const getAnswerStatus = (qIndex: number) => {
    const isCorrect = userAnswers[qIndex]?.toLowerCase() === questions[qIndex].correctAnswer?.toLowerCase();
    const userAnswer = userAnswers[qIndex] || "No answer";
    return { isCorrect, userAnswer };
  }

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6">
      <div className="text-center space-y-2">
        <h1 className="font-headline text-4xl font-bold tracking-tight">Quiz Results</h1>
        <p className="text-xl text-muted-foreground">Here's how you did on the "{analysis.fileName}" quiz.</p>
      </div>
      
      <Card>
        <div className="grid md:grid-cols-3">
            <div className="md:col-span-1 flex flex-col items-center justify-center p-6 border-b md:border-b-0 md:border-r">
                <p className="text-lg text-muted-foreground">Your Score</p>
                <p className="font-headline text-7xl font-bold text-primary">{percentage}%</p>
                <p className="font-semibold text-2xl">{score} <span className="text-muted-foreground">/ {totalQuestions} correct</span></p>
                <div className="h-48 w-48 mt-4">
                  <ChartContainer config={chartConfig} className="mx-auto aspect-square h-full w-full">
                    <PieChart>
                      <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                      <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={5} >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                      </Pie>
                    </PieChart>
                  </ChartContainer>
                </div>
            </div>
            <div className="md:col-span-2 p-6 space-y-6">
                <h2 className="font-headline text-2xl font-bold">Review Your Answers</h2>
                <Accordion type="single" collapsible className="w-full">
                {questions.map((q, index) => {
                    const { isCorrect, userAnswer } = getAnswerStatus(index);
                    return (
                    <AccordionItem key={index} value={`item-${index}`}>
                        <AccordionTrigger className="hover:no-underline">
                        <div className="flex items-center gap-4 text-left">
                            {isCorrect ? (
                            <CheckCircle2 className="h-6 w-6 text-green-500 flex-shrink-0" />
                            ) : (
                            <XCircle className="h-6 w-6 text-red-500 flex-shrink-0" />
                            )}
                            <span className="flex-1 font-body">{q.question}</span>
                        </div>
                        </AccordionTrigger>
                        <AccordionContent className="p-4 bg-muted/50 rounded-md ml-10">
                            <div className="space-y-3 text-sm">
                                <p><strong>Your answer:</strong> <span className={cn(isCorrect ? "text-green-600" : "text-red-600")}>{userAnswer}</span></p>
                                {!isCorrect && <p><strong>Correct answer:</strong> {q.correctAnswer}</p>}
                                {q.explanation && !isCorrect && <p><strong>Explanation:</strong> {q.explanation}</p>}
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                    );
                })}
                </Accordion>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                    <Button asChild className="flex-1" size="lg">
                        <Link href={`/dashboard/quiz/${id}`}><RefreshCw className="mr-2 h-4 w-4" /> Retry Quiz</Link>
                    </Button>
                    <Button asChild variant="outline" className="flex-1" size="lg">
                        <Link href="/dashboard/history"><History className="mr-2 h-4 w-4" /> View History</Link>
                    </Button>
                     <Button asChild variant="secondary" className="flex-1" size="lg">
                        <Link href={`/dashboard/analysis/${id}`}><BookOpen className="mr-2 h-4 w-4" /> Review Summary</Link>
                    </Button>
                </div>
            </div>
        </div>
      </Card>
    </div>
  );
}
