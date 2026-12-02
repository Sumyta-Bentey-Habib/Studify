import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";
import imgf1 from "../../assets/images/reviews/stf1.jpg";
import imgm1 from "../../assets/images/reviews/stm1.jpg";
import imgf2 from "../../assets/images/reviews/stf2.jpg";
import imgm2 from "../../assets/images/reviews/stm2.jpg";
import imgf3 from "../../assets/images/reviews/stf3.jpg";
import imgm3 from "../../assets/images/reviews/stm3.jpg";
import imgf4 from "../../assets/images/reviews/stf4.jpg";
import imgm4 from "../../assets/images/reviews/stm4.jpg";

const REVIEWS = [
  {
    img: imgf1,
    name: "Emma Brown",
    text: "This platform transformed the way I study. The community is so supportive!",
  },
  {
    img: imgm1,
    name: "Ethan Parker",
    text: "I love the live sessions and flexible groups. Highly recommended for busy students.",
  },
  {
    img: imgf2,
    name: "Olivia Davis",
    text: "The study resources are top-notch and helped me pass my exams with confidence.",
  },
  {
    img: imgm2,
    name: "James Wilson",
    text: "A wonderful learning community that keeps me motivated every day.",
  },
  {
    img: imgf3,
    name: "Sophia Miller",
    text: "The mentors are amazing! They answer all my questions and guide me through projects.",
  },
  {
    img: imgm3,
    name: "Oliver Smith",
    text: "I finally feel confident tackling my studies thanks to the peer support here.",
  },
  {
    img: imgf4,
    name: "Ava Taylor",
    text: "Great resources and friendly people — it makes studying so much less stressful.",
  },
  {
    img: imgm4,
    name: "Liam Johnson",
    text: "I've learned so much faster with group study sessions. It keeps me accountable!",
  },
];

const UserReviews = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeReview = REVIEWS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? REVIEWS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === REVIEWS.length - 1 ? 0 : prev + 1));
  };

  return (
    <section id="testimonials" className="border-b border-ink/10 bg-sand-soft py-20 sm:py-28">
      <Container>
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Learner Stories"
            title="Voices from our study community"
            description="Select any member portrait to read how Studify supports their daily study sessions."
          />

          <div className="flex items-center gap-3 self-start md:self-auto">
            <span className="text-xs font-medium tracking-widest text-ink-muted">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(REVIEWS.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 bg-white text-ink transition-colors hover:border-ink"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 bg-white text-ink transition-colors hover:border-ink"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <figure className="rounded-xl border border-ink/10 bg-white p-8 sm:p-10 lg:col-span-6">
            <Quote size={28} className="mb-5 text-terracotta" aria-hidden="true" />
            <blockquote className="font-serif text-2xl leading-snug text-ink sm:text-3xl">
              “{activeReview.text}”
            </blockquote>
            <figcaption className="mt-8 flex items-center gap-4 border-t border-ink/10 pt-5">
              <img
                src={activeReview.img}
                alt={activeReview.name}
                className="h-12 w-12 rounded-full object-cover border border-ink/15"
              />
              <div>
                <p className="text-sm font-semibold text-ink">{activeReview.name}</p>
                <p className="text-xs text-ink-muted">Studify Member</p>
              </div>
            </figcaption>
          </figure>

          <div className="grid grid-cols-4 gap-3 sm:gap-4 lg:col-span-6">
            {REVIEWS.map((review, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={review.name}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-pressed={isSelected}
                  aria-label={`Read story from ${review.name}`}
                  className={`group relative overflow-hidden rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "border-terracotta ring-2 ring-terracotta/50"
                      : "border-ink/10 opacity-75 hover:opacity-100 hover:border-ink/30"
                  }`}
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-paper-subtle">
                    <img
                      src={review.img}
                      alt={review.name}
                      loading="lazy"
                      className={`h-full w-full object-cover transition-transform duration-300 ${
                        isSelected ? "scale-[1.03]" : "grayscale group-hover:grayscale-0"
                      }`}
                    />
                  </div>
                  <span className="block truncate bg-white px-2.5 py-2 text-xs font-medium text-ink">
                    {review.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
};

export default UserReviews;
