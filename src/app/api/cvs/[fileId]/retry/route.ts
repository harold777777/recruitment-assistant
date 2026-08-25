import { NextResponse } from "next/server";

import { processCandidate } from "@/lib/candidate-processor";
import { prisma } from "@/lib/prisma";

const STALE_PROCESSING_MS = 2 * 60 * 1000; // 2 minutes

type RouteContext = {
  params: Promise<{
    fileId: string;
  }>;
};

export async function POST(
  request: Request,
  context: RouteContext
) {
  void request;

  try {
    const { fileId } = await context.params;

    const applicationFile =
      await prisma.applicationFile.findUnique({
        where: {
          id: fileId,
        },
        include: {
          processingJob: true,
        },
      });

    if (!applicationFile) {
      return NextResponse.json(
        {
          error: "Fichier introuvable.",
        },
        {
          status: 404,
        }
      );
    }

    const processingJob = applicationFile.processingJob;

    if (!processingJob) {
      return NextResponse.json(
        {
          error: "Aucun job de traitement associé.",
        },
        {
          status: 409,
        }
      );
    }

    // Un fichier déjà associé à un candidat ne doit jamais
    // être traité une seconde fois.
    if (
      processingJob.status === "COMPLETED" ||
      applicationFile.candidateId
    ) {
      return NextResponse.json(
        {
          error: "Ce CV a déjà été traité.",
        },
        {
          status: 409,
        }
      );
    }

    // Si le job est PROCESSING, on vérifie son ancienneté.
    if (processingJob.status === "PROCESSING") {
      const startedAt = processingJob.startedAt;

      // Un PROCESSING sans date de démarrage est considéré
      // comme incohérent/bloqué et peut être relancé.
      if (startedAt) {
        const processingDuration =
          Date.now() - startedAt.getTime();

        if (processingDuration < STALE_PROCESSING_MS) {
          return NextResponse.json(
            {
              error:
                "Ce CV est déjà en cours de traitement.",
            },
            {
              status: 409,
            }
          );
        }
      }

      console.warn(
        `Retrying stale processing job: ${fileId}`
      );
    }

    // UPLOADED, FAILED ou vieux PROCESSING :
    // processCandidate remet lui-même le job à PROCESSING
    // et réinitialise les informations d'erreur.
    const result = await processCandidate(fileId);

    return NextResponse.json({
      success: true,
      fileId,
      candidateId: result.candidate.id,
      status: "COMPLETED",
    });
  } catch (error) {
    console.error("Candidate retry failed:", error);

    return NextResponse.json(
      {
        error:
          "La nouvelle tentative de traitement a échoué.",
      },
      {
        status: 500,
      }
    );
  }
}