"use client";

import Link from "next/link";
import {
  ChangeEvent,
  DragEvent,
  FormEvent,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";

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

export default function CvUploadZone() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<UploadResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);

  function addFiles(newFiles: File[]) {
    const pdfFiles = newFiles.filter(
      (file) => file.type === "application/pdf"
    );

    setFiles((current) => {
      const existing = new Set(
        current.map(
          (file) =>
            `${file.name}-${file.size}-${file.lastModified}`
        )
      );

      const unique = pdfFiles.filter(
        (file) =>
          !existing.has(
            `${file.name}-${file.size}-${file.lastModified}`
          )
      );

      return [...current, ...unique];
    });
  }

  function handleInputChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    addFiles(Array.from(event.target.files ?? []));

    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);

    addFiles(Array.from(event.dataTransfer.files));
  }

  function removeFile(index: number) {
    setFiles((current) =>
      current.filter((_, currentIndex) => currentIndex !== index)
    );
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (files.length === 0 || loading) {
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
          data.error ?? "Erreur lors de l'import."
        );
      }

      setResults(data.results ?? []);
      setFiles([]);

      router.refresh();
    } catch (error) {
      console.error(error);

      setResults([
        {
          success: false,
          status: "REJECTED",
          error:
            "Impossible d'envoyer les fichiers. Veuillez réessayer.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-card overflow-hidden">
      <div className="border-b border-gray-100 px-6 py-5">
        <h2 className="text-base font-semibold text-gray-950">
          Importer des CV
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Ajoutez plusieurs CV PDF pour créer automatiquement
          les profils candidats.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="hidden"
          onChange={handleInputChange}
        />

        <div
          onDragEnter={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragging(false);
          }}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={[
            "cursor-pointer rounded-xl border-2 border-dashed px-6 py-12 text-center transition",
            dragging
              ? "border-gray-900 bg-gray-50"
              : "border-gray-200 bg-gray-50/50 hover:border-gray-300 hover:bg-gray-50",
          ].join(" ")}
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-gray-200 bg-white shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-6 w-6 text-gray-500"
            >
              <path d="M12 16V4" />
              <path d="m7 9 5-5 5 5" />
              <path d="M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5" />
            </svg>
          </div>

          <p className="mt-4 text-sm font-semibold text-gray-900">
            Glissez vos CV ici
          </p>

          <p className="mt-1 text-sm text-gray-500">
            ou cliquez pour sélectionner des fichiers
          </p>

          <p className="mt-3 text-xs text-gray-400">
            Format accepté : PDF
          </p>
        </div>

        {files.length > 0 && (
          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-900">
                {files.length} fichier
                {files.length > 1 ? "s" : ""} sélectionné
                {files.length > 1 ? "s" : ""}
              </p>

              <button
                type="button"
                onClick={() => setFiles([])}
                className="text-xs font-medium text-gray-400 hover:text-gray-900"
              >
                Tout retirer
              </button>
            </div>

            <div className="space-y-2">
              {files.map((file, index) => (
                <div
                  key={`${file.name}-${file.lastModified}`}
                  className="flex items-center justify-between gap-4 rounded-lg border border-gray-100 bg-gray-50 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-800">
                      {file.name}
                    </p>

                    <p className="mt-0.5 text-xs text-gray-400">
                      {(file.size / 1024).toFixed(0)} Ko
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="shrink-0 text-xs font-medium text-gray-400 hover:text-red-600"
                  >
                    Retirer
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={loading || files.length === 0}
            className="btn-primary"
          >
            {loading
              ? "Analyse en cours..."
              : files.length > 0
                ? `Importer ${files.length} CV`
                : "Importer les CV"}
          </button>
        </div>
      </form>

      {results.length > 0 && (
        <div className="border-t border-gray-100 px-6 py-5">
          <h3 className="text-sm font-semibold text-gray-900">
            Résultats de l&apos;import
          </h3>

          <div className="mt-4 space-y-3">
            {results.map((result, index) => {
              const canRetry =
                Boolean(result.fileId) &&
                result.status === "FAILED";

              return (
                <div
                  key={`${result.fileId ?? result.filename ?? "upload"}-${index}`}
                  className="rounded-lg border border-gray-100 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {result.filename ?? "Import"}
                      </p>

                      {result.status === "COMPLETED" && (
                        <p className="mt-1 text-xs text-emerald-700">
                          ✓ CV analysé et candidat créé
                        </p>
                      )}

                      {result.status === "DUPLICATE" && (
                        <p className="mt-1 text-xs text-amber-700">
                          Ce CV existe déjà.
                        </p>
                      )}

                      {(result.status === "FAILED" ||
                        result.status === "REJECTED" ||
                        !result.status) && (
                        <p className="mt-1 text-xs text-red-700">
                          ✕{" "}
                          {result.error ??
                            "Une erreur est survenue."}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {result.candidateId && (
                        <Link
                          href={`/candidates/${result.candidateId}`}
                          className="text-xs font-semibold text-gray-900 hover:underline"
                        >
                          Voir le candidat →
                        </Link>
                      )}

                      {canRetry && result.fileId && (
                        <RetryProcessingButton
                          fileId={result.fileId}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}