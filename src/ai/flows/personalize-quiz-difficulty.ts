'use server';

/**
 * @fileOverview A flow for personalizing quiz difficulty based on user performance.
 *
 * - personalizeQuizDifficulty - A function that personalizes quiz difficulty based on user performance.
 * - PersonalizeQuizDifficultyInput - The input type for the personalizeQuizDifficulty function.
 * - PersonalizeQuizDifficultyOutput - The return type for the personalizeQuizDifficulty function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizeQuizDifficultyInputSchema = z.object({
  quizContent: z.string().describe('The content of the quiz in JSON format, including questions, answers, and feedback.').optional(),
  userPerformance: z.object({
    correctAnswers: z.number().describe('The number of questions the user answered correctly.'),
    totalQuestions: z.number().describe('The total number of questions the user has answered.'),
    difficultyLevel: z.number().describe('The difficulty level of the current quiz'),
  }).describe('The user performance data.'),
  uploadedContent: z.string().describe('Content uploaded by user to be quizzed on'),
});
export type PersonalizeQuizDifficultyInput = z.infer<
  typeof PersonalizeQuizDifficultyInputSchema
>;

const PersonalizeQuizDifficultyOutputSchema = z.object({
  revisedQuizContent: z.string().describe('The revised content of the quiz in JSON format, adapted based on user performance.'),
});
export type PersonalizeQuizDifficultyOutput = z.infer<
  typeof PersonalizeQuizDifficultyOutputSchema
>;

export async function personalizeQuizDifficulty(input: PersonalizeQuizDifficultyInput): Promise<PersonalizeQuizDifficultyOutput> {
  return personalizeQuizDifficultyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizeQuizDifficultyPrompt',
  input: {schema: PersonalizeQuizDifficultyInputSchema},
  output: {schema: PersonalizeQuizDifficultyOutputSchema},
  prompt: `You are an AI quiz generator that personalizes the quiz difficulty for the user.

Based on the user's performance (correctAnswers: {{{userPerformance.correctAnswers}}}, totalQuestions: {{{userPerformance.totalQuestions}}}, difficultyLevel: {{{userPerformance.difficultyLevel}}}), adapt the difficulty of the quiz.

If the user is performing well (e.g., > 70% correct), increase the difficulty by:
- Introducing more complex vocabulary.
- Asking more challenging questions that require deeper understanding of the material.
- Reducing the number of hints available.

If the user is struggling (e.g., < 50% correct), decrease the difficulty by:
- Simplifying the vocabulary.
- Providing more hints and explanations.
- Breaking down complex questions into simpler parts.

Current quiz content: {{{quizContent}}}
Uploaded content: {{{uploadedContent}}}

Revise the quiz content accordingly and provide the revised quiz content in JSON format. The difficultyLevel must range from 1 to 10.
Ensure that the number of quiz questions does not increase or decrease.`, 
});

const personalizeQuizDifficultyFlow = ai.defineFlow(
  {
    name: 'personalizeQuizDifficultyFlow',
    inputSchema: PersonalizeQuizDifficultyInputSchema,
    outputSchema: PersonalizeQuizDifficultyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
