"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import RetryProcessingButton from "@/components/RetryProcessingButton";

type UploadStatus =
  | "COMPLETED"
  | "FAILED"
  | "DUPLICATE"
  | "REJECTED";

type UploadResult = {
  success: boolean;
  fileId?: string;
  candidateId?: string;
  filename?: string;
  status?: UploadStatus;
  error?: string;
};

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<UploadResult[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (files.length === 0) {
      return;
    }

    setLoading(true);
    setResults([]);

    const formData = new FormData();

    for (const file of files) {
      formData.append("files", file);
    }

    try {
      const response = await fetch("/api/cvs/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ?? "Erreur lors de l'upload"
        );
      }

      setResults(data.results ?? []);
    } catch (error) {
      console.error(error);

      setResults([
        {
          success: false,
          status: "REJECTED",
          error: "Impossible d'envoyer les fichiers.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl p-10">
      <div className="mb-8 flex items-start justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold">
            Assistant candidatures
          </h1>

          <p className="mt-2 text-gray-600">
            Dépose plusieurs CV au format PDF.
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            href="/imports"
            className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
          >
            Imports
          </Link>

          <Link
            href="/candidates"
            className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
          >
            Candidats
          </Link>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="file"
          accept="application/pdf"
          multiple
          onChange={(event) => {
            setFiles(
              Array.from(event.target.files ?? [])
            );
          }}
        />

        {files.length > 0 && (
          <p className="text-sm text-gray-600">
            {files.length} fichier(s) sélectionné(s)
          </p>
        )}

        <button
          type="submit"
          disabled={loading || files.length === 0}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {loading
            ? "Traitement en cours..."
            : "Envoyer les CV"}
        </button>
      </form>

      <div className="mt-8 space-y-3">
        {results.map((result, index) => {
          const canRetry =
            Boolean(result.fileId) &&
            result.status === "FAILED";

          return (
            <div
              key={`${result.fileId ?? result.filename}-${index}`}
              className="rounded-lg border p-4"
            >
              <div className="font-medium">
                {result.filename ?? "Upload"}
              </div>

              {result.status === "COMPLETED" && (
                <>
                  <div className="mt-1 text-sm text-green-700">
                    ✓ Traitement terminé
                  </div>

                  {result.candidateId && (
                    <Link
                      href={`/candidates/${result.candidateId}`}
                      className="mt-3 inline-block text-sm font-medium underline"
                    >
                      Voir la fiche candidat →
                    </Link>
                  )}
                </>
              )}

              {result.status === "DUPLICATE" && (
                <>
                  <div className="mt-1 text-sm text-amber-700">
                    Ce CV a déjà été importé.
                  </div>

                  {result.candidateId && (
                    <Link
                      href={`/candidates/${result.candidateId}`}
                      className="mt-3 inline-block text-sm font-medium underline"
                    >
                      Voir le candidat existant →
                    </Link>
                  )}
                </>
              )}

              {result.status === "FAILED" && (
                <>
                  <div className="mt-1 text-sm text-red-700">
                    ✕{" "}
                    {result.error ??
                      "Le traitement du CV a échoué."}
                  </div>

                  {canRetry && result.fileId && (
                    <div className="mt-3">
                      <RetryProcessingButton
                        fileId={result.fileId}
                      />
                    </div>
                  )}
                </>
              )}

              {result.status === "REJECTED" && (
                <div className="mt-1 text-sm text-red-700">
                  ✕{" "}
                  {result.error ??
                    "Le fichier a été refusé."}
                </div>
              )}

              {!result.status && (
                <div className="mt-1 text-sm text-red-700">
                  ✕{" "}
                  {result.error ??
                    "Une erreur inattendue est survenue."}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}