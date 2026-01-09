import type { GenerateDynamicQuizzesOutput } from "@/ai/flows/generate-dynamic-quizzes";

export type QuestionType = 'multiple_choice' | 'fill_in_the_blank' | 'true_false';

export interface QuizQuestion {
  type: QuestionType;
  question: string;
  answers?: string[];
  correctAnswer?: string;
  explanation?: string;
}

export interface AnalysisResult {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  summary: string;
  quiz: GenerateDynamicQuizzesOutput;
  createdAt: string;
}

export interface QuizAttempt {
  analysisId: string;
  score: number;
  totalQuestions: number;
  userAnswers: { [key: number]: string };
  completedAt: string;
}

export type HistoryItem = AnalysisResult & {
  attempt?: QuizAttempt;
};
