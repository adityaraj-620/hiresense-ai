'use server';
/**
 * @fileOverview An AI agent for analyzing code submissions and providing feedback.
 *
 * - codeAnalysisAndFeedback - A function that handles the code analysis process.
 * - CodeAnalysisAndFeedbackInput - The input type for the codeAnalysisAndFeedback function.
 * - CodeAnalysisAndFeedbackOutput - The return type for the codeAnalysisAndFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CodeAnalysisAndFeedbackInputSchema = z.object({
  code: z.string().describe('The candidate\'s code submission to be analyzed.'),
});
export type CodeAnalysisAndFeedbackInput = z.infer<
  typeof CodeAnalysisAndFeedbackInputSchema
>;

const CodeAnalysisAndFeedbackOutputSchema = z.object({
  strengths: z
    .string()
    .describe(
      'Identified strengths in the code, explaining why they are good practices.'
    ),
  weaknesses: z
    .string()
    .describe(
      'Identified weaknesses or areas for improvement in the code, explaining potential issues and suggesting solutions.'
    ),
  readabilityScore: z
    .number()
    .int()
    .min(1)
    .max(10)
    .describe(
      'A readability score for the code on a scale of 1 to 10, where 10 is excellent and 1 is very poor.'
    ),
  timeComplexity: z
    .string()
    .describe(
      'An estimation of the time complexity of the algorithm used in the code (e.g., O(n), O(n log n), O(n^2)).'
    ),
});
export type CodeAnalysisAndFeedbackOutput = z.infer<
  typeof CodeAnalysisAndFeedbackOutputSchema
>;

export async function codeAnalysisAndFeedback(
  input: CodeAnalysisAndFeedbackInput
): Promise<CodeAnalysisAndFeedbackOutput> {
  return codeAnalysisAndFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'codeAnalysisAndFeedbackPrompt',
  input: {schema: CodeAnalysisAndFeedbackInputSchema},
  output: {schema: CodeAnalysisAndFeedbackOutputSchema},
  prompt: `You are an experienced Senior Software Engineer and Technical Interviewer. Your task is to analyze a candidate's code submission and provide detailed, constructive feedback. Identify the code's strengths, weaknesses, estimate its time complexity, and rate its readability.

Follow these instructions for your output:
1.  **Strengths**: List all strengths of the code. Explain why each is a strength.
2.  **Weaknesses**: List all weaknesses or areas for improvement. For each weakness, explain the potential issue and suggest a better approach or solution.
3.  **Readability Score**: Provide a single integer score between 1 and 10 for the overall readability of the code. 10 is excellent, 1 is very poor.
4.  **Time Complexity**: State the estimated time complexity of the primary algorithm(s) in the code using Big O notation.

Candidate's Code Submission:
\`\`\`
{{{code}}}
\`\`\`
`,
});

const codeAnalysisAndFeedbackFlow = ai.defineFlow(
  {
    name: 'codeAnalysisAndFeedbackFlow',
    inputSchema: CodeAnalysisAndFeedbackInputSchema,
    outputSchema: CodeAnalysisAndFeedbackOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
