import Link from "next/link";

import DeleteImportButton from "@/components/DeleteImportButton";
import RetryProcessingButton from "@/components/RetryProcessingButton";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const STALE_PROCESSING_MS = 2 * 60 * 1000; // 2 minutes
const STALE_UPLOADED_MS = 2 * 60 * 1000; // 2 minutes

export default async function ImportsPage() {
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

  const now = Date.now();

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href="/"
              className="text-sm text-gray-500 hover:text-gray-900"
            >
              ← Retour à l&apos;import
            </Link>

            <h1 className="mt-4 text-3xl font-bold text-gray-900">
              Imports et traitements
            </h1>

            <p className="mt-2 text-gray-600">
              Suivez l&apos;état des CV importés et relancez les
              traitements interrompus.
            </p>
          </div>

          <Link
            href="/candidates"
            className="rounded-lg border bg-white px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
          >
            Voir les candidats
          </Link>
        </div>

        {files.length === 0 ? (
          <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
            Aucun CV importé.
          </div>
        ) : (
          <div className="space-y-3">
            {files.map((file) => {
              const job = file.processingJob;

              const isStaleProcessing =
                job?.status === "PROCESSING" &&
                (!job.startedAt ||
                  now - job.startedAt.getTime() >=
                    STALE_PROCESSING_MS);

              const isStaleUploaded =
                job?.status === "UPLOADED" &&
                now - file.createdAt.getTime() >=
                  STALE_UPLOADED_MS;

              const canRetry =
                !file.candidateId &&
                (job?.status === "FAILED" ||
                  isStaleUploaded ||
                  isStaleProcessing);

              const canDelete =
                !file.candidateId &&
                job?.status !== "PROCESSING";

              return (
                <section
                  key={file.id}
                  className="rounded-xl border bg-white p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-5">
                    <div className="min-w-0">
                      <p className="break-words font-semibold text-gray-900">
                        {file.originalFilename}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                        <span>
                          {(file.sizeBytes / 1024).toFixed(0)} Ko
                        </span>

                        <span>
                          Importé le{" "}
                          {file.createdAt.toLocaleString("fr-FR")}
                        </span>
                      </div>

                      {job?.errorMessage && (
                        <p className="mt-3 text-sm text-red-600">
                          {job.errorMessage}
                        </p>
                      )}

                      {isStaleUploaded && (
                        <p className="mt-3 text-sm text-orange-600">
                          Le traitement de ce CV n&apos;a pas
                          démarré.
                        </p>
                      )}

                      {isStaleProcessing && (
                        <p className="mt-3 text-sm text-orange-600">
                          Le traitement semble avoir été
                          interrompu.
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      {!job && (
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                          INCONNU
                        </span>
                      )}

                      {job?.status === "COMPLETED" && (
                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                          TERMINÉ
                        </span>
                      )}

                      {job?.status === "FAILED" && (
                        <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                          ÉCHEC
                        </span>
                      )}

                      {job?.status === "UPLOADED" &&
                        !isStaleUploaded && (
                          <span className="rounded-full bg-yellow-50 px-3 py-1 text-xs font-medium text-yellow-700">
                            EN ATTENTE
                          </span>
                        )}

                      {isStaleUploaded && (
                        <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
                          NON DÉMARRÉ
                        </span>
                      )}

                      {job?.status === "PROCESSING" &&
                        !isStaleProcessing && (
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                            EN COURS
                          </span>
                        )}

                      {isStaleProcessing && (
                        <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
                          BLOQUÉ
                        </span>
                      )}

                      {file.candidateId && (
                        <Link
                          href={`/candidates/${file.candidateId}`}
                          className="text-sm font-medium underline"
                        >
                          Voir le candidat →
                        </Link>
                      )}

                      {canRetry && (
                        <RetryProcessingButton
                          fileId={file.id}
                        />
                      )}

                      {canDelete && (
                        <DeleteImportButton
                          fileId={file.id}
                          filename={file.originalFilename}
                        />
                      )}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}