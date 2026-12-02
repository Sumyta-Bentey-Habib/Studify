import React from "react";
import { ArrowUpRight } from "lucide-react";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";
import Button from "../common/Button";
import { useAuth } from "../../contexts/authcontext/AuthContext";
import { getDashboardPathForRole } from "../../utils/utils";

const FinalCTASection = () => {
  const { user } = useAuth();
  const primaryTo = user ? getDashboardPathForRole(user.role) : "/register";
  const primaryLabel = user ? "Open Your Dashboard" : "Create Free Account";

  return (
    <section aria-label="Get started" className="bg-ink py-20 text-paper sm:py-28">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <SectionHeading
            eyebrow="Start Today"
            title="Bring calm and structure to your next study session."
            description="Join students and mentors already organizing live sessions, shared resources, and personal notes inside Studify."
            align="center"
            theme="dark"
          />

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Button to={primaryTo} variant="primary" size="lg">
              {primaryLabel}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Button>
            <Button to="/contact" variant="outline-light" size="lg">
              Contact Us
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default FinalCTASection;
