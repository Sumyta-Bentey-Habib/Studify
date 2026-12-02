import React from "react";
import { ArrowUpRight, BookOpen, Compass, ShieldCheck } from "lucide-react";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";
import Button from "../common/Button";
import editorialPhoto from "../../assets/images/slides/slide1.jpg";

const ROLE_PATHWAYS = [
  {
    icon: BookOpen,
    role: "For Students",
    text: "Discover upcoming study sessions, book free or Stripe-backed spots, save materials, and organize private notes.",
  },
  {
    icon: Compass,
    role: "For Mentors",
    text: "Publish structured study sessions, set schedules and registration periods, and upload reference materials.",
  },
  {
    icon: ShieldCheck,
    role: "For Administrators",
    text: "Review tutor upgrade requests, moderate published sessions and resources, and oversee user roles.",
  },
];

const AboutSection = () => {
  return (
    <section id="about-studify" className="border-b border-ink/10 bg-white py-20 sm:py-28">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-xl border border-ink/10 bg-paper">
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={editorialPhoto}
                  alt="Students collaborating together during a guided study session"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="flex items-center justify-between border-t border-ink/10 px-5 py-3.5 text-xs text-ink-muted">
                <span>Peer &amp; Mentor Learning Space</span>
                <span className="font-medium text-ink">Studify Editorial</span>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow="About Studify"
              title="Built around how real study groups actually learn"
              description="Most learners struggle not from a lack of content, but from fragmented tools and studying alone. Studify connects motivated students with experienced mentors inside a role-aware platform."
            />

            <div className="mt-9 divide-y divide-ink/10 border-y border-ink/10">
              {ROLE_PATHWAYS.map((pathway) => {
                const PathwayIcon = pathway.icon;
                return (
                  <div key={pathway.role} className="flex items-start gap-4 py-5">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sage/60 text-ink">
                      <PathwayIcon size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-ink">{pathway.role}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">{pathway.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button to="/about" variant="outline" size="md">
                Read more about Studify
                <ArrowUpRight size={15} aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default AboutSection;
