import React, { useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Calendar, Clock, Trash2, User } from "lucide-react";
import useAxios from "../../../../hooks/useAxios";
import PageHeader from "../../../../components/common/PageHeader";
import Card from "../../../../components/common/Card";
import Button from "../../../../components/common/Button";
import LoadingState from "../../../../components/common/LoadingState";
import EmptyState from "../../../../components/common/EmptyState";
import ErrorState from "../../../../components/common/ErrorState";
import ConfirmationDialog from "../../../../components/common/ConfirmationDialog";
import { THEME_PALETTE } from "../../../../utils/utils";

const BookedSession = () => {
  const axios = useAxios();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [targetCancel, setTargetCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchBookedSessions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("/booked-sessions");
      setSessions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setError("Could not load your booked sessions.");
    } finally {
      setLoading(false);
    }
  }, [axios]);

  useEffect(() => {
    fetchBookedSessions();
  }, [fetchBookedSessions]);

  const confirmCancel = async () => {
    if (!targetCancel) return;
    setCancelling(true);
    try {
      await axios.delete(`/booked-sessions/${targetCancel._id}`);
      setSessions((prev) => prev.filter((s) => s._id !== targetCancel._id));
      setTargetCancel(null);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Session cancelled",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        showConfirmButton: false,
        timer: 2000,
      });
    } catch (err) {
      console.error(err);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: "Failed to cancel session",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        showConfirmButton: false,
        timer: 2200,
      });
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Schedule"
        title="My Booked Sessions"
        description="Sessions you have reserved. Cancel a booking if your plans change."
        actions={
          <Button to="/dashboard/student/view-sessions" variant="outline" size="sm">
            Browse More Sessions
          </Button>
        }
      />

      {loading ? (
        <LoadingState count={3} label="Loading booked sessions..." />
      ) : error ? (
        <ErrorState title="Could not load bookings" description={error} onRetry={fetchBookedSessions} />
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No sessions booked yet"
          description="Explore available mentor-led sessions and book your seat."
          action={
            <Button to="/dashboard/student/view-sessions" variant="primary" size="sm">
              Explore Sessions
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {sessions.map((session) => (
            <Card key={session._id} className="flex flex-col justify-between p-6">
              <div>
                <h2 className="font-serif text-2xl text-ink">
                  {session.title || "Booked Session"}
                </h2>
                <div className="mt-4 space-y-2 text-sm text-ink-muted">
                  <p className="flex items-center gap-2">
                    <User size={15} className="text-terracotta" aria-hidden="true" />
                    <span>
                      Tutor: <strong className="font-medium text-ink">{session.tutorName || "N/A"}</strong>
                    </span>
                  </p>
                  {session.studentName && (
                    <p className="flex items-center gap-2">
                      <User size={15} className="text-ink-subtle" aria-hidden="true" />
                      <span>Student: {session.studentName}</span>
                    </p>
                  )}
                  <p className="flex items-center gap-2">
                    <Calendar size={15} className="text-terracotta" aria-hidden="true" />
                    <span>
                      {session.classStartTime
                        ? new Date(session.classStartTime).toLocaleString("en-US")
                        : "Schedule TBD"}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock size={15} className="text-ink-subtle" aria-hidden="true" />
                    <span>Duration: {session.duration || "N/A"}</span>
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-ink/10 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setTargetCancel(session)}
                  className="border-red-200 text-red-700 hover:border-red-400 hover:bg-red-50"
                >
                  <Trash2 size={14} aria-hidden="true" />
                  Cancel Booking
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(targetCancel)}
        onClose={() => setTargetCancel(null)}
        onConfirm={confirmCancel}
        loading={cancelling}
        destructive
        title="Cancel this booked session?"
        description={`This will remove "${targetCancel?.title || "this session"}" from your booked schedule.`}
        confirmLabel="Yes, cancel booking"
        cancelLabel="Keep booking"
      />
    </div>
  );
};

export default BookedSession;
