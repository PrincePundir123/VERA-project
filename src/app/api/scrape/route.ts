import { NextResponse } from "next/server";
import { z } from "zod";
import { SsrfProtectionError, scrapeUrl } from "@/lib/scraper";

export const runtime = "nodejs";

const ScrapeRequestSchema = z.object({
  url: z
    .string()
    .trim()
    .url("Please enter a valid http:// or https:// URL."),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = ScrapeRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid URL payload provided.",
        },
        { status: 400 },
      );
    }

    const result = await scrapeUrl(parsed.data.url);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof SsrfProtectionError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (err instanceof Error && err.name === "AbortError") {
      return NextResponse.json(
        {
          error:
            "Target URL timed out after 8 seconds. Try pasting the page copy directly.",
        },
        { status: 408 },
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to fetch URL. Paste raw landing page copy directly instead.",
      },
      { status: 422 },
    );
  }
}
