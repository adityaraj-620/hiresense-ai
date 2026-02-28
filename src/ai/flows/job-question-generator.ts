
'use server';
/**
 * @fileOverview AI flow to generate structured job interview questions.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const QuestionSchema = z.object({
  id: z.string(),
  text: z.string(),
  category: z.enum(['Technical', 'Coding', 'Behavioral', 'HR']),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  confidenceScore: z.number().min(0).max(1),
});

const JobQuestionInputSchema = z.object({
  title: z.string(),
  description: z.string(),
  requiredSkills: z.array(z.string()),
  experienceRequired: z.number(),
});

const JobQuestionOutputSchema = z.object({
  technical: z.array(QuestionSchema),
  coding: z.array(QuestionSchema),
  behavioral: z.array(QuestionSchema),
  hr: z.array(QuestionSchema),
});

export type JobQuestionOutput = z.infer<typeof JobQuestionOutputSchema>;

export async function generateJobQuestions(input: z.infer<typeof JobQuestionInputSchema>): Promise<JobQuestionOutput> {
  return jobQuestionFlow(input);
}

const jobQuestionFlow = ai.defineFlow(
  {
    name: 'jobQuestionFlow',
    inputSchema: JobQuestionInputSchema,
    outputSchema: JobQuestionOutputSchema,
  },
  async (input) => {
    const difficulty = input.experienceRequired <= 1 ? 'Easy' : input.experienceRequired <= 4 ? 'Medium' : 'Hard';
    
    const prompt = `You are an expert technical recruiter. Generate a structured set of interview questions for the following role:
    Role: ${input.title}
    Description: ${input.description}
    Skills: ${input.requiredSkills.join(', ')}
    Target Difficulty: ${difficulty}

    Requirements:
    - Generate 3 Technical questions focused on the required skills.
    - Generate 1 Coding challenge relevant to the role.
    - Generate 1 Behavioral question.
    - Generate 1 HR/Culture fit question.
    
    Assign a confidence score (0-1) for each question based on its relevance to the job description.`;

    const { output } = await ai.generate({
      prompt,
      output: { schema: JobQuestionOutputSchema },
    });

    if (!output) throw new Error('Failed to generate questions');
    return output;
  }
);
