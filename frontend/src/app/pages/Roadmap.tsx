import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router";
import LearningPath from "../components/LearningPath";
import Navbar from "../components/Navbar";
import {
  ArrowLeft,
  Clock,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Search,
  Share2,
  Download,
  Trophy,
  Play,
  Check,
} from "lucide-react";
import { TextMorph } from "torph/react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Progress } from "../components/ui/progress";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";
import { useAppContext } from "../context/AppContext";
import confetti from "canvas-confetti";
import { getResolvedResource } from "../services/resourceService";

export default function Roadmap() {
  const navigate = useNavigate();
  const { pathwayData, jobTitle, completedModules, toggleModuleCompletion, isLoaded } = useAppContext();
  const [selectedOrder, setSelectedOrder] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [copiedLink, setCopiedLink] = useState(false);
  const detailRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  useEffect(() => {
    if (isLoaded && !pathwayData) {
      navigate("/");
    }
  }, [pathwayData, navigate, isLoaded]);

  if (!pathwayData) return null;

  const modules = pathwayData.modules;
  const totalHours = pathwayData.estimated_hours || modules.reduce((sum, m) => sum + m.duration_hours, 0);

  const completedCount = modules.filter((m) => completedModules.includes(m.order)).length;
  const progressPercent = modules.length > 0 ? Math.round((completedCount / modules.length) * 100) : 0;

  const handleSelectModule = (order: number) => {
    setSelectedOrder(order);
    const element = detailRefs.current[order];
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const handleToggleComplete = (order: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const nowDone = toggleModuleCompletion(order);
    if (nowDone && completedCount + 1 === modules.length) {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  const handleCopyShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(pathwayData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", url);
    downloadAnchor.setAttribute(
      "download",
      `study-plan-${jobTitle ? jobTitle.toLowerCase().replace(/\s+/g, "-") : "roadmap"}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
  };

  const filteredModules = modules.filter((mod) => {
    const matchesSearch =
      mod.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mod.skill.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (mod.description && mod.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesDiff =
      difficultyFilter === "all" || mod.difficulty.toLowerCase() === difficultyFilter.toLowerCase();

    return matchesSearch && matchesDiff;
  });

  const getDifficultyStyle = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case "beginner":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "intermediate":
        return "bg-orange-50 text-[#ea580c] border-orange-200";
      case "advanced":
        return "bg-[#09090b] text-white border-[#09090b]";
      default:
        return "bg-[#faf8f6] text-[#57534e] border-[#e7e2dc]";
    }
  };

  return (
    <div className="min-h-screen site-warm-canvas text-[#09090b]">
      <Navbar />

      <main className="container mx-auto px-4 sm:px-6 py-8 max-w-7xl">
        {/* Top Action Bar */}
        <div className="flex items-center justify-between mb-6 gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/results")}
            className="gap-2 text-[#57534e] hover:text-[#09090b]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to skill gaps
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyShare}
              className="gap-1.5 rounded-lg text-xs border-[#e7e2dc] bg-white"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              <TextMorph as="span">{copiedLink ? "Link copied" : "Share link"}</TextMorph>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportJSON}
              className="gap-1.5 rounded-lg text-xs border-[#e7e2dc] bg-white"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </Button>
          </div>
        </div>

        {/* Title & Progress Header */}
        <div className="mb-8 p-6 sm:p-8 rounded-2xl bg-white border border-[#e7e2dc] shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#09090b]">
                {jobTitle ? `${jobTitle} study plan` : "Your study plan"}
              </h1>
              <p className="text-[#57534e] text-sm sm:text-base max-w-2xl">
                Ordered modules built to close your missing skills with verified documentation and video tutorials.
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap gap-3">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] flex-1 sm:flex-initial">
                <BookOpen className="w-4 h-4 text-[#09090b]" />
                <div>
                  <div className="font-heading text-xl font-bold text-[#09090b]">{modules.length}</div>
                  <div className="text-[11px] text-[#57534e]">Modules</div>
                </div>
              </div>

              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] flex-1 sm:flex-initial">
                <Clock className="w-4 h-4 text-[#ea580c]" />
                <div>
                  <div className="font-heading text-xl font-bold text-[#09090b]">{totalHours}h</div>
                  <div className="text-[11px] text-[#57534e]">Study time</div>
                </div>
              </div>

              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] flex-1 sm:flex-initial">
                <Trophy className="w-4 h-4 text-emerald-600" />
                <div>
                  <TextMorph as="div" className="font-heading text-xl font-bold text-[#09090b]">
                    {`${progressPercent}%`}
                  </TextMorph>
                  <div className="text-[11px] text-[#57534e]">Completed</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#e7e2dc]">
            <div className="flex items-center justify-between text-xs text-[#57534e] mb-2">
              <span>Overall progress</span>
              <TextMorph as="span" className="font-semibold text-[#09090b]">
                {`${completedCount} of ${modules.length} completed`}
              </TextMorph>
            </div>
            <Progress value={progressPercent} className="h-2 rounded-full" />
          </div>
        </div>

        {/* Section 1: Dependency Graph */}
        <section className="mb-12">
          <div className="mb-4">
            <h2 className="font-heading text-xl font-bold tracking-tight text-[#09090b]">
              Module order
            </h2>
            <p className="text-xs text-[#57534e] mt-0.5">
              Drag or zoom to inspect dependencies, or click any step to jump to its resources.
            </p>
          </div>

          <LearningPath
            pathwayData={{ modules }}
            selectedOrder={selectedOrder}
            onSelectModule={handleSelectModule}
          />
        </section>

        {/* Section 2: Modules Breakdown */}
        <section className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-[#09090b]">
                Study modules
              </h2>
              <p className="text-sm text-[#57534e]">
                Open a module to view its overview, prerequisites, and verified study links.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#57534e]" />
                <Input
                  placeholder="Search modules or skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 text-xs rounded-lg bg-white border-[#e7e2dc]"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#f5f2ee] rounded-lg border border-[#e7e2dc] text-xs">
                {["all", "beginner", "intermediate", "advanced"].map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setDifficultyFilter(diff)}
                    className={`px-3 py-1 rounded-md capitalize font-medium transition-colors ${
                      difficultyFilter === diff
                        ? "bg-white text-[#09090b] shadow-2xs"
                        : "text-[#57534e] hover:text-[#09090b]"
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredModules.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border border-dashed border-[#e7e2dc] bg-white">
              <p className="text-[#57534e] text-sm">No modules match your search or filter.</p>
            </div>
          ) : (
            <Accordion
              type="single"
              collapsible
              value={selectedOrder ? selectedOrder.toString() : undefined}
              onValueChange={(val) => setSelectedOrder(val ? parseInt(val, 10) : null)}
              className="space-y-3"
            >
              {filteredModules.map((module) => {
                const isCompleted = completedModules.includes(module.order);
                const isSelected = selectedOrder === module.order;
                const resolved = getResolvedResource(module.skill, module.title, module.resource_url);
                const safeYtId =
                  resolved.youtubeId && /^[A-Za-z0-9_-]{11}$/.test(resolved.youtubeId)
                    ? resolved.youtubeId
                    : null;

                return (
                  <div
                    key={module.order}
                    ref={(el) => {
                      detailRefs.current[module.order] = el;
                    }}
                  >
                    <AccordionItem
                      value={module.order.toString()}
                      className={`rounded-2xl border transition-colors overflow-hidden bg-white ${
                        isCompleted
                          ? "border-emerald-300 bg-emerald-50/30"
                          : isSelected
                            ? "border-[#ea580c] ring-1 ring-[#ea580c]/30"
                            : "border-[#e7e2dc] hover:border-[#09090b]/25"
                      }`}
                    >
                      <AccordionTrigger className="hover:no-underline px-5 py-4 group">
                        <div className="flex items-center gap-4 text-left flex-1 min-w-0">
                          <button
                            type="button"
                            onClick={(e) => handleToggleComplete(module.order, e)}
                            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                            title={isCompleted ? "Mark incomplete" : "Mark completed"}
                          >
                            {isCompleted ? (
                              <div className="w-9 h-9 rounded-lg bg-emerald-100 border border-emerald-200 flex items-center justify-center">
                                <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                              </div>
                            ) : (
                              <div className="w-9 h-9 rounded-lg bg-[#faf8f6] border border-[#e7e2dc] flex items-center justify-center">
                                <span className="font-heading font-bold text-sm text-[#09090b]">
                                  {module.order}
                                </span>
                              </div>
                            )}
                          </button>

                          <div className="flex-1 min-w-0 pr-2">
                            <h3
                              className={`font-heading font-semibold text-base sm:text-lg mb-1 truncate ${
                                isCompleted ? "line-through text-[#57534e]" : "text-[#09090b]"
                              }`}
                            >
                              {module.title}
                            </h3>

                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-medium text-[#09090b]">{module.skill}</span>
                              <span className="text-[#a8a29e]">·</span>
                              <span
                                className={`text-[11px] capitalize font-medium px-2 py-0.5 rounded-md border ${getDifficultyStyle(
                                  module.difficulty
                                )}`}
                              >
                                {module.difficulty}
                              </span>
                              <span className="text-[#57534e] flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {module.duration_hours}h
                              </span>
                              <span className="text-[#57534e] capitalize">
                                · {module.type}
                              </span>
                            </div>
                          </div>
                        </div>
                      </AccordionTrigger>

                      <AccordionContent className="px-6 pb-6 pt-3 border-t border-[#e7e2dc]">
                        <div className="space-y-4 sm:pl-13">
                          <div>
                            <h4 className="text-xs font-semibold text-[#57534e] mb-1">
                              Overview
                            </h4>
                            <p className="text-sm leading-relaxed text-[#09090b]">
                              {module.description}
                            </p>
                          </div>

                          {module.rationale && (
                            <div className="p-3.5 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] text-xs">
                              <span className="font-semibold text-[#09090b] block mb-1">
                                Why this comes here
                              </span>
                              <p className="text-[#57534e] leading-relaxed">
                                {module.rationale}
                              </p>
                            </div>
                          )}

                          {module.prerequisite && (
                            <div className="flex items-center gap-2 text-xs font-medium text-[#ea580c]">
                              <span>Prerequisite:</span>
                              <button
                                onClick={() => handleSelectModule(module.prerequisite!)}
                                className="underline hover:text-[#c2410c]"
                              >
                                Step {module.prerequisite}
                              </button>
                            </div>
                          )}

                          <div className="pt-2 space-y-3">
                            <h4 className="text-xs font-semibold text-[#57534e] flex items-center gap-1.5">
                              <Play className="w-3.5 h-3.5 text-[#ea580c]" />
                              Study resources
                            </h4>

                            {safeYtId ? (
                              <div className="space-y-3 max-w-3xl">
                                <div className="rounded-xl overflow-hidden border border-[#e7e2dc] bg-black aspect-video relative">
                                  <iframe
                                    src={`https://www.youtube.com/embed/${safeYtId}`}
                                    title={module.title}
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    sandbox="allow-scripts allow-same-origin allow-presentation"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    className="absolute inset-0 w-full h-full"
                                  />
                                </div>

                                <div className="p-3 rounded-xl bg-[#faf8f6] border border-[#e7e2dc] flex flex-wrap items-center justify-between gap-2.5 text-xs">
                                  <div className="text-[#57534e]">
                                    Source: <span className="font-semibold text-[#09090b]">{resolved.sourceName}</span>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <Button asChild variant="outline" size="sm" className="h-8 rounded-lg gap-1.5 text-xs border-[#e7e2dc] bg-white">
                                      <a href={resolved.primaryUrl} target="_blank" rel="noopener noreferrer">
                                        Watch on YouTube
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    </Button>

                                    <Button asChild variant="outline" size="sm" className="h-8 rounded-lg gap-1.5 text-xs border-[#e7e2dc] bg-white">
                                      <a href={resolved.docUrl} target="_blank" rel="noopener noreferrer">
                                        Official docs
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    </Button>

                                    <Button asChild variant="ghost" size="sm" className="h-8 rounded-lg gap-1.5 text-xs text-[#57534e] hover:text-[#09090b]">
                                      <a href={resolved.searchUrl} target="_blank" rel="noopener noreferrer">
                                        More tutorials
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="p-4 rounded-xl border border-[#e7e2dc] bg-[#faf8f6] space-y-3 max-w-2xl">
                                <div>
                                  <p className="text-xs font-semibold text-[#09090b] mb-0.5">{resolved.title}</p>
                                  <p className="text-xs text-[#57534e]">
                                    Provided by {resolved.sourceName}.
                                  </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  <Button asChild size="sm" className="rounded-lg gap-2 text-xs font-semibold bg-[#09090b] text-white hover:bg-[#1c1917]">
                                    <a href={resolved.docUrl} target="_blank" rel="noopener noreferrer">
                                      Open official docs
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                  </Button>
                                  <Button asChild variant="outline" size="sm" className="rounded-lg gap-2 text-xs border-[#e7e2dc] bg-white">
                                    <a href={resolved.searchUrl} target="_blank" rel="noopener noreferrer">
                                      Search video guides
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="pt-2 flex justify-end">
                            <Button
                              size="sm"
                              variant={isCompleted ? "outline" : "default"}
                              onClick={(e) => handleToggleComplete(module.order, e)}
                              className={`rounded-lg gap-2 text-xs ${
                                isCompleted
                                  ? "border-[#e7e2dc]"
                                  : "bg-[#09090b] text-white hover:bg-[#1c1917]"
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {isCompleted ? "Mark incomplete" : "Mark completed"}
                            </Button>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </div>
                );
              })}
            </Accordion>
          )}
        </section>

        {/* Bottom CTA */}
        <section className="p-8 rounded-2xl bg-[#09090b] text-white text-center space-y-4">
          <h3 className="font-heading text-2xl font-bold tracking-tight text-white">
            Compare another target role
          </h3>
          <p className="text-white/70 text-sm max-w-lg mx-auto">
            Upload a different job description to see how your gap changes across roles.
          </p>
          <div className="pt-1">
            <Button
              onClick={() => navigate("/upload")}
              className="rounded-xl px-6 h-11 bg-[#f97316] text-white hover:bg-[#ea580c] font-semibold text-sm"
            >
              Analyze my resume
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
