import Link from "next/link";
import { notFound } from "next/navigation";

import DeleteCandidateButton from "@/components/DeleteCandidateButton";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type CandidatePageProps = {
  params: Promise<{
    candidateId: string;
  }>;
};

export default async function CandidatePage({
  params,
}: CandidatePageProps) {
  const { candidateId } = await params;

  const candidate = await prisma.candidate.findUnique({
    where: {
      id: candidateId,
    },

    include: {
      experiences: true,
      education: true,
      skills: true,
      languages: true,

      files: {
        select: {
          id: true,
          originalFilename: true,
          mimeType: true,
          sizeBytes: true,
          createdAt: true,

          processingJob: {
            select: {
              status: true,
            },
          },
        },
      },
    },
  });

  if (!candidate) {
    notFound();
  }

  const fullName =
    [candidate.firstName, candidate.lastName]
      .filter(Boolean)
      .join(" ") || "Candidat sans nom";

  const initials = [
    candidate.firstName?.[0],
    candidate.lastName?.[0],
  ]
    .filter(Boolean)
    .join("")
    .toUpperCase();

  return (
    <main className="page-container">
      {/* Back */}
      <Link
        href="/candidates"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-950"
      >
        ← Retour aux candidats
      </Link>

      {/* Candidate header */}
      <section className="app-card overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex min-w-0 gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gray-950 text-base font-semibold text-white">
                {initials || "?"}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                    {fullName}
                  </h1>

                  {candidate.files.length > 0 && (
                    <span className="badge badge-success">
                      CV analysé
                    </span>
                  )}
                </div>

                <p className="mt-2 text-base text-gray-500">
                  {candidate.currentJobTitle ||
                    "Poste non renseigné"}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
                  {candidate.email && (
                    <a
                      href={`mailto:${candidate.email}`}
                      className="transition hover:text-gray-950"
                    >
                      {candidate.email}
                    </a>
                  )}

                  {candidate.phone && (
                    <span>{candidate.phone}</span>
                  )}

                  {candidate.location && (
                    <span>{candidate.location}</span>
                  )}

                  {candidate.linkedinUrl?.startsWith(
                    "https://"
                  ) && (
                    <a
                      href={candidate.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-gray-700 transition hover:text-gray-950"
                    >
                      LinkedIn ↗
                    </a>
                  )}
                </div>
              </div>
            </div>

            <DeleteCandidateButton
              candidateId={candidate.id}
              candidateName={fullName}
            />
          </div>
        </div>

        {/* Profile stats */}
        <div className="grid border-t border-gray-100 sm:grid-cols-4">
          <div className="border-b border-gray-100 px-6 py-4 sm:border-b-0 sm:border-r">
            <p className="text-xs font-medium text-gray-400">
              Compétences
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-950">
              {candidate.skills.length}
            </p>
          </div>

          <div className="border-b border-gray-100 px-6 py-4 sm:border-b-0 sm:border-r">
            <p className="text-xs font-medium text-gray-400">
              Expériences
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-950">
              {candidate.experiences.length}
            </p>
          </div>

          <div className="border-b border-gray-100 px-6 py-4 sm:border-b-0 sm:border-r">
            <p className="text-xs font-medium text-gray-400">
              Formations
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-950">
              {candidate.education.length}
            </p>
          </div>

          <div className="px-6 py-4">
            <p className="text-xs font-medium text-gray-400">
              Langues
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-950">
              {candidate.languages.length}
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        {/* Main column */}
        <div className="space-y-6">
          {/* Summary */}
          <section className="app-card p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-gray-950">
                Résumé du profil
              </h2>

              <span className="badge badge-info">
                Analyse IA
              </span>
            </div>

            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600">
              {candidate.summary ||
                "Aucun résumé disponible pour ce candidat."}
            </p>
          </section>

          {/* Experience */}
          <section className="app-card">
            <div className="border-b border-gray-100 px-6 py-5">
              <h2 className="text-base font-semibold text-gray-950">
                Expériences professionnelles
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Parcours professionnel extrait du CV
              </p>
            </div>

            {candidate.experiences.length === 0 ? (
              <div className="p-6">
                <p className="text-sm text-gray-500">
                  Aucune expérience renseignée.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {candidate.experiences.map(
                  (experience) => (
                    <article
                      key={experience.id}
                      className="px-6 py-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <h3 className="text-sm font-semibold text-gray-950">
                            {experience.jobTitle ||
                              "Poste non renseigné"}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            {experience.company ||
                              "Entreprise non renseignée"}
                          </p>
                        </div>

                        <span className="badge badge-neutral">
                          {experience.startDate ||
                            "Date inconnue"}
                          {" → "}
                          {experience.endDate ||
                            "Aujourd'hui"}
                        </span>
                      </div>

                      {experience.description && (
                        <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                          {experience.description}
                        </p>
                      )}
                    </article>
                  )
                )}
              </div>
            )}
          </section>

          {/* Education */}
          <section className="app-card">
            <div className="border-b border-gray-100 px-6 py-5">
              <h2 className="text-base font-semibold text-gray-950">
                Formation
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Diplômes et établissements identifiés
              </p>
            </div>

            {candidate.education.length === 0 ? (
              <div className="p-6">
                <p className="text-sm text-gray-500">
                  Aucune formation renseignée.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {candidate.education.map(
                  (education) => (
                    <article
                      key={education.id}
                      className="flex flex-wrap items-start justify-between gap-4 px-6 py-5"
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-gray-950">
                          {education.degree ||
                            "Diplôme non renseigné"}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {education.school ||
                            "Établissement non renseigné"}
                        </p>
                      </div>

                      {education.year && (
                        <span className="badge badge-neutral">
                          {education.year}
                        </span>
                      )}
                    </article>
                  )
                )}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar column */}
        <aside className="space-y-6">
          {/* Skills */}
          <section className="app-card p-6">
            <h2 className="text-base font-semibold text-gray-950">
              Compétences
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Compétences détectées dans le CV
            </p>

            {candidate.skills.length === 0 ? (
              <p className="mt-4 text-sm text-gray-500">
                Aucune compétence renseignée.
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {candidate.skills.map((skill) => (
                  <span
                    key={skill.id}
                    className="badge badge-neutral"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Languages */}
          <section className="app-card">
            <div className="border-b border-gray-100 px-6 py-5">
              <h2 className="text-base font-semibold text-gray-950">
                Langues
              </h2>
            </div>

            {candidate.languages.length === 0 ? (
              <div className="p-6">
                <p className="text-sm text-gray-500">
                  Aucune langue renseignée.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {candidate.languages.map(
                  (language) => (
                    <div
                      key={language.id}
                      className="flex items-center justify-between gap-4 px-6 py-4"
                    >
                      <span className="text-sm font-medium text-gray-900">
                        {language.name}
                      </span>

                      <span className="badge badge-neutral">
                        {language.level ||
                          "Non précisé"}
                      </span>
                    </div>
                  )
                )}
              </div>
            )}
          </section>

          {/* CV */}
          <section className="app-card">
            <div className="border-b border-gray-100 px-6 py-5">
              <h2 className="text-base font-semibold text-gray-950">
                Documents
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                CV associés au candidat
              </p>
            </div>

            {candidate.files.length === 0 ? (
              <div className="p-6">
                <p className="text-sm text-gray-500">
                  Aucun fichier associé.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {candidate.files.map((file) => {
                  const completed =
                    file.processingJob?.status ===
                    "COMPLETED";

                  return (
                    <div
                      key={file.id}
                      className="px-6 py-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-xs font-bold text-red-600">
                          PDF
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-medium text-gray-900">
                            {file.originalFilename}
                          </p>

                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-400">
                            <span>
                              {(
                                file.sizeBytes / 1024
                              ).toFixed(0)}{" "}
                              Ko
                            </span>

                            <span>•</span>

                            <span>
                              {file.createdAt.toLocaleDateString(
                                "fr-FR"
                              )}
                            </span>
                          </div>

                          <div className="mt-3">
                            <span
                              className={[
                                "badge",
                                completed
                                  ? "badge-success"
                                  : "badge-neutral",
                              ].join(" ")}
                            >
                              {file.processingJob
                                ?.status || "UNKNOWN"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Metadata */}
          <section className="rounded-xl border border-gray-200 bg-gray-50 p-5">
            <p className="text-xs font-medium text-gray-400">
              Profil créé
            </p>

            <p className="mt-1 text-sm text-gray-600">
              {candidate.createdAt.toLocaleString(
                "fr-FR"
              )}
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}