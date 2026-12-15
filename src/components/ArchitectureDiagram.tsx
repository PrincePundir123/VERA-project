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
    inputs: "Founder GTM copy or public staging URL + target markets (EU/FR/UK/US)",
    outputs: "Sanitized text + DOM signals (<input checked>, missing privacy link, timers)",
    guarantee: "Blocks localhost, RFC1918 private IPs, metadata endpoints, and >1.5MB payloads.",
  },
  {
    id: "scanner",
    label: "2. Deterministic Pre-Flight",
    sublabel: "Zero-Token Rule Engine",
    badge: "0 Tokens",
    accent: "#F43F5E",
    inputs: "Clean copy + DOM signals",
    outputs: "High-confidence DeterministicSignals mapped to exact verbatim sentences",
    guarantee: "Catches pre-checked boxes, fake countdowns, greenwashing & ROI traps in <5ms.",
  },
  {
    id: "retriever",
    label: "3. BM25 Legal Retriever",
    sublabel: "35 Statutes · 18 Cases",
    badge: "Deterministic",
    accent: "#38BDF8",
    inputs: "Copy tokens + pre-flight signal boosts + selected target markets",
    outputs: "Top jurisdiction-filtered statutory articles & enforcement precedents",
    guarantee: "Eliminates citation hallucination; every finding cites real corpus IDs.",
  },
  {
    id: "agents12",
    label: "4. Agents 1 & 2",
    sublabel: "Claim Extractor + Red-Teamer",
    badge: "Groq Free Tier",
    accent: "#F43F5E",
    inputs: "Copy + signals + retrieved articles & enforcement cases",
    outputs: "Structured Zod findings with Counter-Evidence questions & cleared claims",
    guarantee: "Llama 3.1 8B + 3.3 70B (or Gemini Free / Offline Grounded fallback) at $0.00.",
  },
  {
    id: "gate",
    label: "5. Human Pause Gate",
    sublabel: "Agent 3 Adjudicator + Gate Policy",
    badge: "Mandatory Stop",
    accent: "#F59E0B",
    inputs: "Founder revision, factual defense debate, or legal counsel escalation",
    outputs: "100% adjudicated decisions; pushes back on weak/lazy excuses",
    guarantee: "Export & sign-off remain physically locked until every risk is resolved.",
  },
  {
    id: "lock",
    label: "6. SHA-256 Lock & Cert",
    sublabel: "Agent 4 Compiler + Web Crypto",
    badge: "Tamper-Proof",
    accent: "#10B981",
    inputs: "Approved copy + adjudicated findings + founder rationales + disclosures",
    outputs: "Canonical JSON SHA-256 receipt + Markdown/PDF Clearance Certificate",
    guarantee: "1-character post-approval edit immediately invalidates SHA-256 verification.",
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
    <div className="studio-panel rounded-xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] pb-3">
        <div>
          <h2 className="text-sm font-semibold text-[#FAFAFA]">
            Interactive System Architecture Diagram
          </h2>
          <p className="text-xs text-[#A1A1AA]">
            Click any stage below to inspect its inputs, outputs, and safety
            guarantees
          </p>
        </div>
        <span className="rounded border border-[#10B981]/40 bg-[#10B981]/10 px-2 py-0.5 font-mono text-[10px] text-[#10B981]">
          4-AGENT + HUMAN GATE PIPELINE
        </span>
      </div>

      {/* Interactive SVG Flow Diagram */}
      <div className="mt-4 overflow-x-auto pb-2">
        <svg
          viewBox="0 0 1080 170"
          className="h-auto min-w-[820px] w-full"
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
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#52525B" />
            </marker>
          </defs>

          {ARCH_NODES.map((node, idx) => {
            const x = 10 + idx * 178;
            const y = 24;
            const w = 156;
            const h = 112;
            const isSelected = node.id === selectedId;

            return (
              <g key={node.id}>
                {idx < ARCH_NODES.length - 1 && (
                  <line
                    x1={x + w}
                    y1={y + h / 2}
                    x2={x + 178}
                    y2={y + h / 2}
                    stroke="#52525B"
                    strokeWidth="1.75"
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
                    rx={10}
                    fill={isSelected ? "#18181D" : "#0C0C0F"}
                    stroke={isSelected ? node.accent : "#27272A"}
                    strokeWidth={isSelected ? 2 : 1.25}
                  />
                  <rect
                    x={x + 10}
                    y={y + 10}
                    width={w - 20}
                    height={18}
                    rx={4}
                    fill="#111114"
                    stroke={node.accent}
                    strokeOpacity={0.45}
                  />
                  <text
                    x={x + w / 2}
                    y={y + 22}
                    textAnchor="middle"
                    fill={node.accent}
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight="600"
                  >
                    {node.badge}
                  </text>
                  <text
                    x={x + w / 2}
                    y={y + 52}
                    textAnchor="middle"
                    fill="#FAFAFA"
                    fontSize="11.5"
                    fontWeight="600"
                  >
                    {node.label}
                  </text>
                  <text
                    x={x + w / 2}
                    y={y + 72}
                    textAnchor="middle"
                    fill="#A1A1AA"
                    fontSize="9.5"
                  >
                    {node.sublabel}
                  </text>
                  <text
                    x={x + w / 2}
                    y={y + 96}
                    textAnchor="middle"
                    fill={isSelected ? node.accent : "#71717A"}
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
        className="mt-2 rounded-lg border border-[#27272A] bg-[#09090B] p-4 text-xs"
      >
        <div className="flex items-center gap-2">
          <span style={{ color: selectedNode.accent }}>
            {getIcon(selectedNode.id)}
          </span>
          <span className="font-semibold text-[#FAFAFA]">
            {selectedNode.label}
          </span>
          <span
            className="rounded border px-1.5 py-0.5 font-mono text-[10px]"
            style={{
              borderColor: `${selectedNode.accent}66`,
              color: selectedNode.accent,
            }}
          >
            {selectedNode.badge}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <div className="font-mono text-[10px] uppercase text-[#A1A1AA]">
              Inputs
            </div>
            <p className="mt-1 text-[#E4E4E7]">{selectedNode.inputs}</p>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-[#A1A1AA]">
              Outputs
            </div>
            <p className="mt-1 text-[#E4E4E7]">{selectedNode.outputs}</p>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-[#10B981]">
              Safety / Trust Guarantee
            </div>
            <p className="mt-1 text-[#E4E4E7]">{selectedNode.guarantee}</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
