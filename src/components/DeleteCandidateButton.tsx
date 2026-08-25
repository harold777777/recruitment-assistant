"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type DeleteCandidateButtonProps = {
  candidateId: string;
  candidateName: string;
};

export default function DeleteCandidateButton({
  candidateId,
  candidateName,
}: DeleteCandidateButtonProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer ${candidateName} ? Cette action est définitive.`
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/candidates/${candidateId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ?? "Impossible de supprimer le candidat."
        );
      }

      router.push("/candidates");
      router.refresh();
    } catch (error) {
      console.error("Candidate deletion failed.");

      setError(
        error instanceof Error
          ? error.message
          : "Impossible de supprimer le candidat."
      );

      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleDelete}
        disabled={loading}
        className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Suppression..." : "Supprimer le candidat"}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}