import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Clock,
  Layers,
  ChevronDown,
  ChevronUp,
  Lightbulb,
} from "lucide-react";
import { TextMorph } from "torph/react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import Navbar from "../components/Navbar";
import { useAppContext } from "../context/AppContext";

export default function Results() {
  const navigate = useNavigate();
  const { analysisData, pathwayData, jobTitle, isLoaded } = useAppContext();
  const [filterTab, setFilterTab] = useState<"all" | "missing" | "improve" | "mastered">("all");
  const [showReasoning, setShowReasoning] = useState(true);

  useEffect(() => {
    if (isLoaded && !analysisData) {
      navigate("/upload");
    }
  }, [analysisData, isLoaded, navigate]);

  if (!analysisData) {
    return null;
  }

  const skillGaps = analysisData.skill_gaps || [];
  const resumeSkills = analysisData.resume_skills || [];

  const missingGaps = skillGaps.filter((g) => g.gap_type === "missing");
  const improvementGaps = skillGaps.filter((g) => g.gap_type === "needs_improvement");
  const highPriorityGaps = skillGaps.filter((g) => g.priority === "high");

  const totalHours =
    pathwayData?.estimated_hours ||
    missingGaps.length * 4.0 + improvementGaps.length * 2.5;

  const filteredGaps = skillGaps.filter((g) => {
    if (filterTab === "missing") return g.gap_type === "missing";
    if (filterTab === "improve") return g.gap_type === "needs_improvement";
    return true;
  });

  const filterTitle =
    filterTab === "all"
      ? `All gaps (${skillGaps.length})`
      : filterTab === "missing"
        ? `Missing skills (${missingGaps.length})`
        : filterTab === "improve"
          ? `Needs upgrade (${improvementGaps.length})`
          : `Existing skills (${resumeSkills.length})`;

  const getPriorityStyle = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "high":
        return "bg-red-50 text-[#dc2626] border-red-200";
      case "medium":
        return "bg-orange-50 text-[#ea580c] border-orange-200";
      case "low":
        return "bg-[#faf8f6] text-[#57534e] border-[#e7e2dc]";
      default:
        return "bg-[#faf8f6] text-[#57534e] border-[#e7e2dc]";
    }
  };

  const getProficiencyPercentage = (level?: string) => {
    switch (level?.toLowerCase()) {
      case "beginner":
        return 33;
      case "intermediate":
        return 66;
      case "expert":
        return 100;
      default:
        return 20;
    }
  };

  return (
    <div className="min-h-screen site-warm-canvas text-[#09090b]">
      <Navbar />

      <main className="container mx-auto px-4 sm:px-6 py-8 max-w-6xl">
        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="space-y-8"
        >
          {/* Header Action Bar */}
          <div className="flex items-center justify-between gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/upload")}
              className="gap-2 text-[#57534e] hover:text-[#09090b]"
            >
              <ArrowLeft className="w-4 h-4" />
              New upload
            </Button>
            <Button
              onClick={() => navigate("/roadmap")}
              size="sm"
              className="rounded-lg px-5 font-semibold gap-2 bg-[#09090b] text-white hover:bg-[#1c1917] group"
            >
              Open study plan
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Button>
          </div>

          {/* Title Banner */}
          <div className="p-6 sm:p-9 rounded-2xl border border-[#e7e2dc] bg-white shadow-sm">
            <div className="max-w-2xl space-y-2">
              <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#09090b]">
                Skill gap breakdown
              </h1>
              <p className="text-[#57534e] text-sm sm:text-base leading-relaxed">
                Role assessment for{" "}
                <span className="font-semibold text-[#09090b]">
                  {jobTitle || "Target role"}
                </span>
                . Review what is missing and what needs deeper experience before opening your study plan.
              </p>
            </div>
          </div>

          {/* Summary Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-5 rounded-2xl border-[#e7e2dc] bg-white shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#57534e]">Total gaps</span>
                <Layers className="w-4 h-4 text-[#09090b]" />
              </div>
              <div className="font-heading text-3xl font-bold text-[#09090b]">{skillGaps.length}</div>
              <p className="text-[11px] text-[#57534e] mt-1">Topics to cover</p>
            </Card>

            <Card className="p-5 rounded-2xl border-[#e7e2dc] bg-white shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#57534e]">High priority</span>
                <AlertTriangle className="w-4 h-4 text-[#dc2626]" />
              </div>
              <div className="font-heading text-3xl font-bold text-[#dc2626]">
                {highPriorityGaps.length}
              </div>
              <p className="text-[11px] text-[#57534e] mt-1">Mandatory requirements</p>
            </Card>

            <Card className="p-5 rounded-2xl border-[#e7e2dc] bg-white shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#57534e]">To upgrade</span>
                <TrendingUp className="w-4 h-4 text-[#ea580c]" />
              </div>
              <div className="font-heading text-3xl font-bold text-[#ea580c]">
                {improvementGaps.length}
              </div>
              <p className="text-[11px] text-[#57534e] mt-1">Foundations present</p>
            </Card>

            <Card className="p-5 rounded-2xl border-[#e7e2dc] bg-white shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#57534e]">Study time</span>
                <Clock className="w-4 h-4 text-[#09090b]" />
              </div>
              <div className="font-heading text-3xl font-bold text-[#09090b]">
                {totalHours}h
              </div>
              <p className="text-[11px] text-[#57534e] mt-1">Estimated hours</p>
            </Card>
          </div>

          {/* Reasoning Card */}
          {analysisData.reasoning_trace && (
            <Card className="p-6 rounded-2xl border-[#e7e2dc] bg-white shadow-xs">
              <button
                type="button"
                className="w-full flex items-center justify-between text-left"
                onClick={() => setShowReasoning(!showReasoning)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-50 text-[#ea580c] flex items-center justify-center shrink-0">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-heading text-sm font-semibold text-[#09090b]">
                      Why these gaps were flagged
                    </h3>
                    <p className="text-xs text-[#57534e]">
                      Summary of how your resume compares to the listing
                    </p>
                  </div>
                </div>
                <span className="text-[#57534e]">
                  {showReasoning ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>

              {showReasoning && (
                <div className="mt-4 pt-4 border-t border-[#e7e2dc] text-sm text-[#57534e] leading-relaxed">
                  {analysisData.reasoning_trace}
                </div>
              )}
            </Card>
          )}

          {/* Filter Tab Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e7e2dc] pb-3">
            <TextMorph as="h2" className="font-heading text-lg font-semibold text-[#09090b]">
              {filterTitle}
            </TextMorph>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {[
                { key: "all", label: `All (${skillGaps.length})` },
                { key: "missing", label: `Missing (${missingGaps.length})` },
                { key: "improve", label: `Upgrade (${improvementGaps.length})` },
                { key: "mastered", label: `Existing (${resumeSkills.length})` },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setFilterTab(t.key as typeof filterTab)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    filterTab === t.key
                      ? "bg-[#09090b] text-white"
                      : "text-[#57534e] hover:text-[#09090b] hover:bg-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Filtered Skills List */}
          {filterTab === "mastered" ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
              {resumeSkills.map((s) => (
                <Card
                  key={s.skill}
                  className="p-4 rounded-xl border-emerald-200 bg-white flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#09090b] capitalize">{s.skill}</p>
                      <p className="text-xs text-[#57534e] capitalize">
                        {s.level} {s.years ? `· ${s.years} yrs` : ""}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-emerald-700">Covered</span>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredGaps.map((gap) => {
                const isMissing = gap.gap_type === "missing";
                const currPct = getProficiencyPercentage(gap.current);
                const targetPct = getProficiencyPercentage(gap.target || "intermediate");

                return (
                  <Card
                    key={gap.skill}
                    className="p-5 rounded-xl border-[#e7e2dc] bg-white shadow-2xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            isMissing
                              ? "bg-red-50 text-[#dc2626]"
                              : "bg-orange-50 text-[#ea580c]"
                          }`}
                        >
                          {isMissing ? (
                            <AlertTriangle className="w-4 h-4" />
                          ) : (
                            <TrendingUp className="w-4 h-4" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2.5 mb-1">
                            <h3 className="font-heading text-base font-semibold text-[#09090b] capitalize">
                              {gap.skill}
                            </h3>
                            <span
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${getPriorityStyle(gap.priority)}`}
                            >
                              {gap.priority} priority
                            </span>
                            <span className="text-[11px] text-[#57534e]">
                              {isMissing ? "Missing" : "Needs upgrade"}
                            </span>
                          </div>

                          <p className="text-xs sm:text-sm text-[#57534e] leading-relaxed">
                            {isMissing
                              ? "Required for the role and not evidenced in your resume."
                              : `Upgrade proficiency from ${gap.current} to ${gap.target}.`}
                          </p>
                        </div>
                      </div>

                      {!isMissing && gap.current && gap.target && (
                        <div className="w-full sm:w-52 pt-1 sm:pt-0">
                          <div className="flex items-center justify-between text-[11px] font-medium text-[#57534e] mb-1.5">
                            <span className="capitalize">Now: {gap.current}</span>
                            <span className="capitalize text-[#ea580c]">Target: {gap.target}</span>
                          </div>
                          <div className="relative h-1.5 w-full bg-[#f5f2ee] rounded-full overflow-hidden">
                            <div
                              className="absolute top-0 left-0 h-full bg-[#a8a29e] rounded-full"
                              style={{ width: `${currPct}%` }}
                            />
                            <div
                              className="absolute top-0 left-0 h-full bg-[#ea580c] opacity-80 rounded-full"
                              style={{ width: `${targetPct}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Bottom Call to Action */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#09090b] text-white flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <h3 className="font-heading text-xl font-bold text-white">
                Turn these gaps into an ordered study plan
              </h3>
              <p className="text-xs sm:text-sm text-white/70">
                Follow the prerequisite order with verified docs and video courses.
              </p>
            </div>
            <Button
              onClick={() => navigate("/roadmap")}
              size="lg"
              className="rounded-xl px-6 h-11 text-sm font-semibold bg-[#f97316] text-white hover:bg-[#ea580c] gap-2 shrink-0 group"
            >
              Open study plan
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
