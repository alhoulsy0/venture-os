import { Activity, Cpu, PauseCircle, ShieldAlert, Zap } from "lucide-react";
import type { Agent, Department, DepartmentId, SeniorityLevel, TelemetryEvent } from "../engine/types";

interface Props {
  departments: Department[];
  agents: Agent[];
  events: TelemetryEvent[];
  selectedAgentId: string | null;
  onSelectAgent: (agentId: string) => void;
}

const NODE_POSITIONS: Record<DepartmentId, { x: number; y: number }> = {
  executive: { x: 520, y: 62 },
  business_analysis: { x: 145, y: 225 },
  engineering: { x: 395, y: 225 },
  qa_eval: { x: 645, y: 225 },
  security: { x: 895, y: 225 },
  hr: { x: 245, y: 405 },
  finance: { x: 520, y: 405 },
  growth: { x: 795, y: 405 },
};

const LINKS: Array<[DepartmentId, DepartmentId]> = [
  ["executive", "business_analysis"],
  ["executive", "engineering"],
  ["executive", "qa_eval"],
  ["executive", "security"],
  ["business_analysis", "engineering"],
  ["engineering", "qa_eval"],
  ["qa_eval", "security"],
  ["hr", "business_analysis"],
  ["hr", "engineering"],
  ["finance", "executive"],
  ["finance", "engineering"],
  ["finance", "growth"],
  ["security", "growth"],
  ["qa_eval", "growth"],
];

const TIER_SHORT: Record<SeniorityLevel, string> = {
  orchestrator: "ORCH",
  expert: "EXP",
  senior: "SEN",
  junior: "JUN",
};

const TIER_ORDER: SeniorityLevel[] = ["orchestrator", "expert", "senior", "junior"];

export function OrgTopologyCanvas({
  departments,
  agents,
  events,
  selectedAgentId,
  onSelectAgent,
}: Props) {
  const activeFlow = events[0];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Interactive Spatial 8-Department Topology Canvas */}
      <div className="xl:col-span-8 rounded-2xl border border-white/10 bg-slate-950/70 backdrop-blur-xl p-5 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              Live 8-Department Org Topology (32 Agents · 4 Seniority Tiers)
            </h2>
            <p className="text-xs text-slate-400">
              Every department runs an Orchestrator Leader + Expert + Senior + Junior squad — click any chip to inspect
            </p>
          </div>
          {activeFlow && (
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-200 font-mono">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
              {activeFlow.fromDept} → {activeFlow.toDept}
            </span>
          )}
        </div>

        <div className="relative w-full overflow-x-auto rounded-xl border border-white/5 bg-[#04060c] p-2">
          <svg viewBox="0 0 1040 480" className="w-full min-w-[780px] h-auto">
            <defs>
              <radialGradient id="gridGlow" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#06080f" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1040" height="480" fill="url(#gridGlow)" />

            {/* Inter-Department Links */}
            {LINKS.map(([fromId, toId]) => {
              const p1 = NODE_POSITIONS[fromId];
              const p2 = NODE_POSITIONS[toId];
              const isHot =
                activeFlow &&
                ((activeFlow.fromDept === fromId && activeFlow.toDept === toId) ||
                  (activeFlow.fromDept === toId && activeFlow.toDept === fromId));

              return (
                <line
                  key={`${fromId}-${toId}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={isHot ? "#38bdf8" : "rgba(148,163,184,0.2)"}
                  strokeWidth={isHot ? 2.5 : 1.3}
                  className={isHot ? "animate-flow" : ""}
                />
              );
            })}

            {/* 8 Department Nodes */}
            {departments.map((dept) => {
              const pos = NODE_POSITIONS[dept.id];
              const deptAgents = agents
                .filter((a) => a.departmentId === dept.id)
                .sort((a, b) => TIER_ORDER.indexOf(a.seniority) - TIER_ORDER.indexOf(b.seniority));
              const burnPct = Math.min(100, Math.round((dept.spentUsd / dept.monthlyBudgetUsd) * 100));

              return (
                <g key={dept.id} transform={`translate(${pos.x - 114}, ${pos.y - 52})`}>
                  <rect
                    width="228"
                    height="104"
                    rx="14"
                    fill="rgba(15, 23, 42, 0.94)"
                    stroke={dept.accent}
                    strokeOpacity="0.58"
                    strokeWidth="1.5"
                  />
                  <circle cx="16" cy="20" r="4.5" fill={dept.accent} />
                  <text
                    x="27"
                    y="24"
                    fill="#f8fafc"
                    fontSize="11.5"
                    fontWeight="600"
                    fontFamily="Inter, sans-serif"
                  >
                    {dept.shortName}
                  </text>
                  <text
                    x="216"
                    y="24"
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="9.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {deptAgents.length} · {burnPct}% cap
                  </text>

                  {/* Budget bar */}
                  <rect x="12" y="34" width="204" height="3.5" rx="2" fill="rgba(255,255,255,0.08)" />
                  <rect
                    x="12"
                    y="34"
                    width={Math.round((204 * burnPct) / 100)}
                    height="3.5"
                    rx="2"
                    fill={burnPct >= 80 ? "#fb7185" : dept.accent}
                  />

                  {/* 4-tier agent chips (2x2 grid inside each department card) */}
                  {deptAgents.slice(0, 4).map((ag, idx) => {
                    const col = idx % 2;
                    const row = Math.floor(idx / 2);
                    const chipX = 10 + col * 106;
                    const chipY = 44 + row * 27;
                    const isSelected = selectedAgentId === ag.id;
                    const dotColor =
                      ag.status === "budget_halted"
                        ? "#fb7185"
                        : ag.status === "paused"
                        ? "#64748b"
                        : ag.status === "working"
                        ? "#34d399"
                        : "#38bdf8";

                    return (
                      <g
                        key={ag.id}
                        transform={`translate(${chipX}, ${chipY})`}
                        onClick={() => onSelectAgent(ag.id)}
                        className="cursor-pointer"
                      >
                        <rect
                          width="101"
                          height="23"
                          rx="6"
                          fill={isSelected ? "rgba(56,189,248,0.24)" : "rgba(30,41,59,0.92)"}
                          stroke={isSelected ? "#38bdf8" : "rgba(255,255,255,0.12)"}
                          strokeWidth="1"
                        />
                        <circle cx="8" cy="11.5" r="2.7" fill={dotColor} />
                        <text
                          x="15"
                          y="14.5"
                          fill="#e2e8f0"
                          fontSize="8.3"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {TIER_SHORT[ag.seniority]}·{ag.name.split("-")[0].slice(0, 7)}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Live Inter-Department Event Bus */}
      <div className="xl:col-span-4 rounded-2xl border border-white/10 bg-slate-950/70 backdrop-blur-xl p-5 flex flex-col max-h-[580px]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            Live Agent Message Bus
          </h2>
          <span className="text-[11px] font-mono text-slate-400">{events.length} events</span>
        </div>

        <div className="space-y-2.5 overflow-y-auto pr-1 flex-1">
          {events.map((ev) => {
            const badgeStyle =
              ev.type === "secops"
                ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                : ev.type === "qa_gate"
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                : ev.type === "finops"
                ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                : ev.type === "hr"
                ? "bg-pink-500/15 text-pink-300 border-pink-500/30"
                : ev.type === "ba"
                ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                : ev.type === "board"
                ? "bg-violet-500/15 text-violet-300 border-violet-500/30"
                : "bg-cyan-500/15 text-cyan-300 border-cyan-500/30";

            return (
              <div
                key={ev.id}
                className="rounded-xl border border-white/8 bg-slate-900/70 p-3 hover:border-white/20 transition"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${badgeStyle}`}>
                    {ev.type}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">{ev.timestamp}</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{ev.message}</p>
                <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400 font-mono">
                  <Zap className="w-3 h-3 text-cyan-400" />
                  <span>{ev.agentName}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-3 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Working
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-400" /> Active
          </span>
          <span className="inline-flex items-center gap-1">
            <PauseCircle className="w-3 h-3 text-slate-400" /> Paused
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldAlert className="w-3 h-3 text-rose-400" /> Cap Halted
          </span>
        </div>
      </div>
    </div>
  );
}
