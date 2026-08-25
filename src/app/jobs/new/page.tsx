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
  const [result, setResult] =
    useState<CreateJobResponse | null>(null);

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

      const data =
        (await response.json()) as CreateJobResponse;

      if (!response.ok) {
        throw new Error(
          data.error ??
            "Impossible de créer l'offre."
        );
      }

      setResult(data);
    } catch (error) {
      console.error(
        "Job creation failed:",
        error
      );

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
    <main className="page-container">
      <Link
        href="/jobs"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-950"
      >
        ← Retour aux offres
      </Link>

      <div className="page-header">
        <div>
          <p className="text-sm font-medium text-gray-500">
            Recrutement
          </p>

          <h1 className="page-title mt-1">
            Nouvelle offre
          </h1>

          <p className="page-description">
            Décrivez le poste à pourvoir. L&apos;IA
            identifiera ensuite automatiquement les
            compétences, l&apos;expérience, la formation et
            les langues demandées.
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <form
          onSubmit={handleSubmit}
          className="app-card overflow-hidden"
        >
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-base font-semibold text-gray-950">
              Informations sur le poste
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Les champs marqués d&apos;un * sont
              obligatoires.
            </p>
          </div>

          <div className="space-y-6 p-6">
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
                className="app-input"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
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
                  className="app-input"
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
                  className="app-input"
                />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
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
                    setContractType(
                      event.target.value
                    )
                  }
                  placeholder="CDI, CDD, Alternance..."
                  className="app-input"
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
                    setRemotePolicy(
                      event.target.value
                    )
                  }
                  placeholder="Sur site, Hybride, Remote..."
                  className="app-input"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="description"
                  className="text-sm font-medium text-gray-700"
                >
                  Description complète *
                </label>

                <span className="text-xs text-gray-400">
                  {description.length} caractères
                </span>
              </div>

              <textarea
                id="description"
                value={description}
                onChange={(event) =>
                  setDescription(
                    event.target.value
                  )
                }
                required
                rows={14}
                placeholder={`Exemple :

Nous recherchons un Data Engineer avec au minimum 2 ans d'expérience.

La maîtrise de Python, SQL et Apache Airflow est obligatoire.

Une expérience avec AWS et Docker serait appréciée.

Un diplôme Bac+5 en informatique est requis.

Un niveau B2 en anglais est obligatoire.`}
                className="app-textarea min-h-[320px]"
              />

              <p className="mt-2 text-xs leading-5 text-gray-400">
                Plus la description est précise, plus
                l&apos;extraction des critères sera fiable.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 bg-gray-50/70 px-6 py-4">
            <Link
              href="/jobs"
              className="btn-secondary"
            >
              Annuler
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
            >
              {loading
                ? "Analyse de l'offre..."
                : "Créer et analyser l'offre"}
            </button>
          </div>
        </form>

        <aside className="space-y-6">
          <section className="app-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              ✦
            </div>

            <h2 className="mt-4 text-base font-semibold text-gray-950">
              Analyse automatique
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Après création, l&apos;IA analyse la
              description pour structurer les principaux
              critères de recrutement.
            </p>

            <div className="mt-5 space-y-3">
              {[
                "Compétences requises",
                "Compétences appréciées",
                "Expérience minimum",
                "Niveau de formation",
                "Langues et niveaux",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-bold text-emerald-700">
                    ✓
                  </div>

                  <p className="text-sm text-gray-600">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-blue-100 bg-blue-50/60 p-5">
            <p className="text-sm font-semibold text-blue-950">
              Conseil
            </p>

            <p className="mt-2 text-sm leading-6 text-blue-800/80">
              Indique clairement ce qui est obligatoire et
              ce qui est simplement apprécié. Le matching
              pourra ainsi mieux distinguer les critères
              essentiels des bonus.
            </p>
          </section>
        </aside>
      </div>

      {result?.jobOffer && (
        <div className="mt-6 app-card border-emerald-200 bg-emerald-50/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-emerald-800">
                ✓ Offre créée et analysée
              </p>

              <p className="mt-1 text-sm text-emerald-700">
                {result.jobOffer.title}
              </p>
            </div>

            <Link
              href={`/jobs/${result.jobOffer.id}`}
              className="btn-primary"
            >
              Voir l&apos;offre →
            </Link>
          </div>
        </div>
      )}

      {result?.error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm font-medium text-red-700">
            ✕ {result.error}
          </p>
        </div>
      )}
    </main>
  );
}