import { z } from "zod";
import { getArticleById } from "@/data/corpus-loader";
import { callStructuredLLM } from "@/lib/llm-provider";
import type {
  AdjudicateResponse,
  LegalArticle,
  MarketId,
  RedTeamFinding,
  RegulatorPersona,
} from "@/types/launchgate";

export const AdjudicatorOutputSchema = z.object({
  verdict: z.enum(["ACCEPTED", "PUSHBACK"]),
  reasoning: z.string(),
  statutoryGapRemaining: z.string(),
  recommendedNextStep: z.string(),
  counselQuestions: z.array(z.string()).min(1).max(3),
});

export type AdjudicatorOutput = z.infer<typeof AdjudicatorOutputSchema>;

const LAZY_DEFENSE_PATTERN =
  /(\bjust ignore\b|\bignore\b|\beveryone does (this|it)\b|\bcompetitors do\b|\bwe are (too )?small\b|\bearly[- ]stage\b|\bjust ship\b|\bfix later\b|\bnobody reads\b|\bmove fast\b|\bdon'?t care\b|\bwho cares\b)/i;

const SUBSTANTIVE_MITIGATION_PATTERN =
  /(geoip|unchecked|double opt-?in|opt-?in|off by default|default[- ]off|toggle|iso\s*14040|iso\s*14067|iso\s*16128|lca|lifecycle|inventory api|warehouse api|fixed deadline|non-?resetting|publicit[eé]|#ad\b|paid partnership|self-?serve|1-?click cancel|two-?click cancel|g2|audited|benchmark|survey|reminder email|48h|dpa|consent log|timestamp|grievance officer|kfs|key fact statement|ap-south-1|mumbai|dpdp|asci|sebi|rbi|paid promotion|opt-?in only|unchecked by default)/i;

export function generateCounselQuestions(
  finding: RedTeamFinding,
  article?: LegalArticle,
): string[] {
  const citation = article
    ? `${article.regulation} ${article.article}`
    : finding.primaryArticleId;

  return [
    `Under ${citation}, does our current implementation ("${finding.verbatimQuote.slice(0, 90)}") satisfy mandatory upfront disclosure and consent requirements in ${finding.jurisdictions.join(", ")}, or must we deploy a GeoIP-gated flow before launch?`,
    `What specific documentary evidence (e.g., consent logs, substantiation dossier, or cancellation UX screenshots) must we archive prior to launch to defeat regulatory inquiry on "${finding.title}"?`,
  ];
}

export function evaluateDefenseFallback(
  finding: RedTeamFinding,
  founderDefense: string,
  article?: LegalArticle,
): AdjudicatorOutput {
  const trimmed = founderDefense.trim();
  const citation = article
    ? `[${article.id}] (${article.regulation} ${article.article})`
    : `[${finding.primaryArticleId}]`;
  const questions = generateCounselQuestions(finding, article);

  if (trimmed.length < 20 || LAZY_DEFENSE_PATTERN.test(trimmed)) {
    return {
      verdict: "PUSHBACK",
      reasoning: `Defense rejected under ${citation}. Regulators explicitly dismiss "everyone does it", startup size, or "fix later" arguments—administrative fines and ad bans apply equally to early-stage launches. Your response does not close the legal exposure in: "${finding.verbatimQuote.slice(0, 120)}".`,
      statutoryGapRemaining:
        article?.summary ??
        "Core statutory consent, transparency, or substantiation requirement remains unsatisfied.",
      recommendedNextStep:
        "Either adopt/edit the compliant rewrite, supply concrete technical/documentary evidence (e.g., GeoIP unchecked rendering, double opt-in logs, accredited LCA, or self-serve cancel), or explicitly log a Founder Risk Override.",
      counselQuestions: questions,
    };
  }

  if (SUBSTANTIVE_MITIGATION_PATTERN.test(trimmed)) {
    return {
      verdict: "ACCEPTED",
      reasoning: `Mitigating facts accepted under ${citation}. You supplied verifiable operational controls ("${trimmed.slice(0, 140)}") that directly address the ambiguity raised in the red-team audit. Rationale logged for your pre-launch audit trail.`,
      statutoryGapRemaining:
        "None identified in copy—ensure production code, consent logs, or substantiation dossier match your stated operational control at launch.",
      recommendedNextStep:
        "Proceed to remaining findings or sign the SHA-256 Launch Clearance Lock once all items are adjudicated.",
      counselQuestions: questions,
    };
  }

  return {
    verdict: "PUSHBACK",
    reasoning: `Your explanation does not yet cite a verifiable technical control or documentary proof sufficient to satisfy ${citation}. Specifically, the audit still needs a concrete answer to: "${finding.counterEvidenceQuestion}"`,
    statutoryGapRemaining:
      "Missing specific engineering control (e.g., GeoIP default-off, 1-click cancel, API-backed stock) or third-party substantiation.",
    recommendedNextStep:
      "Add the exact technical/evidence details in your defense, switch to Revise & Accept Fix, or escalate to counsel.",
    counselQuestions: questions,
  };
}

export async function runAdjudicatorAgent(params: {
  action: "CHALLENGE" | "ESCALATE";
  finding: RedTeamFinding;
  founderDefense?: string;
  targetMarkets: MarketId[];
  regulatorPersona?: RegulatorPersona;
}): Promise<AdjudicateResponse> {
  const article = getArticleById(params.finding.primaryArticleId);

  if (params.action === "ESCALATE") {
    const questions = generateCounselQuestions(params.finding, article);
    return {
      findingId: params.finding.id,
      action: "ESCALATE",
      verdict: "ESCALATED",
      reasoning: `Flagged as BLOCKER — COUNSEL REQUIRED under ${
        article ? `${article.regulation} ${article.article}` : params.finding.primaryArticleId
      }. Two jurisdiction-specific questions have been prepared for legal counsel review.`,
      statutoryGapRemaining:
        article?.summary ?? "Requires formal legal counsel sign-off.",
      recommendedNextStep:
        "Hold public launch of this asset until counsel answers the two escalation questions below.",
      suggestedStatus: "BLOCKER_COUNSEL_REQUIRED",
      counselQuestions: questions,
      telemetry: {
        stage: "adjudicator-escalate",
        provider: "offline-rule-engine",
        model: "deterministic-grounded-v1",
        tierLabel: "Deterministic Counsel Escalation",
        mode: "OFFLINE_GROUNDED",
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        latencyMs: 1,
        costUsd: 0,
      },
    };
  }

  const defense = (params.founderDefense ?? "").trim();
  const fallback = evaluateDefenseFallback(params.finding, defense, article);

  const persona = params.regulatorPersona ?? "MULTI_REGULATOR";
  const systemPrompt = `You are LaunchGate Agent 3 (Human-Checkpoint Legal Adjudicator, Persona: ${persona}).
A startup founder is challenging or defending a red-team compliance finding.
Be rigorous, fair, and constructive:
- PUSHBACK if the defense is lazy ("ignore", "everyone does it", "we are small", vague promises without proof) or fails to resolve the cited statutory test.
- ACCEPTED ONLY if the founder states concrete, verifiable technical/operational facts (e.g., GeoIP unchecked rendering, double opt-in logs, ISO 14040 LCA, live inventory API, self-serve cancel button, visible #Publicité/#Ad tag) that genuinely close the gap.
Return strict JSON: { "verdict": "ACCEPTED" | "PUSHBACK", "reasoning": "...", "statutoryGapRemaining": "...", "recommendedNextStep": "...", "counselQuestions": ["q1", "q2"] }.`;

  const userPrompt = `Target Markets: ${params.targetMarkets.join(", ")}
Finding Title: ${params.finding.title}
Offending Quote: "${params.finding.verbatimQuote}"
Primary Citation: ${
    article
      ? `[${article.id}] ${article.regulation} ${article.article} — ${article.summary}`
      : params.finding.primaryArticleId
  }
Counter-Evidence Question Asked: ${params.finding.counterEvidenceQuestion}

Founder's Typed Defense:
"""
${defense}
"""`;

  const llmResult = await callStructuredLLM({
    stage: "adjudicator",
    tier: "reasoning",
    systemPrompt,
    userPrompt,
    schema: AdjudicatorOutputSchema,
    fallbackFactory: () => fallback,
  });

  // Safety guard: never allow lazy excuses through even if an LLM is lenient
  const finalOutput =
    defense.length < 20 || LAZY_DEFENSE_PATTERN.test(defense)
      ? fallback
      : llmResult.data;

  return {
    findingId: params.finding.id,
    action: "CHALLENGE",
    verdict: finalOutput.verdict,
    reasoning: finalOutput.reasoning,
    statutoryGapRemaining: finalOutput.statutoryGapRemaining,
    recommendedNextStep: finalOutput.recommendedNextStep,
    suggestedStatus:
      finalOutput.verdict === "ACCEPTED"
        ? "CLOSED_FOUNDER_VERIFIED"
        : "PENDING",
    counselQuestions: finalOutput.counselQuestions,
    telemetry: llmResult.telemetry,
  };
}
