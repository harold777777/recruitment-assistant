"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type DeleteImportButtonProps = {
  fileId: string;
  filename: string;
};

export default function DeleteImportButton({
  fileId,
  filename,
}: DeleteImportButtonProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer l'import "${filename}" ? Cette action est définitive.`
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/cvs/${fileId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ??
            "Impossible de supprimer cet import."
        );
      }

      router.refresh();
    } catch (error) {
      console.error(
        "Import deletion failed:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Impossible de supprimer cet import."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleDelete}
        disabled={loading}
        className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading
          ? "Suppression..."
          : "Supprimer l'import"}
      </button>

      {error && (
        <p className="mt-2 max-w-xs text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}