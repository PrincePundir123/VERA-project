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
      resolvedCount: 0,
      totalCount: 0,
    };
  }

  let initialPenalty = 0;
  let remainingPenalty = 0;
  let resolvedCount = 0;
  let counselBlocked = false;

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
      remainingPenalty += Math.round(weight * 0.45);
    } else if (status === "BLOCKER_COUNSEL_REQUIRED") {
      counselBlocked = true;
      remainingPenalty += weight;
    } else {
      remainingPenalty += weight;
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

  return {
    score,
    initialScore,
    statusLabel,
    exposureSummary,
    resolvedCount,
    totalCount: findings.length,
  };
}
