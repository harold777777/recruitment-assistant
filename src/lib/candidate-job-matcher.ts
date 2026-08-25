type CandidateSkill = {
  name: string;
};

type CandidateLanguage = {
  name: string;
  level: string | null;
};

type CandidateEducation = {
  degree: string | null;
  school: string | null;
  year: string | null;
};

type CandidateExperience = {
  jobTitle: string | null;
  company: string | null;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
};

type CandidateForMatching = {
  id: string;
  currentJobTitle: string | null;
  skills: CandidateSkill[];
  languages: CandidateLanguage[];
  education: CandidateEducation[];
  experiences: CandidateExperience[];
};

type JobOfferLanguage = {
  name: string;
  level: string | null;
  required: boolean;
};

type JobOfferForMatching = {
  id: string;
  title: string;
  requiredSkills: string[];
  preferredSkills: string[];
  requiredExperienceYears: number | null;
  educationLevel: string | null;
  languages: JobOfferLanguage[];
};

export type CandidateJobMatchResult = {
  score: number;

  matchedRequiredSkills: string[];
  missingRequiredSkills: string[];
  matchedPreferredSkills: string[];

  experienceMatch: boolean | null;
  educationMatch: boolean | null;
  languagesMatch: boolean | null;

  explanation: string;
};

const WEIGHTS = {
  requiredSkills: 50,
  preferredSkills: 10,
  experience: 15,
  education: 10,
  languages: 15,
};

const SKILL_ALIASES: Record<string, string> = {
  postgres: "postgresql",
  "postgres sql": "postgresql",

  js: "javascript",
  ts: "typescript",

  aws: "amazon web services",
  "amazon web services": "amazon web services",

  airflow: "apache airflow",
  "apache airflow": "apache airflow",

  "node.js": "nodejs",
  "node js": "nodejs",

  "react.js": "react",
  reactjs: "react",

  "next.js": "nextjs",
  "next js": "nextjs",

  "power bi": "powerbi",

  docker: "docker",

  python3: "python",
};

const MONTHS: Record<string, number> = {
  janvier: 0,
  january: 0,
  jan: 0,

  fevrier: 1,
  february: 1,
  feb: 1,

  mars: 2,
  march: 2,
  mar: 2,

  avril: 3,
  april: 3,
  apr: 3,

  mai: 4,
  may: 4,

  juin: 5,
  june: 5,
  jun: 5,

  juillet: 6,
  july: 6,
  jul: 6,

  aout: 7,
  august: 7,
  aug: 7,

  septembre: 8,
  september: 8,
  sep: 8,
  sept: 8,

  octobre: 9,
  october: 9,
  oct: 9,

  novembre: 10,
  november: 10,
  nov: 10,

  decembre: 11,
  december: 11,
  dec: 11,
};

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#.]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeSkill(value: string) {
  const normalized = normalizeText(value);

  return SKILL_ALIASES[normalized] ?? normalized;
}

function uniqueNormalizedSkills(skills: string[]) {
  const map = new Map<string, string>();

  for (const skill of skills) {
    const normalized = normalizeSkill(skill);

    if (!normalized) {
      continue;
    }

    if (!map.has(normalized)) {
      map.set(normalized, skill);
    }
  }

  return map;
}

function skillMatches(
  candidateSkill: string,
  requiredSkill: string
) {
  return (
    normalizeSkill(candidateSkill) ===
    normalizeSkill(requiredSkill)
  );
}

function calculateSkillMatches(
  candidateSkills: string[],
  targetSkills: string[]
) {
  const matched: string[] = [];
  const missing: string[] = [];

  for (const targetSkill of targetSkills) {
    const found = candidateSkills.some(
      (candidateSkill) =>
        skillMatches(candidateSkill, targetSkill)
    );

    if (found) {
      matched.push(targetSkill);
    } else {
      missing.push(targetSkill);
    }
  }

  return {
    matched,
    missing,
  };
}

function normalizeLanguageName(value: string) {
  return normalizeText(value);
}

function extractCefrLevel(
  value: string | null
): number | null {
  if (!value) {
    return null;
  }

  const normalized = value.toUpperCase();

  const levels: Record<string, number> = {
    A1: 1,
    A2: 2,
    B1: 3,
    B2: 4,
    C1: 5,
    C2: 6,
  };

  for (const [level, rank] of Object.entries(levels)) {
    if (normalized.includes(level)) {
      return rank;
    }
  }

  const text = normalizeText(value);

  if (
    text.includes("langue maternelle") ||
    text.includes("native")
  ) {
    return 6;
  }

  if (
    text.includes("bilingue") ||
    text.includes("bilingual")
  ) {
    return 6;
  }

  if (
    text.includes("courant") ||
    text.includes("fluent")
  ) {
    return 5;
  }

  return null;
}

function languageRequirementMatches(
  candidateLanguage: CandidateLanguage,
  jobLanguage: JobOfferLanguage
) {
  if (
    normalizeLanguageName(candidateLanguage.name) !==
    normalizeLanguageName(jobLanguage.name)
  ) {
    return false;
  }

  if (!jobLanguage.level) {
    return true;
  }

  const requiredLevel =
    extractCefrLevel(jobLanguage.level);

  const candidateLevel =
    extractCefrLevel(candidateLanguage.level);

  if (requiredLevel !== null) {
    if (candidateLevel === null) {
      return false;
    }

    return candidateLevel >= requiredLevel;
  }

  if (!candidateLanguage.level) {
    return false;
  }

  return normalizeText(candidateLanguage.level).includes(
    normalizeText(jobLanguage.level)
  );
}

function evaluateLanguages(
  candidateLanguages: CandidateLanguage[],
  jobLanguages: JobOfferLanguage[]
) {
  const requiredLanguages = jobLanguages.filter(
    (language) => language.required
  );

  if (requiredLanguages.length === 0) {
    return null;
  }

  return requiredLanguages.every((requiredLanguage) =>
    candidateLanguages.some((candidateLanguage) =>
      languageRequirementMatches(
        candidateLanguage,
        requiredLanguage
      )
    )
  );
}

function extractEducationRank(
  value: string
): number | null {
  const text = normalizeText(value);

  const bacPlusMatch = text.match(
    /bac\s*\+\s*(\d+)/
  );

  if (bacPlusMatch) {
    return Number(bacPlusMatch[1]);
  }

  if (
    text.includes("master") ||
    text.includes("cycle ingenieur") ||
    text.includes("diplome ingenieur") ||
    text.includes("ingenieur")
  ) {
    return 5;
  }

  if (
    text.includes("licence") ||
    text.includes("bachelor")
  ) {
    return 3;
  }

  if (
    text.includes("bts") ||
    text.includes("dut") ||
    text.includes("but")
  ) {
    return 2;
  }

  return null;
}

function evaluateEducation(
  candidateEducation: CandidateEducation[],
  requiredEducationLevel: string | null
) {
  if (!requiredEducationLevel) {
    return null;
  }

  if (candidateEducation.length === 0) {
    return null;
  }

  const requiredRank =
    extractEducationRank(requiredEducationLevel);

  const candidateRanks = candidateEducation
    .map((education) =>
      extractEducationRank(
        [
          education.degree,
          education.school,
        ]
          .filter(Boolean)
          .join(" ")
      )
    )
    .filter(
      (rank): rank is number =>
        rank !== null
    );

  if (
    requiredRank !== null &&
    candidateRanks.length > 0
  ) {
    return Math.max(...candidateRanks) >= requiredRank;
  }

  const required =
    normalizeText(requiredEducationLevel);

  const directMatch =
    candidateEducation.some((education) => {
      const candidateText = normalizeText(
        [
          education.degree,
          education.school,
        ]
          .filter(Boolean)
          .join(" ")
      );

      return candidateText.includes(required);
    });

  if (directMatch) {
    return true;
  }

  return null;
}

function parseExperienceDate(
  value: string | null,
  isEndDate: boolean
): Date | null {
  if (!value) {
    return null;
  }

  const normalized = normalizeText(value);

  if (
    isEndDate &&
    (
      normalized.includes("aujourd hui") ||
      normalized.includes("present") ||
      normalized.includes("actuel") ||
      normalized.includes("en cours")
    )
  ) {
    return new Date();
  }

  const yearOnlyMatch =
    normalized.match(/\b(19|20)\d{2}\b/);

  if (!yearOnlyMatch) {
    return null;
  }

  const year = Number(yearOnlyMatch[0]);

  let month: number | null = null;

  for (const [monthName, monthNumber] of Object.entries(
    MONTHS
  )) {
    if (normalized.includes(monthName)) {
      month = monthNumber;
      break;
    }
  }

  if (month === null) {
    month = isEndDate ? 11 : 0;
  }

  return new Date(
    year,
    month,
    isEndDate ? 28 : 1
  );
}

type DateInterval = {
  start: Date;
  end: Date;
};

function mergeIntervals(
  intervals: DateInterval[]
) {
  if (intervals.length === 0) {
    return [];
  }

  const sorted = [...intervals].sort(
    (a, b) =>
      a.start.getTime() - b.start.getTime()
  );

  const merged: DateInterval[] = [
    {
      start: sorted[0].start,
      end: sorted[0].end,
    },
  ];

  for (const interval of sorted.slice(1)) {
    const last = merged[merged.length - 1];

    if (
      interval.start.getTime() <=
      last.end.getTime()
    ) {
      if (
        interval.end.getTime() >
        last.end.getTime()
      ) {
        last.end = interval.end;
      }
    } else {
      merged.push({
        start: interval.start,
        end: interval.end,
      });
    }
  }

  return merged;
}

function calculateExperienceYears(
  experiences: CandidateExperience[]
): number | null {
  const intervals: DateInterval[] = [];

  for (const experience of experiences) {
    const start = parseExperienceDate(
      experience.startDate,
      false
    );

    const end = parseExperienceDate(
      experience.endDate,
      true
    );

    if (!start || !end) {
      continue;
    }

    if (end.getTime() < start.getTime()) {
      continue;
    }

    intervals.push({
      start,
      end,
    });
  }

  if (intervals.length === 0) {
    return null;
  }

  const merged = mergeIntervals(intervals);

  const totalMilliseconds = merged.reduce(
    (total, interval) =>
      total +
      (
        interval.end.getTime() -
        interval.start.getTime()
      ),
    0
  );

  const millisecondsPerYear =
    365.25 * 24 * 60 * 60 * 1000;

  return totalMilliseconds / millisecondsPerYear;
}

function evaluateExperience(
  candidateExperiences: CandidateExperience[],
  requiredExperienceYears: number | null
) {
  if (requiredExperienceYears === null) {
    return {
      match: null,
      years: null,
    };
  }

  if (candidateExperiences.length === 0) {
    return {
      match: null,
      years: null,
    };
  }

  const experienceYears =
    calculateExperienceYears(
      candidateExperiences
    );

  if (experienceYears === null) {
    return {
      match: null,
      years: null,
    };
  }

  return {
    match:
      experienceYears >=
      requiredExperienceYears,

    years: experienceYears,
  };
}

function calculateWeightedScore(
  criteria: Array<{
    weight: number;
    score: number | null;
  }>
) {
  const evaluableCriteria =
    criteria.filter(
      (criterion) =>
        criterion.score !== null
    );

  if (evaluableCriteria.length === 0) {
    return 0;
  }

  const availableWeight =
    evaluableCriteria.reduce(
      (total, criterion) =>
        total + criterion.weight,
      0
    );

  const weightedScore =
    evaluableCriteria.reduce(
      (total, criterion) =>
        total +
        criterion.weight *
          (criterion.score as number),
      0
    );

  return Math.round(
    (weightedScore / availableWeight) * 100
  );
}

export function matchCandidateToJob(
  candidate: CandidateForMatching,
  jobOffer: JobOfferForMatching
): CandidateJobMatchResult {
  const candidateSkillsMap =
    uniqueNormalizedSkills(
      candidate.skills.map(
        (skill) => skill.name
      )
    );

  const candidateSkills =
    Array.from(
      candidateSkillsMap.values()
    );

  const requiredSkillResult =
    calculateSkillMatches(
      candidateSkills,
      jobOffer.requiredSkills
    );

  const preferredSkillResult =
    calculateSkillMatches(
      candidateSkills,
      jobOffer.preferredSkills
    );

  const requiredSkillsScore =
    jobOffer.requiredSkills.length === 0
      ? null
      : requiredSkillResult.matched.length /
        jobOffer.requiredSkills.length;

  const preferredSkillsScore =
    jobOffer.preferredSkills.length === 0
      ? null
      : preferredSkillResult.matched.length /
        jobOffer.preferredSkills.length;

  const experienceEvaluation =
    evaluateExperience(
      candidate.experiences,
      jobOffer.requiredExperienceYears
    );

  const experienceMatch =
    experienceEvaluation.match;

  const educationMatch =
    evaluateEducation(
      candidate.education,
      jobOffer.educationLevel
    );

  const languagesMatch =
    evaluateLanguages(
      candidate.languages,
      jobOffer.languages
    );

  const score = calculateWeightedScore([
    {
      weight: WEIGHTS.requiredSkills,
      score: requiredSkillsScore,
    },
    {
      weight: WEIGHTS.preferredSkills,
      score: preferredSkillsScore,
    },
    {
      weight: WEIGHTS.experience,
      score:
        experienceMatch === null
          ? null
          : experienceMatch
            ? 1
            : 0,
    },
    {
      weight: WEIGHTS.education,
      score:
        educationMatch === null
          ? null
          : educationMatch
            ? 1
            : 0,
    },
    {
      weight: WEIGHTS.languages,
      score:
        languagesMatch === null
          ? null
          : languagesMatch
            ? 1
            : 0,
    },
  ]);

  const explanationParts: string[] = [];

  if (jobOffer.requiredSkills.length > 0) {
    explanationParts.push(
      `${requiredSkillResult.matched.length}/${jobOffer.requiredSkills.length} compétence(s) requise(s) retrouvée(s).`
    );
  }

  if (
    requiredSkillResult.missing.length > 0
  ) {
    explanationParts.push(
      `Compétence(s) requise(s) non retrouvée(s) : ${requiredSkillResult.missing.join(", ")}.`
    );
  }

  if (
    preferredSkillResult.matched.length > 0
  ) {
    explanationParts.push(
      `Compétence(s) appréciée(s) retrouvée(s) : ${preferredSkillResult.matched.join(", ")}.`
    );
  }

  if (
    jobOffer.preferredSkills.length > 0 &&
    preferredSkillResult.matched.length === 0
  ) {
    explanationParts.push(
      "Aucune compétence appréciée n'a été retrouvée dans le CV."
    );
  }

  if (
    jobOffer.requiredExperienceYears !== null
  ) {
    if (
      experienceEvaluation.years !== null
    ) {
      explanationParts.push(
        `Expérience calculable à partir du CV : environ ${experienceEvaluation.years.toFixed(1)} an(s), pour ${jobOffer.requiredExperienceYears} an(s) minimum demandé(s).`
      );
    } else {
      explanationParts.push(
        "L'expérience minimale n'a pas pu être évaluée automatiquement avec suffisamment de fiabilité."
      );
    }
  }

  if (educationMatch === true) {
    explanationParts.push(
      "Le niveau de formation identifié satisfait le niveau demandé."
    );
  }

  if (educationMatch === false) {
    explanationParts.push(
      "Le niveau de formation identifié est inférieur au niveau explicitement demandé."
    );
  }

  if (
    jobOffer.educationLevel &&
    educationMatch === null
  ) {
    explanationParts.push(
      "La formation demandée n'a pas pu être comparée de manière suffisamment fiable."
    );
  }

  if (languagesMatch === true) {
    explanationParts.push(
      "Les exigences linguistiques explicitement demandées sont satisfaites."
    );
  }

  if (languagesMatch === false) {
    explanationParts.push(
      "Au moins une exigence linguistique n'est pas retrouvée avec le niveau demandé."
    );
  }

  if (
    jobOffer.languages.filter(
      (language) => language.required
    ).length === 0
  ) {
    explanationParts.push(
      "Aucune langue obligatoire n'est indiquée dans l'offre."
    );
  }

  if (explanationParts.length === 0) {
    explanationParts.push(
      "Aucun critère suffisamment structuré n'a pu être évalué."
    );
  }

  return {
    score,

    matchedRequiredSkills:
      requiredSkillResult.matched,

    missingRequiredSkills:
      requiredSkillResult.missing,

    matchedPreferredSkills:
      preferredSkillResult.matched,

    experienceMatch,
    educationMatch,
    languagesMatch,

    explanation:
      explanationParts.join(" "),
  };
}