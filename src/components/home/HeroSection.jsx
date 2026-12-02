import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import heroVideo from "../../assets/videos/hero-web.mp4";
import heroPoster from "../../assets/images/hero-poster.jpg";
import Button from "../common/Button";
import { useAuth } from "../../contexts/authcontext/AuthContext";
import { getDashboardPathForRole } from "../../utils/utils";

const HeroSection = () => {
  const { user } = useAuth();
  const videoRef = useRef(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || prefersReducedMotion) return;

    if (isPaused) {
      videoEl.pause();
    } else {
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          setIsPaused(true);
        });
      }
    }
  }, [isPaused, prefersReducedMotion]);

  const primaryCtaTo = user ? getDashboardPathForRole(user.role) : "/register";
  const primaryCtaLabel = user ? "Go to Dashboard" : "Get Started";

  return (
    <section
      aria-label="Hero"
      className="relative isolate flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-ink"
    >
      {/* Background Video / Reduced-Motion Poster Fallback */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {prefersReducedMotion ? (
          <img
            src={heroPoster}
            alt=""
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
        ) : (
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={heroPoster}
            disablePictureInPicture
            aria-hidden="true"
          >
            <source src={heroVideo} type="video/mp4" />
          </video>
        )}

        {/* Multi-stop dark editorial overlay for frame-independent contrast */}
        <div className="hero-scrim absolute inset-0" />
        <div className="absolute inset-0 bg-ink/25" />
      </div>

      {/* Centered Editorial Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-5 pt-28 pb-24 text-center sm:px-8">
        <p className="animate-fade-up mb-5 inline-flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.22em] text-sand">
          <span className="h-1.5 w-1.5 rounded-full bg-terracotta" aria-hidden="true" />
          Collaborative Learning Platform
        </p>

        <h1 className="hero-title-shadow animate-fade-up max-w-3xl font-serif text-4xl leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl md:text-6xl lg:text-[4.25rem]">
          Focused study, shared knowledge, guided by real mentors.
        </h1>

        <p className="animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-paper/90 sm:text-lg">
          Join live mentor-led study sessions, organize curated learning materials, and keep private study notes in one calm, dedicated workspace.
        </p>

        <div className="animate-fade-up mt-9 flex flex-wrap items-center justify-center gap-4">
          <Button to={primaryCtaTo} variant="primary" size="lg">
            {primaryCtaLabel}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Button>
          <Button href="#sessions" variant="outline-light" size="lg">
            Explore Sessions
          </Button>
        </div>
      </div>

      {/* Bottom Controls: Scroll Indicator & Motion Pause Toggle */}
      <div className="absolute inset-x-0 bottom-6 z-10 mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <a
          href="#platform-intro"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-paper/75 transition-colors hover:text-white"
        >
          <ArrowDown size={14} aria-hidden="true" />
          <span>Scroll to explore</span>
        </a>

        {!prefersReducedMotion && (
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? "Play background video" : "Pause background video"}
            className="inline-flex items-center gap-1.5 rounded-full border border-paper/30 bg-ink/50 px-3.5 py-1.5 text-xs font-medium text-paper backdrop-blur-xs transition-colors hover:bg-ink/75"
          >
            {isPaused ? (
              <>
                <Play size={12} aria-hidden="true" />
                <span>Play video</span>
              </>
            ) : (
              <>
                <Pause size={12} aria-hidden="true" />
                <span>Pause video</span>
              </>
            )}
          </button>
        )}
      </div>
    </section>
  );
};

export default HeroSection;
