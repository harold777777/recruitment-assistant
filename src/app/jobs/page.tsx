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
    },
  });

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href="/"
              className="text-sm text-gray-500 hover:text-gray-900"
            >
              ← Retour à l&apos;accueil
            </Link>

            <h1 className="mt-4 text-3xl font-bold text-gray-900">
              Offres d&apos;emploi
            </h1>

            <p className="mt-2 text-gray-600">
              Consultez les offres et les critères extraits
              automatiquement.
            </p>
          </div>

          <Link
            href="/jobs/new"
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            + Nouvelle offre
          </Link>
        </div>

        {jobs.length === 0 ? (
          <div className="rounded-xl border bg-white p-8 text-center">
            <p className="text-gray-500">
              Aucune offre enregistrée.
            </p>

            <Link
              href="/jobs/new"
              className="mt-4 inline-block text-sm font-medium underline"
            >
              Créer la première offre →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <section
                key={job.id}
                className="rounded-xl border bg-white p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-xl font-semibold text-gray-900">
                        {job.title}
                      </h2>

                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                        {job.status}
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
                      <div className="mt-4">
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                          Compétences requises
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">
                          {job.requiredSkills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {job.preferredSkills.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                          Compétences appréciées
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">
                          {job.preferredSkills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
                      {job.requiredExperienceYears !== null && (
                        <span>
                          Expérience :{" "}
                          {job.requiredExperienceYears} an(s) minimum
                        </span>
                      )}

                      {job.educationLevel && (
                        <span>
                          Formation : {job.educationLevel}
                        </span>
                      )}

                      {job.languages.length > 0 && (
                        <span>
                          {job.languages.length} langue(s)
                        </span>
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/jobs/${job.id}`}
                    className="text-sm font-medium underline"
                  >
                    Voir l&apos;offre →
                  </Link>
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}