import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    jobId: string;
  }>;
};

type UpdateStatusBody = {
  status?: unknown;
};

const ALLOWED_STATUSES = [
  "DRAFT",
  "ACTIVE",
  "CLOSED",
] as const;

type AllowedStatus =
  (typeof ALLOWED_STATUSES)[number];

function isAllowedStatus(
  value: unknown
): value is AllowedStatus {
  return (
    typeof value === "string" &&
    ALLOWED_STATUSES.includes(
      value as AllowedStatus
    )
  );
}

export async function PATCH(
  request: Request,
  context: RouteContext
) {
  try {
    const { jobId } = await context.params;
    const body =
      (await request.json()) as UpdateStatusBody;

    if (!isAllowedStatus(body.status)) {
      return NextResponse.json(
        {
          error:
            "Statut invalide. Valeurs autorisées : DRAFT, ACTIVE, CLOSED.",
        },
        {
          status: 400,
        }
      );
    }

    const existingJob =
      await prisma.jobOffer.findUnique({
        where: {
          id: jobId,
        },
        select: {
          id: true,
          status: true,
        },
      });

    if (!existingJob) {
      return NextResponse.json(
        {
          error: "Offre introuvable.",
        },
        {
          status: 404,
        }
      );
    }

    const jobOffer =
      await prisma.jobOffer.update({
        where: {
          id: jobId,
        },
        data: {
          status: body.status,
        },
      });

    return NextResponse.json({
      success: true,
      jobOffer,
    });
  } catch (error) {
    console.error(
      "Job offer status update failed:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Impossible de modifier le statut de l'offre.",
      },
      {
        status: 500,
      }
    );
  }
}
