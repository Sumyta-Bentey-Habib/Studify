import React from "react";
import {
  Briefcase,
  Users,
  Compass,
  Zap,
  CalendarClock,
  Globe,
  Layers,
  MessageSquare,
} from "lucide-react";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";
import workshopPhoto from "../../assets/images/slides/slide3.jpg";

const BENEFITS = [
  {
    icon: Briefcase,
    title: "Build Real-World Skills",
    description:
      "Our study groups help you master practical concepts you can apply right away.",
  },
  {
    icon: Users,
    title: "Collaborative Learning",
    description:
      "Work alongside peers to tackle difficult topics and strengthen understanding.",
  },
  {
    icon: Compass,
    title: "Expert Mentor Guidance",
    description:
      "Learn directly from experienced mentors who lead structured group sessions.",
  },
  {
    icon: Zap,
    title: "Organized Resources",
    description:
      "Keep shared links, visual study guides, and session materials in one place.",
  },
  {
    icon: CalendarClock,
    title: "Flexible Schedules",
    description:
      "Browse open registration windows and join sessions that fit your week.",
  },
  {
    icon: Globe,
    title: "Grow Your Network",
    description:
      "Connect with like-minded students and supportive mentors across subjects.",
  },
  {
    icon: Layers,
    title: "Private Note Workspace",
    description:
      "Capture summaries, diagrams, and personal reminders visible only to you.",
  },
  {
    icon: MessageSquare,
    title: "Supportive Community",
    description:
      "Stay accountable inside an encouraging environment built around steady progress.",
  },
];

const BenefitsSection = () => {
  return (
    <section id="benefits" className="border-b border-ink/10 bg-sage/45 py-20 sm:py-28">
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="Platform Benefits"
              title="Everything you need to study with structure"
              description="Thoughtful tools designed to support focused study habits rather than distract from them."
            />

            <figure className="mt-8 hidden overflow-hidden rounded-xl border border-ink/10 bg-paper lg:block">
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={workshopPhoto}
                  alt="Students working with organized study resources"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="px-4 py-3 text-xs text-ink-muted">
                Organized sessions, curated materials, and personal notes in sync.
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
              {BENEFITS.map((benefit, index) => {
                const BenefitIcon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="border-t border-ink/15 pt-5"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white text-ink border border-ink/10">
                        <BenefitIcon size={17} aria-hidden="true" />
                      </span>
                      <span className="text-xs font-medium tracking-widest text-ink-subtle">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl text-ink">{benefit.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {benefit.description}
                    </p>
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

export default BenefitsSection;
