import React, { useEffect } from "react";
import HeroSection from "../../components/home/HeroSection";
import PlatformIntroSection from "../../components/home/PlatformIntroSection";
import AboutSection from "../../components/home/AboutSection";
import StudySessionsSection from "../../features/sessions/components/StudySessionsSection";
import BenefitsSection from "../../components/home/BenefitsSection";
import HowItWorksSection from "../../components/home/HowItWorksSection";
import FeaturedMaterialsSection from "../../components/home/FeaturedMaterialsSection";
import UserReviews from "../../components/home/UserReviews";
import FAQ from "../../components/home/FAQ";
import FinalCTASection from "../../components/home/FinalCTASection";

const Home = () => {
  useEffect(() => {
    document.title = "Studify — Collaborative Learning Platform";
  }, []);

  return (
    <>
      <HeroSection />
      <PlatformIntroSection />
      <AboutSection />
      <StudySessionsSection limit={3} />
      <BenefitsSection />
      <HowItWorksSection />
      <FeaturedMaterialsSection limit={3} />
      <UserReviews />
      <FAQ />
      <FinalCTASection />
    </>
  );
};

export default Home;
