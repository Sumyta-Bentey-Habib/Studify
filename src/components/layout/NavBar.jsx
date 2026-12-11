import React, { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, ArrowUpRight, LogOut } from "lucide-react";
import Logo from "../common/Logo";
import Button from "../common/Button";
import { useAuth } from "../../contexts/authcontext/AuthContext";
import { getDashboardPathForRole, logoutAndRedirect } from "../../utils/utils";

const PUBLIC_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/study-materials", label: "Study Materials" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const NavBar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (mobileOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileOpen]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const overDarkHero = isHome && !isScrolled;
  const dashboardPath = getDashboardPathForRole(user?.role);

  const handleLogout = async () => {
    setMobileOpen(false);
    await logoutAndRedirect(logout, navigate);
  };

  const navLinkClass = ({ isActive }) => {
    const base =
      "relative py-1.5 text-sm font-medium transition-colors duration-200 whitespace-nowrap";
    if (overDarkHero) {
      return `${base} ${
        isActive
          ? "text-white after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-sand"
          : "text-paper/85 hover:text-white"
      }`;
    }
    return `${base} ${
      isActive
        ? "text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-terracotta"
        : "text-ink-muted hover:text-ink"
    }`;
  };

  const initials = user?.displayName
    ? user.displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        overDarkHero
          ? "bg-gradient-to-b from-ink/75 via-ink/40 to-transparent text-paper"
          : "bg-paper/95 backdrop-blur-md border-b border-ink/10 text-ink shadow-xs"
      }`}
    >
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <NavLink
          to="/"
          className="inline-flex items-center rounded-md focus-visible:outline-offset-4"
          aria-label="Studify Home"
        >
          <Logo tone={overDarkHero ? "light" : "dark"} />
        </NavLink>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
          <ul className="flex items-center gap-8 list-none m-0 p-0">
            {PUBLIC_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} className={navLinkClass}>
                  {item.label}
                </NavLink>
              </li>
            ))}
            {user && (
              <li>
                <NavLink to={dashboardPath} className={navLinkClass}>
                  Dashboard
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="hidden sm:flex items-center gap-3">
              <NavLink
                to="/dashboard/profile"
                className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  overDarkHero
                    ? "border-paper/30 bg-white/10 text-paper hover:bg-white/20"
                    : "border-ink/15 bg-white text-ink hover:border-ink/35"
                }`}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "User avatar"}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-terracotta text-[11px] font-semibold text-white">
                    {initials}
                  </span>
                )}
                <span className="max-w-[110px] truncate">
                  {user.displayName || "Account"}
                </span>
              </NavLink>
              <Button
                variant={overDarkHero ? "outline-light" : "outline"}
                size="sm"
                onClick={handleLogout}
              >
                <LogOut size={14} aria-hidden="true" />
                Log out
              </Button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-3">
              <NavLink
                to="/login"
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  overDarkHero
                    ? "text-paper/90 hover:text-white hover:bg-white/10"
                    : "text-ink-muted hover:text-ink hover:bg-ink/5"
                }`}
              >
                Log in
              </NavLink>
              <Button to="/register" variant="primary" size="sm">
                Get Started
                <ArrowUpRight size={14} aria-hidden="true" />
              </Button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border lg:hidden transition-colors ${
              overDarkHero
                ? "border-paper/35 bg-white/10 text-paper hover:bg-white/20"
                : "border-ink/15 bg-white text-ink hover:bg-ink/5"
            }`}
          >
            <Menu size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        aria-label="Mobile navigation"
        onCancel={(event) => {
          event.preventDefault();
          setMobileOpen(false);
        }}
        onClick={(event) => {
          if (event.target === drawerRef.current) {
            setMobileOpen(false);
          }
        }}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-xs bg-paper p-0 text-ink shadow-xl backdrop:bg-ink/55 backdrop:backdrop-blur-xs open:flex open:flex-col"
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
          <Logo tone="dark" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink hover:bg-ink/5"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile" className="flex flex-1 flex-col justify-between p-6">
          <ul className="space-y-1 list-none m-0 p-0">
            {PUBLIC_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-lg px-4 py-3 text-base font-medium transition-colors ${
                      isActive
                        ? "bg-terracotta-soft text-terracotta-hover"
                        : "text-ink hover:bg-paper-subtle"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            {user && (
              <>
                <li>
                  <NavLink
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-lg px-4 py-3 text-base font-medium transition-colors ${
                        isActive
                          ? "bg-terracotta-soft text-terracotta-hover"
                          : "text-ink hover:bg-paper-subtle"
                      }`
                    }
                  >
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/dashboard/profile"
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-lg px-4 py-3 text-base font-medium transition-colors ${
                        isActive
                          ? "bg-terracotta-soft text-terracotta-hover"
                          : "text-ink hover:bg-paper-subtle"
                      }`
                    }
                  >
                    Profile
                  </NavLink>
                </li>
              </>
            )}
          </ul>

          <div className="border-t border-ink/10 pt-5 space-y-3">
            {user ? (
              <Button variant="outline" className="w-full" onClick={handleLogout}>
                <LogOut size={15} aria-hidden="true" />
                Log out
              </Button>
            ) : (
              <>
                <Button
                  to="/login"
                  variant="outline"
                  className="w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  Log in
                </Button>
                <Button
                  to="/register"
                  variant="primary"
                  className="w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  Get Started
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Button>
              </>
            )}
          </div>
        </nav>
      </dialog>
    </header>
  );
};

export default NavBar;
