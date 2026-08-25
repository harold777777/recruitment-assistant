import Link from "next/link";
import { notFound } from "next/navigation";

import CandidateMatchList from "@/components/CandidateMatchList";
import JobStatusControls from "@/components/JobStatusControls";
import RunJobMatchingButton from "@/components/RunJobMatchingButton";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type JobPageProps = {
  params: Promise<{
    jobId: string;
  }>;
};

export default async function JobPage({
  params,
}: JobPageProps) {
  const { jobId } = await params;

  const job = await prisma.jobOffer.findUnique({
    where: {
      id: jobId,
    },

    include: {
      languages: true,

      candidateMatches: {
        orderBy: {
          score: "desc",
        },

        include: {
          candidate: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              location: true,
              currentJobTitle: true,
            },
          },
        },
      },
    },
  });

  if (!job) {
    notFound();
  }

  const statusClass =
    job.status === "ACTIVE"
      ? "badge-success"
      : job.status === "CLOSED"
        ? "badge-neutral"
        : "badge-warning";

  const bestScore =
    job.candidateMatches.length > 0
      ? job.candidateMatches[0].score
      : null;

  const strongMatches =
    job.candidateMatches.filter(
      (match) => match.score >= 70
    ).length;

  return (
    <main className="page-container">
      <Link
        href="/jobs"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-950"
      >
        ← Retour aux offres
      </Link>

      {/* HEADER */}
      <section className="app-card overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                  {job.title}
                </h1>

                <span
                  className={`badge ${statusClass}`}
                >
                  {job.status}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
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
            </div>

            <JobStatusControls
              jobId={job.id}
              currentStatus={job.status}
            />
          </div>
        </div>

        <div className="grid border-t border-gray-100 sm:grid-cols-4">
          <div className="border-b border-gray-100 px-6 py-4 sm:border-b-0 sm:border-r">
            <p className="text-xs font-medium text-gray-400">
              Candidats analysés
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-950">
              {job.candidateMatches.length}
            </p>
          </div>

          <div className="border-b border-gray-100 px-6 py-4 sm:border-b-0 sm:border-r">
            <p className="text-xs font-medium text-gray-400">
              Meilleur score
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-950">
              {bestScore !== null
                ? `${bestScore}/100`
                : "—"}
            </p>
          </div>

          <div className="border-b border-gray-100 px-6 py-4 sm:border-b-0 sm:border-r">
            <p className="text-xs font-medium text-gray-400">
              Score ≥ 70
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-950">
              {strongMatches}
            </p>
          </div>

          <div className="px-6 py-4">
            <p className="text-xs font-medium text-gray-400">
              Compétences requises
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-950">
              {job.requiredSkills.length}
            </p>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,1fr)]">
        <div className="space-y-6">
          {/* DESCRIPTION */}
          <section className="app-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-gray-950">
                  Description du poste
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  Description utilisée pour l&apos;analyse IA
                </p>
              </div>

              <span className="badge badge-info">
                Source
              </span>
            </div>

            <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-gray-600">
              {job.description}
            </p>
          </section>

          {/* MATCHING */}
          <section className="app-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-5 border-b border-gray-100 px-6 py-5">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-lg font-semibold text-gray-950">
                    Matching candidats
                  </h2>

                  <span className="badge badge-neutral">
                    {job.candidateMatches.length}
                  </span>
                </div>

                <p className="mt-1 text-sm text-gray-500">
                  Classement basé sur les critères
                  professionnels explicites de l&apos;offre.
                </p>
              </div>

              <RunJobMatchingButton
                jobId={job.id}
              />
            </div>

            <div className="p-6">
              {job.candidateMatches.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/50 px-6 py-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm">
                    ✦
                  </div>

                  <h3 className="mt-4 text-sm font-semibold text-gray-900">
                    Aucun matching calculé
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                    Lancez l&apos;analyse pour comparer les
                    candidats disponibles avec les critères
                    de cette offre.
                  </p>
                </div>
              ) : (
                <CandidateMatchList
                  matches={job.candidateMatches}
                />
              )}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <aside className="space-y-6">
          {/* REQUIRED SKILLS */}
          <section className="app-card p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-gray-950">
                Compétences requises
              </h2>

              <span className="badge badge-info">
                {job.requiredSkills.length}
              </span>
            </div>

            {job.requiredSkills.length === 0 ? (
              <p className="mt-4 text-sm text-gray-500">
                Aucune compétence requise précisée.
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {job.requiredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="badge badge-info"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* PREFERRED SKILLS */}
          <section className="app-card p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-gray-950">
                Compétences appréciées
              </h2>

              <span className="badge badge-neutral">
                {job.preferredSkills.length}
              </span>
            </div>

            {job.preferredSkills.length === 0 ? (
              <p className="mt-4 text-sm text-gray-500">
                Aucun bonus précisé.
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {job.preferredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="badge badge-neutral"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* PROFILE */}
          <section className="app-card">
            <div className="border-b border-gray-100 px-6 py-5">
              <h2 className="text-base font-semibold text-gray-950">
                Profil recherché
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Critères extraits automatiquement
              </p>
            </div>

            <div className="divide-y divide-gray-100">
              <div className="px-6 py-4">
                <p className="text-xs font-medium text-gray-400">
                  Niveau d&apos;expérience
                </p>

                <p className="mt-1 text-sm font-medium text-gray-800">
                  {job.experienceLevel ??
                    "Non précisé"}
                </p>
              </div>

              <div className="px-6 py-4">
                <p className="text-xs font-medium text-gray-400">
                  Expérience minimum
                </p>

                <p className="mt-1 text-sm font-medium text-gray-800">
                  {job.requiredExperienceYears !== null
                    ? `${job.requiredExperienceYears} an${job.requiredExperienceYears > 1 ? "s" : ""}`
                    : "Non précisé"}
                </p>
              </div>

              <div className="px-6 py-4">
                <p className="text-xs font-medium text-gray-400">
                  Formation
                </p>

                <p className="mt-1 text-sm font-medium text-gray-800">
                  {job.educationLevel ??
                    "Non précisé"}
                </p>
              </div>
            </div>
          </section>

          {/* LANGUAGES */}
          <section className="app-card">
            <div className="border-b border-gray-100 px-6 py-5">
              <h2 className="text-base font-semibold text-gray-950">
                Langues
              </h2>
            </div>

            {job.languages.length === 0 ? (
              <div className="p-6">
                <p className="text-sm text-gray-500">
                  Aucune exigence linguistique.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {job.languages.map((language) => (
                  <div
                    key={language.id}
                    className="flex items-center justify-between gap-4 px-6 py-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {language.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {language.level ??
                          "Niveau non précisé"}
                      </p>
                    </div>

                    <span
                      className={[
                        "badge",
                        language.required
                          ? "badge-danger"
                          : "badge-neutral",
                      ].join(" ")}
                    >
                      {language.required
                        ? "Requise"
                        : "Souhaitée"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* META */}
          <section className="rounded-xl border border-gray-200 bg-gray-50 p-5">
            <p className="text-xs font-medium text-gray-400">
              Offre créée
            </p>

            <p className="mt-1 text-sm text-gray-600">
              {job.createdAt.toLocaleString(
                "fr-FR"
              )}
            </p>

            <p className="mt-4 text-xs font-medium text-gray-400">
              Dernière modification
            </p>

            <p className="mt-1 text-sm text-gray-600">
              {job.updatedAt.toLocaleString(
                "fr-FR"
              )}
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}