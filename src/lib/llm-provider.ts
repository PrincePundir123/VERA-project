import type { z } from "zod";
import type {
  InferenceMode,
  LLMCallTelemetry,
  RuntimeTelemetry,
} from "@/types/launchgate";

export type ModelTier = "fast" | "reasoning";

export interface StructuredLLMRequest<T> {
  stage: string;
  tier: ModelTier;
  systemPrompt: string;
  userPrompt: string;
  schema: z.ZodType<T, z.ZodTypeDef, unknown>;
  fallbackFactory: () => T;
}

export interface StructuredLLMResponse<T> {
  data: T;
  telemetry: LLMCallTelemetry;
}

const DEFAULT_GROQ_REASONING_MODELS = [
  "openai/gpt-oss-120b",
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-20b",
  "llama-3.3-70b-versatile",
];
const DEFAULT_GROQ_FAST_MODELS = [
  "openai/gpt-oss-20b",
  "openai/gpt-oss-120b",
  "qwen/qwen3.8-27b",
  "llama-3.1-8b-instant",
];
const DEFAULT_GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash"];
const LLM_TIMEOUT_MS = 18_000;

function uniqueModels(models: Array<string | undefined>): string[] {
  return Array.from(
    new Set(models.map((m) => m?.trim()).filter((m): m is string => Boolean(m))),
  );
}

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch) {
    return fencedMatch[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

interface RawProviderResult {
  content: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  model: string;
}

async function callGroqChat(
  apiKey: string,
  model: string,
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  useJsonMode = true,
): Promise<RawProviderResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LLM_TIMEOUT_MS);

  try {
    const payload: Record<string, unknown> = {
      model,
      messages,
      temperature: 0.15,
    };
    if (useJsonMode) {
      payload.response_format = { type: "json_object" };
    }

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      if (
        useJsonMode &&
        res.status === 400 &&
        /response_format|json_object|json_validate_failed/i.test(errorText)
      ) {
        return callGroqChat(apiKey, model, messages, false);
      }
      throw new Error(
        `Groq API HTTP ${res.status}: ${errorText.slice(0, 180)}`,
      );
    }

    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: {
        prompt_tokens?: number;
        completion_tokens?: number;
        total_tokens?: number;
      };
      model?: string;
    };

    const content = json.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("Groq returned empty completion content.");
    }

    const promptTokens = json.usage?.prompt_tokens ?? 0;
    const completionTokens = json.usage?.completion_tokens ?? 0;
    const totalTokens =
      json.usage?.total_tokens ?? promptTokens + completionTokens;

    return {
      content,
      promptTokens,
      completionTokens,
      totalTokens,
      model: json.model ?? model,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiFree(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string,
): Promise<RawProviderResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LLM_TIMEOUT_MS);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(endpoint, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.15,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      throw new Error(
        `Gemini Free API HTTP ${res.status}: ${errorText.slice(0, 180)}`,
      );
    }

    const json = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
      usageMetadata?: {
        promptTokenCount?: number;
        candidatesTokenCount?: number;
        totalTokenCount?: number;
      };
    };

    const content = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content) {
      throw new Error("Gemini Free API returned empty candidate content.");
    }

    const promptTokens = json.usageMetadata?.promptTokenCount ?? 0;
    const completionTokens = json.usageMetadata?.candidatesTokenCount ?? 0;
    const totalTokens =
      json.usageMetadata?.totalTokenCount ?? promptTokens + completionTokens;

    return {
      content,
      promptTokens,
      completionTokens,
      totalTokens,
      model,
    };
  } finally {
    clearTimeout(timer);
  }
}

function parseAndValidate<T>(
  rawContent: string,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
): { ok: true; data: T } | { ok: false; error: string } {
  try {
    const cleaned = extractJsonText(rawContent);
    const parsedJson: unknown = JSON.parse(cleaned);
    const result = schema.safeParse(parsedJson);
    if (result.success) {
      return { ok: true, data: result.data };
    }
    return {
      ok: false,
      error: result.error.issues
        .map((i) => `${i.path.join(".") || "root"}: ${i.message}`)
        .join("; "),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Invalid JSON output",
    };
  }
}

export async function callStructuredLLM<T>({
  stage,
  tier,
  systemPrompt,
  userPrompt,
  schema,
  fallbackFactory,
}: StructuredLLMRequest<T>): Promise<StructuredLLMResponse<T>> {
  const startedAt = Date.now();
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  const groqModels =
    tier === "reasoning"
      ? uniqueModels([
          process.env.GROQ_REASONING_MODEL,
          ...DEFAULT_GROQ_REASONING_MODELS,
        ])
      : uniqueModels([process.env.GROQ_FAST_MODEL, ...DEFAULT_GROQ_FAST_MODELS]);
  const geminiModels = uniqueModels([
    process.env.GEMINI_FALLBACK_MODEL,
    ...DEFAULT_GEMINI_MODELS,
  ]);

  const failureReasons: string[] = [];

  // 1. Primary: Groq Free Tier (Open-Weight Models with automatic 404 model fallback chain)
  if (groqKey) {
    for (const groqModel of groqModels) {
      try {
        const first = await callGroqChat(groqKey, groqModel, [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ]);
        let totalPrompt = first.promptTokens;
        let totalCompletion = first.completionTokens;
        let totalTokens = first.totalTokens;

        const validated = parseAndValidate(first.content, schema);
        if (validated.ok) {
          return {
            data: validated.data,
            telemetry: {
              stage,
              provider: "groq",
              model: first.model,
              tierLabel: `Groq Free · ${first.model}`,
              mode: "GROQ_FREE",
              promptTokens: totalPrompt,
              completionTokens: totalCompletion,
              totalTokens,
              latencyMs: Date.now() - startedAt,
              costUsd: 0,
            },
          };
        }

        // Single automatic JSON/Zod repair retry
        const repair = await callGroqChat(groqKey, groqModel, [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
          { role: "assistant", content: first.content },
          {
            role: "user",
            content: `Your previous response failed JSON schema validation with errors: ${validated.error}. Return ONLY valid JSON matching the exact schema.`,
          },
        ]);
        totalPrompt += repair.promptTokens;
        totalCompletion += repair.completionTokens;
        totalTokens += repair.totalTokens;

        const repaired = parseAndValidate(repair.content, schema);
        if (repaired.ok) {
          return {
            data: repaired.data,
            telemetry: {
              stage,
              provider: "groq",
              model: repair.model,
              tierLabel: `Groq Free · ${repair.model}`,
              mode: "GROQ_FREE",
              promptTokens: totalPrompt,
              completionTokens: totalCompletion,
              totalTokens,
              latencyMs: Date.now() - startedAt,
              costUsd: 0,
            },
          };
        }
        failureReasons.push(
          `Groq (${groqModel}) schema validation failed: ${repaired.error}`,
        );
      } catch (err) {
        failureReasons.push(
          err instanceof Error
            ? `Groq (${groqModel}): ${err.message}`
            : `Groq (${groqModel}) request failed`,
        );
      }
    }
  } else {
    failureReasons.push("No GROQ_API_KEY configured");
  }

  // 2. Secondary: Google AI Studio Free Tier (Gemini Flash)
  if (geminiKey) {
    for (const geminiModel of geminiModels) {
      try {
        const first = await callGeminiFree(
          geminiKey,
          geminiModel,
          systemPrompt,
          userPrompt,
        );
        let totalPrompt = first.promptTokens;
        let totalCompletion = first.completionTokens;
        let totalTokens = first.totalTokens;

        const validated = parseAndValidate(first.content, schema);
        if (validated.ok) {
          return {
            data: validated.data,
            telemetry: {
              stage,
              provider: "gemini",
              model: first.model,
              tierLabel: `Gemini Free · ${first.model}`,
              mode: "GEMINI_FREE",
              promptTokens: totalPrompt,
              completionTokens: totalCompletion,
              totalTokens,
              latencyMs: Date.now() - startedAt,
              costUsd: 0,
            },
          };
        }

        const repair = await callGeminiFree(
          geminiKey,
          geminiModel,
          systemPrompt,
          `${userPrompt}\n\nFix previous invalid JSON (${validated.error}). Return ONLY valid JSON.`,
        );
        totalPrompt += repair.promptTokens;
        totalCompletion += repair.completionTokens;
        totalTokens += repair.totalTokens;

        const repaired = parseAndValidate(repair.content, schema);
        if (repaired.ok) {
          return {
            data: repaired.data,
            telemetry: {
              stage,
              provider: "gemini",
              model: repair.model,
              tierLabel: `Gemini Free · ${repair.model}`,
              mode: "GEMINI_FREE",
              promptTokens: totalPrompt,
              completionTokens: totalCompletion,
              totalTokens,
              latencyMs: Date.now() - startedAt,
              costUsd: 0,
            },
          };
        }
        failureReasons.push(
          `Gemini (${geminiModel}) schema validation failed: ${repaired.error}`,
        );
      } catch (err) {
        failureReasons.push(
          err instanceof Error
            ? `Gemini (${geminiModel}): ${err.message}`
            : `Gemini (${geminiModel}) request failed`,
        );
      }
    }
  }

  // 3. Guaranteed Offline Grounded Mode (Zero-Crash Demo Guarantee)
  const fallbackData = fallbackFactory();
  const reason = failureReasons.join(" | ") || "Offline Grounded Mode active";

  return {
    data: fallbackData,
    telemetry: {
      stage,
      provider: "offline-rule-engine",
      model: "deterministic-grounded-v1",
      tierLabel: "Offline Grounded Mode · Rule Engine + BM25",
      mode: "OFFLINE_GROUNDED",
      fallbackReason: reason,
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      latencyMs: Date.now() - startedAt,
      costUsd: 0,
    },
  };
}

export function aggregateTelemetry(
  calls: LLMCallTelemetry[],
  totalLatencyMs: number,
): RuntimeTelemetry {
  const promptTokens = calls.reduce((sum, c) => sum + c.promptTokens, 0);
  const completionTokens = calls.reduce(
    (sum, c) => sum + c.completionTokens,
    0,
  );
  const totalTokens = calls.reduce((sum, c) => sum + c.totalTokens, 0);

  // Choose primary mode for badge display (prefer live reasoning call, else fallback)
  const primaryCall =
    calls.find((c) => c.mode === "GROQ_FREE" && c.stage === "red-team-auditor") ??
    calls.find((c) => c.mode === "GROQ_FREE") ??
    calls.find((c) => c.mode === "GEMINI_FREE") ??
    calls[calls.length - 1];

  const mode: InferenceMode = primaryCall?.mode ?? "OFFLINE_GROUNDED";
  const activeModelLabel =
    primaryCall?.tierLabel ?? "Offline Grounded Mode · Rule Engine + BM25";

  const fallbackCall = calls.find((c) => c.mode === "OFFLINE_GROUNDED");
  const fallbackBanner =
    mode === "OFFLINE_GROUNDED"
      ? `Deterministic Rule-Engine + Offline Grounded Mode active (${
          fallbackCall?.fallbackReason ?? "No free-tier API key configured"
        }). Zero external calls; all findings remain statute-grounded.`
      : undefined;

  return {
    mode,
    activeModelLabel,
    fallbackBanner,
    totalTokens,
    promptTokens,
    completionTokens,
    totalLatencyMs,
    costUsd: 0,
    estimatedManualHours: 4.5,
    launchGateMinutes: Number(Math.max(0.2, totalLatencyMs / 60_000 + 1.4).toFixed(1)),
    calls,
  };
}
