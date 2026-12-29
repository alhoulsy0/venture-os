export type DepartmentId =
  | "executive"
  | "business_analysis"
  | "engineering"
  | "qa_eval"
  | "security"
  | "hr"
  | "finance"
  | "growth";

export type SeniorityLevel = "orchestrator" | "expert" | "senior" | "junior";

export type AgentHarness =
  | "Antigravity"
  | "Claude Code"
  | "Gemini CLI"
  | "Codex"
  | "Ollama Local";

export type ModelTier = "pro" | "flash" | "local";
export type AutonomyMode = "autonomous" | "supervised" | "advisory";
export type AgentStatus = "active" | "working" | "paused" | "budget_halted";

export type MissionStage =
  | "strategy"
  | "business_analysis"
  | "execution"
  | "qa_gate"
  | "secops_gate"
  | "board_approval"
  | "shipped";

export type GateStatus = "pending" | "passed" | "blocked";
export type ApprovalStatus = "pending" | "approved" | "vetoed" | "revision_requested";

export interface Department {
  id: DepartmentId;
  name: string;
  shortName: string;
  accent: string;
  mission: string;
  monthlyBudgetUsd: number;
  spentUsd: number;
  leadRole: string;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  seniority: SeniorityLevel;
  departmentId: DepartmentId;
  reportsTo: string | null;
  harness: AgentHarness;
  modelTier: ModelTier;
  autonomy: AutonomyMode;
  status: AgentStatus;
  skills: string[];
  monthlyBudgetUsd: number;
  spentUsd: number;
  heartbeatSec: number;
  completedTasks: number;
  qualityScore: number;
  currentTask: string;
}

export interface MissionArtifact {
  id: string;
  title: string;
  departmentId: DepartmentId;
  authorAgent: string;
  summary: string;
  timestamp: string;
}

export interface Mission {
  id: string;
  title: string;
  objective: string;
  priority: "P0" | "P1" | "P2";
  stage: MissionStage;
  progress: number;
  ownerDepartment: DepartmentId;
  qaGate: GateStatus;
  secOpsGate: GateStatus;
  mrrScore: number;
  faithfulnessScore: number;
  owaspFindings: number;
  tokenCostUsd: number;
  createdAt: string;
  artifacts: MissionArtifact[];
}

export interface BoardApproval {
  id: string;
  missionId: string;
  title: string;
  departmentId: DepartmentId;
  requestedBy: string;
  riskLevel: "critical" | "high" | "medium";
  summary: string;
  owaspCheck: "clear" | "needs_review";
  estimatedCostUsd: number;
  status: ApprovalStatus;
  createdAt: string;
}

export interface TelemetryEvent {
  id: string;
  timestamp: string;
  fromDept: DepartmentId;
  toDept: DepartmentId;
  agentName: string;
  type: "handoff" | "qa_gate" | "secops" | "finops" | "board" | "hr" | "ba" | "heartbeat";
  message: string;
}

export interface VentureOSState {
  companyName: string;
  companyMission: string;
  strictQualityAndSecGates: boolean;
  autoHeartbeat: boolean;
  heartbeatCount: number;
  departments: Department[];
  agents: Agent[];
  missions: Mission[];
  approvals: BoardApproval[];
  events: TelemetryEvent[];
}
