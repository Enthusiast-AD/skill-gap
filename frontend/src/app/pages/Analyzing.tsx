import { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import {
  FileSearch,
  Target,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  RotateCcw,
  Clock,
  Layers,
  BookOpen,
} from "lucide-react";
import { BorderBeam } from "border-beam";
import { TextMorph } from "torph/react";
import { Progress } from "../components/ui/progress";
import { Button } from "../components/ui/button";
import { useAppContext } from "../context/AppContext";
import { analyzeSkills, generatePathway } from "../services/api";

export default function Analyzing() {
  const navigate = useNavigate();
  const { sessionId, jobTitle, setAnalysisData, setPathwayData, isLoaded } = useAppContext();
  const [progress, setProgress] = useState(15);
  const [currentStep, setCurrentStep] = useState(0);
  const [statusMessage, setStatusMessage] = useState("Reading uploaded files...");
  const [error, setError] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const effectRan = useRef(false);

  const steps = [
    {
      icon: FileSearch,
      title: "Reading files",
      desc: "Extracting text from your resume and job description",
    },
    {
      icon: Layers,
      title: "Extracting skills",
      desc: "Identifying tools, frameworks, and experience levels",
    },
    {
      icon: Target,
      title: "Finding gaps",
      desc: "Comparing your background against role requirements",
    },
    {
      icon: BookOpen,
      title: "Building study plan",
      desc: "Ordering modules and matching verified tutorials",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const runAnalysisPipeline = async () => {
    if (!sessionId) {
      navigate("/upload");
      return;
    }

    setError("");
    try {
      setCurrentStep(0);
      setProgress(25);
      setStatusMessage("Reading uploaded files...");
      await new Promise((r) => setTimeout(r, 500));

      setCurrentStep(1);
      setProgress(45);
      setStatusMessage("Extracting skills and experience...");

      const analysisResponse = await analyzeSkills(sessionId);
      setAnalysisData(analysisResponse);

      setCurrentStep(2);
      setProgress(75);
      setStatusMessage("Finding skill gaps and priorities...");
      await new Promise((r) => setTimeout(r, 600));

      setCurrentStep(3);
      setProgress(90);
      setStatusMessage("Building your ordered study plan...");

      const pathwayResponse = await generatePathway(sessionId);
      setPathwayData(pathwayResponse);

      setProgress(100);
      setStatusMessage("Done. Opening your results...");

      setTimeout(() => {
        navigate("/results");
      }, 600);
    } catch (err: any) {
      console.error("Analysis pipeline error:", err);
      const msg = err.response?.data?.detail || "An unexpected error occurred during analysis.";
      setError(msg);
    }
  };

  useEffect(() => {
    if (!isLoaded) return;
    if (!sessionId) {
      navigate("/upload");
      return;
    }

    if (effectRan.current) return;
    effectRan.current = true;

    runAnalysisPipeline();
  }, [sessionId, isLoaded, navigate]);

  return (
    <div className="min-h-screen site-warm-canvas text-[#09090b] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-xl">
        <BorderBeam
          colorVariant="colorful"
          theme="light"
          size="line"
          duration={5}
          active={!error}
          strength={0.95}
          borderRadius={24}
        >
          <motion.div
            initial={{ scale: 0.97, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="rounded-3xl border border-[#e7e2dc] bg-white p-6 sm:p-10 shadow-xl text-center"
          >
            <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#09090b] mb-2">
              Analyzing your profile
            </h1>
            <p className="text-sm text-[#57534e] mb-6">
              Checking requirements for{" "}
              <span className="font-semibold text-[#09090b]">
                {jobTitle || "your target role"}
              </span>
            </p>

            {error ? (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-[#dc2626] text-sm text-left mb-2 space-y-3">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold">Analysis failed</p>
                    <p className="text-xs text-[#57534e] mt-0.5 leading-relaxed">{error}</p>
                  </div>
                </div>
                <div className="flex gap-2 justify-end pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate("/upload")}
                    className="rounded-lg text-xs gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to upload
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      setError("");
                      runAnalysisPipeline();
                    }}
                    className="rounded-lg text-xs gap-1.5 bg-[#09090b] text-white hover:bg-[#1c1917]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Retry
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-8 space-y-2">
                  <div className="flex justify-between items-center text-xs font-medium text-[#57534e]">
                    <TextMorph as="span" className="truncate pr-2 text-[#09090b]">
                      {statusMessage}
                    </TextMorph>
                    <TextMorph as="span" className="font-mono text-[#ea580c] font-semibold">
                      {`${Math.round(progress)}%`}
                    </TextMorph>
                  </div>
                  <Progress value={progress} className="h-2 rounded-full" />
                  <div className="flex justify-between items-center text-[11px] text-[#57534e] pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {elapsedSeconds}s elapsed
                    </span>
                    <span>Usually finishes in 5-10 seconds</span>
                  </div>
                </div>

                <div className="space-y-3 text-left mb-6">
                  {steps.map((step, idx) => {
                    const Icon = step.icon;
                    const isPast = idx < currentStep;
                    const isCurrent = idx === currentStep;

                    return (
                      <div
                        key={step.title}
                        className={`flex items-center gap-3.5 p-3.5 rounded-xl border transition-colors ${
                          isCurrent
                            ? "border-[#ea580c]/50 bg-orange-50/70"
                            : isPast
                              ? "border-emerald-200 bg-emerald-50/50"
                              : "border-[#e7e2dc] bg-[#faf8f6] opacity-60"
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            isPast
                              ? "bg-emerald-600 text-white"
                              : isCurrent
                                ? "bg-[#ea580c] text-white"
                                : "bg-[#e7e2dc] text-[#57534e]"
                          }`}
                        >
                          {isPast ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : (
                            <Icon className="w-4 h-4" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold text-[#09090b]">
                              {step.title}
                            </p>
                            {isCurrent && (
                              <span className="text-[11px] font-medium text-[#ea580c]">
                                Working...
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#57534e] truncate">{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-[#e7e2dc] flex justify-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/upload")}
                    className="text-xs text-[#57534e] hover:text-[#09090b] rounded-lg"
                  >
                    Cancel and return to upload
                  </Button>
                </div>
              </>
            )}
          </motion.div>
        </BorderBeam>
      </div>
    </div>
  );
}
