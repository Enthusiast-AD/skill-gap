import React from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { BorderBeam } from "border-beam";
import { Button } from "../components/ui/button";
import Navbar from "../components/Navbar";
import AcceleratorNarrative from "../components/landing/AcceleratorNarrative";
import RoleTransitionShowcase from "../components/landing/RoleTransitionShowcase";
import WorkflowIntegrationCards from "../components/landing/WorkflowIntegrationCards";
import TestimonialsGrid from "../components/landing/TestimonialsGrid";
import SecurityCards from "../components/landing/SecurityCards";
import PricingCards from "../components/landing/PricingCards";
import FaqAccordion from "../components/landing/FaqAccordion";
import { SAMPLE_PROFILES } from "../services/api";

export default function Landing() {
  const navigate = useNavigate();

  const handleSmoothScroll = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -76;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#09090b] antialiased selection:bg-[#ea580c]/20 selection:text-[#09090b]">
      <Navbar />

      {/* 1st Section: Black Crown -> Burnt Orange -> Pure White Radial Descent */}
      <section className="hero-radial-canvas pt-28 pb-20 md:pt-36 md:pb-24">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl text-center space-y-6">
          <motion.h1
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="font-heading text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.05] max-w-4xl mx-auto text-white"
          >
            Close the gap between your resume{" "}
            <span className="text-[#ffedd5]">and the role.</span>
          </motion.h1>

          <motion.p
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
            className="text-base sm:text-lg text-white/90 max-w-xl mx-auto leading-relaxed"
          >
            Upload your resume and a job description. PrepGrap isolates the exact skills you lack and builds an ordered study plan.
          </motion.p>

          <motion.div
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.14, ease: "easeOut" }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1"
          >
            <Button
              size="lg"
              onClick={() => navigate("/upload")}
              className="w-full sm:w-auto h-12 px-7 rounded-xl text-sm font-semibold bg-white text-[#09090b] hover:bg-[#fff7ed] hover:text-[#09090b] shadow-sm gap-2 group"
            >
              Analyze my resume
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={() => handleSmoothScroll("transitions")}
              className="w-full sm:w-auto h-12 px-7 rounded-xl text-sm font-medium border-white/40 bg-white/15 text-white hover:bg-white/25 hover:text-white backdrop-blur-xs"
            >
              See role transitions
            </Button>
          </motion.div>

          {/* Clean Inline Sample Quick-Links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-1 text-xs text-[#44403c]"
          >
            <span>Try a sample:</span>
            {SAMPLE_PROFILES.map((p) => (
              <button
                key={p.id}
                onClick={() => navigate(`/upload?sample=${encodeURIComponent(p.id)}`)}
                className="text-[#09090b] hover:text-[#c2410c] underline underline-offset-4 decoration-[#09090b]/30 hover:decoration-[#c2410c] transition-colors font-medium"
              >
                {p.title}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Sections 2 through Footer: Pure White Background */}
      <div className="bg-white">
        {/* Section 2: How it works */}
        <section id="how-it-works" className="py-20 md:py-24 scroll-mt-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-12">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#09090b]">
                Skip what you already know.
              </h2>
              <p className="text-sm sm:text-base text-[#57534e] leading-relaxed">
                Generic courses make you sit through topics you already use at work. PrepGrap compares your experience against the role and isolates only the missing delta.
              </p>
            </div>

            <AcceleratorNarrative />
          </div>
        </section>

        {/* Section 3: Role Transitions */}
        <section id="transitions" className="py-20 md:py-24 border-t border-[#e7e2dc]/70 scroll-mt-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#09090b]">
                Built for real role switches.
              </h2>
              <p className="text-sm sm:text-base text-[#57534e] leading-relaxed">
                Pick a transition below to see how existing skills are credited and missing skills are ordered into a study plan.
              </p>
            </div>

            <RoleTransitionShowcase />
          </div>
        </section>

        {/* Section 4: Workflow */}
        <section id="workflow" className="py-20 md:py-24 border-t border-[#e7e2dc]/70 scroll-mt-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-12">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#09090b]">
                Two inputs. One ordered plan.
              </h2>
              <p className="text-sm sm:text-base text-[#57534e] leading-relaxed">
                Bring your resume and the job listing. Leave with a clear list of gaps and verified study materials.
              </p>
            </div>

            <WorkflowIntegrationCards />
          </div>
        </section>

        {/* Section 5: Testimonials */}
        <section id="reviews" className="py-20 md:py-24 border-t border-[#e7e2dc]/70 scroll-mt-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-12">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#09090b]">
                Used by engineers making the jump.
              </h2>
            </div>

            <TestimonialsGrid />
          </div>
        </section>

        {/* Section 6: Privacy & Control */}
        <section id="security" className="py-20 md:py-24 border-t border-[#e7e2dc]/70 scroll-mt-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-12">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#09090b]">
                Private by default. Yours to delete.
              </h2>
              <p className="text-sm sm:text-base text-[#57534e] leading-relaxed">
                Your career history stays scoped to your session and can be exported or removed anytime.
              </p>
            </div>

            <SecurityCards />
          </div>
        </section>

        {/* Section 7: Pricing */}
        <section id="pricing" className="py-20 md:py-24 border-t border-[#e7e2dc]/70 scroll-mt-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-12">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#09090b]">
                Simple pricing.
              </h2>
              <p className="text-sm sm:text-base text-[#57534e] leading-relaxed">
                Start with a free scan. Upgrade only if you want saved history across multiple target roles.
              </p>
            </div>

            <PricingCards />
          </div>
        </section>

        {/* Section 8: FAQ */}
        <section id="faq" className="py-20 md:py-24 border-t border-[#e7e2dc]/70 scroll-mt-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-4xl space-y-10">
            <div className="text-center space-y-2">
              <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#09090b]">
                Common questions
              </h2>
            </div>

            <FaqAccordion />
          </div>
        </section>

        {/* Section 9: Warm Luminous Bottom CTA with BorderBeam */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
            <BorderBeam
              colorVariant="colorful"
              theme="light"
              size="line"
              duration={6}
              strength={0.9}
              borderRadius={24}
            >
              <div className="rounded-3xl cta-warm-surface border border-orange-200/80 text-[#09090b] p-8 sm:p-14 text-center space-y-6 shadow-sm">
                <div className="space-y-3 max-w-xl mx-auto">
                  <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#09090b]">
                    Know what to study next.
                  </h2>
                  <p className="text-sm sm:text-base text-[#57534e] leading-relaxed">
                    Upload your resume, add a job description, and get a focused study plan in seconds.
                  </p>
                </div>

                <div className="pt-1">
                  <Button
                    size="lg"
                    onClick={() => navigate("/upload")}
                    className="h-12 px-8 rounded-xl text-sm font-semibold bg-[#ea580c] text-white hover:bg-[#c2410c] gap-2 group"
                  >
                    Analyze my resume
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Button>
                </div>
              </div>
            </BorderBeam>
          </div>
        </section>

        {/* Clean Footer */}
        <footer className="border-t border-[#e7e2dc] py-14 bg-white">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="col-span-2 space-y-3">
                <span className="font-heading font-bold text-base tracking-tight flex items-center gap-1.5 text-[#09090b]">
                  <span className="tracking-tighter">
                    P<span className="text-[#ea580c]">G</span>
                  </span>
                  <span className="opacity-25 font-normal">/</span>
                  <span>PrepGrap</span>
                </span>
                <p className="text-xs text-[#57534e] leading-relaxed max-w-xs">
                  Resume-to-role skill gap analysis and sequenced study plans built with verified resources.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#09090b]">Product</div>
                <ul className="space-y-2 text-xs text-[#57534e]">
                  <li>
                    <button onClick={() => navigate("/upload")} className="hover:text-[#09090b] text-left">
                      Analyze my resume
                    </button>
                  </li>
                  <li>
                    <button onClick={() => handleSmoothScroll("how-it-works")} className="hover:text-[#09090b] text-left">
                      How it works
                    </button>
                  </li>
                  <li>
                    <button onClick={() => handleSmoothScroll("transitions")} className="hover:text-[#09090b] text-left">
                      Role transitions
                    </button>
                  </li>
                  <li>
                    <button onClick={() => handleSmoothScroll("pricing")} className="hover:text-[#09090b] text-left">
                      Pricing
                    </button>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#09090b]">Trust</div>
                <ul className="space-y-2 text-xs text-[#57534e]">
                  <li>
                    <button onClick={() => handleSmoothScroll("security")} className="hover:text-[#09090b] text-left">
                      Session privacy
                    </button>
                  </li>
                  <li>
                    <button onClick={() => handleSmoothScroll("faq")} className="hover:text-[#09090b] text-left">
                      FAQ
                    </button>
                  </li>
                  <li>
                    <button onClick={() => navigate("/signin")} className="hover:text-[#09090b] text-left">
                      Sign in
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-6 border-t border-[#e7e2dc] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57534e]">
              <div>© 2026 PrepGrap</div>
              <div className="flex items-center gap-6">
                <button onClick={() => handleSmoothScroll("security")} className="hover:text-[#09090b]">
                  Privacy
                </button>
                <button onClick={() => handleSmoothScroll("faq")} className="hover:text-[#09090b]">
                  Questions
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
