import Link from "next/link";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const jobs = await prisma.jobOffer.findMany({
    orderBy: {
      createdAt: "desc",
    },

    include: {
      languages: true,
      candidateMatches: {
        select: {
          id: true,
        },
      },
    },
  });

  const activeCount = jobs.filter(
    (job) => job.status === "ACTIVE"
  ).length;

  const draftCount = jobs.filter(
    (job) => job.status === "DRAFT"
  ).length;

  const closedCount = jobs.filter(
    (job) => job.status === "CLOSED"
  ).length;

  const totalMatches = jobs.reduce(
    (total, job) =>
      total + job.candidateMatches.length,
    0
  );

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <p className="text-sm font-medium text-gray-500">
            Recrutement
          </p>

          <h1 className="page-title mt-1">
            Offres d&apos;emploi
          </h1>

          <p className="page-description">
            Gérez vos offres, consultez les critères extraits
            par l&apos;IA et analysez les meilleurs candidats.
          </p>
        </div>

        <Link
          href="/jobs/new"
          className="btn-primary"
        >
          + Nouvelle offre
        </Link>
      </div>

      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="app-card p-5">
          <p className="text-sm font-medium text-gray-500">
            Offres actives
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-950">
            {activeCount}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Recrutements ouverts
          </p>
        </div>

        <div className="app-card p-5">
          <p className="text-sm font-medium text-gray-500">
            Brouillons
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-950">
            {draftCount}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Offres en préparation
          </p>
        </div>

        <div className="app-card p-5">
          <p className="text-sm font-medium text-gray-500">
            Clôturées
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-950">
            {closedCount}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Recrutements terminés
          </p>
        </div>

        <div className="app-card p-5">
          <p className="text-sm font-medium text-gray-500">
            Matchings
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-950">
            {totalMatches}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Analyses candidat / offre
          </p>
        </div>
      </section>

      {jobs.length === 0 ? (
        <div className="app-card border-dashed p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-6 w-6 text-gray-500"
            >
              <rect
                x="3"
                y="7"
                width="18"
                height="13"
                rx="2"
              />
              <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <path d="M3 12h18" />
            </svg>
          </div>

          <h2 className="mt-4 text-base font-semibold text-gray-900">
            Aucune offre
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Créez votre première offre pour extraire
            automatiquement les critères et lancer le matching
            avec vos candidats.
          </p>

          <Link
            href="/jobs/new"
            className="btn-primary mt-5"
          >
            Créer une offre
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => {
            const statusClass =
              job.status === "ACTIVE"
                ? "badge-success"
                : job.status === "CLOSED"
                  ? "badge-neutral"
                  : "badge-warning";

            const statusLabel =
              job.status === "ACTIVE"
                ? "ACTIVE"
                : job.status === "CLOSED"
                  ? "CLOSED"
                  : "DRAFT";

            return (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="app-card app-card-hover group block p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-6">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-semibold text-gray-950">
                        {job.title}
                      </h2>

                      <span
                        className={`badge ${statusClass}`}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                      {job.company && (
                        <span>{job.company}</span>
                      )}

                      {job.location && (
                        <span>{job.location}</span>
                      )}

                      {job.contractType && (
                        <span>{job.contractType}</span>
                      )}

                      {job.remotePolicy && (
                        <span>{job.remotePolicy}</span>
                      )}
                    </div>

                    {job.requiredSkills.length > 0 && (
                      <div className="mt-5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">
                          Compétences requises
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">
                          {job.requiredSkills
                            .slice(0, 6)
                            .map((skill) => (
                              <span
                                key={skill}
                                className="badge badge-info"
                              >
                                {skill}
                              </span>
                            ))}

                          {job.requiredSkills.length > 6 && (
                            <span className="badge badge-neutral">
                              +
                              {job.requiredSkills.length -
                                6}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {job.preferredSkills.length > 0 && (
                      <div className="mt-4">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">
                          Compétences appréciées
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">
                          {job.preferredSkills
                            .slice(0, 5)
                            .map((skill) => (
                              <span
                                key={skill}
                                className="badge badge-neutral"
                              >
                                {skill}
                              </span>
                            ))}

                          {job.preferredSkills.length > 5 && (
                            <span className="badge badge-neutral">
                              +
                              {job.preferredSkills.length -
                                5}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap gap-3">
                      {job.requiredExperienceYears !== null && (
                        <div className="rounded-lg bg-gray-50 px-3 py-2">
                          <p className="text-[11px] font-medium text-gray-400">
                            Expérience
                          </p>

                          <p className="mt-0.5 text-sm font-medium text-gray-700">
                            {job.requiredExperienceYears} an
                            {job.requiredExperienceYears > 1
                              ? "s"
                              : ""}{" "}
                            minimum
                          </p>
                        </div>
                      )}

                      {job.educationLevel && (
                        <div className="rounded-lg bg-gray-50 px-3 py-2">
                          <p className="text-[11px] font-medium text-gray-400">
                            Formation
                          </p>

                          <p className="mt-0.5 text-sm font-medium text-gray-700">
                            {job.educationLevel}
                          </p>
                        </div>
                      )}

                      {job.languages.length > 0 && (
                        <div className="rounded-lg bg-gray-50 px-3 py-2">
                          <p className="text-[11px] font-medium text-gray-400">
                            Langues
                          </p>

                          <p className="mt-0.5 text-sm font-medium text-gray-700">
                            {job.languages.length}
                          </p>
                        </div>
                      )}

                      <div className="rounded-lg bg-gray-50 px-3 py-2">
                        <p className="text-[11px] font-medium text-gray-400">
                          Matchings
                        </p>

                        <p className="mt-0.5 text-sm font-medium text-gray-700">
                          {
                            job.candidateMatches
                              .length
                          }
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 text-sm font-medium text-gray-400 transition group-hover:text-gray-950">
                    Voir l&apos;offre
                    <span>→</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}