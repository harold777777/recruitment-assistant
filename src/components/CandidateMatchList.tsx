"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type CandidateMatch = {
  id: string;
  score: number;

  matchedRequiredSkills: string[];
  missingRequiredSkills: string[];
  matchedPreferredSkills: string[];

  experienceMatch: boolean | null;
  educationMatch: boolean | null;
  languagesMatch: boolean | null;

  explanation: string | null;

  candidate: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    location: string | null;
    currentJobTitle: string | null;
  };
};

type CandidateMatchListProps = {
  matches: CandidateMatch[];
};

type SortMode = "SCORE_DESC" | "SCORE_ASC" | "NAME";

export default function CandidateMatchList({
  matches,
}: CandidateMatchListProps) {
  const [minimumScore, setMinimumScore] = useState(0);
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] =
    useState<SortMode>("SCORE_DESC");

  const filteredMatches = useMemo(() => {
    const normalizedQuery = query
      .trim()
      .toLowerCase();

    const filtered = matches.filter((match) => {
      if (match.score < minimumScore) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const candidateText = [
        match.candidate.firstName,
        match.candidate.lastName,
        match.candidate.email,
        match.candidate.location,
        match.candidate.currentJobTitle,
        ...match.matchedRequiredSkills,
        ...match.missingRequiredSkills,
        ...match.matchedPreferredSkills,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return candidateText.includes(normalizedQuery);
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === "SCORE_DESC") {
        return b.score - a.score;
      }

      if (sortMode === "SCORE_ASC") {
        return a.score - b.score;
      }

      const nameA = [
        a.candidate.firstName,
        a.candidate.lastName,
      ]
        .filter(Boolean)
        .join(" ");

      const nameB = [
        b.candidate.firstName,
        b.candidate.lastName,
      ]
        .filter(Boolean)
        .join(" ");

      return nameA.localeCompare(nameB, "fr");
    });
  }, [
    matches,
    minimumScore,
    query,
    sortMode,
  ]);

  return (
    <div>
      <div className="rounded-xl border bg-gray-50 p-4">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="candidate-search"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Recherche
            </label>

            <input
              id="candidate-search"
              type="text"
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder="Nom, compétence, poste..."
              className="w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-gray-500"
            />
          </div>

          <div>
            <label
              htmlFor="minimum-score"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Score minimum
            </label>

            <select
              id="minimum-score"
              value={minimumScore}
              onChange={(event) =>
                setMinimumScore(
                  Number(event.target.value)
                )
              }
              className="w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-gray-500"
            >
              <option value={0}>
                Tous les scores
              </option>

              <option value={25}>
                25 et plus
              </option>

              <option value={50}>
                50 et plus
              </option>

              <option value={60}>
                60 et plus
              </option>

              <option value={70}>
                70 et plus
              </option>

              <option value={80}>
                80 et plus
              </option>

              <option value={90}>
                90 et plus
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sort-mode"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Trier
            </label>

            <select
              id="sort-mode"
              value={sortMode}
              onChange={(event) =>
                setSortMode(
                  event.target.value as SortMode
                )
              }
              className="w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-gray-500"
            >
              <option value="SCORE_DESC">
                Meilleur score
              </option>

              <option value="SCORE_ASC">
                Score le plus faible
              </option>

              <option value="NAME">
                Nom
              </option>
            </select>
          </div>
        </div>

        <p className="mt-4 text-sm text-gray-500">
          {filteredMatches.length} candidat(s)
          affiché(s) sur {matches.length}
        </p>
      </div>

      {filteredMatches.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed p-8 text-center">
          <p className="text-sm text-gray-500">
            Aucun candidat ne correspond aux filtres.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {filteredMatches.map(
            (match, index) => {
              const candidateName =
                [
                  match.candidate.firstName,
                  match.candidate.lastName,
                ]
                  .filter(Boolean)
                  .join(" ") ||
                "Candidat sans nom";

              return (
                <article
                  key={match.id}
                  className="rounded-xl border bg-white p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm font-semibold text-gray-400">
                          #{index + 1}
                        </span>

                        <h3 className="text-lg font-semibold text-gray-900">
                          {candidateName}
                        </h3>
                      </div>

                      {match.candidate.currentJobTitle && (
                        <p className="mt-1 text-sm text-gray-500">
                          {
                            match.candidate
                              .currentJobTitle
                          }
                        </p>
                      )}

                      {match.candidate.location && (
                        <p className="mt-1 text-xs text-gray-400">
                          {match.candidate.location}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-3xl font-bold text-gray-900">
                        {match.score}
                      </p>

                      <p className="text-xs text-gray-500">
                        /100
                      </p>
                    </div>
                  </div>

                  {match.matchedRequiredSkills
                    .length > 0 && (
                    <div className="mt-5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
                        Compétences requises
                        retrouvées
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">
                        {match.matchedRequiredSkills.map(
                          (skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700"
                            >
                              ✓ {skill}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {match.missingRequiredSkills
                    .length > 0 && (
                    <div className="mt-5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
                        Compétences requises non
                        retrouvées
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">
                        {match.missingRequiredSkills.map(
                          (skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700"
                            >
                              ✕ {skill}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {match.matchedPreferredSkills
                    .length > 0 && (
                    <div className="mt-5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Compétences appréciées
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">
                        {match.matchedPreferredSkills.map(
                          (skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700"
                            >
                              ✓ {skill}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">
                        Expérience
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        {match.experienceMatch ===
                        null
                          ? "À vérifier"
                          : match.experienceMatch
                            ? "✓ Conforme"
                            : "✕ Non conforme"}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">
                        Formation
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        {match.educationMatch === null
                          ? "À vérifier"
                          : match.educationMatch
                            ? "✓ Conforme"
                            : "✕ Non conforme"}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">
                        Langues
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        {match.languagesMatch === null
                          ? "À vérifier"
                          : match.languagesMatch
                            ? "✓ Conforme"
                            : "✕ Non conforme"}
                      </p>
                    </div>
                  </div>

                  {match.explanation && (
                    <details className="mt-5 rounded-lg bg-gray-50 p-4">
                      <summary className="cursor-pointer text-sm font-medium text-gray-700">
                        Voir l&apos;explication du
                        score
                      </summary>

                      <p className="mt-3 text-sm leading-6 text-gray-600">
                        {match.explanation}
                      </p>
                    </details>
                  )}

                  <div className="mt-5">
                    <Link
                      href={`/candidates/${match.candidate.id}`}
                      className="text-sm font-medium underline"
                    >
                      Voir la fiche candidat →
                    </Link>
                  </div>
                </article>
              );
            }
          )}
        </div>
      )}
    </div>
  );
}