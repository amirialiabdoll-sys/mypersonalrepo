'use server';

/**
 * @fileOverview Generates dynamic quizzes from uploaded content.
 *
 * - generateDynamicQuizzes - A function that generates dynamic quiz questions.
 * - GenerateDynamicQuizzesInput - The input type for the generateDynamicQuizzes function.
 * - GenerateDynamicQuizzesOutput - The return type for the generateDynamicQuizzes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDynamicQuizzesInputSchema = z.object({
  content: z.string().describe('The content to generate quizzes from.'),
});
export type GenerateDynamicQuizzesInput = z.infer<typeof GenerateDynamicQuizzesInputSchema>;

const GenerateDynamicQuizzesOutputSchema = z.object({
  questions: z.array(
    z.object({
      type: z.enum(['multiple_choice', 'fill_in_the_blank', 'true_false']),
      question: z.string(),
      answers: z.array(z.string()).optional(),
      correctAnswer: z.string().optional(),
      explanation: z.string().optional(),
    })
  ).describe('The generated quiz questions.')
});
export type GenerateDynamicQuizzesOutput = z.infer<typeof GenerateDynamicQuizzesOutputSchema>;

export async function generateDynamicQuizzes(input: GenerateDynamicQuizzesInput): Promise<GenerateDynamicQuizzesOutput> {
  return generateDynamicQuizzesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDynamicQuizzesPrompt',
  input: {schema: GenerateDynamicQuizzesInputSchema},
  output: {schema: GenerateDynamicQuizzesOutputSchema},
  prompt: `You are a quiz generator. Generate a quiz from the following content. Vary the question styles (multiple choice, fill in the blank, true/false).  For multiple choice questions, include 4 possible answers, and indicate the correct answer. For fill in the blank, indicate the word to be filled in. For true/false, indicate the correct answer.

Content: {{{content}}}

Here are some guidelines:
* Ensure questions test understanding of key concepts.
* Vary difficulty levels from basic recall to complex reasoning.
* Each quiz session must be different every time. Change question style every 4 questions.
* Provide a short explanation for wrong answers.

Output a JSON array of questions.
`,
});

const generateDynamicQuizzesFlow = ai.defineFlow(
  {
    name: 'generateDynamicQuizzesFlow',
    inputSchema: GenerateDynamicQuizzesInputSchema,
    outputSchema: GenerateDynamicQuizzesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
