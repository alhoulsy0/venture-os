import { Check, RotateCcw, Shield, ShieldCheck, X } from "lucide-react";
import type { BoardApproval, Mission } from "../engine/types";

interface Props {
  approvals: BoardApproval[];
  missions: Mission[];
  strictGates: boolean;
  onToggleStrictGates: () => void;
  onResolveApproval: (id: string, decision: "approved" | "vetoed" | "revision_requested") => void;
}

export function GovernanceAndGates({
  approvals,
  missions,
  strictGates,
  onToggleStrictGates,
  onResolveApproval,
}: Props) {
  const pendingApprovals = approvals.filter((a) => a.status === "pending");
  const resolvedApprovals = approvals.filter((a) => a.status !== "pending");

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Board HITL Approval Deck */}
      <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-slate-950/75 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">Board Governance &amp; HITL Approval Deck</h2>
            <p className="text-xs text-slate-400">
              High-risk production promotions, external actions &amp; MCP tool registrations pause for Founder sign-off
            </p>
          </div>
          <span className="rounded-full bg-violet-500/20 border border-violet-400/30 px-3 py-1 text-xs font-mono text-violet-200">
            {pendingApprovals.length} pending
          </span>
        </div>

        {pendingApprovals.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-slate-400">
            All Board approvals cleared. Run Heartbeat ticks or launch a new mission to queue deliverables.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingApprovals.map((apr) => (
              <div
                key={apr.id}
                className="rounded-xl border border-violet-400/25 bg-slate-900/80 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-violet-300">{apr.id}</span>
                    <span className="text-xs font-mono text-cyan-300">{apr.missionId}</span>
                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full ${
                        apr.riskLevel === "critical"
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {apr.riskLevel} risk
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    Requested by {apr.requestedBy} · Est ${apr.estimatedCostUsd.toFixed(2)}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-white">{apr.title}</h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{apr.summary}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-300">
                    <ShieldCheck className="w-4 h-4" />
                    OWASP &amp; MCP Shield: {apr.owaspCheck.toUpperCase()}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onResolveApproval(apr.id, "approved")}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-slate-950 transition cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve &amp; Ship
                    </button>
                    <button
                      type="button"
                      onClick={() => onResolveApproval(apr.id, "revision_requested")}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-1.5 text-xs font-medium text-amber-200 transition cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Revise
                    </button>
                    <button
                      type="button"
                      onClick={() => onResolveApproval(apr.id, "vetoed")}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 text-xs font-medium text-rose-200 transition cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Veto
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {resolvedApprovals.length > 0 && (
          <div className="pt-2 border-t border-white/10">
            <h3 className="text-xs font-mono uppercase text-slate-400 mb-2">Recent Board Decisions</h3>
            <div className="space-y-1.5">
              {resolvedApprovals.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between text-xs rounded-lg bg-slate-900/50 px-3 py-2"
                >
                  <span className="text-slate-300 truncate">{r.title}</span>
                  <span className="font-mono uppercase text-[10px] text-cyan-300">{r.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Built-in QA Eval & OWASP Security Release Gate Console */}
      <div className="xl:col-span-5 rounded-2xl border border-white/10 bg-slate-950/75 p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-rose-400" />
              QA Eval &amp; OWASP SecOps Gates
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Native quality &amp; security enforcement absent in generic task-tracker orchestrators
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleStrictGates}
            className={`rounded-full px-3 py-1 text-xs font-mono border transition cursor-pointer ${
              strictGates
                ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-300"
                : "bg-slate-800 border-white/15 text-slate-400"
            }`}
          >
            Strict Mode: {strictGates ? "ON" : "OFF"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3.5">
            <p className="text-[11px] font-mono text-slate-400">RAG MRR@5 Threshold</p>
            <p className="text-xl font-bold text-emerald-400 mt-1">≥ 0.90</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Ragas / Hybrid RRF Gate</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3.5">
            <p className="text-[11px] font-mono text-slate-400">OWASP LLM / MCP</p>
            <p className="text-xl font-bold text-rose-400 mt-1">0 High</p>
            <p className="text-[11px] text-slate-400 mt-0.5">SARIF 2.1.0 + NIST RMF</p>
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-mono uppercase text-slate-400">Live Mission Gate Scorecard</h3>
          {missions.map((m) => (
            <div key={m.id} className="rounded-xl border border-white/8 bg-slate-900/65 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-white truncate">{m.title}</span>
                <span className="font-mono text-cyan-300">{m.id}</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] font-mono">
                <div className="rounded-lg bg-slate-950/80 px-2 py-1 text-emerald-300">
                  MRR {m.mrrScore.toFixed(2)}
                </div>
                <div className="rounded-lg bg-slate-950/80 px-2 py-1 text-sky-300">
                  Faith {m.faithfulnessScore.toFixed(2)}
                </div>
                <div
                  className={`rounded-lg bg-slate-950/80 px-2 py-1 ${
                    m.owaspFindings === 0 ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  OWASP: {m.owaspFindings}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
