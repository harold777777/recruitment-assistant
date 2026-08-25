import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const files = await prisma.applicationFile.findMany({
      orderBy: {
        createdAt: "desc",
      },

      select: {
        id: true,
        candidateId: true,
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
    });

    return NextResponse.json({
      success: true,
      files,
    });
  } catch (error) {
    console.error("Files fetch failed:", error);

    return NextResponse.json(
      {
        error: "Impossible de récupérer les fichiers.",
      },
      {
        status: 500,
      }
    );
  }
}