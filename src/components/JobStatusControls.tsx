"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type JobStatus = "DRAFT" | "ACTIVE" | "CLOSED";

type JobStatusControlsProps = {
  jobId: string;
  currentStatus: JobStatus;
};

export default function JobStatusControls({
  jobId,
  currentStatus,
}: JobStatusControlsProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function updateStatus(status: JobStatus) {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/jobs/${jobId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ??
            "Impossible de modifier le statut de l'offre."
        );
      }

      router.refresh();
    } catch (error) {
      console.error(
        "Job status update failed:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Impossible de modifier le statut."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {currentStatus === "DRAFT" && (
          <button
            type="button"
            onClick={() => updateStatus("ACTIVE")}
            disabled={loading}
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "Modification..." : "Activer l'offre"}
          </button>
        )}

        {currentStatus === "ACTIVE" && (
          <>
            <button
              type="button"
              onClick={() => updateStatus("CLOSED")}
              disabled={loading}
              className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {loading ? "Modification..." : "Fermer l'offre"}
            </button>

            <button
              type="button"
              onClick={() => updateStatus("DRAFT")}
              disabled={loading}
              className="rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-50"
            >
              Repasser en brouillon
            </button>
          </>
        )}

        {currentStatus === "CLOSED" && (
          <button
            type="button"
            onClick={() => updateStatus("ACTIVE")}
            disabled={loading}
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "Modification..." : "Réactiver l'offre"}
          </button>
        )}
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}