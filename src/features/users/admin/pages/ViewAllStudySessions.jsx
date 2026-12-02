import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { BookOpen, Search, Trash2 } from "lucide-react";
import useAxios from "../../../../hooks/useAxios";
import PageHeader from "../../../../components/common/PageHeader";
import Card from "../../../../components/common/Card";
import Badge from "../../../../components/common/Badge";
import Button from "../../../../components/common/Button";
import LoadingState from "../../../../components/common/LoadingState";
import EmptyState from "../../../../components/common/EmptyState";
import ErrorState from "../../../../components/common/ErrorState";
import ConfirmationDialog from "../../../../components/common/ConfirmationDialog";
import { THEME_PALETTE } from "../../../../utils/utils";

const getStatusTone = (status) => {
  if (!status) return "neutral";
  const s = status.toLowerCase();
  if (s === "approved" || s === "ongoing" || s === "open") return "sage";
  if (s === "pending") return "sand";
  if (s === "rejected" || s === "closed") return "danger";
  return "neutral";
};

const ViewAllStudySessions = () => {
  const axios = useAxios();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("/sessions");
      setSessions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch study sessions:", err);
      setError("Failed to load study sessions.");
    } finally {
      setLoading(false);
    }
  }, [axios]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const confirmDelete = async () => {
    if (!targetDelete) return;
    setDeleting(true);
    try {
      await axios.delete(`/sessions/${targetDelete._id}`);
      setSessions((prev) => prev.filter((s) => s._id !== targetDelete._id));
      setTargetDelete(null);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Session deleted",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        showConfirmButton: false,
        timer: 2000,
      });
    } catch (err) {
      console.error("Failed to delete session:", err);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: "Failed to delete session",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        showConfirmButton: false,
        timer: 2200,
      });
    } finally {
      setDeleting(false);
    }
  };

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title?.toLowerCase().includes(q) ||
        s.tutorName?.toLowerCase().includes(q) ||
        s.creatorEmail?.toLowerCase().includes(q)
    );
  }, [sessions, searchQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Session Moderation"
        title="All Study Sessions"
        description="Inspect published sessions across mentors and remove entries when necessary."
      />

      <div className="relative max-w-md">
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
          placeholder="Search by session title, tutor, or email..."
          className="min-h-11 w-full rounded-lg border border-ink/20 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-terracotta"
        />
      </div>

      {loading ? (
        <LoadingState count={3} label="Loading study sessions..." />
      ) : error ? (
        <ErrorState title="Could not load sessions" description={error} onRetry={fetchSessions} />
      ) : filteredSessions.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={sessions.length === 0 ? "No study sessions available" : "No matching sessions"}
          description={
            sessions.length === 0
              ? "Study sessions published by mentors will appear here."
              : "Try another search phrase."
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div
            tabIndex={0}
            role="region"
            aria-label="All study sessions table"
            className="overflow-x-auto"
          >
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-ink/10 bg-paper">
                <tr>
                  <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    Session
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    Tutor
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    Fee
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    Reg. Ends
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {filteredSessions.map((session) => (
                  <tr key={session._id} className="hover:bg-paper/60 transition-colors">
                    <td className="px-4 py-3.5 font-medium text-ink max-w-xs">
                      <p className="truncate">{session.title || "Untitled Session"}</p>
                      {session.duration && (
                        <p className="text-xs text-ink-subtle">{session.duration}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-muted">
                      <p className="font-medium text-ink">{session.tutorName || "N/A"}</p>
                      {session.creatorEmail && (
                        <p className="text-ink-subtle">{session.creatorEmail}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={getStatusTone(session.status)}>
                        <span className="capitalize">{session.status || "N/A"}</span>
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-ink">
                      {Number(session.registrationFee || 0) === 0
                        ? "Free"
                        : `$${session.registrationFee}`}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-muted">
                      {session.registrationEndDate
                        ? new Date(session.registrationEndDate).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setTargetDelete(session)}
                        className="min-h-8 border-red-200 px-3 py-1 text-xs text-red-700 hover:border-red-400 hover:bg-red-50"
                      >
                        <Trash2 size={13} aria-hidden="true" />
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmationDialog
        open={Boolean(targetDelete)}
        onClose={() => setTargetDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        destructive
        title="Delete study session?"
        description={`"${targetDelete?.title || "This session"}" will be permanently removed.`}
        confirmLabel="Yes, delete session"
        cancelLabel="Cancel"
      />
    </div>
  );
};

export default ViewAllStudySessions;
