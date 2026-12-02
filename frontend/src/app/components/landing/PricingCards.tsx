import React, { useState } from "react";
import { motion } from "motion/react";
import { Check, ArrowRight } from "lucide-react";
import { BorderBeam } from "border-beam";
import { TextMorph } from "torph/react";
import { Button } from "../ui/button";
import { useNavigate } from "react-router";

type PlanId = "free" | "pro" | "teams";

export default function PricingCards() {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("pro");
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  const plans: {
    id: PlanId;
    name: string;
    desc: string;
    price: string;
    unit: string;
    features: string[];
  }[] = [
    {
      id: "free",
      name: "Free",
      desc: "Run a full skill gap analysis and study plan for a single role.",
      price: "$0",
      unit: "/ forever",
      features: [
        "Resume vs. job description gap breakdown",
        "Missing vs. upgrade skill tiers",
        "Interactive dependency graph and checklist",
        "Verified documentation and video links",
      ],
    },
    {
      id: "pro",
      name: "Pro",
      desc: "For engineers targeting multiple roles and tracking progress over time.",
      price: billing === "annual" ? "$15" : "$19",
      unit: "/ month",
      features: [
        "Unlimited resume and role analyses",
        "Saved roadmap history across sessions",
        "Compare multiple target roles side by side",
        "JSON export and instant session deletion",
      ],
    },
    {
      id: "teams",
      name: "Teams",
      desc: "Tailored onboarding roadmaps for engineering cohorts and hiring teams.",
      price: "Custom",
      unit: "/ team",
      features: [
        "Batch candidate and new-hire skill mapping",
        "Role templates aligned to your internal stack",
        "Shared cohort progress tracking",
        "Dedicated onboarding support",
      ],
    },
  ];

  return (
    <div className="space-y-8">
      {/* Smooth Billing Toggle */}
      <div className="flex items-center justify-start">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-[#e7e2dc] shadow-2xs">
          {(["monthly", "annual"] as const).map((cycle) => {
            const isActive = billing === cycle;
            return (
              <button
                key={cycle}
                type="button"
                onClick={() => setBilling(cycle)}
                className={`relative isolate px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  isActive ? "text-white font-semibold" : "text-[#57534e] hover:text-[#09090b]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="billingTogglePill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 z-0 bg-[#ea580c] rounded-lg"
                  />
                )}
                <span className="relative z-10">{cycle === "annual" ? "Annual (save 20%)" : "Monthly"}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan) => {
          const isSelected = selectedPlan === plan.id;

          return (
            <BorderBeam
              key={plan.id}
              colorVariant="colorful"
              theme="light"
              size="line"
              duration={6}
              active={isSelected}
              strength={0.95}
              borderRadius={16}
              className="h-full"
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => setSelectedPlan(plan.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedPlan(plan.id);
                  }
                }}
                className={`h-full p-7 rounded-2xl border bg-white flex flex-col justify-between space-y-6 text-left transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "border-[#ea580c]/45 shadow-xl -translate-y-1"
                    : "border-[#e7e2dc] shadow-sm hover:border-[#09090b]/25 hover:-translate-y-0.5"
                }`}
              >
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-heading text-xl font-bold text-[#09090b]">
                        {plan.name}
                      </h3>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-200 ${
                          isSelected
                            ? "bg-[#ea580c] border-[#ea580c] text-white scale-100"
                            : "border-[#d6d3d1] bg-[#faf8f6] text-transparent scale-90"
                        }`}
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    </div>
                    <p className="text-xs text-[#57534e] mt-1">{plan.desc}</p>
                  </div>

                  <div className="flex items-baseline gap-1 pt-2">
                    <TextMorph as="span" className="font-heading text-4xl font-bold text-[#09090b]">
                      {plan.price}
                    </TextMorph>
                    <span className="text-xs text-[#57534e]">{plan.unit}</span>
                  </div>

                  <ul className="space-y-2.5 pt-4 border-t border-[#e7e2dc] text-xs text-[#57534e]">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className={`flex items-center gap-2 ${
                          isSelected ? "text-[#09090b] font-medium" : ""
                        }`}
                      >
                        <Check
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? "text-[#ea580c]" : "text-emerald-600"
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  variant={isSelected ? "default" : "outline"}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate("/upload");
                  }}
                  className={`w-full h-11 rounded-xl text-xs font-semibold gap-1.5 transition-colors ${
                    isSelected
                      ? "bg-[#ea580c] text-white hover:bg-[#c2410c] hover:text-white"
                      : "border-[#e7e2dc] bg-white text-[#09090b] hover:bg-[#f5f2ee] hover:text-[#09090b]"
                  }`}
                >
                  Analyze my resume
                  {isSelected && <ArrowRight className="w-3.5 h-3.5" />}
                </Button>
              </div>
            </BorderBeam>
          );
        })}
      </div>
    </div>
  );
}
