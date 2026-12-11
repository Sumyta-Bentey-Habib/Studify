import React from "react";
import { NavLink } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";
import Logo from "../common/Logo";
import Container from "../common/Container";
import { BRAND, getDashboardPathForRole } from "../../utils/utils";
import { useAuth } from "../../contexts/authcontext/AuthContext";

const Footer = () => {
  const { user } = useAuth();
  const dashboardPath = getDashboardPathForRole(user?.role);

  return (
    <footer className="border-t border-paper/10 bg-ink text-paper">
      <Container className="py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <Logo tone="light" />
            <p className="max-w-sm text-sm leading-relaxed text-paper/75">
              {BRAND.tagline} A focused study environment connecting learners and mentors for live sessions, curated materials, and personal notes.
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-sand">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-paper/75 list-none m-0 p-0">
              <li>
                <NavLink to="/" className="hover:text-white transition-colors">
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink to="/study-materials" className="hover:text-white transition-colors">
                  Study Materials
                </NavLink>
              </li>
              <li>
                <NavLink to="/about" className="hover:text-white transition-colors">
                  About Us
                </NavLink>
              </li>
              <li>
                <NavLink to="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </NavLink>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-sand">
              Account
            </h3>
            <ul className="space-y-2.5 text-sm text-paper/75 list-none m-0 p-0">
              {user ? (
                <>
                  <li>
                    <NavLink to={dashboardPath} className="hover:text-white transition-colors">
                      Dashboard
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/dashboard/profile" className="hover:text-white transition-colors">
                      Profile
                    </NavLink>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <NavLink to="/login" className="hover:text-white transition-colors">
                      Log in
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/register" className="hover:text-white transition-colors">
                      Create account
                    </NavLink>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-sand">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-paper/75 list-none m-0 p-0">
              <li className="flex items-start gap-2.5">
                <Mail size={16} className="mt-0.5 shrink-0 text-terracotta" aria-hidden="true" />
                <a
                  href={`mailto:${BRAND.supportEmail}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {BRAND.supportEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone size={16} className="mt-0.5 shrink-0 text-terracotta" aria-hidden="true" />
                <a
                  href={`tel:${BRAND.supportPhone}`}
                  className="hover:text-white transition-colors"
                >
                  {BRAND.supportPhone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-terracotta" aria-hidden="true" />
                <span>{BRAND.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-paper/10 pt-6 text-xs text-paper/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {BRAND.shortName}. All rights reserved.</p>
          <p>Editorial learning workspace for students &amp; mentors.</p>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
