import { openai } from "@/lib/openai";
import {
  JobOfferExtractionSchema,
  type JobOfferExtraction,
} from "@/lib/job-offer-schema";

export async function extractJobOfferFromText(
  jobDescription: string
): Promise<JobOfferExtraction> {
  const response = await openai.responses.create({
    model: "gpt-5.6-luna",

    input: [
      {
        role: "system",
        content: `
Tu extrais des critères de recrutement factuels à partir d'une offre d'emploi.

Règles obligatoires :

- Utilise uniquement les informations explicitement présentes dans l'offre.
- N'invente aucune information.
- Si une information est absente, utilise null.
- Pour les listes absentes, utilise [].
- Ne fais aucune évaluation des candidats.
- Ne donne aucun score.
- Ne déduis aucune caractéristique sensible.
- Distingue strictement les compétences requises des compétences souhaitées.
- Une compétence est "requiredSkills" uniquement si l'offre indique clairement qu'elle est requise, obligatoire, nécessaire, indispensable ou attendue.
- Une compétence est "preferredSkills" si elle est présentée comme un plus, souhaitée, appréciée ou optionnelle.
- Ne transforme pas une compétence implicite en compétence explicite.
- Ne déduis pas un nombre d'années d'expérience s'il n'est pas explicitement indiqué.
- requiredExperienceYears doit contenir un nombre entier uniquement lorsqu'un minimum d'années est clairement indiqué.
- Ne déduis pas un niveau de formation s'il n'est pas explicitement indiqué.
- Pour chaque langue, indique si elle est explicitement requise.
- Le champ "level" d'une langue doit contenir uniquement le niveau linguistique explicite, par exemple "B2", "C1", "courant" ou "professionnel".
- N'ajoute jamais dans "level" des mots comme "obligatoire", "requis", "souhaité", "apprécié" ou des commentaires.
- Le caractère obligatoire ou non d'une langue doit être représenté uniquement par le champ boolean "required".
- Si aucun niveau linguistique explicite n'est indiqué, utilise null pour "level".
- Préserve raisonnablement les noms des technologies et compétences tels qu'ils apparaissent dans l'offre.
        `.trim(),
      },
      {
        role: "user",
        content: `
Voici la description de l'offre d'emploi :

--- JOB OFFER START ---

${jobDescription}

--- JOB OFFER END ---
        `.trim(),
      },
    ],

    text: {
      format: {
        type: "json_schema",
        name: "job_offer_extraction",
        strict: true,

        schema: {
          type: "object",
          additionalProperties: false,

          properties: {
            requiredSkills: {
              type: "array",
              items: {
                type: "string",
              },
            },

            preferredSkills: {
              type: "array",
              items: {
                type: "string",
              },
            },

            experienceLevel: {
              type: ["string", "null"],
            },

            requiredExperienceYears: {
              type: ["integer", "null"],
              minimum: 0,
            },

            educationLevel: {
              type: ["string", "null"],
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

                  required: {
                    type: "boolean",
                  },
                },

                required: [
                  "name",
                  "level",
                  "required",
                ],
              },
            },
          },

          required: [
            "requiredSkills",
            "preferredSkills",
            "experienceLevel",
            "requiredExperienceYears",
            "educationLevel",
            "languages",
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

  return JobOfferExtractionSchema.parse(parsed);
}