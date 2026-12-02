import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Home, LogOut, Mail, Shield } from "lucide-react";
import { useAuth } from "../../contexts/authcontext/AuthContext";
import PageHeader from "../../components/common/PageHeader";
import Card from "../../components/common/Card";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import { getRoleMeta } from "../../utils/dashboardNavigation";
import { getDashboardPathForRole, normalizeRole } from "../../utils/utils";

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const role = normalizeRole(user?.role);
  const roleMeta = getRoleMeta(role);
  const dashboardPath = getDashboardPathForRole(role);

  const initials = user?.displayName
    ? user.displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || "U";

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Account"
        title="Your Profile"
        description="View your authenticated Studify account details and workspace access."
        actions={
          <Button to={dashboardPath} variant="outline" size="sm">
            <ArrowLeft size={14} aria-hidden="true" />
            Back to {roleMeta.label} Dashboard
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || "Profile avatar"}
                className="h-20 w-20 rounded-full object-cover border border-ink/15"
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-terracotta font-serif text-3xl text-white">
                {initials}
              </div>
            )}

            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-serif text-2xl text-ink truncate">
                  {user?.displayName || "Studify Member"}
                </h2>
                <Badge tone={roleMeta.badgeTone}>{roleMeta.label}</Badge>
              </div>
              <p className="inline-flex items-center gap-2 text-sm text-ink-muted break-all">
                <Mail size={15} className="shrink-0 text-terracotta" aria-hidden="true" />
                <span>{user?.email || "No email provided"}</span>
              </p>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-ink/10 pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Assigned Role
              </dt>
              <dd className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-ink">
                <Shield size={15} className="text-sage-strong" aria-hidden="true" />
                {roleMeta.label}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Authentication
              </dt>
              <dd className="mt-1 text-sm font-medium text-ink">
                Firebase Account Session
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 bg-paper-subtle/45">
          <div>
            <h3 className="font-serif text-xl text-ink">Account Actions</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Return to the public Studify website or sign out of your current session.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <Button to="/" variant="outline" size="md" className="w-full">
              <Home size={15} aria-hidden="true" />
              Return Home
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handleLogout}
              className="w-full"
            >
              <LogOut size={15} aria-hidden="true" />
              Log out
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ProfilePage;
