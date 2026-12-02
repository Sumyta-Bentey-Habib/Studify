import React, { useCallback, useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  CalendarCheck,
  Clock,
  FilePlus2,
  GraduationCap,
  NotebookPen,
} from "lucide-react";
import { useAuth } from "../../../../contexts/authcontext/AuthContext";
import { sessionService } from "../../../../services/sessionService";
import { materialService } from "../../../../services/materialService";
import { noteService } from "../../../../services/noteService";
import PageHeader from "../../../../components/common/PageHeader";
import StatCard from "../../../../components/common/StatCard";
import Card from "../../../../components/common/Card";
import Button from "../../../../components/common/Button";
import LoadingState from "../../../../components/common/LoadingState";
import EmptyState from "../../../../components/common/EmptyState";
import { getRoleNavItems } from "../../../../utils/dashboardNavigation";

const Student = () => {
  const { user } = useAuth();
  const location = useLocation();
  const normalizedPath = location.pathname.replace(/\/+$/, "");
  const isRoot = normalizedPath === "/dashboard/student";

  const [overview, setOverview] = useState({
    bookedSessions: [],
    savedMaterials: [],
    notes: [],
    availableSessionsCount: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    if (!isRoot || !user?.email) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [bookedRes, savedRes, notesRes, allSessionsRes] = await Promise.allSettled([
        sessionService.getBooked(),
        materialService.getSavedByStudent(user.email),
        noteService.getByUserEmail(user.email),
        sessionService.getAll(),
      ]);

      setOverview({
        bookedSessions:
          bookedRes.status === "fulfilled" && Array.isArray(bookedRes.value)
            ? bookedRes.value
            : [],
        savedMaterials:
          savedRes.status === "fulfilled" && Array.isArray(savedRes.value)
            ? savedRes.value
            : [],
        notes:
          notesRes.status === "fulfilled" && Array.isArray(notesRes.value)
            ? notesRes.value
            : [],
        availableSessionsCount:
          allSessionsRes.status === "fulfilled" && Array.isArray(allSessionsRes.value)
            ? allSessionsRes.value.length
            : 0,
      });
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

  const quickLinks = getRoleNavItems("student").filter((item) => !item.end);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Student Workspace"
        title={`Welcome back${user?.displayName ? `, ${user.displayName}` : ""}`}
        description="Track your booked study sessions, saved materials, and private notes."
        actions={
          <>
            <Button to="view-sessions" variant="outline" size="sm">
              <BookOpen size={14} aria-hidden="true" />
              Browse Sessions
            </Button>
            <Button to="create-note" variant="primary" size="sm">
              <FilePlus2 size={14} aria-hidden="true" />
              New Note
            </Button>
          </>
        }
      />

      {loading ? (
        <LoadingState count={3} label="Loading student overview..." />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Booked Sessions"
              value={overview.bookedSessions.length}
              detail="Active reservations"
              icon={CalendarCheck}
            />
            <StatCard
              label="Saved Materials"
              value={overview.savedMaterials.length}
              detail="In your library"
              icon={GraduationCap}
            />
            <StatCard
              label="Personal Notes"
              value={overview.notes.length}
              detail="Private to your account"
              icon={NotebookPen}
            />
            <StatCard
              label="Available Sessions"
              value={overview.availableSessionsCount}
              detail="Published on Studify"
              icon={BookOpen}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Booked Sessions Preview */}
            <Card className="p-6">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
                <div>
                  <h2 className="font-serif text-2xl text-ink">Booked Sessions</h2>
                  <p className="text-xs text-ink-muted">Your recent reserved sessions</p>
                </div>
                <Button to="booked-session" variant="ghost" size="sm">
                  View all
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Button>
              </div>

              {overview.bookedSessions.length === 0 ? (
                <EmptyState
                  icon={CalendarCheck}
                  title="No booked sessions yet"
                  description="Browse live sessions to reserve your first study group."
                  action={
                    <Button to="view-sessions" variant="primary" size="sm">
                      Browse Sessions
                    </Button>
                  }
                />
              ) : (
                <ul className="divide-y divide-ink/10 list-none m-0 p-0">
                  {overview.bookedSessions.slice(0, 3).map((session) => (
                    <li key={session._id} className="py-3.5 first:pt-0 last:pb-0">
                      <p className="text-sm font-semibold text-ink">
                        {session.title || "Untitled Session"}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                        <span>Tutor: {session.tutorName || "N/A"}</span>
                        {session.duration && (
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} aria-hidden="true" />
                            {session.duration}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Recent Notes Preview */}
            <Card className="p-6">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
                <div>
                  <h2 className="font-serif text-2xl text-ink">Recent Notes</h2>
                  <p className="text-xs text-ink-muted">Private study notes in your account</p>
                </div>
                <Button to="view-notes" variant="ghost" size="sm">
                  View all
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Button>
              </div>

              {overview.notes.length === 0 ? (
                <EmptyState
                  icon={NotebookPen}
                  title="No notes written yet"
                  description="Capture key concepts and study reminders privately."
                  action={
                    <Button to="create-note" variant="primary" size="sm">
                      Create Note
                    </Button>
                  }
                />
              ) : (
                <ul className="divide-y divide-ink/10 list-none m-0 p-0">
                  {overview.notes.slice(0, 3).map((note) => (
                    <li key={note._id || note.insertedId} className="py-3.5 first:pt-0 last:pb-0">
                      <p className="text-sm font-semibold text-ink">{note.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                        {note.content}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="mb-4 font-serif text-2xl text-ink">Quick Access</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

export default Student;
