import { config } from 'dotenv';
config();

import '@/ai/flows/generate-dynamic-quizzes.ts';
import '@/ai/flows/generate-content-summary.ts';
import '@/ai/flows/personalize-quiz-difficulty.ts';