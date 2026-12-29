import { useState } from "react";
import { DollarSign, Pause, Play, UserPlus, Users } from "lucide-react";
import type {
  Agent,
  AgentHarness,
  AutonomyMode,
  Department,
  DepartmentId,
  ModelTier,
  SeniorityLevel,
} from "../engine/types";

interface Props {
  departments: Department[];
  agents: Agent[];
  onToggleAgent: (agentId: string) => void;
  onUpdateDeptBudget: (deptId: DepartmentId, budget: number) => void;
  onHireAgent: (payload: {
    name: string;
    role: string;
    seniority: SeniorityLevel;
    departmentId: DepartmentId;
    harness: AgentHarness;
    modelTier: ModelTier;
    autonomy: AutonomyMode;
    monthlyBudgetUsd: number;
    skills: string[];
  }) => void;
}

const SENIORITY_BADGE: Record<SeniorityLevel, string> = {
  orchestrator: "bg-cyan-500/20 text-cyan-200 border-cyan-400/40",
  expert: "bg-violet-500/20 text-violet-200 border-violet-400/40",
  senior: "bg-emerald-500/20 text-emerald-200 border-emerald-400/40",
  junior: "bg-amber-500/20 text-amber-200 border-amber-400/40",
};

export function WorkforceAndFinOps({
  departments,
  agents,
  onToggleAgent,
  onUpdateDeptBudget,
  onHireAgent,
}: Props) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [seniority, setSeniority] = useState<SeniorityLevel>("senior");
  const [departmentId, setDepartmentId] = useState<DepartmentId>("engineering");
  const [harness, setHarness] = useState<AgentHarness>("Antigravity");
  const [modelTier, setModelTier] = useState<ModelTier>("flash");
  const [autonomy, setAutonomy] = useState<AutonomyMode>("supervised");
  const [budget, setBudget] = useState(250);
  const [skillsText, setSkillsText] = useState("playwright-api-qa, owasp-llm-sec-review");

  const [deptFilter, setDeptFilter] = useState<DepartmentId | "all">("all");
  const [tierFilter, setTierFilter] = useState<SeniorityLevel | "all">("all");

  const filteredAgents = agents.filter(
    (ag) =>
      (deptFilter === "all" || ag.departmentId === deptFilter) &&
      (tierFilter === "all" || ag.seniority === tierFilter)
  );

  const handleHire = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) return;
    onHireAgent({
      name,
      role,
      seniority,
      departmentId,
      harness,
      modelTier,
      autonomy,
      monthlyBudgetUsd: budget,
      skills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setName("");
    setRole("");
  };

  return (
    <div className="space-y-5">
      {/* FinOps 8-Department Budget Circuit Breakers */}
      <div className="rounded-2xl border border-white/10 bg-slate-950/75 p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-amber-400" />
            Finance &amp; FinOps Department Budgets (8 Departments)
          </h2>
          <p className="text-xs text-slate-400">
            Adjust monthly caps dynamically — Junior workloads route to Local Ollama ($0) while Orchestrators &amp; Experts use Pro
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {departments.map((dept) => {
            const pct = Math.min(100, Math.round((dept.spentUsd / dept.monthlyBudgetUsd) * 100));
            return (
              <div key={dept.id} className="rounded-xl border border-white/10 bg-slate-900/70 p-3.5">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-white">{dept.shortName}</span>
                  <span className={`font-mono ${pct >= 80 ? "text-rose-400" : "text-emerald-300"}`}>
                    {pct}%
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-300 mb-2">
                  ${dept.spentUsd.toFixed(1)} / ${dept.monthlyBudgetUsd}
                </p>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mb-3">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: pct >= 80 ? "#fb7185" : dept.accent,
                    }}
                  />
                </div>
                <input
                  type="range"
                  min={200}
                  max={2500}
                  step={50}
                  value={dept.monthlyBudgetUsd}
                  onChange={(e) => onUpdateDeptBudget(dept.id, Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* HR Hire New Specialist Agent Studio */}
      <div className="rounded-2xl border border-pink-400/20 bg-slate-950/75 p-5">
        <h2 className="text-base font-semibold text-white flex items-center gap-2 mb-3">
          <UserPlus className="w-4 h-4 text-pink-400" />
          HR Talent Studio — Hire New Agent (Orchestrator / Expert / Senior / Junior)
        </h2>
        <form onSubmit={handleHire} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Codename (e.g., Nova-BA)"
            className="md:col-span-2 rounded-xl border border-white/10 bg-slate-900/90 px-3 py-2 text-xs text-white"
          />
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role title (e.g., Senior BA)"
            className="md:col-span-2 rounded-xl border border-white/10 bg-slate-900/90 px-3 py-2 text-xs text-white"
          />
          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value as DepartmentId)}
            className="md:col-span-2 rounded-xl border border-white/10 bg-slate-900/90 px-2.5 py-2 text-xs text-white"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.shortName}
              </option>
            ))}
          </select>
          <select
            value={seniority}
            onChange={(e) => setSeniority(e.target.value as SeniorityLevel)}
            className="md:col-span-2 rounded-xl border border-white/10 bg-slate-900/90 px-2.5 py-2 text-xs text-white"
          >
            <option value="orchestrator">Orchestrator Leader</option>
            <option value="expert">Expert / Principal</option>
            <option value="senior">Senior Specialist</option>
            <option value="junior">Junior Associate</option>
          </select>
          <select
            value={harness}
            onChange={(e) => setHarness(e.target.value as AgentHarness)}
            className="md:col-span-1 rounded-xl border border-white/10 bg-slate-900/90 px-2 py-2 text-xs text-white"
          >
            <option value="Antigravity">Antigravity</option>
            <option value="Claude Code">Claude Code</option>
            <option value="Gemini CLI">Gemini CLI</option>
            <option value="Codex">Codex</option>
            <option value="Ollama Local">Ollama</option>
          </select>
          <select
            value={modelTier}
            onChange={(e) => setModelTier(e.target.value as ModelTier)}
            className="md:col-span-1 rounded-xl border border-white/10 bg-slate-900/90 px-2 py-2 text-xs text-white"
          >
            <option value="pro">Pro</option>
            <option value="flash">Flash</option>
            <option value="local">Local</option>
          </select>
          <input
            type="number"
            min={50}
            max={2000}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="md:col-span-1 rounded-xl border border-white/10 bg-slate-900/90 px-2.5 py-2 text-xs text-white font-mono"
          />
          <button
            type="submit"
            className="md:col-span-1 rounded-xl bg-pink-500 hover:bg-pink-400 px-3 py-2 text-xs font-semibold text-slate-950 transition cursor-pointer"
          >
            Hire
          </button>
          <select
            value={autonomy}
            onChange={(e) => setAutonomy(e.target.value as AutonomyMode)}
            className="md:col-span-3 rounded-xl border border-white/10 bg-slate-900/90 px-3 py-2 text-xs text-white"
          >
            <option value="supervised">Autonomy: Supervised</option>
            <option value="autonomous">Autonomy: Autonomous</option>
            <option value="advisory">Autonomy: Advisory</option>
          </select>
          <input
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="Comma-separated SKILL.md packs..."
            className="md:col-span-9 rounded-xl border border-white/10 bg-slate-900/90 px-3 py-2 text-xs text-slate-300 font-mono"
          />
        </form>
      </div>

      {/* Filterable 32-Agent Roster */}
      <div className="rounded-2xl border border-white/10 bg-slate-950/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            AI Workforce Roster ({filteredAgents.length} / {agents.length} Agents)
          </h2>

          <div className="flex flex-wrap gap-2">
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value as DepartmentId | "all")}
              className="rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs text-slate-200"
            >
              <option value="all">All 8 Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.shortName}
                </option>
              ))}
            </select>

            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value as SeniorityLevel | "all")}
              className="rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs text-slate-200"
            >
              <option value="all">All Seniority Tiers</option>
              <option value="orchestrator">Orchestrator Leaders</option>
              <option value="expert">Experts / Principals</option>
              <option value="senior">Senior Specialists</option>
              <option value="junior">Junior Associates</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {filteredAgents.map((ag) => {
            const dept = departments.find((d) => d.id === ag.departmentId);
            const burnPct = Math.min(100, Math.round((ag.spentUsd / ag.monthlyBudgetUsd) * 100));
            return (
              <div
                key={ag.id}
                className="rounded-xl border border-white/10 bg-slate-900/75 p-3.5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-sm font-semibold text-white">{ag.name}</h3>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[9px] font-mono uppercase ${SENIORITY_BADGE[ag.seniority]}`}
                        >
                          {ag.seniority}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {ag.role} · <span style={{ color: dept?.accent }}>{dept?.shortName}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleAgent(ag.id)}
                      className="rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 p-1.5 text-slate-300 transition cursor-pointer"
                      title={ag.status === "paused" || ag.status === "budget_halted" ? "Resume agent" : "Pause agent"}
                    >
                      {ag.status === "paused" || ag.status === "budget_halted" ? (
                        <Play className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Pause className="w-3.5 h-3.5 text-amber-300" />
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-slate-300 mt-2 line-clamp-2">{ag.currentTask}</p>

                  <div className="mt-2.5 flex flex-wrap gap-1">
                    <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-mono text-cyan-300">
                      {ag.harness}
                    </span>
                    <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-mono text-violet-300 uppercase">
                      {ag.modelTier}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1">
                    {ag.skills.map((s) => (
                      <span
                        key={s}
                        className="rounded border border-white/10 bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-mono text-slate-400"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>
                    ${ag.spentUsd.toFixed(1)} / ${ag.monthlyBudgetUsd} ({burnPct}%)
                  </span>
                  <span className="text-emerald-300">QA {ag.qualityScore}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
