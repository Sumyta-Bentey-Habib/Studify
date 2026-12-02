import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Clock, Star, User, Calendar } from "lucide-react";
import { sessionService } from "../../../services/sessionService";
import { useAuth } from "../../../contexts/authcontext/AuthContext";
import Container from "../../../components/common/Container";
import SectionHeading from "../../../components/common/SectionHeading";
import Card from "../../../components/common/Card";
import Badge from "../../../components/common/Badge";
import Button from "../../../components/common/Button";
import LoadingState from "../../../components/common/LoadingState";
import EmptyState from "../../../components/common/EmptyState";
import ErrorState from "../../../components/common/ErrorState";
import { getDashboardPathForRole, normalizeRole } from "../../../utils/utils";

const getStatusTone = (status) => {
  if (!status) return "neutral";
  const normalized = status.toLowerCase();
  if (normalized === "approved" || normalized === "ongoing" || normalized === "open") {
    return "sage";
  }
  if (normalized === "pending") return "sand";
  if (normalized === "rejected" || normalized === "closed") return "danger";
  return "neutral";
};

const StudySessionsSection = ({ limit }) => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await sessionService.getAll();
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch study sessions:", err);
      setError("We couldn't load live study sessions right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const userRole = normalizeRole(user?.role);
  const browseAllPath = user
    ? userRole === "student"
      ? "/dashboard/student/view-sessions"
      : getDashboardPathForRole(userRole)
    : "/login";

  const visibleSessions = limit ? sessions.slice(0, limit) : sessions;

  return (
    <section id="sessions" className="border-b border-ink/10 bg-paper py-20 sm:py-28">
      <Container>
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Featured Sessions"
            title="Live & upcoming study sessions"
            description="Explore real sessions hosted by Studify mentors. Sign in as a student to reserve a seat or review full schedules."
          />

          <Button to={browseAllPath} variant="outline" size="md" className="self-start md:self-auto">
            {user ? "Open Sessions Workspace" : "Sign in to Book"}
            <ArrowUpRight size={15} aria-hidden="true" />
          </Button>
        </div>

        {loading ? (
          <LoadingState count={limit || 3} label="Loading study sessions..." />
        ) : error ? (
          <ErrorState
            title="Study sessions unavailable"
            description={error}
            onRetry={fetchSessions}
          />
        ) : visibleSessions.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No study sessions published yet"
            description="New mentor-led sessions will appear here as soon as they are published."
            action={
              !user && (
                <Button to="/register" variant="primary" size="sm">
                  Create an account
                </Button>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleSessions.map((session) => {
              const isFree = Number(session.registrationFee || 0) === 0;
              const detailLink =
                user && userRole === "student"
                  ? `/dashboard/student/view-sessions/${session._id}`
                  : browseAllPath;

              return (
                <Card
                  key={session._id}
                  as="article"
                  className="flex flex-col justify-between p-6 hover:border-ink/25"
                >
                  <div>
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <Badge tone={getStatusTone(session.status)}>
                        <span className="capitalize">{session.status || "Scheduled"}</span>
                      </Badge>
                      <span className="text-sm font-semibold text-ink">
                        {isFree ? "Free" : `$${session.registrationFee}`}
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl leading-snug text-ink">
                      {session.title || "Untitled Session"}
                    </h3>

                    <p className="mt-2.5 inline-flex items-center gap-2 text-sm text-ink-muted">
                      <User size={14} className="text-terracotta" aria-hidden="true" />
                      <span>{session.tutorName || "Studify Mentor"}</span>
                    </p>

                    {session.description && (
                      <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                        {session.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 border-t border-ink/10 pt-4 flex items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-ink-subtle">
                      {session.duration && (
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} aria-hidden="true" />
                          {session.duration}
                        </span>
                      )}
                      {session.averageRating !== undefined && (
                        <span className="inline-flex items-center gap-1 text-ink">
                          <Star size={13} className="text-terracotta" aria-hidden="true" />
                          {session.averageRating || "New"}
                        </span>
                      )}
                    </div>

                    <Button to={detailLink} variant="ghost" size="sm" className="px-3">
                      {user && userRole === "student" ? "View session" : "Join"}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
};

export default StudySessionsSection;
