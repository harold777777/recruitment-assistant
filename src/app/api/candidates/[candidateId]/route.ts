import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabase-admin";

type RouteContext = {
  params: Promise<{
    candidateId: string;
  }>;
};

export async function GET(
  request: Request,
  context: RouteContext
) {
  void request;

  try {
    const { candidateId } = await context.params;

    const candidate = await prisma.candidate.findUnique({
      where: {
        id: candidateId,
      },

      include: {
        experiences: true,
        education: true,
        skills: true,
        languages: true,

        files: {
          select: {
            id: true,
            originalFilename: true,
            mimeType: true,
            sizeBytes: true,
            createdAt: true,

            processingJob: {
              select: {
                status: true,
                errorCode: true,
                errorMessage: true,
                startedAt: true,
                completedAt: true,
              },
            },
          },
        },
      },
    });

    if (!candidate) {
      return NextResponse.json(
        {
          error: "Candidat introuvable.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      success: true,
      candidate,
    });
  } catch (error) {
    console.error("Candidate fetch failed:", error);

    return NextResponse.json(
      {
        error: "Impossible de récupérer le candidat.",
      },
      {
        status: 500,
      }
    );
  }
}

export async function DELETE(
  request: Request,
  context: RouteContext
) {
  void request;

  try {
    const { candidateId } = await context.params;

    const candidate = await prisma.candidate.findUnique({
      where: {
        id: candidateId,
      },

      include: {
        files: {
          select: {
            id: true,
            storagePath: true,
          },
        },
      },
    });

    if (!candidate) {
      return NextResponse.json(
        {
          error: "Candidat introuvable.",
        },
        {
          status: 404,
        }
      );
    }

    // On garde les chemins des PDF avant de supprimer les lignes DB.
    const storagePaths = candidate.files.map(
      (file) => file.storagePath
    );

    // 1. Suppression atomique dans PostgreSQL.
    await prisma.$transaction(async (tx) => {
      // ApplicationFile est supprimé explicitement.
      // ProcessingJob sera supprimé automatiquement grâce au Cascade.
      await tx.applicationFile.deleteMany({
        where: {
          candidateId,
        },
      });

      // Experience, Education, Skill et Language
      // seront supprimés automatiquement grâce au Cascade.
      await tx.candidate.delete({
        where: {
          id: candidateId,
        },
      });
    });

    // 2. Nettoyage des PDF dans Supabase Storage.
    if (storagePaths.length > 0) {
      const { error: storageError } =
        await supabaseAdmin.storage
          .from("candidate-cvs")
          .remove(storagePaths);

      if (storageError) {
        console.error(
          "Candidate deleted but storage cleanup failed:",
          {
            candidateId,
            storagePaths,
            storageError,
          }
        );

        return NextResponse.json({
          success: true,
          candidateId,
          warning:
            "Le candidat a été supprimé, mais certains fichiers doivent encore être nettoyés.",
        });
      }
    }

    return NextResponse.json({
      success: true,
      candidateId,
    });
  } catch (error) {
    console.error("Candidate deletion failed:", error);

    return NextResponse.json(
      {
        error: "Impossible de supprimer le candidat.",
      },
      {
        status: 500,
      }
    );
  }
}