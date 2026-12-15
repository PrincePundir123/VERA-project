import { NextResponse } from "next/server";
import { z } from "zod";
import { ENFORCEMENT_CASES, LEGAL_CORPUS } from "@/data/corpus-loader";
import { runClaimExtractorAgent } from "@/lib/agents/claim-extractor";
import { runRedTeamAuditorAgent } from "@/lib/agents/red-team-auditor";
import { runDeterministicScanner } from "@/lib/deterministic-scanner";
import { aggregateTelemetry } from "@/lib/llm-provider";
import { retrieveLegalContext } from "@/lib/retriever";
import {
  MarketIdSchema,
  RegulatorPersonaSchema,
  type AuditResponse,
  type PipelineStageTrace,
} from "@/types/launchgate";

export const runtime = "nodejs";

const DomSignalsSchema = z.object({
  precheckedCheckboxes: z.array(z.string()),
  hasPrivacyPolicyLink: z.boolean(),
  hasCookiePolicyLink: z.boolean(),
  countdownPatternsDetected: z.array(z.string()),
  formFieldTypes: z.array(z.string()),
  rawHtmlLength: z.number(),
});

const AuditRequestSchema = z.object({
  copy: z
    .string()
    .trim()
    .min(12, "Please provide at least 12 characters of launch copy to audit.")
    .max(20_000, "Launch copy exceeds 20,000 character audit limit."),
  targetMarkets: z
    .array(MarketIdSchema)
    .min(1, "Select at least one target market."),
  regulatorPersona: RegulatorPersonaSchema.optional().default("MULTI_REGULATOR"),
  sourceUrl: z.string().optional(),
  domSignals: DomSignalsSchema.optional(),
});

export async function POST(request: Request) {
  const pipelineStart = Date.now();

  try {
    const body: unknown = await request.json();
    const parsed = AuditRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid audit request payload.",
        },
        { status: 400 },
      );
    }

    const { copy, targetMarkets, regulatorPersona, sourceUrl, domSignals } =
      parsed.data;
    const pipelineTrace: PipelineStageTrace[] = [];

    // Stage 1: Zero-token Deterministic Pre-Flight Scanner
    const scanStart = Date.now();
    const deterministicSignals = runDeterministicScanner(
      copy,
      targetMarkets,
      domSignals,
    );
    pipelineTrace.push({
      stageId: "scanner",
      label: "Deterministic Scanner (0 tokens)",
      status: "COMPLETED",
      durationMs: Math.max(1, Date.now() - scanStart),
      tokensUsed: 0,
      modelLabel: "Zero-Token Regex + DOM Engine",
      summary: `Flagged ${deterministicSignals.length} high-confidence GTM trap signal(s) pre-LLM.`,
      details: deterministicSignals.map(
        (s) => `[${s.severity}] ${s.ruleId}: ${s.label}`,
      ),
    });

    // Stage 2: BM25 + Jurisdiction-Weighted Legal Retriever
    const retrieveStart = Date.now();
    const { articles: retrievedArticles, cases: retrievedCases } =
      retrieveLegalContext({
        copy,
        targetMarkets,
        signals: deterministicSignals,
        topArticles: 8,
        topCases: 6,
      });
    pipelineTrace.push({
      stageId: "retriever",
      label: "Legal Retriever (BM25)",
      status: "COMPLETED",
      durationMs: Math.max(1, Date.now() - retrieveStart),
      tokensUsed: 0,
      modelLabel: `BM25 + Jurisdiction Filter (${LEGAL_CORPUS.length} Articles / ${ENFORCEMENT_CASES.length} Cases)`,
      summary: `Retrieved ${retrievedArticles.length} statutory articles and ${retrievedCases.length} enforcement precedents.`,
      details: retrievedArticles.map(
        (a) => `[${a.id}] score=${a.score} (${a.matchReasons.join(", ") || "BM25"})`,
      ),
    });

    // Stage 3: Agent 1 — Claim Extractor
    const claimResult = await runClaimExtractorAgent({
      copy,
      targetMarkets,
      signals: deterministicSignals,
    });
    pipelineTrace.push({
      stageId: "claim-extractor",
      label: "Agent 1: Claim Extractor",
      status:
        claimResult.telemetry.mode === "OFFLINE_GROUNDED"
          ? "FALLBACK"
          : "COMPLETED",
      durationMs: Math.max(1, claimResult.telemetry.latencyMs),
      tokensUsed: claimResult.telemetry.totalTokens,
      modelLabel: claimResult.telemetry.tierLabel,
      summary: `Extracted ${claimResult.claims.length} testable claim(s) & safeguard(s).`,
      details: claimResult.claims.map(
        (c) => `[${c.category}] "${c.verbatimText.slice(0, 88)}"`,
      ),
    });

    // Stage 4: Agent 2 — Adversarial Red-Team Auditor
    const redTeamResult = await runRedTeamAuditorAgent({
      copy,
      targetMarkets,
      regulatorPersona,
      signals: deterministicSignals,
      claims: claimResult.claims,
      retrievedArticles,
      retrievedCases,
    });
    pipelineTrace.push({
      stageId: "red-team-auditor",
      label: "Agent 2: Adversarial Red-Teamer",
      status:
        redTeamResult.telemetry.mode === "OFFLINE_GROUNDED"
          ? "FALLBACK"
          : "COMPLETED",
      durationMs: Math.max(1, redTeamResult.telemetry.latencyMs),
      tokensUsed: redTeamResult.telemetry.totalTokens,
      modelLabel: redTeamResult.telemetry.tierLabel,
      summary: `Generated ${redTeamResult.findings.length} finding(s) with Counter-Evidence questions & ${redTeamResult.clearedClaims.length} nuanced/cleared claim(s).`,
      details: redTeamResult.findings.map(
        (f) => `[${f.severity}] ${f.primaryArticleId} — ${f.title}`,
      ),
    });

    const telemetry = aggregateTelemetry(
      [claimResult.telemetry, redTeamResult.telemetry],
      Date.now() - pipelineStart,
    );

    const response: AuditResponse = {
      auditId: `lg-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 7)}`,
      status: "AWAITING_FOUNDER_JUDGMENT",
      auditedCopy: copy,
      targetMarkets,
      sourceUrl,
      deterministicSignals,
      retrievedArticles,
      retrievedCases,
      extractedClaims: claimResult.claims,
      findings: redTeamResult.findings,
      clearedClaims: redTeamResult.clearedClaims,
      pipelineTrace,
      telemetry,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json(response, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unexpected error running compliance audit.",
      },
      { status: 500 },
    );
  }
}
