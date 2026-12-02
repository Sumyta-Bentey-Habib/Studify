import React from "react";
import Container from "../common/Container";

const PILLARS = [
  {
    number: "01",
    title: "Mentor-Led Sessions",
    detail:
      "Structured live study sessions with clear schedules, durations, and transparent registration.",
  },
  {
    number: "02",
    title: "Curated Study Library",
    detail:
      "Visual study guides and Drive resources uploaded by mentors so students can save what matters.",
  },
  {
    number: "03",
    title: "Private Personal Notes",
    detail:
      "Your own distraction-free notebook tied securely to your account for exam prep and revision.",
  },
];

const PlatformIntroSection = () => {
  return (
    <section id="platform-intro" className="border-b border-ink/10 bg-paper py-20 sm:py-24">
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
              The Platform
            </p>
            <div className="mt-4 h-px w-12 bg-terracotta/50" aria-hidden="true" />
          </div>

          <div className="lg:col-span-8">
            <h2 className="font-serif text-3xl leading-[1.18] tracking-[-0.02em] text-ink sm:text-4xl">
              Studying shouldn’t feel scattered across disconnected links, chats, and folders.
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Studify brings live study groups, mentor-curated resources, and private note-taking into one intentional workspace—built to help learners stay consistent and mentors guide with clarity.
            </p>

            <div className="mt-12 grid grid-cols-1 gap-8 border-t border-ink/12 pt-10 sm:grid-cols-3">
              {PILLARS.map((pillar) => (
                <div key={pillar.number} className="space-y-2.5">
                  <span className="text-xs font-semibold tracking-[0.16em] text-terracotta">
                    {pillar.number}
                  </span>
                  <h3 className="font-serif text-xl text-ink">{pillar.title}</h3>
                  <p className="text-sm leading-relaxed text-ink-muted">{pillar.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default PlatformIntroSection;
