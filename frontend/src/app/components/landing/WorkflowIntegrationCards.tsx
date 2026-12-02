import React from "react";
import { FileUp, SlidersHorizontal, Route, CheckCircle2, ArrowUpRight } from "lucide-react";

const WORKFLOW_CARDS = [
  {
    title: "Your resume",
    subtitle: "PDF, DOCX, or plain text",
    icon: FileUp,
    preview: (
      <div className="p-4 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] space-y-2.5 font-mono text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-[#e7e2dc] text-[#57534e]">
          <span>resume.pdf</span>
          <span className="text-emerald-700 font-semibold">Parsed</span>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {["React", "TypeScript", "Node.js", "PostgreSQL"].map((skill) => (
            <span
              key={skill}
              className="px-2 py-0.5 rounded-md bg-white border border-[#e7e2dc] text-[#09090b] hover:border-[#ea580c]/50 transition-colors"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    ),
    features: [
      "Extracts skills, experience depth, and tools",
      "Recognizes related frameworks automatically",
      "Works with single- or multi-column layouts",
    ],
  },
  {
    title: "The target role",
    subtitle: "Any job title and description",
    icon: SlidersHorizontal,
    preview: (
      <div className="p-4 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] space-y-2.5 font-mono text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-[#e7e2dc] text-[#57534e]">
          <span>job_description.txt</span>
          <span className="text-[#ea580c] font-semibold">Senior</span>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <span className="px-2 py-0.5 rounded-md bg-orange-50 border border-orange-200 text-[#c2410c] font-medium inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ea580c]" />
            Kubernetes
          </span>
          <span className="px-2 py-0.5 rounded-md bg-orange-50 border border-orange-200 text-[#c2410c] font-medium inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ea580c]" />
            OpenTelemetry
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white border border-[#e7e2dc] text-[#57534e]">
            REST APIs
          </span>
        </div>
      </div>
    ),
    features: [
      "Paste a listing directly or upload a file",
      "Separates mandatory skills from nice-to-haves",
      "Weights depth by role seniority",
    ],
  },
  {
    title: "Your study plan",
    subtitle: "Ordered steps with working links",
    icon: Route,
    preview: (
      <div className="p-4 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] space-y-2 font-mono text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-[#e7e2dc] text-[#57534e]">
          <span>study_plan.json</span>
          <span className="text-emerald-700 font-semibold">4 modules</span>
        </div>
        <div className="space-y-1.5 text-[11px] text-[#09090b]">
          <div className="flex items-center justify-between px-1.5 py-1 rounded-md hover:bg-white transition-colors">
            <span>1. Kubernetes Basics</span>
            <span className="text-[#57534e] inline-flex items-center gap-1">
              4.0h
              <ArrowUpRight className="w-3 h-3 text-[#ea580c]" />
            </span>
          </div>
          <div className="flex items-center justify-between px-1.5 py-1 rounded-md hover:bg-white transition-colors">
            <span>2. OpenTelemetry Labs</span>
            <span className="text-[#57534e] inline-flex items-center gap-1">
              3.5h
              <ArrowUpRight className="w-3 h-3 text-[#ea580c]" />
            </span>
          </div>
        </div>
      </div>
    ),
    features: [
      "Interactive dependency graph and checklist",
      "Direct links to official docs and video courses",
      "Export your plan to JSON anytime",
    ],
  },
];

export default function WorkflowIntegrationCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {WORKFLOW_CARDS.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="group p-6 sm:p-7 rounded-2xl border border-[#e7e2dc] bg-white shadow-sm hover:border-[#ea580c]/40 transition-colors flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-orange-50/90 border border-orange-200/70 text-[#ea580c] flex items-center justify-center group-hover:scale-105 group-hover:bg-orange-100/80 transition-transform duration-200">
                <Icon className="w-5 h-5" />
              </div>

              <div>
                <h3 className="font-heading text-lg font-semibold text-[#09090b]">
                  {card.title}
                </h3>
                <p className="text-xs text-[#57534e] mt-0.5">{card.subtitle}</p>
              </div>

              {card.preview}
            </div>

            <ul className="space-y-2 border-t border-[#e7e2dc] pt-4">
              {card.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2 text-xs text-[#57534e]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-snug">{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
