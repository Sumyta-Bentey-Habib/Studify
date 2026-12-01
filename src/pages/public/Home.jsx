import React, { useEffect } from "react";
import Carousel from "../../components/home/Carousel";
import ImportentCourses from "../../components/home/ImportentCourses";
import UserReviews from "../../components/home/UserReviews";
import StudySessionsSection from "../../features/sessions/components/StudySessionsSection";
import FAQ from "../../components/home/FAQ";

const Home = () => {
  useEffect(() => {
    document.title = "Studify";
  }, []);

  return (
    <div>
      <Carousel />
      <StudySessionsSection limit={3} />
      <ImportentCourses />
      <FAQ />
      <UserReviews />
    </div>
  );
};

export default Home;
