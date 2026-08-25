import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { extractTextFromPdf } from "@/lib/pdf-extractor";
import { extractCandidateFromText } from "@/lib/candidate-extractor";

const PROCESSING_TIMEOUT_MS = 60_000; // 60 secondes
const STALE_PROCESSING_MS = 2 * 60 * 1000; // 2 minutes

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout>;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error("PROCESSING_TIMEOUT"));
    }, timeoutMs);
  });

  try {
    return await Promise.race([
      promise,
      timeoutPromise,
    ]);
  } finally {
    clearTimeout(timeoutId!);
  }
}

export async function processCandidate(fileId: string) {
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
    throw new Error("APPLICATION_FILE_NOT_FOUND");
  }

  if (!applicationFile.processingJob) {
    throw new Error("PROCESSING_JOB_NOT_FOUND");
  }

  if (
    applicationFile.candidateId ||
    applicationFile.processingJob.status === "COMPLETED"
  ) {
    throw new Error("FILE_ALREADY_PROCESSED");
  }

  /*
   * Prise de verrou atomique.
   *
   * Un job peut être pris si :
   * - il est UPLOADED ;
   * - il est FAILED ;
   * - ou il est PROCESSING mais bloqué depuis plus de 2 minutes.
   *
   * updateMany retourne count = 1 uniquement pour la requête
   * qui a réellement réussi à prendre le job.
   */
  const staleBefore = new Date(
    Date.now() - STALE_PROCESSING_MS
  );

  const claimedJob =
    await prisma.processingJob.updateMany({
      where: {
        fileId,

        OR: [
          {
            status: "UPLOADED",
          },
          {
            status: "FAILED",
          },
          {
            status: "PROCESSING",
            OR: [
              {
                startedAt: null,
              },
              {
                startedAt: {
                  lte: staleBefore,
                },
              },
            ],
          },
        ],
      },

      data: {
        status: "PROCESSING",
        startedAt: new Date(),
        completedAt: null,
        errorCode: null,
        errorMessage: null,
      },
    });

  if (claimedJob.count !== 1) {
    throw new Error("FILE_ALREADY_PROCESSING");
  }

  try {
    const { data, error: downloadError } =
      await supabaseAdmin.storage
        .from("candidate-cvs")
        .download(applicationFile.storagePath);

    if (downloadError || !data) {
      throw new Error("STORAGE_DOWNLOAD_FAILED");
    }

    const arrayBuffer = await data.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const text = await extractTextFromPdf(buffer);

    const candidateData = await withTimeout(
      extractCandidateFromText(text),
      PROCESSING_TIMEOUT_MS
    );

    const candidate = await prisma.$transaction(
      async (tx) => {
        /*
         * Deuxième sécurité :
         * on vérifie qu'aucun candidat n'a été associé au
         * fichier entre-temps.
         */
        const currentFile =
          await tx.applicationFile.findUnique({
            where: {
              id: fileId,
            },
            select: {
              candidateId: true,
            },
          });

        if (!currentFile) {
          throw new Error(
            "APPLICATION_FILE_NOT_FOUND"
          );
        }

        if (currentFile.candidateId) {
          throw new Error("FILE_ALREADY_PROCESSED");
        }

        const createdCandidate =
          await tx.candidate.create({
            data: {
              firstName: candidateData.firstName,
              lastName: candidateData.lastName,
              email: candidateData.email,
              phone: candidateData.phone,
              location: candidateData.location,
              linkedinUrl: candidateData.linkedinUrl,
              currentJobTitle:
                candidateData.currentJobTitle,
              summary: candidateData.summary,

              experiences: {
                create: candidateData.experiences.map(
                  (experience) => ({
                    jobTitle: experience.jobTitle,
                    company: experience.company,
                    startDate: experience.startDate,
                    endDate: experience.endDate,
                    description:
                      experience.description,
                  })
                ),
              },

              education: {
                create: candidateData.education.map(
                  (education) => ({
                    degree: education.degree,
                    school: education.school,
                    year: education.year,
                  })
                ),
              },

              skills: {
                create: candidateData.skills.map(
                  (skill) => ({
                    name: skill,
                  })
                ),
              },

              languages: {
                create: candidateData.languages.map(
                  (language) => ({
                    name: language.name,
                    level: language.level,
                  })
                ),
              },
            },

            include: {
              experiences: true,
              education: true,
              skills: true,
              languages: true,
            },
          });

        await tx.applicationFile.update({
          where: {
            id: fileId,
          },
          data: {
            candidateId: createdCandidate.id,
          },
        });

        await tx.processingJob.update({
          where: {
            fileId,
          },
          data: {
            status: "COMPLETED",
            completedAt: new Date(),
            errorCode: null,
            errorMessage: null,
          },
        });

        return createdCandidate;
      }
    );

    return {
      success: true,
      candidate,
      characterCount: text.length,
    };
  } catch (error) {
    console.error(
      "Candidate processing failed:",
      error
    );

    let errorCode = "CANDIDATE_PROCESSING_FAILED";
    let errorMessage =
      "Impossible de traiter la candidature.";

    if (error instanceof Error) {
      switch (error.message) {
        case "STORAGE_DOWNLOAD_FAILED":
          errorCode = "STORAGE_DOWNLOAD_FAILED";
          errorMessage =
            "Impossible de télécharger le PDF.";
          break;

        case "PDF_TEXT_EXTRACTION_FAILED":
          errorCode = "PDF_TEXT_EXTRACTION_FAILED";
          errorMessage =
            "Le PDF ne contient pas suffisamment de texte exploitable.";
          break;

        case "AI_EMPTY_RESPONSE":
        case "AI_INVALID_JSON":
          errorCode = "AI_EXTRACTION_FAILED";
          errorMessage =
            "Impossible de structurer les informations du CV.";
          break;

        case "PROCESSING_TIMEOUT":
          errorCode = "PROCESSING_TIMEOUT";
          errorMessage =
            "Le traitement du CV a dépassé le délai autorisé.";
          break;

        case "FILE_ALREADY_PROCESSED":
          errorCode = "FILE_ALREADY_PROCESSED";
          errorMessage =
            "Ce CV a déjà été traité.";
          break;
      }
    }

    await prisma.processingJob.update({
      where: {
        fileId,
      },
      data: {
        status: "FAILED",
        errorCode,
        errorMessage,
        completedAt: new Date(),
      },
    });

    throw error;
  }
}