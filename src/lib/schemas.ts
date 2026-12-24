import { z } from 'zod';

export const uuidSchema = z.string().uuid('Invalid report ID format.');

export const analyzeInputSchema = z.object({
  jobTitle: z
    .string()
    .trim()
    .min(2, 'Enter a target role title before running calibration.')
    .max(160, 'Role title must be 160 characters or fewer.'),
  jobDescription: z
    .string()
    .trim()
    .min(50, 'Paste at least 50 characters from the job description for accurate skill extraction.')
    .max(20000, 'Job description must be 20,000 characters or fewer.'),
  resumeText: z
    .string()
    .trim()
    .min(50, 'Paste or upload at least 50 characters of resume content.')
    .max(30000, 'Resume text must be 30,000 characters or fewer.'),
});

export const togglePublicSchema = z.object({
  isPublic: z.boolean(),
});

export const bulletRewriteSchema = z.object({
  category: z.string().trim().min(2).max(48),
  before: z.string().trim().min(4).max(320),
  after: z.string().trim().min(8).max(420),
});

export const interviewQuestionSchema = z.object({
  question: z.string().trim().min(8).max(260),
  focus: z.string().trim().min(8).max(320),
});

export const llmOutputSchema = z.object({
  matchScore: z.number().finite().transform((val) => Math.max(0, Math.min(100, Math.round(val)))),
  fitLabel: z.string().trim().min(3).max(80),
  fitSummary: z.string().trim().min(5).max(160),
  matchedSkills: z.array(z.string().trim().min(1).max(60)).min(1).max(16),
  missingSkills: z.array(z.string().trim().min(1).max(60)).max(16),
  bulletRewrites: z.array(bulletRewriteSchema).min(1).max(3),
  interviewQuestions: z.array(interviewQuestionSchema).min(1).max(5),
});

export const analysisSummarySchema = z.object({
  fitLabel: z.string().trim().min(1).max(80),
  fitSummary: z.string().trim().min(1).max(160),
  matchedSkills: z.array(z.string().trim().min(1).max(60)).max(16),
  missingSkills: z.array(z.string().trim().min(1).max(60)).max(16),
  bulletRewrites: z.array(bulletRewriteSchema).max(3),
  interviewQuestions: z.array(interviewQuestionSchema).max(5),
  engine: z.enum(['openai', 'gemini', 'local-heuristic']).default('local-heuristic'),
});

export type AnalyzeInput = z.infer<typeof analyzeInputSchema>;
export type LlmOutput = z.infer<typeof llmOutputSchema>;
