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

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link
          href="/jobs"
          className="text-sm text-gray-500 hover:text-gray-900"
        >
          ← Retour aux offres
        </Link>

        <div className="mt-6 rounded-xl border bg-white p-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {job.title}
              </h1>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-500">
                {job.company && <span>{job.company}</span>}

                {job.location && <span>{job.location}</span>}

                {job.contractType && (
                  <span>{job.contractType}</span>
                )}

                {job.remotePolicy && (
                  <span>{job.remotePolicy}</span>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end gap-3">
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                {job.status}
              </span>

              <JobStatusControls
                jobId={job.id}
                currentStatus={job.status}
              />
            </div>
          </div>

          <section className="mt-8">
            <h2 className="text-lg font-semibold text-gray-900">
              Description
            </h2>

            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-700">
              {job.description}
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-lg font-semibold text-gray-900">
              Critères extraits
            </h2>

            <div className="mt-5 grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-gray-700">
                  Compétences requises
                </h3>

                {job.requiredSkills.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {job.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-gray-500">
                    Non précisé
                  </p>
                )}
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-700">
                  Compétences appréciées
                </h3>

                {job.preferredSkills.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {job.preferredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-gray-500">
                    Non précisé
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="mt-8 border-t pt-8">
            <h2 className="text-lg font-semibold text-gray-900">
              Profil recherché
            </h2>

            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Niveau d&apos;expérience
                </dt>

                <dd className="mt-1 text-sm text-gray-900">
                  {job.experienceLevel ?? "Non précisé"}
                </dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Expérience minimum
                </dt>

                <dd className="mt-1 text-sm text-gray-900">
                  {job.requiredExperienceYears !== null
                    ? `${job.requiredExperienceYears} an(s)`
                    : "Non précisé"}
                </dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Formation
                </dt>

                <dd className="mt-1 text-sm text-gray-900">
                  {job.educationLevel ?? "Non précisé"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="mt-8 border-t pt-8">
            <h2 className="text-lg font-semibold text-gray-900">
              Langues
            </h2>

            {job.languages.length === 0 ? (
              <p className="mt-3 text-sm text-gray-500">
                Aucune langue précisée.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {job.languages.map((language) => (
                  <div
                    key={language.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {language.name}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Niveau :{" "}
                        {language.level ?? "Non précisé"}
                      </p>
                    </div>

                    <span
                      className={
                        language.required
                          ? "rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700"
                          : "rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600"
                      }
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

          <section className="mt-8 border-t pt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Matching candidats
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Compare les candidats aux critères explicites
                  de cette offre.
                </p>
              </div>

              <RunJobMatchingButton jobId={job.id} />
            </div>

            {job.candidateMatches.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed p-8 text-center">
                <p className="text-sm text-gray-500">
                  Aucun matching calculé pour cette offre.
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Cliquez sur « Analyser les candidats ».
                </p>
              </div>
            ) : (
              <div className="mt-6">
                <CandidateMatchList
                  matches={job.candidateMatches}
                />
              </div>
            )}
          </section>

          <div className="mt-8 border-t pt-6 text-xs text-gray-400">
            Offre créée le{" "}
            {job.createdAt.toLocaleString("fr-FR")}
          </div>
        </div>
      </div>
    </main>
  );
}