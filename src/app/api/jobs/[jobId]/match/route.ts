import { NextResponse } from "next/server";

import { matchAllCandidatesToJob } from "@/lib/job-matching-service";

type RouteContext = {
  params: Promise<{
    jobId: string;
  }>;
};

export async function POST(
  request: Request,
  context: RouteContext
) {
  void request;

  try {
    const { jobId } = await context.params;

    const result =
      await matchAllCandidatesToJob(jobId);

    return NextResponse.json({
      success: true,
      jobOfferId: result.jobOfferId,
      candidateCount: result.candidateCount,
      matches: result.matches,
    });
  } catch (error) {
    console.error(
      "Job candidate matching failed:",
      error
    );

    if (
      error instanceof Error &&
      error.message === "JOB_OFFER_NOT_FOUND"
    ) {
      return NextResponse.json(
        {
          error: "Offre introuvable.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(
      {
        error:
          "Impossible de calculer le matching des candidats.",
      },
      {
        status: 500,
      }
    );
  }
}