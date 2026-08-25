import Link from "next/link";
import { notFound } from "next/navigation";

import DeleteCandidateButton from "@/components/DeleteCandidateButton";
import { prisma } from "@/lib/prisma";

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

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <Link
          href="/candidates"
          className="mb-6 inline-block text-sm text-gray-500 hover:text-gray-900"
        >
          ← Retour aux candidats
        </Link>

        <section className="rounded-xl border bg-white p-8">
          <div className="border-b pb-6">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {fullName}
                </h1>

                <p className="mt-2 text-lg text-gray-600">
                  {candidate.currentJobTitle || "Poste non renseigné"}
                </p>
              </div>

              <DeleteCandidateButton
                candidateId={candidate.id}
                candidateName={fullName}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500">
              {candidate.email && <span>{candidate.email}</span>}

              {candidate.phone && <span>{candidate.phone}</span>}

              {candidate.location && (
                <span>{candidate.location}</span>
              )}

              {candidate.linkedinUrl?.startsWith("https://") && (
                <a
                  href={candidate.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  LinkedIn
                </a>
              )}
            </div>
          </div>

          <section className="border-b py-6">
            <h2 className="text-lg font-semibold">Résumé</h2>

            <p className="mt-3 leading-7 text-gray-700">
              {candidate.summary || "Aucun résumé disponible."}
            </p>
          </section>

          <section className="border-b py-6">
            <h2 className="text-lg font-semibold">Compétences</h2>

            {candidate.skills.length === 0 ? (
              <p className="mt-3 text-gray-500">
                Aucune compétence renseignée.
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {candidate.skills.map((skill) => (
                  <span
                    key={skill.id}
                    className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="border-b py-6">
            <h2 className="text-lg font-semibold">Expériences</h2>

            {candidate.experiences.length === 0 ? (
              <p className="mt-3 text-gray-500">
                Aucune expérience renseignée.
              </p>
            ) : (
              <div className="mt-4 space-y-6">
                {candidate.experiences.map((experience) => (
                  <div key={experience.id}>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {experience.jobTitle ||
                            "Poste non renseigné"}
                        </h3>

                        <p className="text-gray-600">
                          {experience.company ||
                            "Entreprise non renseignée"}
                        </p>
                      </div>

                      <p className="text-sm text-gray-500">
                        {experience.startDate || "Date inconnue"}
                        {" → "}
                        {experience.endDate || "Aujourd'hui"}
                      </p>
                    </div>

                    {experience.description && (
                      <p className="mt-3 leading-6 text-gray-600">
                        {experience.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="border-b py-6">
            <h2 className="text-lg font-semibold">Formation</h2>

            {candidate.education.length === 0 ? (
              <p className="mt-3 text-gray-500">
                Aucune formation renseignée.
              </p>
            ) : (
              <div className="mt-4 space-y-5">
                {candidate.education.map((education) => (
                  <div key={education.id}>
                    <h3 className="font-semibold">
                      {education.degree || "Diplôme non renseigné"}
                    </h3>

                    <p className="text-gray-600">
                      {education.school ||
                        "Établissement non renseigné"}
                    </p>

                    {education.year && (
                      <p className="text-sm text-gray-500">
                        {education.year}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="border-b py-6">
            <h2 className="text-lg font-semibold">Langues</h2>

            {candidate.languages.length === 0 ? (
              <p className="mt-3 text-gray-500">
                Aucune langue renseignée.
              </p>
            ) : (
              <div className="mt-4 space-y-2">
                {candidate.languages.map((language) => (
                  <div key={language.id} className="flex gap-2">
                    <span className="font-medium">
                      {language.name}
                    </span>

                    {language.level && (
                      <span className="text-gray-500">
                        — {language.level}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="pt-6">
            <h2 className="text-lg font-semibold">CV</h2>

            {candidate.files.length === 0 ? (
              <p className="mt-3 text-gray-500">
                Aucun fichier associé.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {candidate.files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div>
                      <p className="font-medium">
                        {file.originalFilename}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {(file.sizeBytes / 1024).toFixed(0)} Ko
                      </p>
                    </div>

                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                      {file.processingJob?.status || "UNKNOWN"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </section>
      </div>
    </main>
  );
}