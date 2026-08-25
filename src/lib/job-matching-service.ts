import { matchCandidateToJob } from "@/lib/candidate-job-matcher";
import { prisma } from "@/lib/prisma";

export async function matchAllCandidatesToJob(
  jobOfferId: string
) {
  // 1. Récupérer l'offre et tous ses critères
  const jobOffer = await prisma.jobOffer.findUnique({
    where: {
      id: jobOfferId,
    },

    include: {
      languages: true,
    },
  });

  if (!jobOffer) {
    throw new Error("JOB_OFFER_NOT_FOUND");
  }

  // 2. Récupérer tous les candidats avec les données
  // nécessaires au moteur de matching.
  const candidates = await prisma.candidate.findMany({
    include: {
      skills: true,
      languages: true,
      education: true,
      experiences: true,
    },
  });

  if (candidates.length === 0) {
    return {
      jobOfferId,
      candidateCount: 0,
      matches: [],
    };
  }

  // 3. Calculer le matching de chaque candidat
  const calculatedMatches = candidates.map(
    (candidate) => {
      const result = matchCandidateToJob(
        candidate,
        jobOffer
      );

      return {
        candidate,
        result,
      };
    }
  );

  // 4. Enregistrer les résultats.
  //
  // @@unique([candidateId, jobOfferId]) dans Prisma
  // permet d'utiliser upsert :
  // - premier calcul  -> création
  // - calcul suivant -> mise à jour
  const savedMatches = await prisma.$transaction(
    calculatedMatches.map(({ candidate, result }) =>
      prisma.candidateJobMatch.upsert({
        where: {
          candidateId_jobOfferId: {
            candidateId: candidate.id,
            jobOfferId: jobOffer.id,
          },
        },

        create: {
          candidateId: candidate.id,
          jobOfferId: jobOffer.id,

          score: result.score,

          matchedRequiredSkills:
            result.matchedRequiredSkills,

          missingRequiredSkills:
            result.missingRequiredSkills,

          matchedPreferredSkills:
            result.matchedPreferredSkills,

          experienceMatch:
            result.experienceMatch,

          educationMatch:
            result.educationMatch,

          languagesMatch:
            result.languagesMatch,

          explanation:
            result.explanation,
        },

        update: {
          score: result.score,

          matchedRequiredSkills:
            result.matchedRequiredSkills,

          missingRequiredSkills:
            result.missingRequiredSkills,

          matchedPreferredSkills:
            result.matchedPreferredSkills,

          experienceMatch:
            result.experienceMatch,

          educationMatch:
            result.educationMatch,

          languagesMatch:
            result.languagesMatch,

          explanation:
            result.explanation,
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
      })
    )
  );

  // 5. Trier les candidats du score le plus élevé
  // au score le plus faible.
  savedMatches.sort(
    (a, b) => b.score - a.score
  );

  return {
    jobOfferId: jobOffer.id,
    candidateCount: candidates.length,
    matches: savedMatches,
  };
}