import React from "react";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";

const STEPS = [
  {
    step: "Step 01",
    title: "Create your account",
    description:
      "Register with email or sign in with Google. Every new learner starts with a student workspace and can request a tutor upgrade anytime.",
  },
  {
    step: "Step 02",
    title: "Discover & book sessions",
    description:
      "Browse open study sessions, inspect schedules and tutor notes, and reserve free spots or complete checkout securely with Stripe.",
  },
  {
    step: "Step 03",
    title: "Save materials & write notes",
    description:
      "Bookmark mentor-uploaded resources to your personal library and maintain private study notes accessible whenever you return.",
  },
];

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="border-b border-ink/10 bg-white py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="How Studify Works"
          title="Three clear steps from sign-up to steady progress"
          description="Every workflow on Studify is straightforward—no complicated setup before you start learning."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="relative flex flex-col rounded-xl border border-ink/10 bg-paper p-7"
            >
              <div className="mb-5 inline-flex self-start rounded-full bg-sand px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                {item.step}
              </div>
              <h3 className="font-serif text-2xl text-ink">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default HowItWorksSection;
