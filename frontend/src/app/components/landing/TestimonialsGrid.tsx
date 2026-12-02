import React from "react";

interface Testimonial {
  name: string;
  role: string;
  company: string;
  avatar: string;
  content: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Alex Rivera",
    role: "Senior AI Engineer",
    company: "Northstar AI",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    content:
      "PrepGrap recognized five years of React experience and skipped right to streaming APIs and pgvector embeddings. It saved me weeks of studying basics.",
  },
  {
    name: "Marcus Vance",
    role: "Engineering Director",
    company: "CloudScale Systems",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
    content:
      "Instead of handing 14 new hires the same 80-hour onboarding wiki, we mapped each engineer's background directly against our Kubernetes stack.",
  },
  {
    name: "Elena Rostova",
    role: "ML Platform Lead",
    company: "FinTech Global",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80",
    content:
      "It put containerization ahead of FastAPI model serving and Kafka streaming, so every module built cleanly on the one before it.",
  },
];

export default function TestimonialsGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {TESTIMONIALS.map((t) => (
        <div
          key={t.name}
          className="p-6 rounded-2xl border border-[#e7e2dc] bg-white shadow-sm flex flex-col justify-between space-y-5"
        >
          <p className="text-sm text-[#09090b] leading-relaxed">
            “{t.content}”
          </p>

          <div className="flex items-center gap-3 pt-4 border-t border-[#e7e2dc]">
            <img
              src={t.avatar}
              alt={t.name}
              className="w-9 h-9 rounded-full object-cover border border-[#e7e2dc]"
            />
            <div>
              <div className="text-sm font-semibold text-[#09090b]">{t.name}</div>
              <div className="text-xs text-[#57534e]">
                {t.role}, {t.company}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
