import React, { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "../contexts/authcontext/AuthContext";
import Logo from "../components/common/Logo";
import Badge from "../components/common/Badge";
import Dropdown from "../components/common/Dropdown";
import {
  getDashboardPageInfo,
  getRoleMeta,
  getRoleNavItems,
} from "../utils/dashboardNavigation";
import { logoutAndRedirect, normalizeRole } from "../utils/utils";

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileDrawerRef = useRef(null);

  const role = normalizeRole(user?.role);
  const roleMeta = getRoleMeta(role);
  const navItems = getRoleNavItems(role);
  const pageInfo = getDashboardPageInfo(pathname, role);

  useEffect(() => {
    document.title = `${pageInfo.pageTitle} — ${pageInfo.roleLabel} | Studify`;
  }, [pageInfo.pageTitle, pageInfo.roleLabel]);

  useEffect(() => {
    const dialog = mobileDrawerRef.current;
    if (!dialog) return;
    if (mobileMenuOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileMenuOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const initials = user?.displayName
    ? user.displayName
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || "U";

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logoutAndRedirect(logout, navigate);
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? "bg-ink text-paper"
        : "text-ink-muted hover:bg-paper hover:text-ink"
    }`;

  const renderSidebarContent = (onNavigate) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <NavLink
            to="/"
            onClick={onNavigate}
            className="inline-flex items-center focus-visible:outline-offset-4"
            aria-label="Studify Home"
          >
            <Logo tone="dark" />
          </NavLink>
          <Badge tone={roleMeta.badgeTone}>{roleMeta.label}</Badge>
        </div>

        <nav aria-label="Dashboard navigation" className="px-3 py-5">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
            {roleMeta.label} Workspace
          </p>
          <ul className="space-y-1 list-none m-0 p-0">
            {navItems.map((item) => {
              const ItemIcon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={navLinkClass}
                  >
                    <ItemIcon size={17} aria-hidden="true" className="shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="border-t border-ink/10 p-3 space-y-1">
        <NavLink
          to="/dashboard/profile"
          onClick={onNavigate}
          className={navLinkClass}
        >
          <UserIcon size={17} aria-hidden="true" className="shrink-0" />
          <span>Profile</span>
        </NavLink>
        <NavLink
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-paper hover:text-ink"
        >
          <ExternalLink size={17} aria-hidden="true" className="shrink-0" />
          <span>Public Website</span>
        </NavLink>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-terracotta-hover transition-colors hover:bg-terracotta-soft/70 cursor-pointer"
        >
          <LogOut size={17} aria-hidden="true" className="shrink-0" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper text-ink flex">
      <a href="#dashboard-main" className="skip-link visually-hidden">
        Skip to dashboard content
      </a>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-ink/10 bg-white">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={mobileDrawerRef}
        id="dashboard-mobile-drawer"
        aria-label="Dashboard menu"
        onCancel={(event) => {
          event.preventDefault();
          setMobileMenuOpen(false);
        }}
        onClick={(event) => {
          if (event.target === mobileDrawerRef.current) {
            setMobileMenuOpen(false);
          }
        }}
        className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-full max-w-xs bg-white p-0 text-ink shadow-xl backdrop:bg-ink/55 backdrop:backdrop-blur-xs open:flex open:flex-col"
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-3.5">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
            Navigation
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close dashboard menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink hover:bg-paper"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {renderSidebarContent(() => setMobileMenuOpen(false))}
        </div>
      </dialog>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0 lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open dashboard menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="dashboard-mobile-drawer"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-ink/15 bg-white text-ink hover:bg-paper-subtle lg:hidden"
              >
                <Menu size={18} aria-hidden="true" />
              </button>

              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
                <NavLink
                  to={pageInfo.basePath}
                  className="hidden sm:inline font-medium text-ink-muted hover:text-ink transition-colors"
                >
                  {pageInfo.roleLabel}
                </NavLink>
                <ChevronRight size={14} className="hidden sm:inline shrink-0 text-ink-subtle" aria-hidden="true" />
                <span className="truncate font-semibold text-ink">
                  {pageInfo.pageTitle}
                </span>
              </nav>
            </div>

            <Dropdown
              trigger={({ toggle, buttonProps }) => (
                <button
                  type="button"
                  onClick={toggle}
                  {...buttonProps}
                  className="inline-flex items-center gap-2.5 rounded-full border border-ink/15 bg-white py-1.5 pl-1.5 pr-3 text-left transition-colors hover:border-ink/35 cursor-pointer"
                >
                  {user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || "User avatar"}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-terracotta text-xs font-semibold text-white">
                      {initials}
                    </span>
                  )}
                  <span className="hidden sm:block max-w-[130px] truncate text-xs font-medium text-ink">
                    {user?.displayName || user?.email || "Account"}
                  </span>
                  <ChevronDown size={14} className="text-ink-subtle" aria-hidden="true" />
                </button>
              )}
            >
              <div className="border-b border-ink/10 px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-ink">
                  {user?.displayName || "Studify User"}
                </p>
                <p className="truncate text-xs text-ink-muted">{user?.email}</p>
                <div className="mt-2">
                  <Badge tone={roleMeta.badgeTone}>{roleMeta.label}</Badge>
                </div>
              </div>
              <div className="py-1 space-y-0.5">
                <NavLink
                  to="/dashboard/profile"
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-paper transition-colors"
                >
                  <UserIcon size={15} aria-hidden="true" />
                  Profile
                </NavLink>
                <NavLink
                  to="/"
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-paper transition-colors"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                  Public Website
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-terracotta-hover hover:bg-terracotta-soft/70 transition-colors cursor-pointer"
                >
                  <LogOut size={15} aria-hidden="true" />
                  Log out
                </button>
              </div>
            </Dropdown>
          </div>
        </header>

        <main
          id="dashboard-main"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-8 sm:py-10 focus:outline-none"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
