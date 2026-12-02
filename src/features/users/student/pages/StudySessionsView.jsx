import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { Calendar, Clock, Search, User } from "lucide-react";
import useAxios from "../../../../hooks/useAxios";
import { useAuth } from "../../../../contexts/authcontext/AuthContext";
import PageHeader from "../../../../components/common/PageHeader";
import Card from "../../../../components/common/Card";
import Badge from "../../../../components/common/Badge";
import Button from "../../../../components/common/Button";
import LoadingState from "../../../../components/common/LoadingState";
import EmptyState from "../../../../components/common/EmptyState";
import ErrorState from "../../../../components/common/ErrorState";
import { THEME_PALETTE } from "../../../../utils/utils";

const StudySessionsView = () => {
  const axios = useAxios();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingId, setBookingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [feeFilter, setFeeFilter] = useState("all");

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("/sessions");
      setSessions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch sessions. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [axios]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const isRegistrationOpen = (endDate) => {
    if (!endDate) return true;
    return new Date() <= new Date(endDate);
  };

  const handleBookSession = async (session) => {
    setBookingId(session._id);
    try {
      const booking = {
        sessionId: session._id,
        title: session.title,
        tutorName: session.tutorName,
        studentName: user?.displayName || user?.email || "Unknown",
        bookedAt: new Date(),
        classStartTime: session.classStartTime,
        duration: session.duration,
        registrationFee: session.registrationFee,
      };

      const res = await axios.post("/booked-sessions", booking);
      if (res.data.insertedId) {
        Swal.fire({
          icon: "success",
          title: "Booked!",
          text: `Successfully booked session: ${session.title}`,
          background: THEME_PALETTE.paper,
          color: THEME_PALETTE.ink,
          confirmButtonColor: THEME_PALETTE.terracotta,
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        throw new Error("Booking failed");
      }
    } catch (err) {
      console.error("Booking failed:", err);
      Swal.fire({
        icon: "error",
        title: "Booking Failed",
        text: "Please try again.",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        confirmButtonColor: THEME_PALETTE.terracotta,
      });
    } finally {
      setBookingId(null);
    }
  };

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      const matchesQuery =
        !q ||
        s.title?.toLowerCase().includes(q) ||
        s.tutorName?.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q);
      const fee = Number(s.registrationFee || 0);
      const matchesFee =
        feeFilter === "all" ||
        (feeFilter === "free" && fee === 0) ||
        (feeFilter === "paid" && fee > 0);
      return matchesQuery && matchesFee;
    });
  }, [sessions, searchQuery, feeFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Explore"
        title="Available Study Sessions"
        description="Browse mentor-led study sessions, inspect details, or book open seats directly."
      />

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search study sessions"
            placeholder="Search by title, tutor, or topic..."
            className="min-h-11 w-full rounded-lg border border-ink/20 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-terracotta"
          />
        </div>

        <div className="flex items-center gap-2" role="group" aria-label="Filter by fee">
          {[
            { id: "all", label: "All" },
            { id: "free", label: "Free" },
            { id: "paid", label: "Paid" },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setFeeFilter(option.id)}
              aria-pressed={feeFilter === option.id}
              className={`min-h-10 rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer ${
                feeFilter === option.id
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/15 bg-white text-ink-muted hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState count={3} label="Loading study sessions..." />
      ) : error ? (
        <ErrorState title="Could not load sessions" description={error} onRetry={fetchSessions} />
      ) : filteredSessions.length === 0 ? (
        <EmptyState
          title="No matching sessions found"
          description={
            sessions.length === 0
              ? "No study sessions are available right now."
              : "Try clearing your search or switching the fee filter."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredSessions.map((s) => {
            const open = isRegistrationOpen(s.registrationEndDate);
            const isFree = Number(s.registrationFee || 0) === 0;
            return (
              <Card key={s._id} className="flex flex-col justify-between p-6">
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <Badge tone={open ? "sage" : "neutral"}>
                      {open ? "Registration Open" : "Registration Closed"}
                    </Badge>
                    <span className="text-sm font-semibold text-ink">
                      {isFree ? "Free" : `$${s.registrationFee}`}
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl leading-snug text-ink">
                    {s.title || "Untitled Session"}
                  </h2>

                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-ink-muted">
                    <User size={14} className="text-terracotta" aria-hidden="true" />
                    <span>{s.tutorName || "Mentor"}</span>
                  </p>

                  {s.description && (
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                      {s.description}
                    </p>
                  )}

                  <div className="mt-4 space-y-1.5 text-xs text-ink-subtle">
                    {s.registrationEndDate && (
                      <p className="inline-flex items-center gap-1.5">
                        <Calendar size={13} aria-hidden="true" />
                        <span>
                          Ends {new Date(s.registrationEndDate).toLocaleDateString()}
                        </span>
                      </p>
                    )}
                    {s.duration && (
                      <p className="flex items-center gap-1.5">
                        <Clock size={13} aria-hidden="true" />
                        <span>{s.duration}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2 border-t border-ink/10 pt-4">
                  {open && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={bookingId === s._id}
                      onClick={() => handleBookSession(s)}
                      className="w-full"
                    >
                      {bookingId === s._id ? "Booking..." : "Book Now"}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`${s._id}`)}
                    className="w-full"
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudySessionsView;
