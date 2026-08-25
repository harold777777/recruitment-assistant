"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type RetryProcessingButtonProps = {
  fileId: string;
};

export default function RetryProcessingButton({
  fileId,
}: RetryProcessingButtonProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRetry() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/cvs/${fileId}/retry`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ??
            "Impossible de relancer le traitement."
        );
      }

      router.refresh();
    } catch (error) {
      console.error(
        "Candidate processing retry failed:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Impossible de relancer le traitement."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleRetry}
        disabled={loading}
        className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Traitement..." : "Réessayer"}
      </button>

      {error && (
        <p className="mt-2 max-w-xs text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}