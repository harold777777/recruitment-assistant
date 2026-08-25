import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const candidates = await prisma.candidate.findMany({
      orderBy: {
        createdAt: "desc",
      },

      include: {
        skills: true,
        experiences: true,
        education: true,
        languages: true,

        files: {
          select: {
            id: true,
            originalFilename: true,
            createdAt: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      candidates,
    });
  } catch (error) {
    console.error("Candidates fetch failed:", error);

    return NextResponse.json(
      {
        error: "Impossible de récupérer les candidats.",
      },
      {
        status: 500,
      }
    );
  }
}