import { BookOpen, Cloud, Cpu, Layers, ShieldCheck, Terminal, Users } from "lucide-react";

export function UsageGuide() {
  const steps = [
    {
      num: "01",
      icon: Cpu,
      title: "Inspect the 8-Department Org Topology",
      desc: "Open Command Topology to view all 8 startup departments (Executive, Business Analysis, Software Dev, Software QA, SecOps, HR, Finance, Growth). Every department runs a 4-tier hierarchy: Orchestrator Leader → Expert → Senior → Junior. Click any agent chip to inspect its harness, skills, spend, or pause/resume it.",
    },
    {
      num: "02",
      icon: Layers,
      title: "Launch a Startup Mission (CEO → BA → Dev → QA → SecOps)",
      desc: "Go to Mission Pipeline, pick a preset or enter your own startup OKR, and click Dispatch CEO. Press Pulse Heartbeat (or enable Auto-Run) to watch the mission flow from Executive → Business Analysis (PRD/BDD) → Software Dev → Software QA (MRR@5 & Playwright) → SecOps (OWASP & MCP Shield) → Board Sign-Off.",
    },
    {
      num: "03",
      icon: ShieldCheck,
      title: "Govern High-Risk Releases at the Board Deck (HITL)",
      desc: "Open Board & SecOps Gates to review production rollouts and sensitive MCP tool permissions. Toggle Strict Mode ON to ensure SecOps automatically blocks and remediates OWASP LLM findings before any mission can reach production.",
    },
    {
      num: "04",
      icon: Users,
      title: "Scale Workforce via HR & Control Burn via Finance",
      desc: "In Workforce & FinOps, filter your 32 agents by Department or Seniority (Orchestrator / Expert / Senior / Junior), hire new specialists with custom SKILL.md packs, and slide department monthly caps. Junior associates run on Local Ollama ($0) to cut monthly token burn by 60%+.",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-cyan-400/25 bg-slate-950/80 p-6">
        <div className="flex items-center gap-2.5 mb-2">
          <BookOpen className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-bold text-white">VentureOS — Founder Operating Guide</h2>
        </div>
        <p className="text-sm text-slate-300 max-w-3xl">
          VentureOS is your visual control plane for operating a multi-department AI startup workforce.
          All edits (hired agents, mission approvals, budgets) persist automatically in your browser,
          and you can export your entire organization anytime using the <strong>Blueprint</strong> button.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.num} className="rounded-xl border border-white/10 bg-slate-900/70 p-4">
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="rounded-lg bg-cyan-500/15 border border-cyan-400/30 px-2 py-0.5 text-xs font-mono text-cyan-300">
                    {s.num}
                  </span>
                  <Icon className="w-4 h-4 text-indigo-300" />
                  <h3 className="text-sm font-semibold text-white">{s.title}</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Google Cloud Run Deployment Guide */}
      <div className="rounded-2xl border border-emerald-400/20 bg-slate-950/80 p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Cloud className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold text-white">
            Deploy Online on Google Cloud Run (1 Command)
          </h2>
        </div>
        <p className="text-xs text-slate-300">
          VentureOS ships with a production multi-stage <code className="text-cyan-300">Dockerfile</code>,{" "}
          <code className="text-cyan-300">nginx.conf</code>, and <code className="text-cyan-300">deploy-gcp.ps1</code>{" "}
          ready for your Google Cloud Console project:
        </p>
        <div className="rounded-xl border border-white/10 bg-[#04060c] p-4 font-mono text-xs text-emerald-300 space-y-1.5 overflow-x-auto">
          <div className="flex items-center gap-2 text-slate-400 mb-1">
            <Terminal className="w-3.5 h-3.5" /> PowerShell / Terminal
          </div>
          <p>gcloud auth login</p>
          <p>gcloud config set project YOUR_GCP_PROJECT_ID</p>
          <p>gcloud run deploy venture-os --source . --region northamerica-northeast1 --allow-unauthenticated</p>
        </div>
      </div>
    </div>
  );
}
