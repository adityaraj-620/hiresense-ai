'use server';
/**
 * @fileOverview AI flows for generating and evaluating soft skills tests (Aptitude & Communication).
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// --- Question Generation ---

const GenerateTestInputSchema = z.object({
  type: z.enum(['aptitude', 'communication']),
  level: z.string().default('Intermediate'),
});

const QuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  options: z.array(z.string()).optional().describe('Multiple choice options if applicable.'),
  correctAnswer: z.string().optional().describe('The correct answer for multiple choice.'),
});

const GenerateTestOutputSchema = z.object({
  title: z.string(),
  questions: z.array(QuestionSchema),
});

export async function generateSoftSkillsTest(input: z.infer<typeof GenerateTestInputSchema>) {
  return generateSoftSkillsTestFlow(input);
}

const generateSoftSkillsTestFlow = ai.defineFlow(
  {
    name: 'generateSoftSkillsTestFlow',
    inputSchema: GenerateTestInputSchema,
    outputSchema: GenerateTestOutputSchema,
  },
  async (input) => {
    const prompt = `Generate a 5-question ${input.type} test for a job candidate at the ${input.level} level.
    If type is 'aptitude', focus on logic, reasoning, and pattern recognition.
    If type is 'communication', focus on situational judgment, professional email writing, and interpersonal conflict resolution.
    Provide questions in a structured format.`;

    const { output } = await ai.generate({
      prompt,
      output: { schema: GenerateTestOutputSchema },
    });
    return output!;
  }
);

// --- Answer Evaluation ---

const EvaluateTestInputSchema = z.object({
  type: z.enum(['aptitude', 'communication']),
  questions: z.array(z.string()),
  answers: z.array(z.string()),
});

const EvaluateTestOutputSchema = z.object({
  score: z.number().int().min(0).max(100),
  feedback: z.string(),
  strengths: z.array(z.string()),
  areasToImprove: z.array(z.string()),
});

export async function evaluateSoftSkillsTest(input: z.infer<typeof EvaluateTestInputSchema>) {
  return evaluateSoftSkillsTestFlow(input);
}

const evaluateSoftSkillsTestFlow = ai.defineFlow(
  {
    name: 'evaluateSoftSkillsTestFlow',
    inputSchema: EvaluateTestInputSchema,
    outputSchema: EvaluateTestOutputSchema,
  },
  async (input) => {
    const prompt = `Evaluate the following ${input.type} test answers.
    
    Questions and Answers:
    ${input.questions.map((q, i) => `Q: ${q}\nA: ${input.answers[i]}`).join('\n\n')}
    
    Provide a score (0-100), detailed feedback, and specific strengths and areas to improve.`;

    const { output } = await ai.generate({
      prompt,
      output: { schema: EvaluateTestOutputSchema },
    });
    return output!;
  }
);
