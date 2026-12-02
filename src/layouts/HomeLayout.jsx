import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import NavBar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";

const HomeLayout = () => {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <NavBar />

      <main
        id="main-content"
        tabIndex={-1}
        className={`flex-1 focus:outline-none ${isHome ? "" : "pt-[72px]"}`}
      >
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default HomeLayout;
