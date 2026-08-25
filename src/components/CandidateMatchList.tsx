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

function getScoreLabel(score: number) {
  if (score >= 80) {
    return "Excellent profil";
  }

  if (score >= 70) {
    return "Très bon profil";
  }

  if (score >= 50) {
    return "Profil intéressant";
  }

  if (score >= 30) {
    return "Compatibilité limitée";
  }

  return "Faible compatibilité";
}

function getScoreClasses(score: number) {
  if (score >= 70) {
    return {
      container:
        "border-emerald-200 bg-emerald-50",
      score: "text-emerald-700",
      label: "text-emerald-700",
    };
  }

  if (score >= 50) {
    return {
      container: "border-blue-200 bg-blue-50",
      score: "text-blue-700",
      label: "text-blue-700",
    };
  }

  if (score >= 30) {
    return {
      container: "border-amber-200 bg-amber-50",
      score: "text-amber-700",
      label: "text-amber-700",
    };
  }

  return {
    container: "border-red-200 bg-red-50",
    score: "text-red-700",
    label: "text-red-700",
  };
}

function getCriterionPresentation(
  value: boolean | null
) {
  if (value === true) {
    return {
      label: "Conforme",
      icon: "✓",
      className:
        "border-emerald-100 bg-emerald-50 text-emerald-700",
    };
  }

  if (value === false) {
    return {
      label: "Non conforme",
      icon: "✕",
      className:
        "border-red-100 bg-red-50 text-red-700",
    };
  }

  return {
    label: "À vérifier",
    icon: "—",
    className:
      "border-gray-200 bg-gray-50 text-gray-600",
  };
}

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

  const filtersAreActive =
    minimumScore > 0 ||
    query.trim().length > 0 ||
    sortMode !== "SCORE_DESC";

  function resetFilters() {
    setMinimumScore(0);
    setQuery("");
    setSortMode("SCORE_DESC");
  }

  return (
    <div>
      {/* FILTERS */}
      <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <label
              htmlFor="candidate-search"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-400"
            >
              Rechercher
            </label>

            <input
              id="candidate-search"
              type="text"
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder="Nom, poste, compétence..."
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
            />
          </div>

          <div>
            <label
              htmlFor="minimum-score"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-400"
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
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
            >
              <option value={0}>
                Tous les candidats
              </option>

              <option value={25}>25+</option>
              <option value={50}>50+</option>
              <option value={60}>60+</option>
              <option value={70}>70+</option>
              <option value={80}>80+</option>
              <option value={90}>90+</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sort-mode"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-400"
            >
              Trier par
            </label>

            <select
              id="sort-mode"
              value={sortMode}
              onChange={(event) =>
                setSortMode(
                  event.target.value as SortMode
                )
              }
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
            >
              <option value="SCORE_DESC">
                Meilleur score
              </option>

              <option value="SCORE_ASC">
                Score croissant
              </option>

              <option value="NAME">
                Nom
              </option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
          <p className="text-xs text-gray-500">
            <span className="font-semibold text-gray-800">
              {filteredMatches.length}
            </span>{" "}
            candidat
            {filteredMatches.length > 1 ? "s" : ""}{" "}
            affiché
            {filteredMatches.length > 1 ? "s" : ""} sur{" "}
            {matches.length}
          </p>

          {filtersAreActive && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-gray-500 transition hover:text-gray-950"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      </div>

      {/* EMPTY STATE */}
      {filteredMatches.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-gray-200 bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-500">
            ?
          </div>

          <h3 className="mt-4 text-sm font-semibold text-gray-900">
            Aucun candidat trouvé
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Modifiez votre recherche ou le score
            minimum.
          </p>

          {filtersAreActive && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 text-sm font-medium text-gray-900 underline underline-offset-4"
            >
              Réinitialiser
            </button>
          )}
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

              const scoreClasses =
                getScoreClasses(match.score);

              const experience =
                getCriterionPresentation(
                  match.experienceMatch
                );

              const education =
                getCriterionPresentation(
                  match.educationMatch
                );

              const languages =
                getCriterionPresentation(
                  match.languagesMatch
                );

              return (
                <article
                  key={match.id}
                  className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:border-gray-300 hover:shadow-sm"
                >
                  {/* CANDIDATE HEADER */}
                  <div className="flex flex-wrap items-start justify-between gap-5 p-5 sm:p-6">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-gray-100 px-2 text-xs font-bold text-gray-500">
                          #{index + 1}
                        </span>

                        <div>
                          <h3 className="text-lg font-semibold text-gray-950">
                            {candidateName}
                          </h3>

                          {match.candidate.currentJobTitle && (
                            <p className="mt-0.5 text-sm text-gray-500">
                              {
                                match.candidate
                                  .currentJobTitle
                              }
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 pl-0 text-xs text-gray-400 sm:pl-10">
                        {match.candidate.location && (
                          <span>
                            {match.candidate.location}
                          </span>
                        )}

                        {match.candidate.email && (
                          <span>
                            {match.candidate.email}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* SCORE */}
                    <div
                      className={`min-w-[112px] rounded-xl border px-4 py-3 text-center ${scoreClasses.container}`}
                    >
                      <div className="flex items-end justify-center gap-0.5">
                        <span
                          className={`text-3xl font-bold tracking-tight ${scoreClasses.score}`}
                        >
                          {match.score}
                        </span>

                        <span
                          className={`mb-1 text-xs font-medium ${scoreClasses.score}`}
                        >
                          /100
                        </span>
                      </div>

                      <p
                        className={`mt-1 text-[11px] font-semibold ${scoreClasses.label}`}
                      >
                        {getScoreLabel(match.score)}
                      </p>
                    </div>
                  </div>

                  {/* CRITERIA */}
                  <div className="grid border-y border-gray-100 sm:grid-cols-3">
                    <div className="border-b border-gray-100 p-4 sm:border-b-0 sm:border-r">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                        Expérience
                      </p>

                      <div
                        className={`mt-2 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${experience.className}`}
                      >
                        <span>{experience.icon}</span>
                        {experience.label}
                      </div>
                    </div>

                    <div className="border-b border-gray-100 p-4 sm:border-b-0 sm:border-r">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                        Formation
                      </p>

                      <div
                        className={`mt-2 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${education.className}`}
                      >
                        <span>{education.icon}</span>
                        {education.label}
                      </div>
                    </div>

                    <div className="p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                        Langues
                      </p>

                      <div
                        className={`mt-2 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${languages.className}`}
                      >
                        <span>{languages.icon}</span>
                        {languages.label}
                      </div>
                    </div>
                  </div>

                  {/* SKILLS */}
                  {(match.matchedRequiredSkills.length >
                    0 ||
                    match.missingRequiredSkills.length >
                      0 ||
                    match.matchedPreferredSkills.length >
                      0) && (
                    <div className="space-y-5 p-5 sm:p-6">
                      {match.matchedRequiredSkills
                        .length > 0 && (
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />

                            <p className="text-xs font-semibold text-gray-700">
                              Compétences requises
                              retrouvées
                            </p>

                            <span className="text-xs text-gray-400">
                              {
                                match
                                  .matchedRequiredSkills
                                  .length
                              }
                            </span>
                          </div>

                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {match.matchedRequiredSkills.map(
                              (skill) => (
                                <span
                                  key={skill}
                                  className="rounded-md border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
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
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-red-500" />

                            <p className="text-xs font-semibold text-gray-700">
                              Compétences manquantes
                            </p>

                            <span className="text-xs text-gray-400">
                              {
                                match
                                  .missingRequiredSkills
                                  .length
                              }
                            </span>
                          </div>

                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {match.missingRequiredSkills.map(
                              (skill) => (
                                <span
                                  key={skill}
                                  className="rounded-md border border-red-100 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700"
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
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-gray-400" />

                            <p className="text-xs font-semibold text-gray-700">
                              Compétences appréciées
                            </p>
                          </div>

                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {match.matchedPreferredSkills.map(
                              (skill) => (
                                <span
                                  key={skill}
                                  className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600"
                                >
                                  + {skill}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* EXPLANATION */}
                  {match.explanation && (
                    <div className="border-t border-gray-100 px-5 py-4 sm:px-6">
                      <details className="group/details">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-gray-600 transition hover:text-gray-950">
                          <span>
                            Comprendre le score
                          </span>

                          <span className="text-gray-400 transition group-open/details:rotate-180">
                            ↓
                          </span>
                        </summary>

                        <div className="mt-4 rounded-lg bg-gray-50 p-4">
                          <p className="text-sm leading-6 text-gray-600">
                            {match.explanation}
                          </p>
                        </div>
                      </details>
                    </div>
                  )}

                  {/* FOOTER */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 bg-gray-50/50 px-5 py-3.5 sm:px-6">
                    <p className="text-xs text-gray-400">
                      Analyse automatique du CV
                    </p>

                    <Link
                      href={`/candidates/${match.candidate.id}`}
                      className="text-sm font-semibold text-gray-800 transition hover:text-black"
                    >
                      Voir le profil →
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