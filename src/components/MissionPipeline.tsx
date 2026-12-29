import { useState } from "react";
import { CheckCircle2, FileCode2, Plus, Rocket, ShieldCheck, Sparkles } from "lucide-react";
import type { Mission, MissionStage } from "../engine/types";

interface Props {
  missions: Mission[];
  onLaunchMission: (payload: { title: string; objective: string; priority: "P0" | "P1" | "P2" }) => void;
}

const PRESETS = [
  {
    title: "Zero-Trust Billing & Finance Ledger API",
    objective: "BA PRD + Finance reconciliation, Dev implementation, Playwright contracts & OWASP audit.",
    priority: "P0" as const,
  },
  {
    title: "Multi-Tenant Customer Support RAG Agent",
    objective: "Hybrid BM25 + dense RAG with MRR@5 >= 0.90, PII redaction & sub-800ms P95 latency.",
    priority: "P0" as const,
  },
  {
    title: "HR AI Recruiting & Onboarding Copilot",
    objective: "Automated candidate rubric scoring, skill-matrix matching & NIST AI RMF fairness audit.",
    priority: "P1" as const,
  },
];

const STAGES: Array<{ id: MissionStage; label: string }> = [
  { id: "strategy", label: "Executive" },
  { id: "business_analysis", label: "Business Analysis" },
  { id: "execution", label: "Software Dev" },
  { id: "qa_gate", label: "Software QA" },
  { id: "secops_gate", label: "SecOps Audit" },
  { id: "board_approval", label: "Board Sign-Off" },
  { id: "shipped", label: "Shipped" },
];

export function MissionPipeline({ missions, onLaunchMission }: Props) {
  const [title, setTitle] = useState("");
  const [objective, setObjective] = useState("");
  const [priority, setPriority] = useState<"P0" | "P1" | "P2">("P0");
  const [selectedMissionId, setSelectedMissionId] = useState<string>(missions[0]?.id ?? "");

  const selectedMission = missions.find((m) => m.id === selectedMissionId) ?? missions[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !objective.trim()) return;
    onLaunchMission({ title, objective, priority });
    setTitle("");
    setObjective("");
  };

  return (
    <div className="space-y-5">
      {/* Launch New Startup Mission Bar */}
      <div className="rounded-2xl border border-cyan-500/20 bg-slate-950/75 backdrop-blur-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Rocket className="w-4 h-4 text-cyan-400" />
            Launch Cross-Department Startup Mission
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.title}
                type="button"
                onClick={() => {
                  setTitle(p.title);
                  setObjective(p.objective);
                  setPriority(p.priority);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 hover:bg-cyan-500/15 hover:border-cyan-400/30 px-2.5 py-1 text-[11px] text-slate-300 transition cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-cyan-400" />
                {p.title.slice(0, 28)}...
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Mission title (e.g., Ship Zero-Trust MCP Analytics Gateway)"
            className="md:col-span-4 rounded-xl border border-white/10 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
          <input
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            placeholder="Business goal, BA scope, QA SLA, or security compliance target..."
            className="md:col-span-5 rounded-xl border border-white/10 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as "P0" | "P1" | "P2")}
            className="md:col-span-1 rounded-xl border border-white/10 bg-slate-900/90 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
          >
            <option value="P0">P0</option>
            <option value="P1">P1</option>
            <option value="P2">P2</option>
          </select>
          <button
            type="submit"
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Dispatch CEO
          </button>
        </form>
      </div>

      {/* 7-Stage Pipeline Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-7 gap-2.5">
        {STAGES.map((stage) => {
          const items = missions.filter((m) => m.stage === stage.id);
          return (
            <div
              key={stage.id}
              className="rounded-2xl border border-white/10 bg-slate-950/60 p-3 min-h-[210px]"
            >
              <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-white/8">
                <span className="text-[11px] font-semibold text-slate-200">{stage.label}</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                  {items.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {items.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMissionId(m.id)}
                    className={`w-full text-left rounded-xl border p-2.5 transition cursor-pointer ${
                      selectedMission?.id === m.id
                        ? "border-cyan-400/60 bg-cyan-500/10"
                        : "border-white/8 bg-slate-900/75 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-mono text-cyan-300">{m.id}</span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          m.priority === "P0"
                            ? "bg-rose-500/20 text-rose-300"
                            : "bg-slate-700/60 text-slate-300"
                        }`}
                      >
                        {m.priority}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-white line-clamp-2">{m.title}</p>
                    <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                        style={{ width: `${m.progress}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>MRR {m.mrrScore.toFixed(2)}</span>
                      <span>${m.tokenCostUsd.toFixed(2)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Mission Artifact Inspector */}
      {selectedMission && (
        <div className="rounded-2xl border border-white/10 bg-slate-950/75 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-cyan-400">{selectedMission.id}</span>
                <span className="text-xs rounded-full bg-white/10 px-2.5 py-0.5 text-slate-200 capitalize">
                  {selectedMission.stage.replace("_", " ")}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white mt-1">{selectedMission.title}</h3>
              <p className="text-sm text-slate-400 mt-0.5">{selectedMission.objective}</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                QA: {selectedMission.qaGate.toUpperCase()} (MRR {selectedMission.mrrScore})
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-200">
                <ShieldCheck className="w-3.5 h-3.5" />
                SecOps: {selectedMission.secOpsGate.toUpperCase()} ({selectedMission.owaspFindings} findings)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {selectedMission.artifacts.map((art) => (
              <div key={art.id} className="rounded-xl border border-white/10 bg-slate-900/70 p-3.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1.5">
                  <span className="inline-flex items-center gap-1 text-cyan-300">
                    <FileCode2 className="w-3.5 h-3.5" />
                    {art.authorAgent}
                  </span>
                  <span>{art.timestamp}</span>
                </div>
                <p className="text-xs font-semibold text-white mb-1">{art.title}</p>
                <p className="text-xs text-slate-400 leading-relaxed">{art.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
