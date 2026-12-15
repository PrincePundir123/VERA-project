import type {
  FindingDecision,
  ReadinessScoreSummary,
  RedTeamFinding,
  Severity,
} from "@/types/launchgate";

const SEVERITY_PENALTY: Record<Severity, number> = {
  CRITICAL: 28,
  HIGH: 16,
  MEDIUM: 8,
};

function getFindingExposureBand(finding: RedTeamFinding): {
  label: string;
  rank: number;
} {
  const id = finding.primaryArticleId;
  if (id.startsWith("GDPR-") || id.startsWith("EPRIVACY-")) {
    return { label: "Up to €20M / 4% global turnover (GDPR)", rank: 100 };
  }
  if (id.startsWith("UK-DMCC-") || id.startsWith("UK-CMA-") || id.startsWith("UK-ASA-")) {
    return { label: "Up to 10% global turnover (UK DMCC)", rank: 95 };
  }
  if (id.startsWith("DSA-") || id.startsWith("AIACT-")) {
    return { label: "Up to 6% global turnover (EU DSA)", rank: 90 };
  }
  if (
    id.startsWith("IN-SEBI-") ||
    id.startsWith("IN-DPDP-") ||
    id.startsWith("IN-CCPA-") ||
    id.startsWith("IN-CPA-")
  ) {
    return { label: "Up to ₹250Cr (DPDP) / ₹50L (CCPA) / SEBI", rank: 85 };
  }
  if (id.startsWith("UCPD-") || id.startsWith("EU-EMP-")) {
    return { label: "Up to 4% turnover (EU UCPD / EmpCo)", rank: 80 };
  }
  if (id.startsWith("FR-LoiInfluenceurs-")) {
    return { label: "Up to €300K + 2yr sanction (FR Law 2023-451)", rank: 75 };
  }
  if (id.startsWith("FTC-")) {
    return { label: "Up to $51K/violation + injunctions (US FTC)", rank: 70 };
  }
  if (finding.jurisdictions.includes("IN")) {
    return { label: "Up to ₹250Cr (DPDP) / ₹50L (CCPA) / SEBI", rank: 85 };
  }
  if (finding.jurisdictions.includes("UK")) {
    return { label: "Up to 10% global turnover (UK DMCC)", rank: 95 };
  }
  if (finding.jurisdictions.includes("US")) {
    return { label: "Up to $51K/violation + injunctions (US FTC)", rank: 70 };
  }
  return { label: "Up to 4% turnover (EU UCPD / EmpCo)", rank: 80 };
}

export function computeReadinessScore(
  findings: RedTeamFinding[],
  decisions: Record<string, FindingDecision>,
): ReadinessScoreSummary {
  if (findings.length === 0) {
    return {
      score: 100,
      initialScore: 100,
      statusLabel: "READY",
      exposureSummary: "No violations flagged",
      statutoryExposure: "No active statutory exposure",
      resolvedCount: 0,
      totalCount: 0,
    };
  }

  let initialPenalty = 0;
  let remainingPenalty = 0;
  let resolvedCount = 0;
  let counselBlocked = false;
  let hasOverrides = false;
  const unresolvedExposures = new Map<string, number>();

  for (const finding of findings) {
    const weight = SEVERITY_PENALTY[finding.severity];
    initialPenalty += weight;

    const status = decisions[finding.id]?.status ?? "PENDING";
    if (
      status === "APPROVED_REVISION" ||
      status === "CLOSED_FOUNDER_VERIFIED"
    ) {
      resolvedCount += 1;
    } else if (status === "OVERRIDDEN_RISK_ACCEPTED") {
      resolvedCount += 1;
      hasOverrides = true;
      remainingPenalty += Math.round(weight * 0.45);
    } else if (status === "BLOCKER_COUNSEL_REQUIRED") {
      counselBlocked = true;
      remainingPenalty += weight;
      const band = getFindingExposureBand(finding);
      unresolvedExposures.set(band.label, band.rank);
    } else {
      remainingPenalty += weight;
      const band = getFindingExposureBand(finding);
      unresolvedExposures.set(band.label, band.rank);
    }
  }

  const initialScore = Math.max(8, 100 - initialPenalty);
  const score = Math.max(8, Math.min(100, 100 - remainingPenalty));

  const statusLabel: ReadinessScoreSummary["statusLabel"] =
    counselBlocked || score < 55
      ? "BLOCKED"
      : resolvedCount < findings.length || score < 85
        ? "AT_RISK"
        : "READY";

  const exposureSummary =
    statusLabel === "READY"
      ? "Launch clearance threshold met"
      : counselBlocked
        ? "Counsel escalation blocker active"
        : `${findings.length - resolvedCount} unresolved risk(s) remaining`;

  const rankedExposures = Array.from(unresolvedExposures.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([label]) => label);

  const statutoryExposure =
    rankedExposures.length > 0
      ? rankedExposures.join(" · ")
      : hasOverrides
        ? "Residual accepted risk logged"
        : "No active statutory exposure";

  return {
    score,
    initialScore,
    statusLabel,
    exposureSummary,
    statutoryExposure,
    resolvedCount,
    totalCount: findings.length,
  };
}
