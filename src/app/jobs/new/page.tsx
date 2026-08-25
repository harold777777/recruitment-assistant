"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type CreateJobResponse = {
  success?: boolean;
  jobOffer?: {
    id: string;
    title: string;
    status: string;
  };
  error?: string;
};

export default function NewJobPage() {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [contractType, setContractType] = useState("");
  const [remotePolicy, setRemotePolicy] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CreateJobResponse | null>(null);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          company,
          location,
          contractType,
          remotePolicy,
          description,
        }),
      });

      const data = (await response.json()) as CreateJobResponse;

      if (!response.ok) {
        throw new Error(
          data.error ?? "Impossible de créer l'offre."
        );
      }

      setResult(data);
    } catch (error) {
      console.error("Job creation failed:", error);

      setResult({
        error:
          error instanceof Error
            ? error.message
            : "Impossible de créer l'offre.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <Link
          href="/"
          className="text-sm text-gray-500 hover:text-gray-900"
        >
          ← Retour à l&apos;accueil
        </Link>

        <div className="mt-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Nouvelle offre
          </h1>

          <p className="mt-2 text-gray-600">
            Créez une offre qui sera ensuite analysée par
            l&apos;IA pour identifier les critères de recrutement.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-xl border bg-white p-6"
        >
          <div>
            <label
              htmlFor="title"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Intitulé du poste *
            </label>

            <input
              id="title"
              type="text"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              required
              placeholder="Data Engineer Junior"
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-gray-500"
            />
          </div>

          <div>
            <label
              htmlFor="company"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Entreprise
            </label>

            <input
              id="company"
              type="text"
              value={company}
              onChange={(event) =>
                setCompany(event.target.value)
              }
              placeholder="Acme"
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-gray-500"
            />
          </div>

          <div>
            <label
              htmlFor="location"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Localisation
            </label>

            <input
              id="location"
              type="text"
              value={location}
              onChange={(event) =>
                setLocation(event.target.value)
              }
              placeholder="Lille"
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-gray-500"
            />
          </div>

          <div>
            <label
              htmlFor="contractType"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Type de contrat
            </label>

            <input
              id="contractType"
              type="text"
              value={contractType}
              onChange={(event) =>
                setContractType(event.target.value)
              }
              placeholder="CDI, CDD, Alternance..."
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-gray-500"
            />
          </div>

          <div>
            <label
              htmlFor="remotePolicy"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Télétravail
            </label>

            <input
              id="remotePolicy"
              type="text"
              value={remotePolicy}
              onChange={(event) =>
                setRemotePolicy(event.target.value)
              }
              placeholder="Sur site, Hybride, Remote..."
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-gray-500"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Description de l&apos;offre *
            </label>

            <textarea
              id="description"
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              required
              rows={12}
              placeholder="Collez ici la description complète de l'offre..."
              className="w-full resize-y rounded-lg border px-3 py-2 outline-none focus:border-gray-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading
              ? "Création..."
              : "Créer l'offre"}
          </button>
        </form>

        {result?.jobOffer && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5">
            <p className="font-medium text-green-800">
              ✓ Offre créée avec succès
            </p>

            <p className="mt-2 text-sm text-green-700">
              {result.jobOffer.title}
            </p>

            <p className="mt-1 text-xs text-green-700">
              Statut : {result.jobOffer.status}
            </p>
          </div>
        )}

        {result?.error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            ✕ {result.error}
          </div>
        )}
      </div>
    </main>
  );
}