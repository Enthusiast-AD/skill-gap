import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";

const FAQS = [
  {
    id: "item-1",
    question: "How does PrepGrap decide which skills are missing?",
    answer:
      "PrepGrap extracts the skills and experience levels from your resume and compares them against the target job description. It separates missing skills from skills you already use at a lower level, and skips topics you already know.",
  },
  {
    id: "item-2",
    question: "Are the recommended learning resources free?",
    answer:
      "Yes. Modules link to free official documentation (such as MDN, Kubernetes, and Python docs) and verified YouTube tutorials rather than paywalled courses.",
  },
  {
    id: "item-3",
    question: "Which file formats can I upload?",
    answer:
      "You can upload PDF, DOCX, or TXT files up to 5 MB for your resume and job description, or paste the job description text directly.",
  },
  {
    id: "item-4",
    question: "Who can see my uploaded resume or roadmap?",
    answer:
      "Only you. Signed-in sessions require your account token, guest sessions are locked behind a signed session token, and you can delete any saved session at any time.",
  },
  {
    id: "item-5",
    question: "Can I export my study plan?",
    answer:
      "Yes. From the roadmap page you can download your complete ordered plan, including durations, rationale, and resource links, as a JSON file.",
  },
  {
    id: "item-6",
    question: "How long does a typical study plan take?",
    answer:
      "Most plans take between 15 and 30 hours of focused study because they only cover the skills missing for your target role.",
  },
];

export default function FaqAccordion() {
  return (
    <div className="w-full max-w-3xl mx-auto">
      <Accordion type="single" collapsible className="w-full space-y-3">
        {FAQS.map((faq) => (
          <AccordionItem
            key={faq.id}
            value={faq.id}
            className="border border-[#e7e2dc] rounded-2xl px-5 sm:px-6 bg-white shadow-xs hover:border-[#09090b]/25 transition-colors"
          >
            <AccordionTrigger className="font-heading text-left font-semibold text-sm sm:text-base py-4 text-[#09090b] hover:no-underline hover:text-[#ea580c] transition-colors">
              {faq.question}
            </AccordionTrigger>
            <AccordionContent className="text-xs sm:text-sm text-[#57534e] leading-relaxed pb-4 pt-1">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
