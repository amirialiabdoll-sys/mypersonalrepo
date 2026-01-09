'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { HistoryItem, QuizQuestion } from '@/lib/types';
import { useLocalStorage } from '@/lib/hooks';

export function QuizClient({ id }: { id: string }) {
  const router = useRouter();
  const { getAnalysisById } = useApp();
  const [analysis, setAnalysis] = useState<HistoryItem | undefined>(undefined);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{ [key: number]: string }>({});
  const [isMounted, setIsMounted] = useState(false);
  const [, setQuizAttempts] = useLocalStorage<any[]>('gemini-learn-attempts', []);


  useEffect(() => {
    setIsMounted(true);
    const data = getAnalysisById(id);
    if (data) {
      setAnalysis(data);
      setQuestions(data.quiz.questions);
    } else {
      const timer = setTimeout(() => {
        const freshData = getAnalysisById(id);
        if (freshData) {
          setAnalysis(freshData);
          setQuestions(freshData.quiz.questions);
        } else {
          router.replace('/dashboard/history');
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [id, getAnalysisById, router]);
  
  const currentQuestion = useMemo(() => questions[currentQuestionIndex], [questions, currentQuestionIndex]);

  const handleAnswerChange = (answer: string) => {
    setUserAnswers(prev => ({ ...prev, [currentQuestionIndex]: answer }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    let score = 0;
    questions.forEach((q, index) => {
      if (userAnswers[index]?.toLowerCase() === q.correctAnswer?.toLowerCase()) {
        score++;
      }
    });

    setQuizAttempts(prev => [...prev, {
        analysisId: id,
        userAnswers,
        score,
        totalQuestions: questions.length,
        completedAt: new Date().toISOString()
    }]);

    router.push(`/dashboard/results/${id}`);
  };

  const renderQuestion = () => {
    if (!currentQuestion) return null;

    switch (currentQuestion.type) {
      case 'multiple_choice':
        return (
          <RadioGroup value={userAnswers[currentQuestionIndex] || ''} onValueChange={handleAnswerChange} className="space-y-3">
            {currentQuestion.answers?.map((answer, index) => (
              <div key={index} className="flex items-center space-x-3 p-4 border rounded-lg has-[:checked]:bg-accent/20 has-[:checked]:border-accent transition-colors">
                <RadioGroupItem value={answer} id={`q${currentQuestionIndex}-a${index}`} />
                <Label htmlFor={`q${currentQuestionIndex}-a${index}`} className="text-base cursor-pointer flex-1">{answer}</Label>
              </div>
            ))}
          </RadioGroup>
        );
      case 'true_false':
        return (
          <RadioGroup value={userAnswers[currentQuestionIndex] || ''} onValueChange={handleAnswerChange} className="space-y-3">
            {['True', 'False'].map((answer, index) => (
              <div key={index} className="flex items-center space-x-3 p-4 border rounded-lg has-[:checked]:bg-accent/20 has-[:checked]:border-accent transition-colors">
                <RadioGroupItem value={answer} id={`q${currentQuestionIndex}-a${index}`} />
                <Label htmlFor={`q${currentQuestionIndex}-a${index}`} className="text-base cursor-pointer flex-1">{answer}</Label>
              </div>
            ))}
          </RadioGroup>
        );
      case 'fill_in_the_blank':
        const parts = currentQuestion.question.split('___');
        return (
            <div className="flex items-center flex-wrap gap-2 text-lg">
                <span>{parts[0]}</span>
                <Input 
                    type="text" 
                    value={userAnswers[currentQuestionIndex] || ''} 
                    onChange={e => handleAnswerChange(e.target.value)} 
                    className="w-48 inline-flex"
                    placeholder="Your answer"
                />
                <span>{parts[1]}</span>
            </div>
        );
      default:
        return <p>Unsupported question type</p>;
    }
  };

  if (!isMounted || !analysis) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-1/2" />
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-3/4" />
            </CardHeader>
            <CardContent className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </CardContent>
            <CardFooter>
                <Skeleton className="h-10 w-24" />
            </CardFooter>
        </Card>
      </div>
    );
  }

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Quiz: {analysis.fileName}</h1>
        <Progress value={progress} />
        <p className="text-sm text-muted-foreground text-center">Question {currentQuestionIndex + 1} of {questions.length}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-xl leading-relaxed">
            {currentQuestion?.question.split('___').join('...')}
          </CardTitle>
        </CardHeader>
        <CardContent className="min-h-[200px]">
          {renderQuestion()}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={handleBack} disabled={currentQuestionIndex === 0}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          {currentQuestionIndex < questions.length - 1 ? (
            <Button onClick={handleNext} disabled={!userAnswers[currentQuestionIndex]}>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={!userAnswers[currentQuestionIndex]} className="bg-green-600 hover:bg-green-700">
              <Check className="mr-2 h-4 w-4" />
              Finish Quiz
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
