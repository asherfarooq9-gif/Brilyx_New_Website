import type { ServiceSlug } from "./services"

export type Project = {
  slug: string
  name: string
  service: ServiceSlug
  kind: string
  description: string
  detail: string
  parts: readonly string[]
  image: { src: string; width: number; height: number; alt: string }
  /** Background behind the screenshot, taken from the project's own palette. */
  ground: string
  repo?: string
}

export const projects = [
  {
    slug: "al-quran-academy",
    name: "Al Quran Academy",
    service: "website-development",
    kind: "Website",
    description: "An online Quran academy that presents its courses, teaching method and free trial.",
    detail:
      "The first screen says what is taught and how to begin. Courses, method, pricing and questions follow in the order a parent or student would ask, with WhatsApp always one tap away.",
    parts: ["Course pages", "Trial enrolment", "WhatsApp contact"],
    image: { src: "/images/projects/website-development/al-quran-academy.jpg", width: 3712, height: 1710, alt: "Al Quran Academy homepage with a pale green hero and a photo of an open Quran" },
    ground: "#bfe9d9",
  },
  {
    slug: "dynamic-enterprises",
    name: "Dynamic Enterprises",
    service: "website-development",
    kind: "Website",
    description: "One site for four business lines: interiors, supplies, corporate films and uniforms.",
    detail:
      "Four very different services share one brand here. The opening screen names all four, so each visitor can go straight to the part of the business they came for.",
    parts: ["Four service lines", "Work gallery", "Enquiry chat"],
    image: { src: "/images/projects/website-development/dynamic-enterprises.jpg", width: 3807, height: 1720, alt: "Dynamic Enterprises homepage with a green-toned living room behind the company name" },
    ground: "#c9d3c0",
  },
  {
    slug: "faisal-hayat-traders",
    name: "Faisal Hayat Traders",
    service: "website-development",
    kind: "Website",
    description: "A tyre and alloy wheel retailer with its brands and range up front.",
    detail:
      "Large product photography does the selling. Tyres and alloy wheels each get their own route, and WhatsApp connects a browsing customer to the shop.",
    parts: ["Tyre range", "Alloy wheels", "WhatsApp contact"],
    image: { src: "/images/projects/website-development/faisal-hayat-traders.jpg", width: 3777, height: 1710, alt: "Faisal Hayat Traders homepage with a close-up of a black alloy wheel and red brake caliper" },
    ground: "#e9b9b4",
  },
  {
    slug: "smartride",
    name: "SmartRide",
    service: "app-development",
    kind: "Mobile app, in development",
    description: "Medical transport for Islamabad and Rawalpindi, with patient and driver portals in one app.",
    detail:
      "Patients request a ride, describe symptoms and follow the driver on a live map. Behind the app, a triage service suggests a specialty, a matching engine finds a hospital and an admin dashboard shows it all.",
    parts: ["Flutter app", "AI triage service", "Live GPS tracking", "Admin dashboard"],
    image: { src: "/images/projects/app-development/smartride-nemt.jpg", width: 1402, height: 1122, alt: "SmartRide app welcome screen on a phone beside a summary of the project" },
    ground: "#b7dcdc",
    repo: "smartride-nemt",
  },
] as const satisfies readonly Project[]

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}

export type Build = { repo: string; name: string; service: ServiceSlug; summary: string; steps: readonly string[] }

export const GITHUB = "https://github.com/asherfarooq9-gif"

/** Open-source reference builds. Every one runs on synthetic or sample data; none is a client deployment. */
export const builds = [
  { repo: "rag-docqa-fastapi", name: "Document Q&A with citations", service: "rag-knowledge-agents", summary: "Upload PDFs, ask questions, get cited answers or a clear refusal.", steps: ["Upload", "Chunk", "Hybrid search", "Support check", "Cite"] },
  { repo: "fde-support-resolution-agent", name: "Support resolution agent", service: "ai-support-agents", summary: "Triages refund, shipping and billing tickets. Refunds need human approval.", steps: ["Ticket", "Evidence", "Policy", "Draft", "Approve"] },
  { repo: "voice-ai-agent", name: "Voice booking agent", service: "voice-ai-agents", summary: "Listens, handles interruptions and books against a calendar.", steps: ["Audio", "Pause detection", "Text", "Tools", "Speech"] },
  { repo: "multi-agent-langgraph-mcp", name: "Multi-agent workflow", service: "ai-automation", summary: "A planner, researcher, analyst, writer and reviewer with budgets and approval.", steps: ["Plan", "Research", "Write", "Review", "Approve"] },
  { repo: "ocr-document-extractor", name: "Invoice and receipt reader", service: "document-ai", summary: "Reads scans, extracts fields and flags totals that don't add up.", steps: ["Scan", "OCR", "Extract", "Validate", "Review"] },
  { repo: "text-to-sql-agent", name: "Text-to-SQL agent", service: "data-analyst-agents", summary: "Turns a question into a validated, read-only query.", steps: ["Question", "Plan", "Validate", "Run", "Result"] },
  { repo: "graph-rag-knowledge-assistant", name: "Graph RAG assistant", service: "rag-knowledge-agents", summary: "Follows links between people, services and documents to answer.", steps: ["Handbook", "Entities", "Graph walk", "Trace", "Answer"] },
  { repo: "support-ticket-triage-llm", name: "Ticket triage", service: "ai-support-agents", summary: "Classifies, prioritises and routes tickets, with a person for unclear ones.", steps: ["Ticket", "Assess", "Policy", "Queue"] },
  { repo: "structured-extraction-pipeline", name: "Structured invoice extraction", service: "document-ai", summary: "Turns invoice text into checked data with a source line for each field.", steps: ["Text", "Extract", "Reconcile", "Cite"] },
  { repo: "n8n-ai-automation-flows", name: "Lead intake flows", service: "ai-automation", summary: "Captures a lead, summarises it and prepares the internal email.", steps: ["Lead", "Validate", "Summarise", "Email"] },
  { repo: "rag-eval-harness", name: "RAG evaluation harness", service: "ai-safety-operations", summary: "Shows whether a change made a RAG system better, worse or neither.", steps: ["Questions", "Run", "Score", "Compare", "Gate"] },
  { repo: "pii-guardrails-service", name: "Personal data guardrails", service: "ai-safety-operations", summary: "Redacts identifiers before a model sees them and checks what comes back.", steps: ["Prompt", "Redact", "Generate", "Check"] },
  { repo: "llm-gateway-proxy", name: "LLM gateway", service: "ai-safety-operations", summary: "Rate limits, caching, usage tracking and a fallback provider.", steps: ["Request", "Limit", "Cache", "Route"] },
  { repo: "semantic-cache-llm", name: "Semantic cache", service: "ai-safety-operations", summary: "Reuses answers for repeated and closely similar questions.", steps: ["Prompt", "Compare", "Reuse or run"] },
  { repo: "ml-pipeline-mlflow-fastapi", name: "Scoring model pipeline", service: "forecasting-recommendations", summary: "Trains, tests, tracks and serves a risk model, then watches for drift.", steps: ["Data", "Train", "Test", "Serve", "Monitor"] },
  { repo: "time-series-forecasting-api", name: "Forecasting API", service: "forecasting-recommendations", summary: "Forecasts a series and backtests each method on past data.", steps: ["History", "Backtest", "Forecast"] },
  { repo: "recommender-system", name: "Hybrid recommender", service: "forecasting-recommendations", summary: "Combines item content with behaviour, including for new visitors.", steps: ["Events", "Similarity", "Rank", "Explain"] },
  { repo: "llm-lora-finetune", name: "LoRA fine-tuning pipeline", service: "custom-ai-models", summary: "Prepares data, trains an adapter and compares before with after.", steps: ["Examples", "Check", "Train", "Compare", "Export"] },
  { repo: "urdu-english-text-classifier", name: "Urdu and English classifier", service: "custom-ai-models", summary: "Sorts headlines in Urdu, English and Roman Urdu, and abstains when unsure.", steps: ["Text", "Normalise", "Classify", "Abstain or label"] },
  { repo: "streamlit-analytics-dashboard", name: "Model results dashboard", service: "forecasting-recommendations", summary: "Filters, ranks and compares model runs from an MLflow export.", steps: ["Import", "Filter", "Rank", "Compare"] },
] as const satisfies readonly Build[]

export function buildsFor(service: string): Build[] {
  return builds.filter((build) => build.service === service)
}
