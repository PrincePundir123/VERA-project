import { NextResponse } from "next/server";
import { z } from "zod";
import { runAdjudicatorAgent } from "@/lib/agents/adjudicator";
import {
  MarketIdSchema,
  RedTeamFindingSchema,
  RegulatorPersonaSchema,
} from "@/types/launchgate";

export const runtime = "nodejs";

const AdjudicateRequestSchema = z.object({
  action: z.enum(["CHALLENGE", "ESCALATE"]),
  finding: RedTeamFindingSchema,
  founderDefense: z.string().optional(),
  targetMarkets: z.array(MarketIdSchema).min(1),
  regulatorPersona: RegulatorPersonaSchema.optional().default("MULTI_REGULATOR"),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = AdjudicateRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Invalid adjudication request payload.",
        },
        { status: 400 },
      );
    }

    const { action, finding, founderDefense, targetMarkets, regulatorPersona } =
      parsed.data;

    if (action === "CHALLENGE" && (!founderDefense || !founderDefense.trim())) {
      return NextResponse.json(
        {
          error:
            "Please enter your factual defense or operational control before submitting a challenge.",
        },
        { status: 400 },
      );
    }

    const result = await runAdjudicatorAgent({
      action,
      finding,
      founderDefense,
      targetMarkets,
      regulatorPersona,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to evaluate founder adjudication.",
      },
      { status: 500 },
    );
  }
}
