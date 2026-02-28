'use server';
/**
 * @fileOverview An AI agent for analyzing code submissions and providing feedback.
 *               Updated to handle task-specific context for accurate evaluation.
 *
 * - codeAnalysisAndFeedback - A function that handles the code analysis process.
 * - CodeAnalysisAndFeedbackInput - The input type for the codeAnalysisAndFeedback function.
 * - CodeAnalysisAndFeedbackOutput - The return type for the codeAnalysisAndFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CodeAnalysisAndFeedbackInputSchema = z.object({
  code: z.string().describe('The candidate\'s code submission to be analyzed.'),
  taskDescription: z.string().optional().describe('The specific coding challenge description to evaluate against.'),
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
  correctnessScore: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe('How well the code solves the specific task description provided (0-100).'),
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
  prompt: `You are an experienced Senior Software Engineer and Technical Interviewer. Your task is to analyze a candidate's code submission and provide detailed, constructive feedback. 

{{#if taskDescription}}
Evaluate the code specifically against this HackerRank-style task:
Task Description: 
{{{taskDescription}}}
{{else}}
Analyze the code for general algorithmic efficiency and best practices.
{{/if}}

Follow these instructions for your output:
1. **Strengths**: List all strengths of the code.
2. **Weaknesses**: List all weaknesses or areas for improvement.
3. **Readability Score**: Provide a single integer score between 1 and 10.
4. **Time Complexity**: State the estimated time complexity using Big O notation.
5. **Correctness Score**: On a scale of 0-100, how accurately does this code solve the requirements of the task description?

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
