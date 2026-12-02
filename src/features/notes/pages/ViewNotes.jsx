import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { FilePlus2, FileText, Search, Trash2 } from "lucide-react";
import useAxios from "../../../hooks/useAxios";
import { useAuth } from "../../../contexts/authcontext/AuthContext";
import PageHeader from "../../../components/common/PageHeader";
import Card from "../../../components/common/Card";
import Button from "../../../components/common/Button";
import LoadingState from "../../../components/common/LoadingState";
import EmptyState from "../../../components/common/EmptyState";
import ErrorState from "../../../components/common/ErrorState";
import ConfirmationDialog from "../../../components/common/ConfirmationDialog";
import { THEME_PALETTE } from "../../../utils/utils";

const ViewNotes = () => {
  const { user } = useAuth();
  const axios = useAxios();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchNotes = useCallback(async () => {
    if (!user?.email) {
      setError("You must be logged in to view your notes.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`/notes?userEmail=${encodeURIComponent(user.email)}`);
      setNotes(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch notes:", err);
      setError("Failed to load your notes.");
    } finally {
      setLoading(false);
    }
  }, [axios, user?.email]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const confirmDelete = async () => {
    if (!targetDelete) return;
    const noteId = targetDelete._id || targetDelete.insertedId;
    setDeleting(true);
    try {
      await axios.delete(`/notes/${noteId}`);
      setNotes((prev) => prev.filter((n) => (n._id || n.insertedId) !== noteId));
      setTargetDelete(null);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Note deleted",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        showConfirmButton: false,
        timer: 2000,
      });
    } catch (err) {
      console.error("Failed to delete note:", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to delete note.",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        confirmButtonColor: THEME_PALETTE.terracotta,
      });
    } finally {
      setDeleting(false);
    }
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title?.toLowerCase().includes(q) ||
        n.content?.toLowerCase().includes(q)
    );
  }, [notes, searchQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Personal Notebook"
        title="My Notes"
        description="Private study notes linked exclusively to your account."
        actions={
          <Button to="/dashboard/student/create-note" variant="primary" size="sm">
            <FilePlus2 size={14} aria-hidden="true" />
            Create Note
          </Button>
        }
      />

      {notes.length > 0 && (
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
            aria-label="Search personal notes"
            placeholder="Search notes by title or text..."
            className="min-h-11 w-full rounded-lg border border-ink/20 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-terracotta"
          />
        </div>
      )}

      {loading ? (
        <LoadingState count={3} label="Loading your notes..." />
      ) : error ? (
        <ErrorState title="Could not load notes" description={error} onRetry={fetchNotes} />
      ) : filteredNotes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={notes.length === 0 ? "No notes created yet" : "No matching notes"}
          description={
            notes.length === 0
              ? "Write your first note to keep concepts and reminders organized."
              : "Try another search phrase."
          }
          action={
            notes.length === 0 && (
              <Button to="/dashboard/student/create-note" variant="primary" size="sm">
                Write First Note
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredNotes.map((note) => {
            const noteId = note._id || note.insertedId;
            return (
              <Card key={noteId} className="flex flex-col justify-between p-6">
                <div>
                  <h2 className="font-serif text-2xl text-ink">{note.title}</h2>
                  {note.imageUrl && (
                    <div className="mt-4 overflow-hidden rounded-lg border border-ink/10 bg-paper-subtle">
                      <img
                        src={note.imageUrl}
                        alt={note.title || "Note attachment"}
                        loading="lazy"
                        className="max-h-48 w-full object-cover"
                      />
                    </div>
                  )}
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">
                    {note.content}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
                  <time
                    dateTime={note.createdAt}
                    className="text-xs text-ink-subtle"
                  >
                    {note.createdAt
                      ? new Date(note.createdAt).toLocaleString()
                      : ""}
                  </time>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTargetDelete(note)}
                    className="border-red-200 text-red-700 hover:border-red-400 hover:bg-red-50"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Delete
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
        loading={deleting}
        destructive
        title="Delete this note?"
        description={`"${targetDelete?.title || "This note"}" will be permanently deleted.`}
        confirmLabel="Yes, delete note"
        cancelLabel="Cancel"
      />
    </div>
  );
};

export default ViewNotes;
