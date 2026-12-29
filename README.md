# VentureOS — 8-Department Autonomous Startup Operating System

[![CI](https://github.com/alhoulsy0/venture-os/actions/workflows/ci.yml/badge.svg)](https://github.com/alhoulsy0/venture-os/actions/workflows/ci.yml)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Google Cloud Run](https://img.shields.io/badge/Google%20Cloud-Cloud%20Run-4285F4?logo=googlecloud&logoColor=white)](https://cloud.google.com/run)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

An enhanced, next-generation **Multi-Department AI Startup Control Plane & Spatial Command Center** uniting **8 autonomous company departments** and **32 specialized AI agents** structured into a real **4-tier seniority hierarchy (`Orchestrator Leader -> Expert -> Senior -> Junior`)** inside every department — complete with native **Business Analysis**, **Software QA & RAG Evals**, **OWASP LLM & MCP SecOps Shield**, **HR Talent Studio**, **Finance FinOps Circuit Breakers**, **Board HITL Governance**, and a built-in **Interactive Usage Guide**.

---

## 8 Departments × 4 Seniority Tiers (32 Specialized Agents)

| Department | Orchestrator Leader | Expert / Principal | Senior Specialist | Junior Associate (`Local Ollama $0`) |
| :--- | :--- | :--- | :--- | :--- |
| **Executive & Strategy** | `Atlas-CEO` | `Helios-Strategy` | `Vega-CoS` | `Echo-Brief` |
| **Business Analysis** | `Clarity-BA` | `Lumen-Domain` | `Spec-BA` | `Draft-BA` |
| **Software Development** | `Orion-VPE` | `Tensor-Principal` | `Forge-Senior` | `Spark-JuniorDev` |
| **Software QA & AI Evals** | `Prism-QALead` | `Metric-EvalExpert` | `Vector-SDET` | `Check-JuniorQA` |
| **SecOps & Governance** | `Aegis-CISO` | `Cipher-RedTeam` | `Sentinel-AppSec` | `Scan-JuniorSec` |
| **HR & Talent** | `Harmony-CPO` | `Talent-Architect` | `Onboard-SeniorHR` | `Pulse-JuniorHR` |
| **Finance & FinOps** | `Ledger-CFO` | `Quant-FinExpert` | `Route-FinOps` | `Book-JuniorFin` |
| **Growth & GTM** | `Spark-GrowthLead` | `Beacon-DevRel` | `Pulse-Marketing` | `Draft-JuniorGTM` |

---

## Architecture

```mermaid
flowchart TB
    EXEC[Executive: Atlas-CEO] --> BA[Business Analysis: Clarity-BA]
    BA --> DEV[Software Dev: Orion-VPE]
    DEV --> QA[Software QA & Evals: Prism-QALead]
    QA --> SEC[SecOps Shield: Aegis-CISO]
    SEC --> BOARD{Board HITL Approval}
    BOARD -->|Approved| GTM[Growth & GTM: Spark-GrowthLead]
    HR[HR & Talent: Harmony-CPO] -.->|Hiring & SKILL.md Calibration| DEV
    FIN[Finance & FinOps: Ledger-CFO] -.->|Budget Circuit Breakers| EXEC
```

---

## Quick Start (Local)

```bash
git clone https://github.com/alhoulsy0/venture-os.git
cd venture-os
npm install
npm run dev
```

## Deploy Online on Google Cloud Run (1 Command)

```powershell
gcloud auth login
.\deploy-gcp.ps1 -ProjectId YOUR_GCP_PROJECT_ID -Region northamerica-northeast1
```

Or deploy automatically to **GitHub Pages** via `.github/workflows/deploy-pages.yml`.

## Testing & Verification

```bash
npm run typecheck
npm test
npm run build
```

## License

Licensed under the [MIT License](LICENSE).
