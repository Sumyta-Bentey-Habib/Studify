import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ExternalLink, GraduationCap, Search } from "lucide-react";
import useAxios from "../../../../hooks/useAxios";
import { useAuth } from "../../../../contexts/authcontext/AuthContext";
import PageHeader from "../../../../components/common/PageHeader";
import Card from "../../../../components/common/Card";
import Badge from "../../../../components/common/Badge";
import Button from "../../../../components/common/Button";
import LoadingState from "../../../../components/common/LoadingState";
import EmptyState from "../../../../components/common/EmptyState";
import ErrorState from "../../../../components/common/ErrorState";

const StudentMaterials = () => {
  const { user } = useAuth();
  const axios = useAxios();
  const [savedMaterials, setSavedMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchSavedMaterials = useCallback(async () => {
    if (!user?.email) {
      setError("You must be logged in to see your saved materials.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await axios.get(
        `/student-materials?userEmail=${encodeURIComponent(user.email)}`
      );
      setSavedMaterials(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch saved materials:", err);
      setError("Failed to load saved materials.");
    } finally {
      setLoading(false);
    }
  }, [axios, user?.email]);

  useEffect(() => {
    fetchSavedMaterials();
  }, [fetchSavedMaterials]);

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return savedMaterials;
    return savedMaterials.filter((m) => m.subjectName?.toLowerCase().includes(q));
  }, [savedMaterials, searchQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Personal Library"
        title="My Saved Materials"
        description="Resources you have saved for quick reference across study sessions."
        actions={
          <Button to="/dashboard/student/view-materials" variant="outline" size="sm">
            Browse All Materials
          </Button>
        }
      />

      {savedMaterials.length > 0 && (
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
            aria-label="Search saved materials"
            placeholder="Filter saved materials by subject..."
            className="min-h-11 w-full rounded-lg border border-ink/20 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-terracotta"
          />
        </div>
      )}

      {loading ? (
        <LoadingState count={3} label="Loading saved materials..." />
      ) : error ? (
        <ErrorState title="Could not load saved materials" description={error} onRetry={fetchSavedMaterials} />
      ) : filteredMaterials.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title={savedMaterials.length === 0 ? "No saved materials yet" : "No matching materials"}
          description={
            savedMaterials.length === 0
              ? "Browse available study materials and save helpful guides to your library."
              : "Try adjusting your search query."
          }
          action={
            savedMaterials.length === 0 && (
              <Button to="/dashboard/student/view-materials" variant="primary" size="sm">
                Browse Study Materials
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredMaterials.map((material) => (
            <Card
              key={material._id || material.materialId}
              className="flex flex-col overflow-hidden"
            >
              {material.imageUrl && (
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-ink/10 bg-paper-subtle">
                  <img
                    src={material.imageUrl}
                    alt={material.subjectName || "Saved material"}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <Badge tone="sand" className="mb-3">
                    Saved Resource
                  </Badge>
                  <h2 className="font-serif text-2xl text-ink">
                    {material.subjectName || "Untitled Subject"}
                  </h2>
                </div>

                <div className="mt-5 flex flex-col gap-2 border-t border-ink/10 pt-4 text-xs">
                  {material.imageUrl ? (
                    <a
                      href={material.imageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-ink-muted hover:text-ink hover:underline"
                    >
                      View Image
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ) : (
                    <p className="text-ink-subtle italic">No image available.</p>
                  )}

                  {material.driveLink ? (
                    <a
                      href={material.driveLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-terracotta-hover hover:underline"
                    >
                      Google Drive Link
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ) : (
                    <p className="text-ink-subtle italic">No Google Drive link.</p>
                  )}

                  {material.otherLink ? (
                    <a
                      href={material.otherLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-ink-muted hover:text-ink hover:underline"
                    >
                      Other Resource Link
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ) : (
                    <p className="text-ink-subtle italic">No other link.</p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentMaterials;
