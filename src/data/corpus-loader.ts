import legalCorpusJson from "@/data/legal-corpus.json";
import enforcementCasesJson from "@/data/enforcement-cases.json";
import type { EnforcementCase, LegalArticle } from "@/types/launchgate";

export const LEGAL_CORPUS: LegalArticle[] = legalCorpusJson as LegalArticle[];
export const ENFORCEMENT_CASES: EnforcementCase[] =
  enforcementCasesJson as EnforcementCase[];

const articleMap = new Map<string, LegalArticle>(
  LEGAL_CORPUS.map((article) => [article.id, article]),
);

const caseMap = new Map<string, EnforcementCase>(
  ENFORCEMENT_CASES.map((item) => [item.id, item]),
);

export function getArticleById(id: string): LegalArticle | undefined {
  return articleMap.get(id);
}

export function getCaseById(id: string): EnforcementCase | undefined {
  return caseMap.get(id);
}

export function getCasesForArticle(articleId: string): EnforcementCase[] {
  return ENFORCEMENT_CASES.filter((c) => c.linkedArticleIds.includes(articleId));
}
