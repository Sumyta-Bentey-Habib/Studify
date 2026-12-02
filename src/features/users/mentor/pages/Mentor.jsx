import React, { useCallback, useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  FolderOpen,
  PlusCircle,
  Upload,
} from "lucide-react";
import { useAuth } from "../../../../contexts/authcontext/AuthContext";
import { sessionService } from "../../../../services/sessionService";
import { materialService } from "../../../../services/materialService";
import PageHeader from "../../../../components/common/PageHeader";
import StatCard from "../../../../components/common/StatCard";
import Card from "../../../../components/common/Card";
import Badge from "../../../../components/common/Badge";
import Button from "../../../../components/common/Button";
import LoadingState from "../../../../components/common/LoadingState";
import EmptyState from "../../../../components/common/EmptyState";
import { getRoleNavItems } from "../../../../utils/dashboardNavigation";

const Mentor = () => {
  const { user } = useAuth();
  const location = useLocation();
  const normalizedPath = location.pathname.replace(/\/+$/, "");
  const isRoot = normalizedPath === "/dashboard/mentor";

  const [mySessions, setMySessions] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    if (!isRoot) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [sessionsRes, materialsRes] = await Promise.allSettled([
        sessionService.getAll(),
        materialService.getAll(),
      ]);

      const allSessions =
        sessionsRes.status === "fulfilled" && Array.isArray(sessionsRes.value)
          ? sessionsRes.value
          : [];
      const mine = user?.email
        ? allSessions.filter((s) => s.creatorEmail === user.email)
        : [];
      const allMaterials =
        materialsRes.status === "fulfilled" && Array.isArray(materialsRes.value)
          ? materialsRes.value
          : [];

      setMySessions(mine);
      setMaterials(allMaterials);
    } finally {
      setLoading(false);
    }
  }, [isRoot, user?.email]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  if (!isRoot) {
    return <Outlet />;
  }

  const upcomingCount = mySessions.filter((s) => {
    if (!s.classStartTime) return false;
    return new Date(s.classStartTime) >= new Date();
  }).length;

  const quickLinks = getRoleNavItems("tutor").filter((item) => !item.end);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Mentor Workspace"
        title={`Welcome back${user?.displayName ? `, ${user.displayName}` : ""}`}
        description="Publish study sessions, review upcoming schedules, and share study resources."
        actions={
          <>
            <Button to="upload-materials" variant="outline" size="sm">
              <Upload size={14} aria-hidden="true" />
              Upload Materials
            </Button>
            <Button to="create-session" variant="primary" size="sm">
              <PlusCircle size={14} aria-hidden="true" />
              Create Session
            </Button>
          </>
        }
      />

      {loading ? (
        <LoadingState count={3} label="Loading mentor overview..." />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label="My Sessions"
              value={mySessions.length}
              detail="Created under your email"
              icon={BookOpen}
            />
            <StatCard
              label="Upcoming Sessions"
              value={upcomingCount}
              detail="Scheduled in the future"
              icon={Calendar}
            />
            <StatCard
              label="Study Materials"
              value={materials.length}
              detail="Available on the platform"
              icon={FolderOpen}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Created Sessions */}
            <Card className="p-6">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
                <div>
                  <h2 className="font-serif text-2xl text-ink">Created Sessions</h2>
                  <p className="text-xs text-ink-muted">Your recent published study sessions</p>
                </div>
                <Button to="view-sessions" variant="ghost" size="sm">
                  Manage
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Button>
              </div>

              {mySessions.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="No sessions created yet"
                  description="Create your first study session to invite learners."
                  action={
                    <Button to="create-session" variant="primary" size="sm">
                      Create Session
                    </Button>
                  }
                />
              ) : (
                <ul className="divide-y divide-ink/10 list-none m-0 p-0">
                  {mySessions.slice(0, 4).map((session) => (
                    <li
                      key={session._id}
                      className="flex items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {session.title}
                        </p>
                        <p className="mt-1 text-xs text-ink-muted">
                          {session.duration || "Duration N/A"} ·{" "}
                          {session.registrationEndDate
                            ? `Ends ${new Date(session.registrationEndDate).toLocaleDateString()}`
                            : "Open"}
                        </p>
                      </div>
                      <Badge tone="sand">
                        {Number(session.registrationFee || 0) === 0
                          ? "Free"
                          : `$${session.registrationFee}`}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Uploaded Materials */}
            <Card className="p-6">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
                <div>
                  <h2 className="font-serif text-2xl text-ink">Uploaded Materials</h2>
                  <p className="text-xs text-ink-muted">Recent study guides shared on Studify</p>
                </div>
                <Button to="view-materials" variant="ghost" size="sm">
                  View all
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Button>
              </div>

              {materials.length === 0 ? (
                <EmptyState
                  icon={FolderOpen}
                  title="No materials uploaded yet"
                  description="Share reference images and Drive packs with students."
                  action={
                    <Button to="upload-materials" variant="primary" size="sm">
                      Upload Material
                    </Button>
                  }
                />
              ) : (
                <ul className="divide-y divide-ink/10 list-none m-0 p-0">
                  {materials.slice(0, 4).map((mat) => (
                    <li
                      key={mat._id}
                      className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                    >
                      <p className="truncate text-sm font-semibold text-ink">
                        {mat.subjectName || "Untitled Subject"}
                      </p>
                      <Badge tone="sage">Published</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div>
            <h2 className="mb-4 font-serif text-2xl text-ink">Quick Actions</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {quickLinks.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="group flex items-start gap-3.5 rounded-xl border border-ink/10 bg-white p-4 transition-colors hover:border-terracotta/50"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-paper text-ink border border-ink/10 group-hover:text-terracotta transition-colors">
                      <ItemIcon size={17} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{item.label}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">{item.description}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Mentor;
