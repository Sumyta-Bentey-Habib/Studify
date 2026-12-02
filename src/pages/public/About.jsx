import React, { useEffect } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  FolderOpen,
  NotebookPen,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import Container from "../../components/common/Container";
import SectionHeading from "../../components/common/SectionHeading";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import heroStudyPhoto from "../../assets/images/slides/slide2.jpg";
import collaborationPhoto from "../../assets/images/slides/slide4.jpg";
import { useAuth } from "../../contexts/authcontext/AuthContext";
import { getDashboardPathForRole } from "../../utils/utils";

const CAPABILITIES = [
  {
    icon: BookOpen,
    title: "Structured Study Sessions",
    description:
      "Browse mentor-led study sessions with clear registration dates, schedules, duration, and transparent pricing—free or paid via Stripe.",
  },
  {
    icon: Compass,
    title: "Mentor-Led Guidance",
    description:
      "Experienced tutors publish focused sessions and curate reference links so learners stay on track instead of searching aimlessly.",
  },
  {
    icon: FolderOpen,
    title: "Shared Study Materials",
    description:
      "Mentors upload visual study guides, Google Drive links, and external resources that students can save directly to their personal library.",
  },
  {
    icon: NotebookPen,
    title: "Private Personal Notes",
    description:
      "Write, attach reference images, and organize private study notes linked strictly to your own account.",
  },
  {
    icon: UserPlus,
    title: "Tutor Upgrade Workflow",
    description:
      "Students who want to host sessions can submit an upgrade request for administrator review inside their workspace.",
  },
  {
    icon: ShieldCheck,
    title: "Authenticated Workspaces",
    description:
      "Role-aware dashboards powered by Firebase Authentication separate student, mentor, and administrative workflows cleanly.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Register & Choose Your Path",
    text: "Create an account with email or Google sign-in. Every new member begins with a student workspace and can apply for mentor status anytime.",
  },
  {
    step: "02",
    title: "Explore Sessions & Book Securely",
    text: "Inspect session topics, tutor details, schedules, and fees. Reserve free sessions directly or complete paid registration via Stripe.",
  },
  {
    step: "03",
    title: "Organize Materials & Notes",
    text: "Bookmark uploaded materials into your saved library and capture private notes alongside optional reference images.",
  },
];

const About = () => {
  const { user } = useAuth();

  useEffect(() => {
    document.title = "About — Studify";
  }, []);

  const primaryPath = user ? getDashboardPathForRole(user.role) : "/register";
  const primaryLabel = user ? "Go to Dashboard" : "Create Free Account";

  return (
    <div className="bg-paper text-ink">
      {/* Section 1 — Editorial Introduction */}
      <section className="border-b border-ink/10 py-16 sm:py-24">
        <Container>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
                About Studify
              </p>
              <h1 className="font-serif text-4xl leading-[1.08] tracking-[-0.02em] text-ink sm:text-5xl lg:text-6xl">
                A calmer, shared workspace built for consistent learning.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                Studify is a collaborative educational platform designed for students and mentors. Instead of scattering study schedules, shared links, and personal notes across unrelated apps, Studify gathers every part of your study workflow in one structured space.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button to={primaryPath} variant="primary" size="lg">
                  {primaryLabel}
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Button>
                <Button to="/contact" variant="outline" size="lg">
                  Contact Us
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="overflow-hidden rounded-xl border border-ink/10 bg-white">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={heroStudyPhoto}
                    alt="Learners collaborating in a focused study group"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="flex items-center justify-between border-t border-ink/10 px-5 py-3.5 text-xs text-ink-muted">
                  <span>Structured Study Sessions</span>
                  <span className="font-medium text-ink">Students &amp; Mentors</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </Container>
      </section>

      {/* Section 2 — The Purpose */}
      <section className="border-b border-ink/10 bg-white py-20 sm:py-24">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
                The Purpose
              </p>
              <div className="mt-4 h-px w-12 bg-terracotta/50" aria-hidden="true" />
            </div>

            <div className="lg:col-span-8 space-y-6">
              <h2 className="font-serif text-3xl leading-[1.18] text-ink sm:text-4xl">
                Solving fragmentation in self-directed and group study.
              </h2>
              <div className="grid grid-cols-1 gap-6 pt-2 sm:grid-cols-2">
                <div className="border-t border-ink/12 pt-5">
                  <h3 className="font-serif text-xl text-ink">The problem learners face</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                    Finding reliable mentors, keeping track of registration windows, organizing external study links, and storing private revision notes often happens across disconnected tools that break focus.
                  </p>
                </div>
                <div className="border-t border-ink/12 pt-5">
                  <h3 className="font-serif text-xl text-ink">How Studify helps</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                    Studify pairs live session booking with a shared material library and private student notebooks—while giving mentors and administrators dedicated workspaces to publish and oversee quality.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Section 3 — What Studify Offers */}
      <section className="border-b border-ink/10 bg-sage/40 py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Platform Capabilities"
            title="Everything built into the Studify workflow"
            description="Every capability on Studify serves a clear learning role—from discovering a session to organizing your own revision notes."
          />

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((item) => {
              const ItemIcon = item.icon;
              return (
                <Card key={item.title} className="p-6">
                  <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-paper text-ink border border-ink/10">
                    <ItemIcon size={18} aria-hidden="true" />
                  </span>
                  <h3 className="font-serif text-xl text-ink">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Section 4 — How It Works */}
      <section className="border-b border-ink/10 bg-white py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="How It Works"
            title="A straightforward rhythm from onboarding to mastery"
            align="center"
          />

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-ink/10 bg-paper p-7"
              >
                <span className="inline-flex rounded-full bg-sand px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                  Step {item.step}
                </span>
                <h3 className="mt-5 font-serif text-2xl text-ink">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Section 5 — Students and Mentors */}
      <section className="border-b border-ink/10 bg-paper py-20 sm:py-24">
        <Container>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7 space-y-6">
              <SectionHeading
                eyebrow="Two Perspectives"
                title="Dedicated workspaces for students and mentors"
                description="Instead of crowding every user into the same screens, Studify tailors navigation and tools to what each role actually needs."
              />

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 pt-2">
                <div className="rounded-xl border border-ink/10 bg-white p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
                    Student Experience
                  </p>
                  <h3 className="mt-2 font-serif text-2xl text-ink">Learn &amp; Organize</h3>
                  <ul className="mt-4 space-y-2 text-sm text-ink-muted list-disc pl-4">
                    <li>Browse open sessions and inspect mentor schedules</li>
                    <li>Reserve free sessions or pay via Stripe checkout</li>
                    <li>Save useful study materials to a personal collection</li>
                    <li>Write private study notes with optional image attachments</li>
                    <li>Request a role upgrade to become a mentor</li>
                  </ul>
                </div>

                <div className="rounded-xl border border-ink/10 bg-white p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sage-strong">
                    Mentor Experience
                  </p>
                  <h3 className="mt-2 font-serif text-2xl text-ink">Teach &amp; Curate</h3>
                  <ul className="mt-4 space-y-2 text-sm text-ink-muted list-disc pl-4">
                    <li>Publish structured study sessions with registration windows</li>
                    <li>Set session duration, descriptions, and fees</li>
                    <li>Upload visual resources and share Google Drive packs</li>
                    <li>Review and manage sessions created under your account</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="overflow-hidden rounded-xl border border-ink/10 bg-white">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={collaborationPhoto}
                    alt="Mentor guiding students through shared course materials"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="border-t border-ink/10 px-5 py-3.5 text-xs text-ink-muted">
                  Role-specific dashboards keep learners focused on studying and mentors focused on teaching.
                </figcaption>
              </figure>
            </div>
          </div>
        </Container>
      </section>

      {/* Section 6 — Final CTA */}
      <section className="bg-ink py-20 text-paper sm:py-24">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <SectionHeading
              eyebrow="Get Started"
              title="Ready to organize your study routine?"
              description="Explore live study sessions on the homepage or sign up to open your personal workspace."
              align="center"
              theme="dark"
            />
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Button to={primaryPath} variant="primary" size="lg">
                {primaryLabel}
                <ArrowUpRight size={17} aria-hidden="true" />
              </Button>
              <Button to="/" variant="outline-light" size="lg">
                Back to Homepage
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default About;
