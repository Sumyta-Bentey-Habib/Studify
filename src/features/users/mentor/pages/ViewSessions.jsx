import React, { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { BookOpen, Calendar, Clock, PlusCircle, Search, Star, Trash2 } from "lucide-react";
import useAxios from "../../../../hooks/useAxios";
import { useAuth } from "../../../../contexts/authcontext/AuthContext";
import PageHeader from "../../../../components/common/PageHeader";
import Card from "../../../../components/common/Card";
import Badge from "../../../../components/common/Badge";
import Button from "../../../../components/common/Button";
import LoadingState from "../../../../components/common/LoadingState";
import EmptyState from "../../../../components/common/EmptyState";
import ErrorState from "../../../../components/common/ErrorState";
import ConfirmationDialog from "../../../../components/common/ConfirmationDialog";
import { THEME_PALETTE } from "../../../../utils/utils";

const ViewSessions = () => {
  const axios = useAxios();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState("");
  const [targetDelete, setTargetDelete] = useState(null);

  const {
    data: sessions = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["sessions"],
    queryFn: async () => {
      const res = await axios.get("/sessions");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await axios.delete(`/sessions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
    },
  });

  const confirmDelete = async () => {
    if (!targetDelete) return;
    try {
      await deleteMutation.mutateAsync(targetDelete._id);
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
    }
  };

  const mySessions = useMemo(() => {
    const owned = user?.email
      ? sessions.filter((s) => s.creatorEmail === user.email)
      : [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return owned;
    return owned.filter(
      (s) =>
        s.title?.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q)
    );
  }, [sessions, user?.email, searchQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentor Sessions"
        title="My Created Sessions"
        description="Review and manage study sessions published under your account."
        actions={
          <Button to="/dashboard/mentor/create-session" variant="primary" size="sm">
            <PlusCircle size={14} aria-hidden="true" />
            Create Session
          </Button>
        }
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
          aria-label="Search my sessions"
          placeholder="Filter your sessions by title..."
          className="min-h-11 w-full rounded-lg border border-ink/20 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-terracotta"
        />
      </div>

      {isLoading ? (
        <LoadingState count={3} label="Loading your sessions..." />
      ) : isError ? (
        <ErrorState
          title="Could not load sessions"
          description="Failed to retrieve sessions from the server."
          onRetry={refetch}
        />
      ) : mySessions.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No sessions found"
          description="Create a new study session to start teaching on Studify."
          action={
            <Button to="/dashboard/mentor/create-session" variant="primary" size="sm">
              Create Session
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {mySessions.map((s) => {
            const isFree = Number(s.registrationFee || 0) === 0;
            return (
              <Card key={s._id} className="flex flex-col justify-between p-6">
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <Badge tone="sage">
                      <span className="capitalize">{s.status || "Open"}</span>
                    </Badge>
                    <span className="text-sm font-semibold text-ink">
                      {isFree ? "Free" : `$${s.registrationFee}`}
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl leading-snug text-ink" title={s.title}>
                    {s.title}
                  </h2>
                  <p className="mt-1.5 text-xs text-ink-muted">
                    Tutor: <span className="font-medium text-ink">{s.tutorName}</span>
                  </p>

                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                    {s.description || "No description provided."}
                  </p>

                  <ul className="mt-4 space-y-1.5 text-xs text-ink-subtle list-none m-0 p-0">
                    <li className="flex items-center gap-1.5">
                      <Star size={13} className="text-terracotta" aria-hidden="true" />
                      <span>Rating: {s.averageRating ?? "N/A"}</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Clock size={13} aria-hidden="true" />
                      <span>Duration: {s.duration || "N/A"}</span>
                    </li>
                    {s.registrationEndDate && (
                      <li className="flex items-center gap-1.5">
                        <Calendar size={13} aria-hidden="true" />
                        <span>
                          Ends {new Date(s.registrationEndDate).toLocaleDateString()}
                        </span>
                      </li>
                    )}
                  </ul>
                </div>

                <div className="mt-6 border-t border-ink/10 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTargetDelete(s)}
                    className="w-full border-red-200 text-red-700 hover:border-red-400 hover:bg-red-50"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Delete Session
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(targetDelete)}
        onClose={() => setTargetDelete(null)}
        onConfirm={confirmDelete}
        loading={deleteMutation.isPending}
        destructive
        title="Delete this session?"
        description={`"${targetDelete?.title || "This session"}" will be permanently deleted. This action cannot be undone.`}
        confirmLabel="Yes, delete session"
        cancelLabel="Cancel"
      />
    </div>
  );
};

export default ViewSessions;
