"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type RunJobMatchingButtonProps = {
  jobId: string;
};

export default function RunJobMatchingButton({
  jobId,
}: RunJobMatchingButtonProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRunMatching() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/jobs/${jobId}/match`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ??
            "Impossible d'analyser les candidats."
        );
      }

      router.refresh();
    } catch (error) {
      console.error(
        "Job matching failed:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Impossible d'analyser les candidats."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleRunMatching}
        disabled={loading}
        className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading
          ? "Analyse en cours..."
          : "Analyser les candidats"}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}