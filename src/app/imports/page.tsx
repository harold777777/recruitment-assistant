import Link from "next/link";

import CvUploadZone from "@/components/CvUploadZone";
import DeleteImportButton from "@/components/DeleteImportButton";
import RetryProcessingButton from "@/components/RetryProcessingButton";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const STALE_PROCESSING_MS = 2 * 60 * 1000;
const STALE_UPLOADED_MS = 2 * 60 * 1000;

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

  const completedCount = files.filter(
    (file) => file.processingJob?.status === "COMPLETED"
  ).length;

  const failedCount = files.filter(
    (file) => file.processingJob?.status === "FAILED"
  ).length;

  const processingCount = files.filter(
    (file) =>
      file.processingJob?.status === "PROCESSING" ||
      file.processingJob?.status === "UPLOADED"
  ).length;

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <p className="text-sm font-medium text-gray-500">
            Candidatures
          </p>

          <h1 className="page-title mt-1">
            Imports
          </h1>

          <p className="page-description">
            Importez vos CV, suivez leur traitement et
            accédez aux profils candidats générés.
          </p>
        </div>

        <Link
          href="/candidates"
          className="btn-secondary"
        >
          Voir les candidats
        </Link>
      </div>

      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="app-card p-5">
          <p className="text-sm font-medium text-gray-500">
            Total
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-950">
            {files.length}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            CV importés
          </p>
        </div>

        <div className="app-card p-5">
          <p className="text-sm font-medium text-gray-500">
            Terminés
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-950">
            {completedCount}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Analyses réussies
          </p>
        </div>

        <div className="app-card p-5">
          <p className="text-sm font-medium text-gray-500">
            En traitement
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-950">
            {processingCount}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            En attente ou en cours
          </p>
        </div>

        <div className="app-card p-5">
          <p className="text-sm font-medium text-gray-500">
            Échecs
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-950">
            {failedCount}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            À vérifier
          </p>
        </div>
      </section>

      <CvUploadZone />

      <section className="mt-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-950">
              Historique des imports
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Retrouvez les CV déjà envoyés et leur état de
              traitement.
            </p>
          </div>

          <span className="text-xs text-gray-400">
            {files.length} import
            {files.length > 1 ? "s" : ""}
          </span>
        </div>

        {files.length === 0 ? (
          <div className="app-card border-dashed p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-xl">
              ↑
            </div>

            <h3 className="mt-4 text-sm font-semibold text-gray-900">
              Aucun CV importé
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Vos prochains imports apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="app-card overflow-hidden">
            <div className="divide-y divide-gray-100">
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

                let statusLabel = "INCONNU";
                let statusClass = "badge-neutral";

                if (job?.status === "COMPLETED") {
                  statusLabel = "TERMINÉ";
                  statusClass = "badge-success";
                } else if (job?.status === "FAILED") {
                  statusLabel = "ÉCHEC";
                  statusClass = "badge-danger";
                } else if (isStaleProcessing) {
                  statusLabel = "BLOQUÉ";
                  statusClass = "badge-warning";
                } else if (isStaleUploaded) {
                  statusLabel = "NON DÉMARRÉ";
                  statusClass = "badge-warning";
                } else if (job?.status === "PROCESSING") {
                  statusLabel = "EN COURS";
                  statusClass = "badge-info";
                } else if (job?.status === "UPLOADED") {
                  statusLabel = "EN ATTENTE";
                  statusClass = "badge-warning";
                }

                return (
                  <article
                    key={file.id}
                    className="px-6 py-5 transition hover:bg-gray-50/70"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="break-words text-sm font-semibold text-gray-900">
                            {file.originalFilename}
                          </p>

                          <span
                            className={`badge ${statusClass}`}
                          >
                            {statusLabel}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
                          <span>
                            {(file.sizeBytes / 1024).toFixed(0)} Ko
                          </span>

                          <span>
                            {file.createdAt.toLocaleString(
                              "fr-FR"
                            )}
                          </span>

                          <span>PDF</span>
                        </div>

                        {job?.errorMessage && (
                          <p className="mt-3 text-sm text-red-600">
                            {job.errorMessage}
                          </p>
                        )}

                        {isStaleUploaded && (
                          <p className="mt-3 text-sm text-amber-700">
                            Le traitement n&apos;a pas démarré.
                            Vous pouvez le relancer.
                          </p>
                        )}

                        {isStaleProcessing && (
                          <p className="mt-3 text-sm text-amber-700">
                            Le traitement semble avoir été
                            interrompu.
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-3">
                        {file.candidateId && (
                          <Link
                            href={`/candidates/${file.candidateId}`}
                            className="text-sm font-semibold text-gray-700 transition hover:text-gray-950"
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
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}