import React from "react";
import { Lock, EyeOff, Trash2, CheckCircle2 } from "lucide-react";

const SECURITY_PILLARS = [
  {
    title: "Scoped session access",
    tagline: "Every scan is locked to your account or signed guest token",
    icon: Lock,
    points: [
      "User roadmaps require authenticated bearer tokens",
      "Guest uploads use short-lived signed session tokens",
      "Strict file size and document type checks on upload",
    ],
  },
  {
    title: "Private by default",
    tagline: "Your resume and job descriptions stay yours",
    icon: EyeOff,
    points: [
      "No public sharing or indexing of uploaded resumes",
      "No account required to run a single gap analysis",
      "Untrusted document inputs are isolated from system prompts",
    ],
  },
  {
    title: "Export or delete anytime",
    tagline: "Take your study plan with you or wipe it cleanly",
    icon: Trash2,
    points: [
      "Download your full ordered study plan as JSON",
      "Delete any saved session and its modules in one click",
      "Progress checkboxes stay stored locally in your browser",
    ],
  },
];

export default function SecurityCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {SECURITY_PILLARS.map((col) => {
        const Icon = col.icon;
        return (
          <div
            key={col.title}
            className="p-6 sm:p-7 rounded-2xl border border-[#e7e2dc] bg-white shadow-sm flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] flex items-center justify-center text-[#ea580c]">
                <Icon className="w-5 h-5" />
              </div>

              <div>
                <h3 className="font-heading text-lg font-semibold text-[#09090b]">
                  {col.title}
                </h3>
                <p className="text-xs text-[#57534e] mt-1 leading-relaxed">
                  {col.tagline}
                </p>
              </div>
            </div>

            <ul className="space-y-2 border-t border-[#e7e2dc] pt-4">
              {col.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2 text-xs text-[#57534e]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-snug">{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
