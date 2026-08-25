import { z } from "zod";

export const JobOfferExtractionSchema = z.object({
  requiredSkills: z.array(z.string()),

  preferredSkills: z.array(z.string()),

  experienceLevel: z.string().nullable(),

  requiredExperienceYears: z
    .number()
    .int()
    .nonnegative()
    .nullable(),

  educationLevel: z.string().nullable(),

  languages: z.array(
    z.object({
      name: z.string(),
      level: z.string().nullable(),
      required: z.boolean(),
    })
  ),
});

export type JobOfferExtraction = z.infer<
  typeof JobOfferExtractionSchema
>;