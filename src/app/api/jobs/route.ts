import { NextResponse } from "next/server";

import { extractJobOfferFromText } from "@/lib/job-offer-extractor";
import { prisma } from "@/lib/prisma";

type CreateJobOfferBody = {
  title?: unknown;
  company?: unknown;
  location?: unknown;
  contractType?: unknown;
  remotePolicy?: unknown;
  description?: unknown;
};

function optionalString(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const cleaned = value.trim();

  return cleaned.length > 0 ? cleaned : null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateJobOfferBody;

    const title = optionalString(body.title);
    const description = optionalString(body.description);

    if (!title) {
      return NextResponse.json(
        {
          error: "Le titre du poste est obligatoire.",
        },
        {
          status: 400,
        }
      );
    }

    if (!description) {
      return NextResponse.json(
        {
          error: "La description de l'offre est obligatoire.",
        },
        {
          status: 400,
        }
      );
    }

    // Analyse IA de la description de l'offre.
    const extractedData =
      await extractJobOfferFromText(description);

    // Création atomique de l'offre et de ses langues.
    const jobOffer = await prisma.jobOffer.create({
      data: {
        title,
        company: optionalString(body.company),
        location: optionalString(body.location),
        contractType: optionalString(body.contractType),
        remotePolicy: optionalString(body.remotePolicy),
        description,

        requiredSkills: extractedData.requiredSkills,
        preferredSkills: extractedData.preferredSkills,
        experienceLevel: extractedData.experienceLevel,
        requiredExperienceYears:
          extractedData.requiredExperienceYears,
        educationLevel: extractedData.educationLevel,

        status: "DRAFT",

        languages: {
          create: extractedData.languages.map(
            (language) => ({
              name: language.name,
              level: language.level,
              required: language.required,
            })
          ),
        },
      },

      include: {
        languages: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        jobOffer,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("Job offer creation failed:", error);

    let errorCode = "JOB_OFFER_CREATION_FAILED";
    let errorMessage =
      "Impossible de créer l'offre.";

    if (error instanceof Error) {
      switch (error.message) {
        case "AI_EMPTY_RESPONSE":
          errorCode = "AI_EMPTY_RESPONSE";
          errorMessage =
            "L'analyse de l'offre n'a retourné aucun résultat.";
          break;

        case "AI_INVALID_JSON":
          errorCode = "AI_INVALID_JSON";
          errorMessage =
            "L'analyse de l'offre a retourné un résultat invalide.";
          break;
      }
    }

    return NextResponse.json(
      {
        error: errorMessage,
        errorCode,
      },
      {
        status: 500,
      }
    );
  }
}