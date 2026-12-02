import React, { useState } from "react";
import { motion } from "motion/react";
import { TextMorph } from "torph/react";

const NARRATIVE_ITEMS = [
  {
    num: "01",
    title: "Read beyond exact keywords",
    description:
      "If your resume shows production FastAPI or Node.js services, PrepGrap recognizes REST API competence instead of flagging missing exact-match keywords.",
  },
  {
    num: "02",
    title: "Follow a clear order",
    description:
      "Modules are sequenced so foundational skills like containerization come before cluster orchestration and distributed tracing.",
  },
  {
    num: "03",
    title: "Open links that work",
    description:
      "Every module links directly to verified documentation and video tutorials rather than dead placeholder URLs.",
  },
  {
    num: "04",
    title: "Track progress to readiness",
    description:
      "Check off completed modules as you go and see what remains before you start applying or interviewing.",
  },
];

export default function AcceleratorNarrative() {
  const [activeStep, setActiveStep] = useState(0);
  const [interactiveSkills, setInteractiveSkills] = useState([
    { name: "FastAPI REST services", mastered: true, weight: 20 },
    { name: "PostgreSQL schema design", mastered: true, weight: 25 },
    { name: "Docker multi-stage builds", mastered: false, weight: 20 },
    { name: "Kubernetes pod orchestration", mastered: false, weight: 20 },
    { name: "OpenTelemetry tracing", mastered: false, weight: 15 },
  ]);

  const toggleSkill = (index: number) => {
    setInteractiveSkills((prev) =>
      prev.map((s, i) => (i === index ? { ...s, mastered: !s.mastered } : s))
    );
  };

  const currentScore = interactiveSkills.reduce(
    (acc, s) => acc + (s.mastered ? s.weight : 0),
    0
  );

  const statusText =
    currentScore === 100
      ? "All target requirements covered."
      : `${100 - currentScore}% remaining across unchecked topics.`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Column: 4 Plain Steps */}
      <div className="lg:col-span-7 space-y-3">
        {NARRATIVE_ITEMS.map((item, idx) => {
          const isActive = activeStep === idx;
          return (
            <button
              key={item.num}
              type="button"
              onMouseEnter={() => setActiveStep(idx)}
              onClick={() => setActiveStep(idx)}
              className={`w-full text-left p-5 sm:p-6 rounded-2xl transition-colors border ${
                isActive
                  ? "bg-white border-[#09090b]/15 shadow-lg"
                  : "bg-white/85 border-white/60 hover:bg-white"
              }`}
            >
              <div className="flex items-start gap-4">
                <span
                  className={`font-heading text-xl font-bold tracking-tight ${
                    isActive ? "text-[#ea580c]" : "text-[#a8a29e]"
                  }`}
                >
                  {item.num}
                </span>
                <div className="space-y-1 flex-1">
                  <h3 className="font-heading text-lg font-semibold text-[#09090b]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#57534e] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right Column: Interactive Readiness Card */}
      <div className="lg:col-span-5">
        <div className="p-6 sm:p-7 rounded-2xl border border-[#e7e2dc] bg-white shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-[#e7e2dc] pb-4">
            <div>
              <h4 className="font-heading text-base font-semibold text-[#09090b]">
                Role readiness simulator
              </h4>
              <p className="text-xs text-[#57534e] mt-0.5">
                Toggle skills to see how the gap updates
              </p>
            </div>
            <div className="text-right">
              <TextMorph as="span" className="font-heading text-3xl font-bold text-[#09090b]">
                {`${currentScore}%`}
              </TextMorph>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full bg-[#f5f2ee] rounded-full h-2 overflow-hidden">
              <motion.div
                className="bg-[#ea580c] h-2 rounded-full"
                animate={{ width: `${currentScore}%` }}
                transition={{ type: "spring", stiffness: 280, damping: 28 }}
              />
            </div>
            <div className="flex justify-between text-xs text-[#57534e]">
              <span>Current match</span>
              <TextMorph as="span" className="font-medium text-[#09090b]">
                {currentScore >= 80 ? "Ready to apply" : "Target: 80%"}
              </TextMorph>
            </div>
          </div>

          {/* Interactive Skill Toggles */}
          <div className="space-y-2">
            {interactiveSkills.map((skill, i) => (
              <button
                key={skill.name}
                type="button"
                onClick={() => toggleSkill(i)}
                className={`w-full p-3 rounded-xl border text-left text-xs font-medium transition-colors flex items-center justify-between ${
                  skill.mastered
                    ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                    : "bg-[#faf8f6] border-[#e7e2dc] text-[#57534e] hover:border-[#ea580c]/50 hover:text-[#09090b]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center border text-[10px] ${
                      skill.mastered
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "border-[#a8a29e] bg-white"
                    }`}
                  >
                    {skill.mastered ? "✓" : ""}
                  </span>
                  <span className="font-medium">{skill.name}</span>
                </span>
                <span
                  className={`font-mono text-[11px] ${
                    skill.mastered ? "text-emerald-700 font-semibold" : "text-[#57534e]"
                  }`}
                >
                  {skill.mastered ? "Covered" : `+${skill.weight}%`}
                </span>
              </button>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] text-xs text-[#57534e]">
            <TextMorph as="span">{statusText}</TextMorph>
          </div>
        </div>
      </div>
    </div>
  );
}
