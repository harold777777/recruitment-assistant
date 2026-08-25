import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabase-admin";

type RouteContext = {
  params: Promise<{
    fileId: string;
  }>;
};

export async function DELETE(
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
          error: "Import introuvable.",
        },
        {
          status: 404,
        }
      );
    }

    // Un fichier déjà associé à un candidat
    // doit être supprimé depuis la fiche candidat.
    if (applicationFile.candidateId) {
      return NextResponse.json(
        {
          error:
            "Cet import est associé à un candidat et ne peut pas être supprimé ici.",
        },
        {
          status: 409,
        }
      );
    }

    // On refuse de supprimer un traitement réellement en cours.
    if (
      applicationFile.processingJob?.status ===
      "PROCESSING"
    ) {
      return NextResponse.json(
        {
          error:
            "Impossible de supprimer un CV en cours de traitement.",
        },
        {
          status: 409,
        }
      );
    }

    const storagePath =
      applicationFile.storagePath;

    // 1. Suppression dans PostgreSQL.
    // ProcessingJob est supprimé automatiquement
    // grâce à la relation Cascade.
    await prisma.applicationFile.delete({
      where: {
        id: fileId,
      },
    });

    // 2. Nettoyage du PDF dans Supabase Storage.
    const { error: storageError } =
      await supabaseAdmin.storage
        .from("candidate-cvs")
        .remove([storagePath]);

    if (storageError) {
      console.error(
        "Import deleted but storage cleanup failed:",
        {
          fileId,
          storagePath,
          storageError,
        }
      );

      return NextResponse.json({
        success: true,
        fileId,
        warning:
          "L'import a été supprimé, mais le PDF doit encore être nettoyé.",
      });
    }

    return NextResponse.json({
      success: true,
      fileId,
    });
  } catch (error) {
    console.error(
      "Import deletion failed:",
      error
    );

    return NextResponse.json(
      {
        error: "Impossible de supprimer cet import.",
      },
      {
        status: 500,
      }
    );
  }
}