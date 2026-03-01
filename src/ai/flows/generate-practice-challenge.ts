
'use server';
/**
 * @fileOverview An AI agent that generates custom coding challenges for practice.
 *
 * - generatePracticeChallenge - A function that handles the challenge generation process.
 * - PracticeChallengeInput - The input type for the generatePracticeChallenge function.
 * - PracticeChallengeOutput - The return type for the generatePracticeChallenge function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const PracticeChallengeInputSchema = z.object({
  topic: z.string().describe('The technical topic (e.g., Arrays, Dynamic Programming, Strings).'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).describe('The difficulty level of the challenge.'),
  language: z.string().describe('The programming language intended for the solution.'),
});
export type PracticeChallengeInput = z.infer<typeof PracticeChallengeInputSchema>;

const PracticeChallengeOutputSchema = z.object({
  title: z.string().describe('A concise title for the coding challenge.'),
  problemStatement: z.string().describe('The full problem description, including constraints and examples.'),
  starterCode: z.string().describe('A code snippet to help the user get started in their chosen language.'),
});
export type PracticeChallengeOutput = z.infer<typeof PracticeChallengeOutputSchema>;

export async function generatePracticeChallenge(input: PracticeChallengeInput): Promise<PracticeChallengeOutput> {
  return practiceChallengeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'practiceChallengePrompt',
  input: { schema: PracticeChallengeInputSchema },
  output: { schema: PracticeChallengeOutputSchema },
  prompt: `You are an expert technical interviewer. Generate a high-quality practice coding challenge.

Topic: {{{topic}}}
Difficulty: {{{difficulty}}}
Target Language: {{{language}}}

The output should follow this structure:
1. **Title**: A clear name for the task.
2. **Problem Statement**: 
   - A clear description of the objective.
   - Input format.
   - Output format.
   - Constraints.
   - At least 2 Example cases (Input/Output).
3. **Starter Code**: Provide a basic function signature or template in {{{language}}}.

Return the result as structured JSON.`,
});

const practiceChallengeFlow = ai.defineFlow(
  {
    name: 'practiceChallengeFlow',
    inputSchema: PracticeChallengeInputSchema,
    outputSchema: PracticeChallengeOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate practice challenge.');
    }
    return output;
  }
);
