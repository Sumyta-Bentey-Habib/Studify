import React, { useCallback, useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  ArrowUpCircle,
  ArrowUpRight,
  BookOpen,
  FileText,
  Users,
} from "lucide-react";
import { useAuth } from "../../../../contexts/authcontext/AuthContext";
import { userService } from "../../../../services/userService";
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
import { resolveApplicantInfo } from "../../../../utils/utils";

const Admin = () => {
  const { user } = useAuth();
  const location = useLocation();
  const normalizedPath = location.pathname.replace(/\/+$/, "");
  const isRoot = normalizedPath === "/dashboard/admin";

  const [overview, setOverview] = useState({
    users: [],
    requests: [],
    sessionsCount: 0,
    materialsCount: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    if (!isRoot) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [usersRes, requestsRes, sessionsRes, materialsRes] =
        await Promise.allSettled([
          userService.getAll(),
          userService.getUpgradeRequests(),
          sessionService.getAll(),
          materialService.getAll(),
        ]);

      setOverview({
        users:
          usersRes.status === "fulfilled" && Array.isArray(usersRes.value)
            ? usersRes.value
            : [],
        requests:
          requestsRes.status === "fulfilled" && Array.isArray(requestsRes.value)
            ? requestsRes.value
            : [],
        sessionsCount:
          sessionsRes.status === "fulfilled" && Array.isArray(sessionsRes.value)
            ? sessionsRes.value.length
            : 0,
        materialsCount:
          materialsRes.status === "fulfilled" && Array.isArray(materialsRes.value)
            ? materialsRes.value.length
            : 0,
      });
    } finally {
      setLoading(false);
    }
  }, [isRoot]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  if (!isRoot) {
    return <Outlet />;
  }

  const pendingRequests = overview.requests.filter(
    (req) => (req.status || "").toLowerCase() === "pending"
  );
  const quickLinks = getRoleNavItems("admin").filter((item) => !item.end);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Administration"
        title={`Admin Overview${user?.displayName ? ` — ${user.displayName}` : ""}`}
        description="Monitor registered users, mentor upgrade requests, study sessions, and uploaded materials."
        actions={
          <>
            <Button to="upgrade-the-user" variant="outline" size="sm">
              <ArrowUpCircle size={14} aria-hidden="true" />
              Upgrade Requests
            </Button>
            <Button to="view-users" variant="primary" size="sm">
              <Users size={14} aria-hidden="true" />
              Manage Users
            </Button>
          </>
        }
      />

      {loading ? (
        <LoadingState count={3} label="Loading platform overview..." />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Users"
              value={overview.users.length}
              detail="Registered accounts"
              icon={Users}
            />
            <StatCard
              label="Pending Upgrades"
              value={pendingRequests.length}
              detail="Awaiting admin decision"
              icon={ArrowUpCircle}
            />
            <StatCard
              label="Study Sessions"
              value={overview.sessionsCount}
              detail="Across all mentors"
              icon={BookOpen}
            />
            <StatCard
              label="Study Materials"
              value={overview.materialsCount}
              detail="Shared platform resources"
              icon={FileText}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Pending Upgrade Requests */}
            <Card className="p-6">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
                <div>
                  <h2 className="font-serif text-2xl text-ink">Upgrade Requests</h2>
                  <p className="text-xs text-ink-muted">Pending tutor upgrade applications</p>
                </div>
                <Button to="upgrade-the-user" variant="ghost" size="sm">
                  Review all
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Button>
              </div>

              {pendingRequests.length === 0 ? (
                <EmptyState
                  icon={ArrowUpCircle}
                  title="No pending requests"
                  description="All mentor upgrade applications have been processed."
                />
              ) : (
                <ul className="divide-y divide-ink/10 list-none m-0 p-0">
                  {pendingRequests.slice(0, 4).map((req) => {
                    const applicant = resolveApplicantInfo(req, overview.users);
                    return (
                      <li
                        key={req._id}
                        className="flex items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">
                            {applicant.name}
                          </p>
                          <p className="mt-1 line-clamp-1 text-xs text-ink-muted">
                            {req.message || "(No message)"}
                          </p>
                        </div>
                        <Badge tone="sand">Pending</Badge>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            {/* Recent Users */}
            <Card className="p-6">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
                <div>
                  <h2 className="font-serif text-2xl text-ink">User Accounts</h2>
                  <p className="text-xs text-ink-muted">Recent accounts from the directory</p>
                </div>
                <Button to="view-users" variant="ghost" size="sm">
                  Directory
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Button>
              </div>

              {overview.users.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No users loaded"
                  description="User accounts will appear here once returned by the server."
                />
              ) : (
                <ul className="divide-y divide-ink/10 list-none m-0 p-0">
                  {overview.users.slice(0, 4).map((account) => (
                    <li
                      key={account._id}
                      className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {account.name || "N/A"}
                        </p>
                        <p className="truncate text-xs text-ink-muted">{account.email}</p>
                      </div>
                      <Badge
                        tone={
                          account.role === "admin"
                            ? "terracotta"
                            : account.role === "tutor"
                              ? "sand"
                              : "sage"
                        }
                      >
                        <span className="capitalize">{account.role || "student"}</span>
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div>
            <h2 className="mb-4 font-serif text-2xl text-ink">Management Areas</h2>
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

export default Admin;
