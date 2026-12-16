import { describe, expect, it } from "vitest";
import { ENFORCEMENT_CASES, LEGAL_CORPUS } from "@/data/corpus-loader";
import {
  buildApprovedCopy,
  buildTimeSavedBreakdown,
} from "@/lib/agents/report-compiler";
import { extractDomSignalsFromHtml } from "@/lib/scraper";
import type { FindingDecision, RedTeamFinding } from "@/types/launchgate";

describe("report compiler & DOM scraper hardening", () => {
  it("reflects dynamic corpus and enforcement counts including India in time-saved rows", () => {
    const breakdown = buildTimeSavedBreakdown(1.6);
    expect(breakdown.rows[0].step).toContain("India");
    expect(breakdown.rows[0].notes).toContain(
      `${LEGAL_CORPUS.length} curated articles`,
    );
    expect(breakdown.rows[2].notes).toContain(
      `${ENFORCEMENT_CASES.length} historical`,
    );
    expect(breakdown.rows[2].notes).toContain("CCPA");
  });

  it("replaces offending clauses inline even when verbatimQuote has smart quotes or whitespace drift", () => {
    const originalCopy =
      "Headline:\nWe’re offering   Guaranteed 10x ROI in 14 days.\nFooter:\nStandard privacy notice.";

    const findings: RedTeamFinding[] = [
      {
        id: "f1",
        title: "Unsubstantiated ROI",
        severity: "HIGH",
        verbatimQuote: "We're offering Guaranteed 10x ROI in 14 days.",
        regulatorAttackScenario: "UCPD Art. 6",
        primaryArticleId: "UCPD-Art6",
        relatedArticleIds: [],
        precedentCaseId: "CASE-FTC-DONOTPAY-193K",
        counterEvidenceQuestion: "Audited cohort data?",
        suggestedRewrite: "Cut research time by up to 60% in 14 days.",
        jurisdictions: ["EU", "US"],
      },
    ];

    const decisions: Record<string, FindingDecision> = {
      f1: {
        findingId: "f1",
        status: "APPROVED_REVISION",
        revisedText: "Cut research time by up to 60% in 14 days.",
        founderRationale: "Accepted rewrite",
        debateThread: [],
        counselQuestions: [],
        updatedAt: "2026-12-16T01:00:00.000Z",
      },
    };

    const approved = buildApprovedCopy(originalCopy, findings, decisions);
    expect(approved).toContain("Cut research time by up to 60% in 14 days.");
    expect(approved).not.toContain("Guaranteed 10x ROI");
    expect(approved).not.toContain("[Approved Revision");
  });

  it("ignores JS timer tokens in scripts and billing-cycle toggles while catching real DOM traps", () => {
    const benignHtml = `
      <html>
        <head><script>const timer = setInterval(() => "countdown", 1000);</script></head>
        <body>
          <label><input type="checkbox" checked aria-label="Annual billing toggle" /> Annual billing</label>
          <a href="/privacy">Privacy Policy</a>
        </body>
      </html>
    `;
    const benignSignals = extractDomSignalsFromHtml(benignHtml);
    expect(benignSignals.countdownPatternsDetected).toHaveLength(0);
    expect(benignSignals.precheckedCheckboxes).toHaveLength(0);
    expect(benignSignals.hasPrivacyPolicyLink).toBe(true);

    const trapHtml = `
      <html>
        <body>
          <p>HURRY! Offer ends in 04:59 before cart expires.</p>
          <label><input type="checkbox" checked /> Yes, subscribe me to promotional marketing offers</label>
        </body>
      </html>
    `;
    const trapSignals = extractDomSignalsFromHtml(trapHtml);
    expect(trapSignals.countdownPatternsDetected.length).toBeGreaterThan(0);
    expect(trapSignals.precheckedCheckboxes.length).toBe(1);
  });
});
