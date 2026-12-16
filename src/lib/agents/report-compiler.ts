import { ENFORCEMENT_CASES, LEGAL_CORPUS } from "@/data/corpus-loader";
import { MARKET_OPTIONS } from "@/data/founder-presets";
import type {
  FindingDecision,
  GatePolicyEvaluation,
  LaunchClearanceReport,
  MarketId,
  RedTeamFinding,
  RuntimeTelemetry,
  TimeSavedBreakdownRow,
} from "@/types/launchgate";

function buildFlexibleQuoteRegex(quote: string): RegExp | null {
  const trimmed = quote.trim();
  if (!trimmed) return null;
  const escaped = trimmed
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/['’‘]/g, "['’‘]")
    .replace(/["“”]/g, '["“”]')
    .replace(/\s+/g, "\\s+");
  return new RegExp(escaped);
}

export function buildApprovedCopy(
  originalCopy: string,
  findings: RedTeamFinding[],
  decisions: Record<string, FindingDecision>,
): string {
  let updated = originalCopy;

  for (const finding of findings) {
    const decision = decisions[finding.id];
    if (
      decision?.status === "APPROVED_REVISION" &&
      decision.revisedText &&
      decision.revisedText.trim().length > 0
    ) {
      const target = finding.verbatimQuote.trim();
      const replacement = decision.revisedText.trim();
      if (target && updated.includes(target)) {
        updated = updated.replace(target, replacement);
      } else {
        const fuzzy = buildFlexibleQuoteRegex(target);
        if (fuzzy && fuzzy.test(updated)) {
          updated = updated.replace(fuzzy, replacement);
        } else if (!updated.includes(replacement)) {
          updated = `${updated}\n\n[Approved Revision — ${finding.primaryArticleId}]: ${replacement}`;
        }
      }
    }
  }

  return updated;
}

export function buildTimeSavedBreakdown(
  launchGateMinutes: number,
): LaunchClearanceReport["timeSaved"] {
  const rows: TimeSavedBreakdownRow[] = [
    {
      step: "1. Multi-jurisdiction statutory lookup (EU GDPR/DSA/AI Act, UK DMCC, US FTC, India DPDP/CCPA/SEBI)",
      manualMinutes: 95,
      launchGateSeconds: 2,
      notes: `BM25 + jurisdiction-weighted retrieval across ${LEGAL_CORPUS.length} curated articles`,
    },
    {
      step: "2. Dark-pattern & consent DOM inspection",
      manualMinutes: 45,
      launchGateSeconds: 1,
      notes: "Zero-token deterministic scanner + SSRF-safe HTML DOM parser",
    },
    {
      step: "3. Precedent matching & regulator attack simulation",
      manualMinutes: 60,
      launchGateSeconds: 4,
      notes: `${ENFORCEMENT_CASES.length} historical CNIL / FTC / CMA / DGCCRF / CCPA / SEBI cases mapped to claims`,
    },
    {
      step: "4. Compliant copy drafting & ambiguity resolution",
      manualMinutes: 45,
      launchGateSeconds: 60,
      notes: "AI draft rewrites + interactive Founder Adjudication Gate",
    },
    {
      step: "5. Audit trail & cryptographic sign-off documentation",
      manualMinutes: 25,
      launchGateSeconds: 1,
      notes: "Canonical SHA-256 digest + Markdown / Print-PDF Clearance Pack",
    },
  ];

  const totalManualMinutes = rows.reduce((sum, r) => sum + r.manualMinutes, 0);
  const manualHours = Number((totalManualMinutes / 60).toFixed(1));
  const clampedGateMinutes = Math.max(1.2, launchGateMinutes);
  const savingsPercent = Math.round(
    ((totalManualMinutes - clampedGateMinutes) / totalManualMinutes) * 100,
  );

  return {
    manualHours,
    launchGateMinutes: Number(clampedGateMinutes.toFixed(1)),
    savingsPercent,
    rows,
  };
}

export function compileLaunchReport(params: {
  auditId: string;
  originalCopy: string;
  targetMarkets: MarketId[];
  findings: RedTeamFinding[];
  decisions: Record<string, FindingDecision>;
  policy: GatePolicyEvaluation;
  telemetry: RuntimeTelemetry;
  sha256?: string;
  lockedAt?: string;
}): LaunchClearanceReport {
  const approvedCopy = buildApprovedCopy(
    params.originalCopy,
    params.findings,
    params.decisions,
  );

  const timeSaved = buildTimeSavedBreakdown(params.telemetry.launchGateMinutes);

  const checklist: LaunchClearanceReport["checklist"] = params.findings.map(
    (finding) => {
      const dec = params.decisions[finding.id];
      const status: LaunchClearanceReport["checklist"][number]["status"] =
        dec?.status === "APPROVED_REVISION" ||
        dec?.status === "CLOSED_FOUNDER_VERIFIED"
          ? "DONE"
          : dec?.status === "OVERRIDDEN_RISK_ACCEPTED"
            ? "RISK_ACCEPTED"
            : "ACTION_REQUIRED";

      return {
        id: finding.id,
        label: `${finding.title} (${finding.primaryArticleId})`,
        status,
        articleId: finding.primaryArticleId,
      };
    },
  );

  const marketNames = params.targetMarkets
    .map((m) => MARKET_OPTIONS.find((opt) => opt.id === m)?.label ?? m)
    .join(", ");

  const decisionSections = params.findings
    .map((f, idx) => {
      const dec = params.decisions[f.id];
      const counselBlock =
        dec?.counselQuestions?.length > 0
          ? `\n- **Counsel Escalation Questions:**\n${dec.counselQuestions.map((q) => `  - ${q}`).join("\n")}`
          : "";
      const revisionBlock =
        dec?.status === "APPROVED_REVISION" && dec.revisedText
          ? `\n- **Approved Replacement Copy:** \`${dec.revisedText}\``
          : "";

      return `### ${idx + 1}. [${f.severity}] ${f.title} (\`${f.primaryArticleId}\`)
- **Resolution Status:** \`${dec?.status ?? "PENDING"}\`
- **Original Flagged Quote:** "${f.verbatimQuote}"
- **Precedent Cited:** \`${f.precedentCaseId}\`
- **Founder Rationale:** ${dec?.founderRationale || "None logged"}${revisionBlock}${counselBlock}`;
    })
    .join("\n\n");

  const markdownReport = `# LaunchGate — Pre-Launch Geo-Compliance Clearance Certificate

- **Audit ID:** \`${params.auditId}\`
- **Clearance Status:** \`${params.policy.clearanceLevel}\`
- **Target Markets:** ${marketNames || "EU, UK, US, India"}
- **Locked Timestamp:** ${params.lockedAt ?? "Pending Lock"}
- **SHA-256 Decision Digest:** \`${params.sha256 ?? "Not yet signed"}\`
- **Runtime Model Disclosure:** ${params.telemetry.activeModelLabel} (Mode: \`${params.telemetry.mode}\`, Tokens: ${params.telemetry.totalTokens}, Cost: \$0.00)
- **Estimated Time Saved:** ${timeSaved.manualHours} hrs manual review → ${timeSaved.launchGateMinutes} min (${timeSaved.savingsPercent}% faster)

---

## Adjudicated Findings & Founder Rationales

${decisionSections}

---

## Approved Launch Copy (Covered by SHA-256 Digest)

\`\`\`text
${approvedCopy}
\`\`\`

---

## Pre-Launch Checklist

${checklist.map((item) => `- [${item.status === "DONE" ? "x" : " "}] **${item.status}** — ${item.label}`).join("\n")}

---

> **Responsible AI & Legal Disclaimer:** LaunchGate is an automated red-teaming and founder decision-logging tool, **not legal advice**. Final launch accountability remains with the human founder and qualified legal counsel.
`;

  return {
    approvedCopy,
    clearanceLevel: params.policy.clearanceLevel,
    timeSaved,
    checklist,
    markdownReport,
  };
}
