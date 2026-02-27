'use server';
/**
 * @fileOverview This file implements an AI agent for automated resume parsing.
 *
 * - parseResume - A function that handles the resume parsing process.
 * - ParseResumeInput - The input type for the parseResume function.
 * - ParseResumeOutput - The return type for the parseResume function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ParseResumeInputSchema = z.object({
  resumeDataUri: z
    .string()
    .describe(
      "A candidate's resume, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ParseResumeInput = z.infer<typeof ParseResumeInputSchema>;

const ParseResumeOutputSchema = z.object({
  skills: z.array(z.string()).describe('A list of skills extracted from the resume.').default([]),
  education: z
    .array(
      z.object({
        institution: z.string().describe('The name of the educational institution.'),
        degree: z.string().describe('The degree or qualification obtained.'),
        startDate: z.string().describe('The start date of the education (e.g., "2015-09-01" or "September 2015").'),
        endDate: z.string().describe('The end date of the education (e.g., "2019-06-30" or "June 2019"). Can be "Present" if ongoing.'),
      })
    )
    .describe('A list of educational experiences extracted from the resume.')
    .default([]),
  experience: z
    .array(
      z.object({
        title: z.string().describe('The job title or role.'),
        company: z.string().describe('The name of the company.'),
        startDate: z.string().describe('The start date of the employment (e.g., "2020-01-15" or "January 2020").'),
        endDate: z.string().describe('The end date of the employment (e.g., "2023-12-31" or "December 2023"). Can be "Present" if ongoing.'),
        description: z.string().describe('A summary of responsibilities and achievements in the role.'),
      })
    )
    .describe('A list of work experiences extracted from the resume.')
    .default([]),
});
export type ParseResumeOutput = z.infer<typeof ParseResumeOutputSchema>;

export async function parseResume(input: ParseResumeInput): Promise<ParseResumeOutput> {
  return automatedResumeParsingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'automatedResumeParsingPrompt',
  input: {schema: ParseResumeInputSchema},
  output: {schema: ParseResumeOutputSchema},
  prompt: `You are an expert resume parser. Your task is to extract key details from the provided resume and return them in a structured JSON format.

Extract the candidate's skills, education, and work experience.

For education, include the institution, degree, start date, and end date.
For experience, include the job title, company, start date, end date, and a description of responsibilities/achievements.
If an end date is not explicitly mentioned but the experience is ongoing, use "Present".

Resume: {{media url=resumeDataUri}}`,
});

const automatedResumeParsingFlow = ai.defineFlow(
  {
    name: 'automatedResumeParsingFlow',
    inputSchema: ParseResumeInputSchema,
    outputSchema: ParseResumeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
