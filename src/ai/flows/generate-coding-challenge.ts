'use server';
/**
 * @fileOverview An AI agent that generates HackerRank-style coding challenges
 *               based on a job title and description.
 *
 * - generateCodingChallenge - A function that handles the challenge generation process.
 * - GenerateChallengeInput - The input type for the generateCodingChallenge function.
 * - GenerateChallengeOutput - The return type for the generateCodingChallenge function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateChallengeInputSchema = z.object({
  jobTitle: z.string().describe('The title of the job position.'),
  jobDescription: z.string().describe('The description of the job role.'),
});
export type GenerateChallengeInput = z.infer<typeof GenerateChallengeInputSchema>;

const GenerateChallengeOutputSchema = z.object({
  title: z.string().describe('A concise title for the coding challenge.'),
  problemStatement: z.string().describe('The full HackerRank-style problem description, including constraints and examples.'),
});
export type GenerateChallengeOutput = z.infer<typeof GenerateChallengeOutputSchema>;

export async function generateCodingChallenge(input: GenerateChallengeInput): Promise<GenerateChallengeOutput> {
  return generateChallengeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateChallengePrompt',
  input: { schema: GenerateChallengeInputSchema },
  output: { schema: GenerateChallengeOutputSchema },
  prompt: `You are an expert technical interviewer at a top tech company. Your task is to generate a high-quality "HackerRank-style" coding challenge for a job candidate.

The challenge should be appropriate for the following role:
Job Title: {{{jobTitle}}}
Job Description: {{{jobDescription}}}

The output should follow this structure:
1. **Title**: A clear, professional name for the task.
2. **Problem Statement**: 
   - A clear description of the objective.
   - Input format.
   - Output format.
   - Constraints (e.g., Time complexity O(N), Space complexity O(1)).
   - At least 2 Example cases (Input/Output).

The difficulty should match the seniority implied by the job title. Return ONLY the title and the problem statement.`,
});

const generateChallengeFlow = ai.defineFlow(
  {
    name: 'generateChallengeFlow',
    inputSchema: GenerateChallengeInputSchema,
    outputSchema: GenerateChallengeOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate coding challenge.');
    }
    return output;
  }
);
