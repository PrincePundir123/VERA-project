import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { DomSignals, ScrapeResult } from "@/types/launchgate";

const MAX_HTML_BYTES = 1_500_000;
const FETCH_TIMEOUT_MS = 8_000;
const MAX_REDIRECTS = 3;

export class SsrfProtectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SsrfProtectionError";
  }
}

export function isBlockedIpAddress(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase();
  if (!ip) return true;

  // Handle IPv4-mapped IPv6 addresses like ::ffff:127.0.0.1
  if (ip.startsWith("::ffff:")) {
    const mappedV4 = ip.slice(7);
    if (isIP(mappedV4) === 4) {
      return isBlockedIpAddress(mappedV4);
    }
  }

  const version = isIP(ip);
  if (version === 4) {
    const parts = ip.split(".").map((n) => Number.parseInt(n, 10));
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;

    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8 (RFC1918)
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
    if (a === 127) return true; // 127.0.0.0/8 (Loopback)
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 (Link-local / Cloud metadata)
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 (RFC1918)
    if (a === 192 && b === 168) return true; // 192.168.0.0/16 (RFC1918)
    if (a === 192 && b === 0 && parts[2] === 0) return true; // 192.0.0.0/24
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }

  if (version === 6) {
    if (ip === "::" || ip === "::1") return true;
    // Unique local addresses fc00::/7 (fc.. or fd..)
    if (ip.startsWith("fc") || ip.startsWith("fd")) return true;
    // Link-local fe80::/10 (fe8, fe9, fea, feb)
    if (/^fe[89ab]/i.test(ip)) return true;
    // Multicast ff00::/8
    if (ip.startsWith("ff")) return true;
    return false;
  }

  return true;
}

export function isBlockedHostname(rawHostname: string): boolean {
  const host = rawHostname.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return true;
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".arpa")
  ) {
    return true;
  }
  if (isIP(host) !== 0) {
    return isBlockedIpAddress(host);
  }
  return false;
}

export async function assertSafeUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new SsrfProtectionError("Invalid URL syntax.");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new SsrfProtectionError(
      `Unsupported protocol "${parsed.protocol}". Only http: and https: are allowed.`,
    );
  }

  if (parsed.username || parsed.password) {
    throw new SsrfProtectionError(
      "URLs containing embedded credentials are blocked.",
    );
  }

  if (isBlockedHostname(parsed.hostname)) {
    throw new SsrfProtectionError(
      `Blocked private or local hostname "${parsed.hostname}".`,
    );
  }

  let resolved: Array<{ address: string; family: number }>;
  try {
    resolved = await lookup(parsed.hostname, { all: true });
  } catch {
    throw new SsrfProtectionError(
      `Could not resolve public DNS for "${parsed.hostname}".`,
    );
  }

  if (!resolved.length) {
    throw new SsrfProtectionError(
      `No DNS records found for "${parsed.hostname}".`,
    );
  }

  for (const entry of resolved) {
    if (isBlockedIpAddress(entry.address)) {
      throw new SsrfProtectionError(
        `DNS resolved "${parsed.hostname}" to a blocked private/internal IP.`,
      );
    }
  }

  return parsed;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&euro;/gi, "€")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number.parseInt(code, 10)),
    );
}

export function extractDomSignalsFromHtml(html: string): DomSignals {
  const precheckedCheckboxes: string[] = [];
  const checkboxRegex =
    /<input\b[^>]*type=["']?checkbox["']?[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = checkboxRegex.exec(html)) !== null) {
    const tag = match[0];
    if (/\bchecked\b/i.test(tag)) {
      const snippetStart = Math.max(0, match.index - 40);
      const rawAfter = html.slice(
        match.index + tag.length,
        Math.min(html.length, match.index + tag.length + 140),
      );
      const labelEndIdx = rawAfter.search(/<\/(label|li|p|div|form)>/i);
      const boundedAfter =
        labelEndIdx >= 0 ? rawAfter.slice(0, labelEndIdx) : rawAfter;
      const contextText = decodeHtmlEntities(
        `${html.slice(snippetStart, match.index)} ${boundedAfter}`.replace(
          /<[^>]+>/g,
          " ",
        ),
      )
        .replace(/\s+/g, " ")
        .trim();
      const combinedContext = `${tag} ${contextText}`;
      const isUiPreferenceToggle =
        /\b(monthly|annual|yearly|billing|dark\s*mode|light\s*mode|theme|currency|remember\s+me)\b/i.test(
          combinedContext,
        ) &&
        !/\b(subscribe|marketing|promo|newsletter|updates|offers|consent|terms|privacy|whatsapp|sms|partner|train|cookie)\b/i.test(
          combinedContext,
        );
      if (!isUiPreferenceToggle) {
        precheckedCheckboxes.push(
          contextText || "Pre-checked <input type='checkbox' checked> detected",
        );
      }
    }
  }

  const hasPrivacyPolicyLink =
    /<a\b[^>]*href=["'][^"']*privacy[^"']*["'][^>]*>|<a\b[^>]*>[^<]*(privacy policy|confidentialit[eé]|datenschutz)[^<]*<\/a>/i.test(
      html,
    );
  const hasCookiePolicyLink =
    /<a\b[^>]*href=["'][^"']*cookie[^"']*["'][^>]*>|<a\b[^>]*>[^<]*(cookie|cookies|gestion des cookies)[^<]*<\/a>/i.test(
      html,
    );

  const countdownPatternsDetected: string[] = [];
  const visibleHtmlText = decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
  const urgencyMatches = visibleHtmlText.match(
    /(only\s+\d+\s+(?:bottles?|items?|spots?|seats?|left)|offer\s+ends\s+in\s+\d{1,2}:\d{2}|expires\s+in\s+\d{1,2}:\d{2}|flash\s+sale\s+ends\s+in|before\s+cart\s+expires)/gi,
  );
  if (urgencyMatches) {
    for (const item of urgencyMatches.slice(0, 5)) {
      if (!countdownPatternsDetected.includes(item)) {
        countdownPatternsDetected.push(item);
      }
    }
  }

  const formFieldTypes = new Set<string>();
  const inputTypeRegex = /<input\b[^>]*type=["']?([a-z0-9_-]+)["']?[^>]*>/gi;
  while ((match = inputTypeRegex.exec(html)) !== null) {
    formFieldTypes.add(match[1].toLowerCase());
  }

  return {
    precheckedCheckboxes: precheckedCheckboxes.slice(0, 6),
    hasPrivacyPolicyLink,
    hasCookiePolicyLink,
    countdownPatternsDetected,
    formFieldTypes: Array.from(formFieldTypes),
    rawHtmlLength: html.length,
  };
}

export function extractCleanTextFromHtml(html: string): {
  title: string;
  metaDescription: string;
  text: string;
} {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch
    ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, " ").trim())
    : "";

  const metaMatch =
    html.match(
      /<meta\b[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["'][^>]*>/i,
    ) ||
    html.match(
      /<meta\b[^>]*content=["']([\s\S]*?)["'][^>]*name=["']description["'][^>]*>/i,
    );
  const metaDescription = metaMatch
    ? decodeHtmlEntities(metaMatch[1].replace(/\s+/g, " ").trim())
    : "";

  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<\/(p|div|h1|h2|h3|h4|li|tr|section|article|footer|header)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const text = decodeHtmlEntities(stripped)
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter((line) => line.length > 0)
    .join("\n")
    .slice(0, 14_000);

  return { title, metaDescription, text };
}

export async function scrapeUrl(rawUrl: string): Promise<ScrapeResult> {
  let currentUrl = await assertSafeUrl(rawUrl);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    let response: Response | null = null;

    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      response = await fetch(currentUrl.toString(), {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent":
            "LaunchGateBot/1.0 (+https://launchgate.vercel.app; Founder Compliance Scanner)",
          Accept: "text/html,application/xhtml+xml,text/plain;q=0.9",
        },
      });

      if (
        response.status >= 300 &&
        response.status < 400 &&
        response.headers.get("location")
      ) {
        const nextUrl = new URL(
          response.headers.get("location") as string,
          currentUrl,
        );
        currentUrl = await assertSafeUrl(nextUrl.toString());
        continue;
      }
      break;
    }

    if (!response) {
      throw new Error("No HTTP response received from target URL.");
    }

    if (!response.ok) {
      throw new Error(
        `Target URL returned HTTP ${response.status} ${response.statusText}.`,
      );
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (
      contentType &&
      !contentType.includes("text/html") &&
      !contentType.includes("text/plain") &&
      !contentType.includes("application/xhtml")
    ) {
      throw new Error(
        `Unsupported content-type "${contentType}". Expected an HTML or text landing page.`,
      );
    }

    const rawBuffer = await response.arrayBuffer();
    const limitedBytes = rawBuffer.slice(0, MAX_HTML_BYTES);
    const html = new TextDecoder("utf-8", { fatal: false }).decode(
      limitedBytes,
    );

    const domSignals = extractDomSignalsFromHtml(html);
    const { title, metaDescription, text } = extractCleanTextFromHtml(html);

    const headerParts = [
      title ? `Page Title: ${title}` : "",
      metaDescription ? `Meta Description: ${metaDescription}` : "",
      domSignals.precheckedCheckboxes.length > 0
        ? `Detected Pre-Checked Boxes: ${domSignals.precheckedCheckboxes.join(" | ")}`
        : "",
    ].filter(Boolean);

    const extractedCopy = [...headerParts, "", text].join("\n").trim();

    return {
      url: currentUrl.toString(),
      title,
      metaDescription,
      extractedCopy,
      domSignals,
      fetchedAt: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timeout);
  }
}
