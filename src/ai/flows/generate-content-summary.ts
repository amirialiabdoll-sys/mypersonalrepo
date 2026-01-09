'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a short summary of uploaded content.
 *
 * It includes:
 * - `generateContentSummary`: The main function to generate the summary.
 * - `GenerateContentSummaryInput`: The input type for the function (the content to summarize).
 * - `GenerateContentSummaryOutput`: The output type for the function (the generated summary).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateContentSummaryInputSchema = z.string().describe('The content to be summarized.');
export type GenerateContentSummaryInput = z.infer<typeof GenerateContentSummaryInputSchema>;

const GenerateContentSummaryOutputSchema = z.object({
  summary: z.string().describe('A short, clear summary of the content.'),
  progress: z.string().describe('Progress information during summarization.'),
});
export type GenerateContentSummaryOutput = z.infer<typeof GenerateContentSummaryOutputSchema>;

export async function generateContentSummary(
  input: GenerateContentSummaryInput
): Promise<GenerateContentSummaryOutput> {
  return generateContentSummaryFlow(input);
}

const summarizeContentPrompt = ai.definePrompt({
  name: 'summarizeContentPrompt',
  input: {schema: GenerateContentSummaryInputSchema},
  output: {schema: GenerateContentSummaryOutputSchema},
  prompt: `Summarize the following content in a clear and concise manner:\n\n{{{input}}}`,
});

const generateContentSummaryFlow = ai.defineFlow(
  {
    name: 'generateContentSummaryFlow',
    inputSchema: GenerateContentSummaryInputSchema,
    outputSchema: GenerateContentSummaryOutputSchema,
  },
  async input => {
    const {output} = await summarizeContentPrompt(input);
    // Add progress information
    output!.progress = 'Generated a short summary of the content.';
    return output!;
  }
);
