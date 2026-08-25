import Link from "next/link";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [
    candidateCount,
    importCount,
    activeJobCount,
    matchCount,
    recentCandidates,
    recentJobs,
  ] = await Promise.all([
    prisma.candidate.count(),

    prisma.applicationFile.count(),

    prisma.jobOffer.count({
      where: {
        status: "ACTIVE",
      },
    }),

    prisma.candidateJobMatch.count(),

    prisma.candidate.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        currentJobTitle: true,
        createdAt: true,
      },
    }),

    prisma.jobOffer.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      select: {
        id: true,
        title: true,
        company: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  const stats = [
    {
      label: "Candidats",
      value: candidateCount,
      href: "/candidates",
      description: "Profils structurés",
    },
    {
      label: "Imports",
      value: importCount,
      href: "/imports",
      description: "CV enregistrés",
    },
    {
      label: "Offres actives",
      value: activeJobCount,
      href: "/jobs",
      description: "Recrutements ouverts",
    },
    {
      label: "Matchings",
      value: matchCount,
      href: "/jobs",
      description: "Comparaisons calculées",
    },
  ];

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <p className="text-sm font-medium text-gray-500">
            Recruitment AI
          </p>

          <h1 className="page-title mt-1">
            Dashboard
          </h1>

          <p className="page-description">
            Vue d&apos;ensemble de vos candidatures,
            offres d&apos;emploi et analyses de matching.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/imports"
            className="btn-secondary"
          >
            Importer des CV
          </Link>

          <Link
            href="/jobs/new"
            className="btn-primary"
          >
            + Nouvelle offre
          </Link>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="app-card app-card-hover p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {stat.label}
                </p>

                <p className="mt-3 text-3xl font-bold tracking-tight text-gray-950">
                  {stat.value}
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  {stat.description}
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                →
              </div>
            </div>
          </Link>
        ))}
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-2">
        <div className="app-card">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
            <div>
              <h2 className="text-base font-semibold text-gray-950">
                Candidats récents
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Derniers profils ajoutés
              </p>
            </div>

            <Link
              href="/candidates"
              className="text-sm font-medium text-gray-500 transition hover:text-gray-950"
            >
              Voir tout →
            </Link>
          </div>

          {recentCandidates.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-gray-500">
                Aucun candidat pour le moment.
              </p>

              <Link
                href="/imports"
                className="mt-3 inline-block text-sm font-medium text-gray-950 underline"
              >
                Importer un premier CV
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentCandidates.map((candidate) => {
                const fullName =
                  [
                    candidate.firstName,
                    candidate.lastName,
                  ]
                    .filter(Boolean)
                    .join(" ") ||
                  "Candidat sans nom";

                return (
                  <Link
                    key={candidate.id}
                    href={`/candidates/${candidate.id}`}
                    className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-gray-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {fullName}
                      </p>

                      <p className="mt-1 truncate text-xs text-gray-400">
                        {candidate.currentJobTitle ??
                          candidate.email ??
                          "Profil candidat"}
                      </p>
                    </div>

                    <span className="text-sm text-gray-300">
                      →
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="app-card">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
            <div>
              <h2 className="text-base font-semibold text-gray-950">
                Offres récentes
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Dernières offres créées
              </p>
            </div>

            <Link
              href="/jobs"
              className="text-sm font-medium text-gray-500 transition hover:text-gray-950"
            >
              Voir tout →
            </Link>
          </div>

          {recentJobs.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-gray-500">
                Aucune offre pour le moment.
              </p>

              <Link
                href="/jobs/new"
                className="mt-3 inline-block text-sm font-medium text-gray-950 underline"
              >
                Créer une première offre
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentJobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/jobs/${job.id}`}
                  className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-gray-50"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {job.title}
                      </p>

                      <span
                        className={[
                          "badge",
                          job.status === "ACTIVE"
                            ? "badge-success"
                            : job.status === "CLOSED"
                              ? "badge-neutral"
                              : "badge-warning",
                        ].join(" ")}
                      >
                        {job.status}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-xs text-gray-400">
                      {job.company ??
                        "Entreprise non renseignée"}
                    </p>
                  </div>

                  <span className="text-sm text-gray-300">
                    →
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mt-8">
        <div className="app-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <h2 className="text-base font-semibold text-gray-950">
                Actions rapides
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Accédez directement aux actions principales.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/imports"
                className="btn-secondary"
              >
                Importer des CV
              </Link>

              <Link
                href="/candidates"
                className="btn-secondary"
              >
                Parcourir les candidats
              </Link>

              <Link
                href="/jobs"
                className="btn-secondary"
              >
                Voir les offres
              </Link>

              <Link
                href="/jobs/new"
                className="btn-primary"
              >
                Créer une offre
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}