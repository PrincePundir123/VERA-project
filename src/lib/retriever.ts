import { ENFORCEMENT_CASES, LEGAL_CORPUS } from "@/data/corpus-loader";
import type {
  DeterministicSignal,
  EnforcementCase,
  LegalArticle,
  MarketId,
  RetrievedArticle,
  RetrievedCase,
} from "@/types/launchgate";

const STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "has",
  "in",
  "is",
  "it",
  "its",
  "of",
  "on",
  "or",
  "our",
  "that",
  "the",
  "this",
  "to",
  "with",
  "you",
  "your",
  "we",
  "will",
  "can",
  "may",
  "not",
  "all",
  "now",
]);

export function tokenizeLegalText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9€$₹%#@]+/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

export function expandTargetMarkets(targetMarkets: MarketId[]): MarketId[] {
  if (!targetMarkets.length) {
    return ["EU", "FR_EU_MARKETING", "UK", "US", "IN"];
  }
  const expanded = new Set<MarketId>(targetMarkets);
  if (expanded.has("FR_EU_MARKETING")) {
    expanded.add("EU");
  }
  return Array.from(expanded);
}

interface Bm25CorpusStats {
  docTokens: string[][];
  docFreq: Map<string, number>;
  avgDocLen: number;
}

function buildBm25Stats(docs: string[]): Bm25CorpusStats {
  const docTokens = docs.map((d) => tokenizeLegalText(d));
  const docFreq = new Map<string, number>();
  let totalLen = 0;

  for (const tokens of docTokens) {
    totalLen += tokens.length;
    const unique = new Set(tokens);
    for (const token of unique) {
      docFreq.set(token, (docFreq.get(token) ?? 0) + 1);
    }
  }

  return {
    docTokens,
    docFreq,
    avgDocLen: docTokens.length > 0 ? totalLen / docTokens.length : 1,
  };
}

function computeBm25Score(
  queryTokens: string[],
  docTokens: string[],
  stats: Bm25CorpusStats,
  k1 = 1.5,
  b = 0.75,
): number {
  if (docTokens.length === 0 || queryTokens.length === 0) return 0;

  const tf = new Map<string, number>();
  for (const token of docTokens) {
    tf.set(token, (tf.get(token) ?? 0) + 1);
  }

  const N = stats.docTokens.length;
  const docLen = docTokens.length;
  let score = 0;

  for (const qToken of new Set(queryTokens)) {
    const freq = tf.get(qToken) ?? 0;
    if (freq === 0) continue;

    const df = stats.docFreq.get(qToken) ?? 0;
    const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
    const numerator = freq * (k1 + 1);
    const denominator =
      freq + k1 * (1 - b + (b * docLen) / Math.max(stats.avgDocLen, 1));
    score += idf * (numerator / denominator);
  }

  return score;
}

function articleToSearchText(article: LegalArticle): string {
  return [
    article.id,
    article.jurisdiction,
    article.regulation,
    article.article,
    article.title,
    article.summary,
    article.redFlags.join(" "),
    article.founderChecklist,
  ].join(" ");
}

function caseToSearchText(item: EnforcementCase): string {
  return [
    item.id,
    item.caseName,
    item.regulator,
    item.gtmTrap,
    item.summary,
    item.founderTakeaway,
    item.linkedArticleIds.join(" "),
  ].join(" ");
}

const ARTICLE_STATS = buildBm25Stats(LEGAL_CORPUS.map(articleToSearchText));
const CASE_STATS = buildBm25Stats(ENFORCEMENT_CASES.map(caseToSearchText));

export interface RetrieveLegalContextParams {
  copy: string;
  targetMarkets: MarketId[];
  signals?: DeterministicSignal[];
  topArticles?: number;
  topCases?: number;
}

export function retrieveLegalContext({
  copy,
  targetMarkets,
  signals = [],
  topArticles = 8,
  topCases = 6,
}: RetrieveLegalContextParams): {
  articles: RetrievedArticle[];
  cases: RetrievedCase[];
} {
  const activeMarkets = expandTargetMarkets(targetMarkets);
  const queryText = [
    copy,
    ...signals.map((s) => `${s.label} ${s.reason} ${s.matchedText}`),
  ].join(" ");
  const queryTokens = tokenizeLegalText(queryText);

  const signalBoostIds = new Set<string>(
    signals.flatMap((s) => s.suggestedArticleIds),
  );

  const hasAiTerms =
    /\b(ai|artificial intelligence|llm|foundation model|chatbot|machine learning|copilot|autonomous|avatar|prompts)\b/i.test(
      copy,
    );
  const hasClimateTerms =
    /\b(climate|carbon|eco-?friendly|sustainable|emissions|residue|recyclable|offset|lca)\b/i.test(
      copy,
    );
  const hasFintechTerms =
    /\b(apy|yield|treasury|investment|returns?|fintech|capital|upi|sebi|rbi|nbfc|emi|kfs|lakh|crore)\b/i.test(
      copy,
    );

  const CLIMATE_ARTICLE_IDS = new Set([
    "EU-EMP-GreenClaims",
    "UK-ASA-CAP11",
    "FTC-GreenGuides",
    "UCPD-Art6",
    "IN-CCPA-Greenwashing-2024",
  ]);
  const FINTECH_ARTICLE_IDS = new Set([
    "UCPD-Art6",
    "UCPD-Art7",
    "FTC-Sec5",
    "UK-ASA-CAP3",
    "IN-SEBI-RBI-FinPromotions",
  ]);

  const scoredArticles: RetrievedArticle[] = [];

  LEGAL_CORPUS.forEach((article, idx) => {
    const matchesJurisdiction = article.jurisdictions.some((m) =>
      activeMarkets.includes(m),
    );
    if (!matchesJurisdiction) return;

    const rawBm25 = computeBm25Score(
      queryTokens,
      ARTICLE_STATS.docTokens[idx],
      ARTICLE_STATS,
    );

    const matchReasons: string[] = [];
    const isAiArticle =
      article.id === "FTC-AIClaims" || article.id.startsWith("AIACT-");
    let bm25 = rawBm25;

    if (isAiArticle && !hasAiTerms && !signalBoostIds.has(article.id)) {
      bm25 = rawBm25 * 0.25;
      if (rawBm25 > 0) {
        matchReasons.push("Non-AI domain dampened (x0.25)");
      }
    }

    let score = bm25;

    if (bm25 > 0) {
      matchReasons.push(`BM25=${bm25.toFixed(2)}`);
    }

    if (hasClimateTerms && CLIMATE_ARTICLE_IDS.has(article.id)) {
      score += 3.5;
      matchReasons.push("Climate domain boost (+3.5)");
    }

    if (hasFintechTerms && FINTECH_ARTICLE_IDS.has(article.id)) {
      score += 2.5;
      matchReasons.push("Fintech domain boost (+2.5)");
    }

    if (signalBoostIds.has(article.id)) {
      score += 6.0;
      matchReasons.push("Pre-flight signal boost (+6.0)");
    }

    const directMarketMatch = article.jurisdictions.some((m) =>
      targetMarkets.includes(m),
    );
    if (directMarketMatch) {
      score += 1.5;
      matchReasons.push("Direct market match (+1.5)");
    }

    scoredArticles.push({
      ...article,
      score: Number(score.toFixed(3)),
      matchReasons,
    });
  });

  scoredArticles.sort((a, b) => b.score - a.score);
  const selectedArticles = scoredArticles.slice(0, topArticles);
  const topArticleIds = new Set(selectedArticles.map((a) => a.id));

  const scoredCases: RetrievedCase[] = [];

  ENFORCEMENT_CASES.forEach((item, idx) => {
    const matchesJurisdiction = item.jurisdictions.some((m) =>
      activeMarkets.includes(m),
    );
    if (!matchesJurisdiction) return;

    const bm25 = computeBm25Score(
      queryTokens,
      CASE_STATS.docTokens[idx],
      CASE_STATS,
    );

    const linkedOverlap = item.linkedArticleIds.filter((id) =>
      topArticleIds.has(id),
    ).length;

    const score = bm25 + linkedOverlap * 3.5;

    scoredCases.push({
      ...item,
      score: Number(score.toFixed(3)),
    });
  });

  scoredCases.sort((a, b) => b.score - a.score);

  return {
    articles: selectedArticles,
    cases: scoredCases.slice(0, topCases),
  };
}
