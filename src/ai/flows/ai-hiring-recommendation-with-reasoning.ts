
'use server';
/**
 * @fileOverview An AI agent that provides a data-driven hiring recommendation
 *               and a reasoning explanation based on candidate performance scores.
 *
 * - generateHiringRecommendation - A function that handles the hiring recommendation process.
 * - HiringRecommendationInput - The input type for the generateHiringRecommendation function.
 * - HiringRecommendationOutput - The return type for the generateHiringRecommendation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const HiringRecommendationInputSchema = z.object({
  technicalScore: z.number().int().min(0).max(100).describe('The candidate\'s technical score (0-100).'),
  codingScore: z.number().int().min(0).max(100).describe('The candidate\'s coding score (0-100).'),
  communicationScore: z.number().int().min(0).max(100).describe('The candidate\'s communication score (0-100).'),
  confidenceScore: z.number().int().min(0).max(100).describe('The candidate\'s confidence score (0-100).'),
  aptitudeScore: z.number().int().min(0).max(100).describe('The candidate\'s aptitude score (0-100).'),
});
export type HiringRecommendationInput = z.infer<typeof HiringRecommendationInputSchema>;

const HiringRecommendationOutputSchema = z.object({
  recommendation: z.enum(['Strong Hire', 'Hire', 'Borderline', 'Reject']).describe('The overall hiring recommendation for the candidate.'),
  reasoningExplanation: z.string().describe('A detailed explanation of the reasoning behind the hiring recommendation.'),
});
export type HiringRecommendationOutput = z.infer<typeof HiringRecommendationOutputSchema>;

export async function generateHiringRecommendation(input: HiringRecommendationInput): Promise<HiringRecommendationOutput> {
  return hiringRecommendationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'hiringRecommendationPrompt',
  input: { schema: HiringRecommendationInputSchema },
  output: { schema: HiringRecommendationOutputSchema },
  prompt: `You are an expert HR manager tasked with making a hiring recommendation based on a candidate's interview performance.

Evaluate the following scores for a candidate and provide an overall hiring recommendation and a detailed reasoning explanation.

Consider the following score ranges as general guidelines:
- Strong Hire: Generally high scores (above 85) across all categories, indicating exceptional fit.
- Hire: Solid scores (above 65) across most categories, indicating a good fit.
- Borderline: Mixed scores (some above 50, some below), indicating potential concerns or areas for development.
- Reject: Generally low scores (below 50) across multiple categories, indicating a poor fit for the role.

Input Scores:
- Technical Score: {{{technicalScore}}}
- Coding Score: {{{codingScore}}}
- Communication Score: {{{communicationScore}}}
- Confidence Score: {{{confidenceScore}}}
- Aptitude Score: {{{aptitudeScore}}}

Based on these scores, provide a recommendation and a comprehensive explanation covering their strengths, weaknesses, and why this recommendation is appropriate.`,
});

const hiringRecommendationFlow = ai.defineFlow(
  {
    name: 'hiringRecommendationFlow',
    inputSchema: HiringRecommendationInputSchema,
    outputSchema: HiringRecommendationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate hiring recommendation output.');
    }
    return output;
  }
);
