import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  BarChart3,
  Cloud,
  Activity,
  Compass,
  Gauge,
  AlertCircle,
  BookOpen,
  Terminal,
  Video,
  Check,
} from "lucide-react";
import { TextMorph } from "torph/react";
import { Button } from "../ui/button";
import { useNavigate } from "react-router";

interface RoleScenario {
  id: string;
  tabLabel: string;
  icon: React.ElementType;
  fromRole: string;
  targetRole: string;
  matchScore: number;
  timeEstimate: string;
  identifiedGaps: string[];
  existingStrengths: string[];
  sampleModules: {
    title: string;
    description: string;
    tag: string;
    duration: string;
    resourceType: "Documentation" | "Interactive Lab" | "Video Guide";
  }[];
}

const SCENARIOS: RoleScenario[] = [
  {
    id: "fe-to-ai",
    tabLabel: "Frontend -> AI Full-Stack",
    icon: Cpu,
    fromRole: "Frontend Engineer (React / TS)",
    targetRole: "Senior AI Platform Engineer",
    matchScore: 78,
    timeEstimate: "~18 hours · 2.5 weeks",
    identifiedGaps: [
      "Streaming SSR with AI SDKs",
      "Vector embeddings & pgvector",
      "Structured tool calling (Zod)",
    ],
    existingStrengths: ["React & Next.js", "TypeScript", "Tailwind CSS", "REST / GraphQL"],
    sampleModules: [
      {
        title: "Streaming Responses with AI SDKs",
        description: "Build streaming UIs using ReadableStream and server actions.",
        tag: "Core framework",
        duration: "4.5 hrs",
        resourceType: "Documentation",
      },
      {
        title: "Semantic Vector Search with pgvector",
        description: "Store embeddings and query cosine similarity in Postgres.",
        tag: "Data layer",
        duration: "6.0 hrs",
        resourceType: "Interactive Lab",
      },
      {
        title: "Tool Calling & Structured Schemas",
        description: "Run multi-step tool calls with schema validation and retries.",
        tag: "Model pipelines",
        duration: "7.5 hrs",
        resourceType: "Video Guide",
      },
    ],
  },
  {
    id: "data-to-mlops",
    tabLabel: "Data Analyst -> MLOps",
    icon: BarChart3,
    fromRole: "Data Analyst (SQL / Python)",
    targetRole: "Machine Learning Engineer",
    matchScore: 72,
    timeEstimate: "~22 hours · 3 weeks",
    identifiedGaps: [
      "Multi-stage Docker builds",
      "FastAPI model serving",
      "MLflow tracking & drift alerts",
    ],
    existingStrengths: ["SQL & modeling", "Pandas & NumPy", "Statistical testing", "BI dashboards"],
    sampleModules: [
      {
        title: "Packaging Models with Docker",
        description: "Create lean container images for PyTorch inference services.",
        tag: "Infrastructure",
        duration: "6.0 hrs",
        resourceType: "Interactive Lab",
      },
      {
        title: "Model Serving with FastAPI",
        description: "Build async prediction endpoints with Pydantic validation.",
        tag: "API services",
        duration: "7.5 hrs",
        resourceType: "Documentation",
      },
      {
        title: "Experiment Tracking with MLflow",
        description: "Log runs, register model artifacts, and monitor drift.",
        tag: "Observability",
        duration: "8.5 hrs",
        resourceType: "Video Guide",
      },
    ],
  },
  {
    id: "backend-to-cloud",
    tabLabel: "Backend -> Cloud Architect",
    icon: Cloud,
    fromRole: "Backend Engineer (Java / Node)",
    targetRole: "Cloud Platform Architect",
    matchScore: 81,
    timeEstimate: "~26 hours · 3.5 weeks",
    identifiedGaps: [
      "Terraform modules & state",
      "Kubernetes ingress & Helm",
      "Kafka event streaming",
    ],
    existingStrengths: ["Service design", "PostgreSQL", "Redis caching", "CI/CD basics"],
    sampleModules: [
      {
        title: "Modular Cloud Setup with Terraform",
        description: "Write reusable modules with remote state locking and drift checks.",
        tag: "Infrastructure",
        duration: "8.0 hrs",
        resourceType: "Interactive Lab",
      },
      {
        title: "Kubernetes Ingress & Helm Charts",
        description: "Configure routing, resource quotas, and rolling deployments.",
        tag: "Containers",
        duration: "9.5 hrs",
        resourceType: "Documentation",
      },
      {
        title: "Event Streaming with Apache Kafka",
        description: "Design partitions, consumer groups, and delivery guarantees.",
        tag: "Streaming",
        duration: "8.5 hrs",
        resourceType: "Video Guide",
      },
    ],
  },
  {
    id: "junior-to-sre",
    tabLabel: "Junior Dev -> Platform SRE",
    icon: Activity,
    fromRole: "Software Engineer",
    targetRole: "Site Reliability Engineer",
    matchScore: 68,
    timeEstimate: "~20 hours · 3 weeks",
    identifiedGaps: [
      "Prometheus & PromQL alerts",
      "OpenTelemetry tracing",
      "GitOps rollouts with ArgoCD",
    ],
    existingStrengths: ["Linux & Bash", "Git workflows", "HTTP & DNS", "Basic cloud setup"],
    sampleModules: [
      {
        title: "SLIs and SLOs with Prometheus",
        description: "Write alerting rules, PromQL queries, and golden-signal views.",
        tag: "Monitoring",
        duration: "6.5 hrs",
        resourceType: "Interactive Lab",
      },
      {
        title: "Distributed Tracing with OpenTelemetry",
        description: "Propagate trace context across services and inspect spans.",
        tag: "Observability",
        duration: "7.0 hrs",
        resourceType: "Documentation",
      },
      {
        title: "GitOps Delivery with ArgoCD",
        description: "Automate progressive rollouts and fast cluster rollbacks.",
        tag: "Delivery",
        duration: "6.5 hrs",
        resourceType: "Video Guide",
      },
    ],
  },
];

function ResourceIcon({ type }: { type: RoleScenario["sampleModules"][number]["resourceType"] }) {
  if (type === "Interactive Lab") return <Terminal className="w-3.5 h-3.5 text-[#ea580c]" />;
  if (type === "Video Guide") return <Video className="w-3.5 h-3.5 text-[#ea580c]" />;
  return <BookOpen className="w-3.5 h-3.5 text-[#ea580c]" />;
}

export default function RoleTransitionShowcase() {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string>("fe-to-ai");
  const [activeGapIndex, setActiveGapIndex] = useState<number | null>(null);
  const [completedPreviewSteps, setCompletedPreviewSteps] = useState<number[]>([]);

  const current = SCENARIOS.find((s) => s.id === selectedId) || SCENARIOS[0];

  const handleSelectScenario = (id: string) => {
    setSelectedId(id);
    setActiveGapIndex(null);
    setCompletedPreviewSteps([]);
  };

  const toggleModulePreview = (idx: number) => {
    setCompletedPreviewSteps((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const bonusPerStep = Math.round((100 - current.matchScore) / current.sampleModules.length);
  const liveScore = Math.min(
    100,
    current.matchScore +
      (completedPreviewSteps.length === current.sampleModules.length
        ? 100 - current.matchScore
        : completedPreviewSteps.length * bonusPerStep)
  );

  return (
    <div className="w-full space-y-8">
      {/* Smooth Spring Scenario Selector */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
        {SCENARIOS.map((sc) => {
          const isSelected = sc.id === selectedId;
          const Icon = sc.icon;
          return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectScenario(sc.id)}
                className={`relative isolate px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors duration-200 ${
                  isSelected
                    ? "text-white font-semibold"
                    : "text-[#57534e] hover:text-[#09090b] bg-white/85 border border-[#e7e2dc] hover:border-[#09090b]/25"
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="activeScenarioPill"
                    className="absolute inset-0 z-0 bg-[#ea580c] rounded-xl shadow-sm"
                    transition={{ type: "spring", stiffness: 360, damping: 30, mass: 0.8 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Icon className={`w-3.5 h-3.5 transition-colors ${isSelected ? "text-white" : "text-[#57534e]"}`} />
                  <span>{sc.tabLabel}</span>
                </span>
              </button>
          );
        })}
      </div>

      {/* Main Showcase Preview */}
      <div className="rounded-2xl border border-[#e7e2dc] bg-white shadow-xl p-6 sm:p-8 space-y-6">
        {/* Top Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#57534e]">
              <Compass className="w-3.5 h-3.5 text-[#ea580c]" />
              <span>Transition</span>
            </div>
            <TextMorph as="div" className="text-sm font-semibold text-[#09090b]">
              {current.fromRole}
            </TextMorph>
            <div className="flex items-center gap-1.5 text-xs text-[#ea580c] font-semibold">
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              <TextMorph as="span">{current.targetRole}</TextMorph>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-[#57534e]">
              <span className="flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-[#ea580c]" />
                <span>Role match</span>
              </span>
              {completedPreviewSteps.length > 0 && (
                <span className="text-emerald-700 font-semibold">
                  +{liveScore - current.matchScore}% from steps
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <TextMorph as="span" className="font-heading text-2xl font-bold text-[#09090b]">
                {`${liveScore}%`}
              </TextMorph>
              <span className="text-xs text-emerald-700 font-medium">
                {liveScore === 100 ? "ready" : "covered"}
              </span>
            </div>
            <div className="w-full bg-[#e7e2dc] rounded-full h-1.5 overflow-hidden">
              <motion.div
                className="bg-[#ea580c] h-1.5 rounded-full"
                animate={{ width: `${liveScore}%` }}
                transition={{ type: "spring", stiffness: 280, damping: 28 }}
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#57534e]">
              <Clock className="w-3.5 h-3.5 text-[#ea580c]" />
              <span>Estimated study time</span>
            </div>
            <TextMorph as="div" className="text-sm font-semibold text-[#09090b]">
              {current.timeEstimate}
            </TextMorph>
            <div className="text-xs text-[#57534e]">
              Click a gap or step below to explore.
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="space-y-6"
          >
            {/* Gaps vs Existing Strengths */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-orange-50/70 border border-orange-200 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#c2410c]">
                  <span className="flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Skills to learn (hover to pair)</span>
                  </span>
                  <span className="font-mono">{current.identifiedGaps.length} gaps</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {current.identifiedGaps.map((gap, idx) => {
                    const isHighlighted = activeGapIndex === idx;
                    return (
                      <button
                        key={gap}
                        type="button"
                        onMouseEnter={() => setActiveGapIndex(idx)}
                        onMouseLeave={() => setActiveGapIndex(null)}
                        onClick={() => setActiveGapIndex(isHighlighted ? null : idx)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                          isHighlighted
                            ? "bg-[#ea580c] text-white border-[#ea580c] shadow-xs -translate-y-0.5"
                            : "bg-white border-orange-200 text-[#09090b] hover:border-[#ea580c]"
                        }`}
                      >
                        {gap}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
                  <span>Recognized strengths (skipped)</span>
                  <span className="font-mono">{current.existingStrengths.length} covered</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {current.existingStrengths.map((str) => (
                    <span
                      key={str}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white border border-emerald-200 text-[#57534e] flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                      {str}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Sequenced Modules */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {current.sampleModules.map((mod, idx) => {
                const isPaired = activeGapIndex === idx;
                const isDone = completedPreviewSteps.includes(idx);

                return (
                  <button
                    key={mod.title}
                    type="button"
                    onClick={() => toggleModulePreview(idx)}
                    className={`p-4 rounded-xl border text-left flex flex-col justify-between space-y-3 transition-all duration-200 ${
                      isDone
                        ? "bg-emerald-50/60 border-emerald-300"
                        : isPaired
                          ? "bg-orange-50/70 border-[#ea580c] ring-2 ring-[#ea580c]/20 -translate-y-0.5 shadow-sm"
                          : "bg-[#faf8f6] border-[#e7e2dc] hover:border-[#09090b]/25 hover:-translate-y-0.5"
                    }`}
                  >
                    <div className="space-y-1.5 w-full">
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#57534e]">
                        <span className="flex items-center gap-1.5">
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] transition-colors ${
                              isDone
                                ? "bg-emerald-600 text-white"
                                : "bg-white border border-[#e7e2dc] text-[#09090b]"
                            }`}
                          >
                            {isDone ? <Check className="w-2.5 h-2.5" /> : idx + 1}
                          </span>
                          <span>Step 0{idx + 1}</span>
                        </span>
                        <span>{mod.duration}</span>
                      </div>
                      <h4
                        className={`font-heading text-sm font-semibold leading-snug ${
                          isDone ? "line-through text-[#57534e]" : "text-[#09090b]"
                        }`}
                      >
                        {mod.title}
                      </h4>
                      <p className="text-xs text-[#57534e] leading-relaxed">
                        {mod.description}
                      </p>
                    </div>
                    <div className="w-full pt-2 border-t border-[#e7e2dc] flex items-center justify-between text-[11px]">
                      <span className="font-medium text-[#ea580c]">{mod.tag}</span>
                      <span className="text-[#57534e] font-mono inline-flex items-center gap-1">
                        <ResourceIcon type={mod.resourceType} />
                        {mod.resourceType}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom CTA */}
        <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#e7e2dc]">
          <span className="text-xs text-[#57534e]">
            Want to see the exact gaps for your own resume?
          </span>
          <Button
            size="sm"
            onClick={() => navigate("/upload")}
            className="w-full sm:w-auto rounded-lg px-5 text-xs font-semibold bg-[#ea580c] text-white hover:bg-[#c2410c] gap-1.5 group"
          >
            Analyze my resume
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>
      </div>
    </div>
  );
}
