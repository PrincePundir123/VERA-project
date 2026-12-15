import type {
  FindingDecision,
  GatePolicyEvaluation,
  RedTeamFinding,
} from "@/types/launchgate";

export function evaluateGatePolicy(
  findings: RedTeamFinding[],
  decisions: Record<string, FindingDecision>,
): GatePolicyEvaluation {
  const totalFindings = findings.length;

  let pendingCount = 0;
  let revisedCount = 0;
  let verifiedCount = 0;
  let overriddenCount = 0;
  let counselHoldCount = 0;

  for (const finding of findings) {
    const decision = decisions[finding.id];
    const status = decision?.status ?? "PENDING";

    switch (status) {
      case "APPROVED_REVISION":
        revisedCount += 1;
        break;
      case "CLOSED_FOUNDER_VERIFIED":
        verifiedCount += 1;
        break;
      case "OVERRIDDEN_RISK_ACCEPTED":
        overriddenCount += 1;
        break;
      case "BLOCKER_COUNSEL_REQUIRED":
        counselHoldCount += 1;
        break;
      case "PENDING":
      default:
        pendingCount += 1;
        break;
    }
  }

  const adjudicatedCount = totalFindings - pendingCount;
  const canLock = totalFindings > 0 && pendingCount === 0;

  let clearanceLevel: GatePolicyEvaluation["clearanceLevel"] = "LOCKED_PENDING";
  let summaryMessage = `${adjudicatedCount} / ${totalFindings} Risks Adjudicated — Gate Locked until every finding has an explicit founder decision.`;

  if (canLock) {
    if (counselHoldCount > 0) {
      clearanceLevel = "CONDITIONAL_COUNSEL_HOLD";
      summaryMessage = `All ${totalFindings} findings adjudicated (${counselHoldCount} escalated to legal counsel). Conditional audit lock enabled.`;
    } else if (overriddenCount > 0) {
      clearanceLevel = "CLEARED_WITH_RISK_ACCEPTANCE";
      summaryMessage = `All ${totalFindings} findings adjudicated (${overriddenCount} founder risk override logged). Ready to sign SHA-256 lock.`;
    } else {
      clearanceLevel = "CLEARED";
      summaryMessage = `All ${totalFindings} findings resolved cleanly. Ready to sign SHA-256 Launch Clearance Lock.`;
    }
  }

  return {
    canLock,
    totalFindings,
    adjudicatedCount,
    pendingCount,
    revisedCount,
    verifiedCount,
    overriddenCount,
    counselHoldCount,
    clearanceLevel,
    summaryMessage,
  };
}
