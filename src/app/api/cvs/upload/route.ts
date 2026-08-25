import { NextResponse } from "next/server";
import { createHash, randomUUID } from "crypto";
import { Prisma } from "@prisma/client";

import { processCandidate } from "@/lib/candidate-processor";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabase-admin";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 Mo
const MAX_FILES_PER_BATCH = 10;
const MAX_FILENAME_LENGTH = 180;

function sanitizeFilename(filename: string) {
  const cleaned = filename
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/[\\/:*?"<>|]/g, "_")
    .trim();

  if (!cleaned) {
    return "cv.pdf";
  }

  if (cleaned.length <= MAX_FILENAME_LENGTH) {
    return cleaned;
  }

  const extension = cleaned.toLowerCase().endsWith(".pdf")
    ? ".pdf"
    : "";

  const maxBaseLength =
    MAX_FILENAME_LENGTH - extension.length;

  return `${cleaned.slice(0, maxBaseLength)}${extension}`;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("files");

    if (files.length === 0) {
      return NextResponse.json(
        {
          error: "Aucun fichier reçu.",
        },
        {
          status: 400,
        }
      );
    }

    if (files.length > MAX_FILES_PER_BATCH) {
      return NextResponse.json(
        {
          error: "Vous pouvez envoyer au maximum 10 CV à la fois.",
        },
        {
          status: 400,
        }
      );
    }

    const results = [];

    for (const item of files) {
      if (!(item instanceof File)) {
        results.push({
          success: false,
          status: "REJECTED",
          error: "Élément invalide.",
        });

        continue;
      }

      const safeFilename = sanitizeFilename(item.name);

      if (item.type !== "application/pdf") {
        results.push({
          success: false,
          filename: safeFilename,
          status: "REJECTED",
          error: "Seuls les fichiers PDF sont acceptés.",
        });

        continue;
      }

      if (item.size > MAX_FILE_SIZE) {
        results.push({
          success: false,
          filename: safeFilename,
          status: "REJECTED",
          error: "Le fichier dépasse la limite de 10 Mo.",
        });

        continue;
      }

      const arrayBuffer = await item.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const pdfSignature = buffer
        .subarray(0, 5)
        .toString("ascii");

      if (pdfSignature !== "%PDF-") {
        results.push({
          success: false,
          filename: safeFilename,
          status: "REJECTED",
          error: "Le fichier fourni n'est pas un PDF valide.",
        });

        continue;
      }

      const fileHash = createHash("sha256")
        .update(buffer)
        .digest("hex");

      const existingFile =
        await prisma.applicationFile.findUnique({
          where: {
            fileHash,
          },
          include: {
            candidate: true,
          },
        });

      if (existingFile) {
        results.push({
          success: false,
          fileId: existingFile.id,
          candidateId:
            existingFile.candidateId ?? undefined,
          filename: safeFilename,
          status: "DUPLICATE",
          error: "Ce CV a déjà été importé.",
        });

        continue;
      }

      const fileId = randomUUID();
      const storagePath = `${fileId}/cv.pdf`;

      const { error: uploadError } =
        await supabaseAdmin.storage
          .from("candidate-cvs")
          .upload(storagePath, buffer, {
            contentType: "application/pdf",
            upsert: false,
          });

      if (uploadError) {
        console.error(
          "Supabase upload failed:",
          uploadError
        );

        results.push({
          success: false,
          filename: safeFilename,
          status: "REJECTED",
          error: "Échec du stockage du PDF.",
        });

        continue;
      }

      let applicationFile;

      try {
        applicationFile =
          await prisma.applicationFile.create({
            data: {
              id: fileId,
              originalFilename: safeFilename,
              storagePath,
              mimeType: item.type,
              sizeBytes: item.size,
              fileHash,

              processingJob: {
                create: {
                  status: "UPLOADED",
                },
              },
            },

            include: {
              processingJob: true,
            },
          });
      } catch (databaseError) {
        const { error: cleanupError } =
          await supabaseAdmin.storage
            .from("candidate-cvs")
            .remove([storagePath]);

        if (cleanupError) {
          console.error(
            "Storage cleanup failed:",
            cleanupError
          );
        }

        if (
          databaseError instanceof
            Prisma.PrismaClientKnownRequestError &&
          databaseError.code === "P2002"
        ) {
          const duplicateFile =
            await prisma.applicationFile.findUnique({
              where: {
                fileHash,
              },
            });

          results.push({
            success: false,
            fileId: duplicateFile?.id,
            candidateId:
              duplicateFile?.candidateId ?? undefined,
            filename: safeFilename,
            status: "DUPLICATE",
            error: "Ce CV a déjà été importé.",
          });

          continue;
        }

        console.error(
          "Database insertion failed:",
          databaseError
        );

        results.push({
          success: false,
          filename: safeFilename,
          status: "REJECTED",
          error:
            "Échec de l'enregistrement du fichier.",
        });

        continue;
      }

      try {
        const processingResult =
          await processCandidate(
            applicationFile.id
          );

        results.push({
          success: true,
          fileId: applicationFile.id,
          candidateId:
            processingResult.candidate.id,
          filename:
            applicationFile.originalFilename,
          status: "COMPLETED",
        });
      } catch (processingError) {
        console.error(
          "Automatic processing failed:",
          processingError
        );

        results.push({
          success: false,
          fileId: applicationFile.id,
          filename:
            applicationFile.originalFilename,
          status: "FAILED",
          error:
            "Le CV a été importé, mais son traitement a échoué.",
        });
      }
    }

    return NextResponse.json({
      results,
    });
  } catch (error) {
    console.error(
      "Upload route failed:",
      error
    );

    return NextResponse.json(
      {
        error: "Erreur interne.",
      },
      {
        status: 500,
      }
    );
  }
}