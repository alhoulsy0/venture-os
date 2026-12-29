import { describe, expect, it } from "vitest";
import {
  hireAgent,
  launchMission,
  resolveApproval,
  runHeartbeatTick,
  toggleAgentStatus,
  updateDepartmentBudget,
} from "../orchestrator";
import { createInitialState } from "../seed";

describe("VentureOS 8-Department / 32-Agent Orchestrator", () => {
  it("initializes all 8 startup departments with 4 seniority tiers in every department", () => {
    const state = createInitialState();
    expect(state.departments.length).toBe(8);
    expect(state.agents.length).toBe(32);

    const deptIds = new Set(state.departments.map((d) => d.id));
    expect(deptIds).toEqual(
      new Set([
        "executive",
        "business_analysis",
        "engineering",
        "qa_eval",
        "security",
        "hr",
        "finance",
        "growth",
      ])
    );

    for (const dept of state.departments) {
      const levels = new Set(
        state.agents.filter((a) => a.departmentId === dept.id).map((a) => a.seniority)
      );
      expect(levels).toEqual(new Set(["orchestrator", "expert", "senior", "junior"]));
    }
  });

  it("launches a mission from CEO and routes it into Business Analysis", () => {
    const initial = createInitialState();
    const next = launchMission(initial, {
      title: "Launch Multi-Region MCP Gateway",
      objective: "Deploy zero-trust MCP gateway with SARIF auditing.",
      priority: "P0",
    });

    expect(next.missions[0].stage).toBe("strategy");
    const ticked = runHeartbeatTick(next);
    expect(ticked.missions[0].stage).toBe("business_analysis");
    expect(ticked.missions[0].artifacts.some((a) => a.departmentId === "business_analysis")).toBe(true);
  });

  it("triggers Finance hard circuit breaker at 100% agent budget cap", () => {
    const initial = createInitialState();
    initial.agents[0].spentUsd = initial.agents[0].monthlyBudgetUsd - 0.1;

    const afterTick = runHeartbeatTick(initial);
    expect(afterTick.agents[0].status).toBe("budget_halted");
    expect(afterTick.events.some((e) => e.type === "finops")).toBe(true);
  });

  it("auto-remediates OWASP findings under strict SecOps enforcement", () => {
    const initial = createInitialState();
    initial.missions = initial.missions.filter((m) => m.id === "MSN-103");
    const afterSecTick = runHeartbeatTick(initial);
    expect(afterSecTick.missions[0].owaspFindings).toBe(0);
    expect(afterSecTick.missions[0].secOpsGate).toBe("passed");
  });

  it("resolves Board approval, hires tiered agents via HR, and updates department budgets", () => {
    let state = createInitialState();
    state = resolveApproval(state, "APR-401", "approved");
    expect(state.missions.find((m) => m.id === "MSN-101")?.stage).toBe("shipped");

    state = hireAgent(state, {
      name: "Nova-HR-Recruiter",
      role: "Senior AI Recruiter",
      seniority: "senior",
      departmentId: "hr",
      harness: "Antigravity",
      modelTier: "flash",
      autonomy: "supervised",
      monthlyBudgetUsd: 200,
      skills: ["skill-matrix-calibration"],
    });
    const hired = state.agents.find((a) => a.name === "Nova-HR-Recruiter")!;
    expect(hired.seniority).toBe("senior");

    state = toggleAgentStatus(state, hired.id);
    expect(state.agents.find((a) => a.id === hired.id)?.status).toBe("paused");

    state = updateDepartmentBudget(state, "finance", 950);
    expect(state.departments.find((d) => d.id === "finance")?.monthlyBudgetUsd).toBe(950);
  });
});
