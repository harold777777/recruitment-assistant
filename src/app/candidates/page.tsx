import Link from "next/link";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CandidatesPage() {
  const candidates = await prisma.candidate.findMany({
    orderBy: {
      createdAt: "desc",
    },

    include: {
      skills: true,
      files: {
        select: {
          id: true,
        },
      },
    },
  });

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <p className="text-sm font-medium text-gray-500">
            Talent pool
          </p>

          <h1 className="page-title mt-1">
            Candidats
          </h1>

          <p className="page-description">
            Parcourez les profils extraits automatiquement à
            partir des CV importés.
          </p>
        </div>

        <Link
          href="/imports"
          className="btn-primary"
        >
          + Importer des CV
        </Link>
      </div>

      <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="app-card p-5">
          <p className="text-sm font-medium text-gray-500">
            Candidats
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-950">
            {candidates.length}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Profils disponibles
          </p>
        </div>

        <div className="app-card p-5">
          <p className="text-sm font-medium text-gray-500">
            Avec compétences
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-950">
            {
              candidates.filter(
                (candidate) =>
                  candidate.skills.length > 0
              ).length
            }
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Profils enrichis
          </p>
        </div>

        <div className="app-card p-5">
          <p className="text-sm font-medium text-gray-500">
            CV associés
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-950">
            {candidates.reduce(
              (total, candidate) =>
                total + candidate.files.length,
              0
            )}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Documents liés
          </p>
        </div>
      </section>

      {candidates.length === 0 ? (
        <div className="app-card border-dashed p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-6 w-6 text-gray-500"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
            </svg>
          </div>

          <h2 className="mt-4 text-base font-semibold text-gray-900">
            Aucun candidat
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Importez vos premiers CV pour créer automatiquement
            des profils candidats structurés.
          </p>

          <Link
            href="/imports"
            className="btn-primary mt-5"
          >
            Importer des CV
          </Link>
        </div>
      ) : (
        <div className="app-card overflow-hidden">
          <div className="border-b border-gray-100 px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-gray-900">
                  Tous les candidats
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  {candidates.length} profil
                  {candidates.length > 1 ? "s" : ""}
                </p>
              </div>

              <Link
                href="/imports"
                className="text-sm font-medium text-gray-500 transition hover:text-gray-950"
              >
                Ajouter des CV →
              </Link>
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {candidates.map((candidate) => {
              const fullName =
                [
                  candidate.firstName,
                  candidate.lastName,
                ]
                  .filter(Boolean)
                  .join(" ") ||
                "Candidat sans nom";

              const initials = [
                candidate.firstName?.[0],
                candidate.lastName?.[0],
              ]
                .filter(Boolean)
                .join("")
                .toUpperCase();

              return (
                <Link
                  key={candidate.id}
                  href={`/candidates/${candidate.id}`}
                  className="group block px-6 py-5 transition hover:bg-gray-50/80"
                >
                  <div className="flex flex-wrap items-start justify-between gap-5">
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-sm font-semibold text-gray-600">
                        {initials || "?"}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h2 className="text-base font-semibold text-gray-950">
                            {fullName}
                          </h2>

                          {candidate.files.length > 0 && (
                            <span className="badge badge-success">
                              CV analysé
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm text-gray-500">
                          {candidate.currentJobTitle ||
                            "Poste non renseigné"}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
                          {candidate.email && (
                            <span>
                              {candidate.email}
                            </span>
                          )}

                          {candidate.location && (
                            <span>
                              {candidate.location}
                            </span>
                          )}
                        </div>

                        {candidate.skills.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {candidate.skills
                              .slice(0, 6)
                              .map((skill) => (
                                <span
                                  key={skill.id}
                                  className="badge badge-neutral"
                                >
                                  {skill.name}
                                </span>
                              ))}

                            {candidate.skills.length > 6 && (
                              <span className="badge badge-neutral">
                                +
                                {candidate.skills.length -
                                  6}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 text-sm font-medium text-gray-400 transition group-hover:text-gray-900">
                      Voir la fiche
                      <span>→</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </main>
  );
}