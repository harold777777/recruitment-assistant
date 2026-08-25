import Link from "next/link";

import { prisma } from "@/lib/prisma";

export default async function CandidatesPage() {
  const candidates = await prisma.candidate.findMany({
    orderBy: {
      createdAt: "desc",
    },

    include: {
      skills: true,
    },
  });

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Candidats
            </h1>

            <p className="mt-2 text-gray-600">
              {candidates.length} candidat(s) traité(s)
            </p>
          </div>

          <Link
            href="/"
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
          >
            Ajouter des CV
          </Link>
        </div>

        {candidates.length === 0 ? (
          <div className="rounded-xl border bg-white p-10 text-center">
            <h2 className="text-lg font-semibold">
              Aucun candidat
            </h2>

            <p className="mt-2 text-gray-500">
              Déposez vos premiers CV pour créer des fiches candidats.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {candidates.map((candidate) => {
              const fullName =
                [candidate.firstName, candidate.lastName]
                  .filter(Boolean)
                  .join(" ") || "Candidat sans nom";

              return (
                <Link
                  key={candidate.id}
                  href={`/candidates/${candidate.id}`}
                  className="block rounded-xl border bg-white p-6 transition hover:border-gray-400 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">
                        {fullName}
                      </h2>

                      <p className="mt-1 text-gray-600">
                        {candidate.currentJobTitle ||
                          "Poste non renseigné"}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
                        {candidate.email && (
                          <span>{candidate.email}</span>
                        )}

                        {candidate.location && (
                          <span>{candidate.location}</span>
                        )}
                      </div>

                      {candidate.skills.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {candidate.skills
                            .slice(0, 5)
                            .map((skill) => (
                              <span
                                key={skill.id}
                                className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700"
                              >
                                {skill.name}
                              </span>
                            ))}

                          {candidate.skills.length > 5 && (
                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">
                              +{candidate.skills.length - 5}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <span className="text-sm text-gray-400">
                      Voir la fiche →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}