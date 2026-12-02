import React, { useId, useState } from "react";
import { Plus, Minus, ArrowUpRight } from "lucide-react";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";
import Button from "../common/Button";

const FAQS = [
  {
    question: "How do I book a session?",
    answer:
      "After logging in, browse available sessions and click 'Book' or open session details. Your booked sessions appear under 'Booked Sessions' in your student dashboard.",
  },
  {
    question: "Can I save study materials?",
    answer:
      "Yes. You can save any uploaded study material to your personal library by clicking 'Save Material'. Saved materials stay linked to your account.",
  },
  {
    question: "Are my notes private?",
    answer:
      "Absolutely. Your notes are tied to your authenticated account so only you can view and delete them.",
  },
  {
    question: "How do I become a mentor?",
    answer:
      "From your student dashboard, open 'Become a Tutor' and submit an upgrade request. Our admin team reviews and approves or declines requests.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Yes. Authenticated actions use Firebase ID tokens verified alongside your account session.",
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);
  const baseId = useId();

  const toggleIndex = (index) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section id="faq" className="border-b border-ink/10 bg-paper py-20 sm:py-28">
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="FAQ"
              title="Common questions, clearly answered"
              description="Everything you need to know about sessions, materials, private notes, and mentor upgrades."
            />

            <div className="mt-8">
              <Button to="/contact" variant="outline" size="md">
                Ask a Question
                <ArrowUpRight size={15} aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="divide-y divide-ink/12 border-y border-ink/12">
              {FAQS.map((faq, idx) => {
                const isOpen = openIndex === idx;
                const buttonId = `${baseId}-btn-${idx}`;
                const panelId = `${baseId}-panel-${idx}`;

                return (
                  <div key={faq.question} className="py-1">
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleIndex(idx)}
                        className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-terracotta-hover cursor-pointer"
                      >
                        <span className="font-serif text-xl text-ink sm:text-2xl">
                          {faq.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            isOpen
                              ? "border-terracotta bg-terracotta text-white"
                              : "border-ink/20 bg-white text-ink"
                          }`}
                        >
                          {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                        </span>
                      </button>
                    </h3>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      hidden={!isOpen}
                      className="pb-6 pr-12"
                    >
                      <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default FAQ;
