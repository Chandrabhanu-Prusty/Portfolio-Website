import { skillSchema } from "@/types/content";

// Repository implementation evidence, not a proficiency or contribution claim.
const records = [
  ["Frontend Development", "React|TypeScript|Vite", "jarvis", "JARVIS-Final", "app/frontend/package.json", "A responsive interface for a Windows voice assistant."],
  ["Backend Development", "Node.js|Express|PostgreSQL", "electrolyte", "Invictus-Hackathon", "pcb-inventory-backend/package.json", "APIs, validation and transactional inventory workflows."],
  ["Artificial Intelligence and Machine Learning", "RAG|LlamaIndex|Ollama|FAISS", "trustdocs", "TrustDocs", "backend/package.json", "Document understanding with retrieval and source citations."],
  ["Databases", "Supabase|PostgreSQL", "seva-sahyog", "Seva-Sahyog-Education-Platform", "README.md", "Relational records, access policies and education workflows."],
  ["Cloud and Developer Tools", "GitHub Actions|Python|pytest", "devops-python-ci-pipeline", "devops-python-ci-pipeline", ".github/workflows/python-ci.yml", "Automated dependency setup, tests and application checks."],
  ["Mobile Development", "Dart|Flutter|Provider", "bachat-karo", "Bachat-Karo", "pubspec.yaml", "Mobile expense management with structured import workflows."],
  ["Data Engineering", "PostgreSQL|Python|Apache Airflow|Parquet", "sportspulse", "DE-mini-project", "README.md", "Validated ingestion, analytical models and a relational warehouse."],
] as const;
export const skillEvidence = records.map(([title, tech, projectId, repo, path, description], index) => ({
  ...skillSchema.parse({ id: `arsenal-${index}`, title, technologies: tech.split("|"), projectIds: projectId === "devops-python-ci-pipeline" ? [] : [projectId], public: true,
    evidence: { status: "verified-public", source: `https://github.com/Chandrabhanu-Prusty/${repo}/blob/main/${path}`, note: "Public files inspected 2026-12-04. Technologies describe repository implementation; individual contribution and proficiency are not inferred." } }),
  description, projectId, repositoryUrl: `https://github.com/Chandrabhanu-Prusty/${repo}`,
  projectTitle: ["Project JARVIS", "Electrolyte Solutions", "TrustDocs", "Seva Sahyog", "DevOps Python CI Pipeline", "Bachat Karo", "SportsPulse"][index],
  corroboration: `https://github.com/Chandrabhanu-Prusty/${repo}/blob/main/${index === 6 ? "SportsPulse/sql/schema.sql" : "README.md"}`,
}));
export const skills = skillEvidence.map(({id,title,technologies,projectIds,public:published,evidence}) => ({id,title,technologies,projectIds,public:published,evidence}));
