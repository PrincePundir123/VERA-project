"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Cpu, Database, Lock, Radar, Scale, ShieldAlert } from "lucide-react";

interface ArchNode {
  id: string;
  label: string;
  sublabel: string;
  badge: string;
  accent: string;
  inputs: string;
  outputs: string;
  guarantee: string;
}

const ARCH_NODES: ArchNode[] = [
  {
    id: "ingest",
    label: "1. Input & SSRF Scraper",
    sublabel: "Presets / Raw Copy / Live URL",
    badge: "0 Tokens",
    accent: "#38BDF8",
    inputs:
      "Founder GTM copy or public staging URL + target markets (EU/FR/UK/US)",
    outputs:
      "Sanitized text + DOM signals (<input checked>, missing privacy link, timers)",
    guarantee:
      "Blocks localhost, RFC1918 private IPs, metadata endpoints, and >1.5MB payloads.",
  },
  {
    id: "scanner",
    label: "2. Deterministic Pre-Flight",
    sublabel: "Zero-Token Rule Engine",
    badge: "0 Tokens",
    accent: "#F43F5E",
    inputs: "Clean copy + DOM signals",
    outputs:
      "High-confidence DeterministicSignals mapped to exact verbatim sentences",
    guarantee:
      "Catches pre-checked boxes, fake countdowns, greenwashing & ROI traps in <5ms.",
  },
  {
    id: "retriever",
    label: "3. BM25 Legal Retriever",
    sublabel: "35 Statutes · 18 Cases",
    badge: "Deterministic",
    accent: "#38BDF8",
    inputs: "Copy tokens + pre-flight signal boosts + selected target markets",
    outputs:
      "Top jurisdiction-filtered statutory articles & enforcement precedents",
    guarantee:
      "Eliminates citation hallucination; every finding cites real corpus IDs.",
  },
  {
    id: "agents12",
    label: "4. Agents 1 & 2",
    sublabel: "Claim Extractor + Red-Teamer",
    badge: "Groq Free Tier",
    accent: "#F43F5E",
    inputs: "Copy + signals + retrieved articles & enforcement cases",
    outputs:
      "Structured Zod findings with Counter-Evidence questions & cleared claims",
    guarantee:
      "Open-weight Groq Free Tier (or Gemini Free / Offline Grounded fallback) at $0.00.",
  },
  {
    id: "gate",
    label: "5. Human Pause Gate",
    sublabel: "Agent 3 Adjudicator + Gate Policy",
    badge: "Mandatory Stop",
    accent: "#F59E0B",
    inputs:
      "Founder revision, factual defense debate, or legal counsel escalation",
    outputs:
      "100% adjudicated decisions; pushes back on weak/lazy excuses",
    guarantee:
      "Export & sign-off remain physically locked until every risk is resolved.",
  },
  {
    id: "lock",
    label: "6. SHA-256 Lock & Cert",
    sublabel: "Agent 4 Compiler + Web Crypto",
    badge: "Tamper-Proof",
    accent: "#10B981",
    inputs:
      "Approved copy + adjudicated findings + founder rationales + disclosures",
    outputs:
      "Canonical JSON SHA-256 receipt + Markdown/PDF Clearance Certificate",
    guarantee:
      "1-character post-approval edit immediately invalidates SHA-256 verification.",
  },
];

export function ArchitectureDiagram() {
  const [selectedId, setSelectedId] = useState<string>("gate");
  const selectedNode =
    ARCH_NODES.find((n) => n.id === selectedId) ?? ARCH_NODES[0];

  const getIcon = (id: string) => {
    switch (id) {
      case "scanner":
        return <Radar className="h-4 w-4" />;
      case "retriever":
        return <Database className="h-4 w-4" />;
      case "agents12":
        return <Cpu className="h-4 w-4" />;
      case "gate":
        return <Scale className="h-4 w-4" />;
      case "lock":
        return <Lock className="h-4 w-4" />;
      default:
        return <ShieldAlert className="h-4 w-4" />;
    }
  };

  return (
    <div className="studio-panel rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#38BDF8]">
            System Blueprint
          </span>
          <h2 className="mt-0.5 text-base font-semibold text-[#FAFAFA]">
            Interactive System Architecture Diagram
          </h2>
          <p className="text-xs text-[#8E8E98]">
            Select any pipeline stage below to inspect its contracts and
            zero-trust guarantees
          </p>
        </div>
        <span className="rounded-full border border-[#10B981]/35 bg-[#10B981]/10 px-3 py-1 font-mono text-[10px] font-medium text-[#6EE7B7]">
          4-AGENT + HUMAN GATE PIPELINE
        </span>
      </div>

      {/* Interactive SVG Flow Diagram */}
      <div className="mt-5 overflow-x-auto pb-2">
        <svg
          viewBox="0 0 1080 174"
          className="h-auto min-w-[840px] w-full"
          role="img"
          aria-label="LaunchGate System Architecture Flowchart"
        >
          <defs>
            <marker
              id="arrow-head"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#71717A" />
            </marker>
            <linearGradient id="card-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#17171E" />
              <stop offset="100%" stopColor="#0C0C10" />
            </linearGradient>
          </defs>

          {ARCH_NODES.map((node, idx) => {
            const x = 10 + idx * 178;
            const y = 24;
            const w = 156;
            const h = 116;
            const isSelected = node.id === selectedId;

            return (
              <g key={node.id}>
                {idx < ARCH_NODES.length - 1 && (
                  <line
                    x1={x + w}
                    y1={y + h / 2}
                    x2={x + 178}
                    y2={y + h / 2}
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    markerEnd="url(#arrow-head)"
                  />
                )}
                <g
                  onClick={() => setSelectedId(node.id)}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx={14}
                    fill={isSelected ? "url(#card-grad)" : "#0A0A0E"}
                    stroke={isSelected ? node.accent : "rgba(255,255,255,0.1)"}
                    strokeWidth={isSelected ? 1.8 : 1}
                  />
                  <rect
                    x={x + 12}
                    y={y + 12}
                    width={w - 24}
                    height={20}
                    rx={10}
                    fill="#121218"
                    stroke={node.accent}
                    strokeOpacity={0.4}
                  />
                  <text
                    x={x + w / 2}
                    y={y + 25}
                    textAnchor="middle"
                    fill={node.accent}
                    fontSize="9"
                    fontFamily="monospace"
                    fontWeight="600"
                  >
                    {node.badge}
                  </text>
                  <text
                    x={x + w / 2}
                    y={y + 56}
                    textAnchor="middle"
                    fill="#FAFAFA"
                    fontSize="11.5"
                    fontWeight="600"
                  >
                    {node.label}
                  </text>
                  <text
                    x={x + w / 2}
                    y={y + 76}
                    textAnchor="middle"
                    fill="#8E8E98"
                    fontSize="9.5"
                  >
                    {node.sublabel}
                  </text>
                  <text
                    x={x + w / 2}
                    y={y + 100}
                    textAnchor="middle"
                    fill={isSelected ? node.accent : "#52525B"}
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {isSelected ? "● INSPECTING" : "Click to inspect"}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Node Detail Card */}
      <motion.div
        key={selectedNode.id}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="studio-subpanel mt-2 rounded-xl p-4 text-xs"
      >
        <div className="flex items-center gap-2">
          <span style={{ color: selectedNode.accent }}>
            {getIcon(selectedNode.id)}
          </span>
          <span className="font-semibold text-[#FAFAFA]">
            {selectedNode.label}
          </span>
          <span
            className="rounded-full border px-2 py-0.5 font-mono text-[10px]"
            style={{
              borderColor: `${selectedNode.accent}66`,
              color: selectedNode.accent,
            }}
          >
            {selectedNode.badge}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E98]">
              Inputs
            </div>
            <p className="mt-1 leading-relaxed text-[#E4E4E7]">
              {selectedNode.inputs}
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E98]">
              Outputs
            </div>
            <p className="mt-1 leading-relaxed text-[#E4E4E7]">
              {selectedNode.outputs}
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#10B981]">
              Safety / Trust Guarantee
            </div>
            <p className="mt-1 leading-relaxed text-[#E4E4E7]">
              {selectedNode.guarantee}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
