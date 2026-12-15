import { z } from "zod";
import { callStructuredLLM } from "@/lib/llm-provider";
import {
  ExtractedClaimSchema,
  type DeterministicSignal,
  type ExtractedClaim,
  type LLMCallTelemetry,
  type MarketId,
} from "@/types/launchgate";

export const ClaimExtractorOutputSchema = z.object({
  claims: z.array(ExtractedClaimSchema).min(1).max(14),
});

export type ClaimExtractorOutput = z.infer<typeof ClaimExtractorOutputSchema>;

function classifyLine(line: string): ExtractedClaim["category"] | null {
  if (/(\[x\]|subscribe|opt-in|consent|cookie|privacy)/i.test(line)) {
    return "CONSENT_FLOW";
  }
  if (/(train.*model|foundation model|ai\b|workspace prompts|transcripts)/i.test(line)) {
    return "AI_DATA_PRACTICE";
  }
  if (/(€0|\$0|auto-?renew|trial|cancel|offboarding|vat\b|billing|subscription)/i.test(line)) {
    return "PRICING_CANCELLATION";
  }
  if (/(eco-?friendly|climate neutral|carbon|recyclable|iso\s*16128|natural origin)/i.test(line)) {
    return "ENVIRONMENTAL_CLAIM";
  }
  if (/(@[a-z0-9_]+|ambassador|influencer|gifted|testimonial|cleared my skin)/i.test(line)) {
    return "ENDORSEMENT";
  }
  if (/(iso-?27001|frankfurt|eu-central|dpa|standard contractual|vat is calculated)/i.test(line)) {
    return "COMPLIANCE_SAFEGUARD";
  }
  if (
    /(roi|rated\s*#1|only\s+\d+\s+left|offer ends|guaranteed|50,000|hurry)/i.test(
      line,
    )
  ) {
    return "MARKETING_CLAIM";
  }
  return null;
}

export function extractClaimsFallback(
  copy: string,
  signals: DeterministicSignal[],
): ClaimExtractorOutput {
  const claims: ExtractedClaim[] = [];
  const seenText = new Set<string>();

  for (const sig of signals) {
    const trimmed = sig.matchedText.trim();
    if (!trimmed || seenText.has(trimmed)) continue;
    seenText.add(trimmed);
    const category = classifyLine(trimmed) ?? "MARKETING_CLAIM";
    claims.push({
      id: `claim-${claims.length + 1}`,
      category,
      verbatimText: trimmed,
      rationale: sig.reason,
    });
  }

  const lines = copy
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 18 && !l.endsWith(":"));

  for (const line of lines) {
    if (seenText.has(line)) continue;
    const category = classifyLine(line);
    if (!category) continue;
    seenText.add(line);
    claims.push({
      id: `claim-${claims.length + 1}`,
      category,
      verbatimText: line,
      rationale:
        category === "COMPLIANCE_SAFEGUARD"
          ? "Potentially compliant safeguard or factual disclosure included for nuance verification."
          : "Extracted testable go-to-market claim requiring statutory review.",
    });
  }

  if (claims.length === 0) {
    const firstChunk = copy.trim().slice(0, 220) || "Empty launch copy";
    claims.push({
      id: "claim-1",
      category: "MARKETING_CLAIM",
      verbatimText: firstChunk,
      rationale: "General launch copy extracted for baseline compliance review.",
    });
  }

  return { claims: claims.slice(0, 12) };
}

export async function runClaimExtractorAgent(params: {
  copy: string;
  targetMarkets: MarketId[];
  signals: DeterministicSignal[];
}): Promise<{ claims: ExtractedClaim[]; telemetry: LLMCallTelemetry }> {
  const systemPrompt = `You are LaunchGate Agent 1 (Claim Extractor).
Your job is to extract every testable marketing claim, consent box, pricing/cancellation term, AI data practice, influencer endorsement, environmental claim, AND legitimate compliance safeguard verbatim from the founder's launch copy.
Return strict JSON: { "claims": [{ "id": "claim-1", "category": "...", "verbatimText": "exact substring from copy", "rationale": "why this matters legally" }] }.
Allowed categories: MARKETING_CLAIM, CONSENT_FLOW, PRICING_CANCELLATION, AI_DATA_PRACTICE, ENDORSEMENT, ENVIRONMENTAL_CLAIM, COMPLIANCE_SAFEGUARD.`;

  const userPrompt = `Target Markets: ${params.targetMarkets.join(", ")}

Pre-flight deterministic signals already detected:
${params.signals.map((s) => `- [${s.ruleId}] ${s.label}: "${s.matchedText}"`).join("\n") || "None"}

Founder Launch Copy:
"""
${params.copy.slice(0, 7000)}
"""`;

  const result = await callStructuredLLM({
    stage: "claim-extractor",
    tier: "fast",
    systemPrompt,
    userPrompt,
    schema: ClaimExtractorOutputSchema,
    fallbackFactory: () => extractClaimsFallback(params.copy, params.signals),
  });

  return {
    claims: result.data.claims,
    telemetry: result.telemetry,
  };
}
