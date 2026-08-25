import { z } from "zod";

export const ExperienceSchema = z.object({
  jobTitle: z.string().nullable(),
  company: z.string().nullable(),
  startDate: z.string().nullable(),
  endDate: z.string().nullable(),
  description: z.string().nullable(),
});

export const EducationSchema = z.object({
  degree: z.string().nullable(),
  school: z.string().nullable(),
  year: z.string().nullable(),
});

export const LanguageSchema = z.object({
  name: z.string(),
  level: z.string().nullable(),
});

export const CandidateExtractionSchema = z.object({
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  location: z.string().nullable(),
  linkedinUrl: z.string().nullable(),
  currentJobTitle: z.string().nullable(),

  skills: z.array(z.string()),

  experiences: z.array(ExperienceSchema),

  education: z.array(EducationSchema),

  languages: z.array(LanguageSchema),

  summary: z.string(),
});

export type CandidateExtraction = z.infer<
  typeof CandidateExtractionSchema
>;