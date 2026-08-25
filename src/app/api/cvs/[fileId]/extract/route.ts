import { NextResponse } from "next/server";

import { processCandidate } from "@/lib/candidate-processor";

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

    const result = await processCandidate(fileId);

    return NextResponse.json({
      success: true,
      fileId,
      candidate: result.candidate,
      characterCount: result.characterCount,
    });
  } catch (error) {
    console.error("Manual processing failed:", error);

    return NextResponse.json(
      {
        error: "Impossible de traiter la candidature.",
      },
      {
        status: 500,
      }
    );
  }
}