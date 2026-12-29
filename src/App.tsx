import { useEffect, useState } from "react";
import {
  Activity,
  BookOpen,
  Bot,
  Cpu,
  Download,
  HeartPulse,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { GovernanceAndGates } from "./components/GovernanceAndGates";
import { MissionPipeline } from "./components/MissionPipeline";
import { OrgTopologyCanvas } from "./components/OrgTopologyCanvas";
import { UsageGuide } from "./components/UsageGuide";
import { WorkforceAndFinOps } from "./components/WorkforceAndFinOps";
import {
  hireAgent,
  launchMission,
  resolveApproval,
  runHeartbeatTick,
  toggleAgentStatus,
  updateDepartmentBudget,
} from "./engine/orchestrator";
import { createInitialState } from "./engine/seed";
import type { VentureOSState } from "./engine/types";

type TabId = "topology" | "missions" | "governance" | "workforce" | "guide";
const STORAGE_KEY = "venture-os-state-v2";

function loadSavedState(): VentureOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as VentureOSState;
    }
  } catch {
    // Fallback to initial seed state
  }
  return createInitialState();
}

export default function App() {
  const [state, setState] = useState<VentureOSState>(() => loadSavedState());
  const [activeTab, setActiveTab] = useState<TabId>("topology");
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>("ag-exec-orch");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    if (!state.autoHeartbeat) return;
    const timer = window.setInterval(() => {
      setState((prev) => runHeartbeatTick(prev));
    }, 3500);
    return () => window.clearInterval(timer);
  }, [state.autoHeartbeat]);

  const totalBudget = state.departments.reduce((acc, d) => acc + d.monthlyBudgetUsd, 0);
  const totalSpent = state.departments.reduce((acc, d) => acc + d.spentUsd, 0);
  const pendingApprovals = state.approvals.filter((a) => a.status === "pending").length;
  const activeAgentsCount = state.agents.filter(
    (a) => a.status === "active" || a.status === "working"
  ).length;
  const shippedCount = state.missions.filter((m) => m.stage === "shipped").length;
  const selectedAgent = state.agents.find((a) => a.id === selectedAgentId) ?? null;

  const exportBlueprint = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "venture-os-8dept-blueprint.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col">
      {/* Top Executive Command Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#06080f]/85 backdrop-blur-xl">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Cpu className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white">VentureOS</h1>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-mono text-cyan-300">
                  {state.companyName} · 8 Depts
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">{state.companyMission}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setState((prev) => runHeartbeatTick(prev))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition cursor-pointer"
            >
              <HeartPulse className="w-3.5 h-3.5" />
              Pulse Heartbeat #{state.heartbeatCount}
            </button>
            <button
              type="button"
              onClick={() =>
                setState((prev) => ({ ...prev, autoHeartbeat: !prev.autoHeartbeat }))
              }
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                state.autoHeartbeat
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                  : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {state.autoHeartbeat ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              Auto-Run: {state.autoHeartbeat ? "LIVE" : "OFF"}
            </button>
            <button
              type="button"
              onClick={exportBlueprint}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2 text-xs text-slate-300 transition cursor-pointer"
              title="Export 8-Department Company Blueprint JSON"
            >
              <Download className="w-3.5 h-3.5" />
              Blueprint
            </button>
            <button
              type="button"
              onClick={() => setState(createInitialState())}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-2.5 py-2 text-xs text-slate-400 hover:text-white transition cursor-pointer"
              title="Reset simulation state"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1480px] w-full mx-auto px-4 sm:px-6 py-5 space-y-5 flex-1">
        {/* Executive KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <p className="text-[11px] font-mono text-slate-400">Active Workforce</p>
            <p className="text-2xl font-bold text-white mt-1">
              {activeAgentsCount}
              <span className="text-sm font-normal text-slate-400"> / {state.agents.length}</span>
            </p>
            <p className="text-[11px] text-cyan-300 mt-0.5">8 Depts · 4 Seniority Tiers</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <p className="text-[11px] font-mono text-slate-400">Missions Shipped</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {shippedCount}
              <span className="text-sm font-normal text-slate-400"> / {state.missions.length}</span>
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">BA → Dev → QA → SecOps</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <p className="text-[11px] font-mono text-slate-400">Board Queue (HITL)</p>
            <p className="text-2xl font-bold text-violet-400 mt-1">{pendingApprovals}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Awaiting Founder Sign-Off</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <p className="text-[11px] font-mono text-slate-400">Monthly FinOps Burn</p>
            <p className="text-2xl font-bold text-amber-300 mt-1">${totalSpent.toFixed(0)}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              of ${totalBudget} Cap ({Math.round((totalSpent / totalBudget) * 100)}%)
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 col-span-2 lg:col-span-1">
            <p className="text-[11px] font-mono text-slate-400">QA &amp; SecOps Shield</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {state.strictQualityAndSecGates ? "ENFORCED" : "ADVISORY"}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">OWASP LLM + RAG MRR Gate</p>
          </div>
        </section>

        {/* Navigation Dock */}
        <nav className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {(
            [
              { id: "topology", label: "Command Topology", icon: Activity },
              { id: "missions", label: "Mission Pipeline", icon: Layers },
              {
                id: "governance",
                label: `Board & SecOps Gates${pendingApprovals > 0 ? ` (${pendingApprovals})` : ""}`,
                icon: ShieldCheck,
              },
              { id: "workforce", label: "Workforce, HR & Finance", icon: Users },
              { id: "guide", label: "How to Use & Cloud Deploy", icon: BookOpen },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-white text-slate-950 shadow-lg"
                    : "border border-white/10 bg-slate-900/60 text-slate-300 hover:bg-slate-800/80"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Active View */}
        {activeTab === "topology" && (
          <div className="space-y-4">
            <OrgTopologyCanvas
              departments={state.departments}
              agents={state.agents}
              events={state.events}
              selectedAgentId={selectedAgentId}
              onSelectAgent={(id) => setSelectedAgentId(id)}
            />

            {selectedAgent && (
              <div className="rounded-2xl border border-cyan-400/25 bg-slate-950/80 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-cyan-300" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-white">{selectedAgent.name}</h3>
                      <span className="rounded-full bg-indigo-500/20 border border-indigo-400/40 px-2 py-0.5 text-[10px] font-mono uppercase text-indigo-200">
                        {selectedAgent.seniority}
                      </span>
                      <span className="text-xs text-slate-400">{selectedAgent.role}</span>
                      <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] font-mono text-cyan-300">
                        {selectedAgent.harness} · {selectedAgent.modelTier.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">{selectedAgent.currentTask}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {selectedAgent.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded border border-white/10 bg-slate-900 px-1.5 py-0.5 text-[10px] font-mono text-slate-400"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="text-slate-400">
                    Spend: <strong className="text-white">${selectedAgent.spentUsd.toFixed(1)}</strong> / $
                    {selectedAgent.monthlyBudgetUsd}
                  </span>
                  <button
                    type="button"
                    onClick={() => setState((prev) => toggleAgentStatus(prev, selectedAgent.id))}
                    className="rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 px-3 py-1.5 text-xs text-white cursor-pointer"
                  >
                    {selectedAgent.status === "paused" || selectedAgent.status === "budget_halted"
                      ? "Resume Agent"
                      : "Pause Agent"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "missions" && (
          <MissionPipeline
            missions={state.missions}
            onLaunchMission={(payload) => setState((prev) => launchMission(prev, payload))}
          />
        )}

        {activeTab === "governance" && (
          <GovernanceAndGates
            approvals={state.approvals}
            missions={state.missions}
            strictGates={state.strictQualityAndSecGates}
            onToggleStrictGates={() =>
              setState((prev) => ({
                ...prev,
                strictQualityAndSecGates: !prev.strictQualityAndSecGates,
              }))
            }
            onResolveApproval={(id, decision) =>
              setState((prev) => resolveApproval(prev, id, decision))
            }
          />
        )}

        {activeTab === "workforce" && (
          <WorkforceAndFinOps
            departments={state.departments}
            agents={state.agents}
            onToggleAgent={(id) => setState((prev) => toggleAgentStatus(prev, id))}
            onUpdateDeptBudget={(deptId, budget) =>
              setState((prev) => updateDepartmentBudget(prev, deptId, budget))
            }
            onHireAgent={(payload) => setState((prev) => hireAgent(prev, payload))}
          />
        )}

        {activeTab === "guide" && <UsageGuide />}
      </main>
    </div>
  );
}
