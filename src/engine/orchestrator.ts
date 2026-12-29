import type {
  Agent,
  AgentHarness,
  AutonomyMode,
  BoardApproval,
  DepartmentId,
  Mission,
  MissionStage,
  ModelTier,
  SeniorityLevel,
  TelemetryEvent,
  VentureOSState,
} from "./types";

const STAGE_ORDER: MissionStage[] = [
  "strategy",
  "business_analysis",
  "execution",
  "qa_gate",
  "secops_gate",
  "board_approval",
  "shipped",
];

const STAGE_DEPARTMENT: Record<MissionStage, DepartmentId> = {
  strategy: "executive",
  business_analysis: "business_analysis",
  execution: "engineering",
  qa_gate: "qa_eval",
  secops_gate: "security",
  board_approval: "executive",
  shipped: "growth",
};

const TIER_TICK_COST: Record<ModelTier, number> = {
  pro: 0.42,
  flash: 0.08,
  local: 0.0,
};

function nowLabel(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function launchMission(
  state: VentureOSState,
  input: { title: string; objective: string; priority: "P0" | "P1" | "P2" }
): VentureOSState {
  const missionId = `MSN-${105 + state.missions.length}`;
  const timestamp = nowLabel();

  const newMission: Mission = {
    id: missionId,
    title: input.title.trim(),
    objective: input.objective.trim(),
    priority: input.priority,
    stage: "strategy",
    progress: 12,
    ownerDepartment: "executive",
    qaGate: "pending",
    secOpsGate: "pending",
    mrrScore: 0.9,
    faithfulnessScore: 0.93,
    owaspFindings: 0,
    tokenCostUsd: 0.42,
    createdAt: timestamp,
    artifacts: [
      {
        id: `art-${Date.now()}`,
        title: `CEO Charter & OKR Decomposition (${missionId})`,
        departmentId: "executive",
        authorAgent: "Atlas-CEO",
        summary: `Dispatched "${input.title.trim()}" to Business Analysis Orchestrator (Clarity-BA) for PRD & ROI scoping.`,
        timestamp,
      },
    ],
  };

  const event: TelemetryEvent = {
    id: `evt-${Date.now()}`,
    timestamp,
    fromDept: "executive",
    toDept: "business_analysis",
    agentName: "Atlas-CEO",
    type: "handoff",
    message: `Launched ${missionId} (${input.priority}): "${input.title.trim()}" -> routed to Business Analysis.`,
  };

  return {
    ...state,
    missions: [newMission, ...state.missions],
    events: [event, ...state.events].slice(0, 40),
  };
}

export function runHeartbeatTick(state: VentureOSState): VentureOSState {
  const timestamp = nowLabel();
  const nextHeartbeat = state.heartbeatCount + 1;
  const newEvents: TelemetryEvent[] = [];
  const newApprovals: BoardApproval[] = [...state.approvals];

  const deptSpendDelta: Record<DepartmentId, number> = {
    executive: 0,
    business_analysis: 0,
    engineering: 0,
    qa_eval: 0,
    security: 0,
    hr: 0,
    finance: 0,
    growth: 0,
  };

  const updatedAgents: Agent[] = state.agents.map((agent) => {
    if (agent.status === "paused" || agent.status === "budget_halted") {
      return agent;
    }
    const tickCost = TIER_TICK_COST[agent.modelTier];
    const nextSpent = Number((agent.spentUsd + tickCost).toFixed(2));
    deptSpendDelta[agent.departmentId] += tickCost;

    if (nextSpent >= agent.monthlyBudgetUsd) {
      newEvents.push({
        id: `evt-fin-${nextHeartbeat}-${agent.id}`,
        timestamp,
        fromDept: "finance",
        toDept: agent.departmentId,
        agentName: "Ledger-CFO",
        type: "finops",
        message: `Circuit breaker triggered: ${agent.name} hit 100% cap ($${agent.monthlyBudgetUsd}) and auto-paused.`,
      });
      return { ...agent, spentUsd: nextSpent, status: "budget_halted" };
    }

    return {
      ...agent,
      spentUsd: nextSpent,
      completedTasks: agent.completedTasks + (agent.status === "working" ? 1 : 0),
    };
  });

  const updatedDepartments = state.departments.map((dept) => ({
    ...dept,
    spentUsd: Number((dept.spentUsd + deptSpendDelta[dept.id]).toFixed(2)),
  }));

  let advancedOne = false;
  const updatedMissions: Mission[] = state.missions.map((mission) => {
    if (advancedOne || mission.stage === "shipped" || mission.stage === "board_approval") {
      return mission;
    }

    const currentIdx = STAGE_ORDER.indexOf(mission.stage);
    const nextStage = STAGE_ORDER[Math.min(currentIdx + 1, STAGE_ORDER.length - 1)];

    if (mission.stage === "secops_gate" && state.strictQualityAndSecGates && mission.owaspFindings > 0) {
      advancedOne = true;
      newEvents.push({
        id: `evt-sec-fix-${nextHeartbeat}`,
        timestamp,
        fromDept: "security",
        toDept: "engineering",
        agentName: "Cipher-RedTeam",
        type: "secops",
        message: `Auto-remediated ${mission.owaspFindings} OWASP/MCP finding(s) on ${mission.id}; SARIF clean.`,
      });
      return {
        ...mission,
        owaspFindings: 0,
        secOpsGate: "passed",
        progress: Math.min(86, mission.progress + 8),
        tokenCostUsd: Number((mission.tokenCostUsd + 0.5).toFixed(2)),
        artifacts: [
          ...mission.artifacts,
          {
            id: `art-sec-${nextHeartbeat}`,
            title: `MCP Shield & OWASP Auto-Remediation (${mission.id})`,
            departmentId: "security",
            authorAgent: "Cipher-RedTeam",
            summary: "Patched unconstrained tool schema and verified 0 Critical/High SARIF findings.",
            timestamp,
          },
        ],
      };
    }

    advancedOne = true;
    const nextDept = STAGE_DEPARTMENT[nextStage];
    const qaGate =
      nextStage === "secops_gate" || nextStage === "board_approval" || nextStage === "shipped"
        ? "passed"
        : mission.qaGate;
    const secOpsGate =
      nextStage === "board_approval" || nextStage === "shipped" ? "passed" : mission.secOpsGate;

    const progressByStage: Record<MissionStage, number> = {
      strategy: 15,
      business_analysis: 30,
      execution: 52,
      qa_gate: 70,
      secops_gate: 84,
      board_approval: 94,
      shipped: 100,
    };

    const artifactByStage: Partial<Record<MissionStage, { title: string; agent: string; summary: string }>> = {
      business_analysis: {
        title: `PRD, Gherkin BDD Specs & ROI Model (${mission.id})`,
        agent: "Clarity-BA",
        summary: "Authored stakeholder requirements, acceptance criteria, and Finance ROI sign-off.",
      },
      execution: {
        title: `Implementation PR & Architecture Spec (${mission.id})`,
        agent: "Orion-VPE",
        summary: "Delivered modular TypeScript/Python services via Senior & Junior Dev worktrees.",
      },
      qa_gate: {
        title: `Playwright + RAG Eval Quality Report (${mission.id})`,
        agent: "Prism-QALead",
        summary: `Deterministic test suite green; MRR@5=${mission.mrrScore.toFixed(2)}, Faithfulness=${mission.faithfulnessScore.toFixed(2)}.`,
      },
      secops_gate: {
        title: `OWASP LLM & MCP Shield SARIF Scan (${mission.id})`,
        agent: "Aegis-CISO",
        summary: "Verified zero prompt-injection vectors, zero secret leaks, NIST AI RMF compliant.",
      },
      board_approval: {
        title: `Executive Release Brief (${mission.id})`,
        agent: "Vega-CoS",
        summary: "BA, Dev, QA, SecOps & Finance gates GREEN. Ready for Founder 1-click sign-off.",
      },
    };

    const newArtifact = artifactByStage[nextStage];

    if (nextStage === "board_approval") {
      const alreadyPending = newApprovals.some(
        (a) => a.missionId === mission.id && a.status === "pending"
      );
      if (!alreadyPending) {
        newApprovals.unshift({
          id: `APR-${400 + newApprovals.length + 1}`,
          missionId: mission.id,
          title: `Approve Production Launch: ${mission.title}`,
          departmentId: "executive",
          requestedBy: "Atlas-CEO",
          riskLevel: mission.priority === "P0" ? "high" : "medium",
          summary: `BA PRD + QA Gate (MRR@5 ${mission.mrrScore.toFixed(2)}) + SecOps (0 findings) PASSED. Ready to ship.`,
          owaspCheck: "clear",
          estimatedCostUsd: Number((mission.tokenCostUsd * 0.2).toFixed(2)),
          status: "pending",
          createdAt: timestamp,
        });
      }
    }

    newEvents.push({
      id: `evt-hb-${nextHeartbeat}`,
      timestamp,
      fromDept: mission.ownerDepartment,
      toDept: nextDept,
      agentName: newArtifact?.agent ?? "Vega-CoS",
      type:
        nextStage === "business_analysis"
          ? "ba"
          : nextStage === "qa_gate"
          ? "qa_gate"
          : nextStage === "secops_gate"
          ? "secops"
          : "handoff",
      message: `${mission.id} advanced: ${mission.stage} -> ${nextStage} (${progressByStage[nextStage]}%).`,
    });

    return {
      ...mission,
      stage: nextStage,
      progress: progressByStage[nextStage],
      ownerDepartment: nextDept,
      qaGate,
      secOpsGate,
      tokenCostUsd: Number((mission.tokenCostUsd + 0.65).toFixed(2)),
      artifacts: newArtifact
        ? [
            ...mission.artifacts,
            {
              id: `art-${nextHeartbeat}`,
              title: newArtifact.title,
              departmentId: nextDept,
              authorAgent: newArtifact.agent,
              summary: newArtifact.summary,
              timestamp,
            },
          ]
        : mission.artifacts,
    };
  });

  if (newEvents.length === 0) {
    newEvents.push({
      id: `evt-idle-${nextHeartbeat}`,
      timestamp,
      fromDept: "executive",
      toDept: "finance",
      agentName: "Vega-CoS",
      type: "heartbeat",
      message: `Heartbeat #${nextHeartbeat}: All 8 departments nominal; awaiting Board approvals or new missions.`,
    });
  }

  return {
    ...state,
    heartbeatCount: nextHeartbeat,
    departments: updatedDepartments,
    agents: updatedAgents,
    missions: updatedMissions,
    approvals: newApprovals,
    events: [...newEvents, ...state.events].slice(0, 40),
  };
}

export function resolveApproval(
  state: VentureOSState,
  approvalId: string,
  decision: "approved" | "vetoed" | "revision_requested"
): VentureOSState {
  const timestamp = nowLabel();
  const target = state.approvals.find((a) => a.id === approvalId);
  if (!target || target.status !== "pending") return state;

  const updatedApprovals = state.approvals.map((a) =>
    a.id === approvalId ? { ...a, status: decision } : a
  );

  const updatedMissions = state.missions.map((m) => {
    if (m.id !== target.missionId) return m;
    if (decision === "approved") {
      return { ...m, stage: "shipped" as MissionStage, progress: 100, ownerDepartment: "growth" as DepartmentId };
    }
    if (decision === "revision_requested") {
      return { ...m, stage: "execution" as MissionStage, progress: 50, ownerDepartment: "engineering" as DepartmentId };
    }
    return { ...m, secOpsGate: "blocked" as const };
  });

  const label =
    decision === "approved"
      ? "APPROVED & SHIPPED"
      : decision === "revision_requested"
      ? "SENT BACK FOR REVISION"
      : "VETOED BY BOARD";

  const event: TelemetryEvent = {
    id: `evt-board-${Date.now()}`,
    timestamp,
    fromDept: "executive",
    toDept: target.departmentId,
    agentName: "Founder (Board)",
    type: "board",
    message: `${target.id} (${target.missionId}): ${label} — ${target.title}`,
  };

  return {
    ...state,
    approvals: updatedApprovals,
    missions: updatedMissions,
    events: [event, ...state.events].slice(0, 40),
  };
}

export function hireAgent(
  state: VentureOSState,
  input: {
    name: string;
    role: string;
    seniority: SeniorityLevel;
    departmentId: DepartmentId;
    harness: AgentHarness;
    modelTier: ModelTier;
    autonomy: AutonomyMode;
    monthlyBudgetUsd: number;
    skills: string[];
  }
): VentureOSState {
  const timestamp = nowLabel();
  const deptOrch = state.agents.find(
    (a) => a.departmentId === input.departmentId && a.seniority === "orchestrator"
  );
  const newAgent: Agent = {
    id: `ag-${Date.now()}`,
    name: input.name.trim(),
    role: input.role.trim(),
    seniority: input.seniority,
    departmentId: input.departmentId,
    reportsTo: input.seniority === "orchestrator" ? "ag-exec-orch" : (deptOrch?.id ?? "ag-exec-orch"),
    harness: input.harness,
    modelTier: input.modelTier,
    autonomy: input.autonomy,
    status: "active",
    skills: input.skills.length > 0 ? input.skills : ["general-ops"],
    monthlyBudgetUsd: Math.max(50, input.monthlyBudgetUsd),
    spentUsd: 0,
    heartbeatSec: 30,
    completedTasks: 0,
    qualityScore: 100,
    currentTask: "Onboarded via HR & awaiting Orchestrator task routing",
  };

  const event: TelemetryEvent = {
    id: `evt-hire-${Date.now()}`,
    timestamp,
    fromDept: "hr",
    toDept: input.departmentId,
    agentName: "Harmony-CPO (HR)",
    type: "hr",
    message: `Hired [${newAgent.seniority.toUpperCase()}] ${newAgent.name} (${newAgent.role}) into ${input.departmentId} via ${newAgent.harness}.`,
  };

  return {
    ...state,
    agents: [...state.agents, newAgent],
    events: [event, ...state.events].slice(0, 40),
  };
}

export function toggleAgentStatus(state: VentureOSState, agentId: string): VentureOSState {
  return {
    ...state,
    agents: state.agents.map((agent) => {
      if (agent.id !== agentId) return agent;
      if (agent.status === "paused" || agent.status === "budget_halted") {
        return {
          ...agent,
          status: "active",
          monthlyBudgetUsd:
            agent.spentUsd >= agent.monthlyBudgetUsd
              ? Math.ceil(agent.spentUsd + 100)
              : agent.monthlyBudgetUsd,
        };
      }
      return { ...agent, status: "paused" };
    }),
  };
}

export function updateDepartmentBudget(
  state: VentureOSState,
  deptId: DepartmentId,
  newBudgetUsd: number
): VentureOSState {
  return {
    ...state,
    departments: state.departments.map((d) =>
      d.id === deptId ? { ...d, monthlyBudgetUsd: Math.max(100, newBudgetUsd) } : d
    ),
  };
}
