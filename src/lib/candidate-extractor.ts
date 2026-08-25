import { openai } from "@/lib/openai";
import {
  CandidateExtractionSchema,
  type CandidateExtraction,
} from "@/lib/candidate-schema";

export async function extractCandidateFromText(
  cvText: string
): Promise<CandidateExtraction> {
  const response = await openai.responses.create({
    model: "gpt-5.6-luna",

    input: [
      {
        role: "system",
        content: `
Tu extrais des informations factuelles à partir d'un CV.

Règles obligatoires :

- Utilise uniquement les informations explicitement présentes dans le CV.
- N'invente aucune information.
- Si une information est absente, utilise null.
- Pour les listes absentes, utilise [].
- Ne fais aucune évaluation du candidat.
- Ne donne aucun score.
- Ne recommande jamais de recruter ou rejeter le candidat.
- Ne déduis pas l'âge, le genre, l'origine, la religion ou d'autres caractéristiques sensibles.
- Le résumé doit rester strictement factuel.
- Le résumé doit faire environ 2 à 4 phrases.
- Ne transforme pas une compétence implicite en compétence explicite.
- Préserve les dates telles qu'elles apparaissent raisonnablement dans le CV.
        `.trim(),
      },
      {
        role: "user",
        content: `
Voici le texte extrait du CV :

--- CV START ---

${cvText}

--- CV END ---
        `.trim(),
      },
    ],

    text: {
      format: {
        type: "json_schema",
        name: "candidate_extraction",
        strict: true,

        schema: {
          type: "object",
          additionalProperties: false,

          properties: {
            firstName: {
              type: ["string", "null"],
            },

            lastName: {
              type: ["string", "null"],
            },

            email: {
              type: ["string", "null"],
            },

            phone: {
              type: ["string", "null"],
            },

            location: {
              type: ["string", "null"],
            },

            linkedinUrl: {
              type: ["string", "null"],
            },

            currentJobTitle: {
              type: ["string", "null"],
            },

            skills: {
              type: "array",
              items: {
                type: "string",
              },
            },

            experiences: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  jobTitle: {
                    type: ["string", "null"],
                  },
                  company: {
                    type: ["string", "null"],
                  },
                  startDate: {
                    type: ["string", "null"],
                  },
                  endDate: {
                    type: ["string", "null"],
                  },
                  description: {
                    type: ["string", "null"],
                  },
                },
                required: [
                  "jobTitle",
                  "company",
                  "startDate",
                  "endDate",
                  "description",
                ],
              },
            },

            education: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  degree: {
                    type: ["string", "null"],
                  },
                  school: {
                    type: ["string", "null"],
                  },
                  year: {
                    type: ["string", "null"],
                  },
                },
                required: ["degree", "school", "year"],
              },
            },

            languages: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  name: {
                    type: "string",
                  },
                  level: {
                    type: ["string", "null"],
                  },
                },
                required: ["name", "level"],
              },
            },

            summary: {
              type: "string",
            },
          },

          required: [
            "firstName",
            "lastName",
            "email",
            "phone",
            "location",
            "linkedinUrl",
            "currentJobTitle",
            "skills",
            "experiences",
            "education",
            "languages",
            "summary",
          ],
        },
      },
    },
  });

  if (!response.output_text) {
    throw new Error("AI_EMPTY_RESPONSE");
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(response.output_text);
  } catch {
    throw new Error("AI_INVALID_JSON");
  }

  return CandidateExtractionSchema.parse(parsed);
}

