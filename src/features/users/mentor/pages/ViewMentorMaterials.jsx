import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ExternalLink, FolderOpen, Search, Upload } from "lucide-react";
import { materialService } from "../../../../services/materialService";
import PageHeader from "../../../../components/common/PageHeader";
import Card from "../../../../components/common/Card";
import Badge from "../../../../components/common/Badge";
import Button from "../../../../components/common/Button";
import LoadingState from "../../../../components/common/LoadingState";
import EmptyState from "../../../../components/common/EmptyState";
import ErrorState from "../../../../components/common/ErrorState";

const ViewMentorMaterials = () => {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchMaterials = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await materialService.getAll();
      setMaterials(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch materials:", err);
      setError("Failed to load uploaded study materials.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return materials;
    return materials.filter((m) => m.subjectName?.toLowerCase().includes(q));
  }, [materials, searchQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentor Resources"
        title="Uploaded Study Materials"
        description="Review visual study guides and shared links currently available to learners."
        actions={
          <Button to="/dashboard/mentor/upload-materials" variant="primary" size="sm">
            <Upload size={14} aria-hidden="true" />
            Upload Material
          </Button>
        }
      />

      {materials.length > 0 && (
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
            aria-label="Search uploaded materials"
            placeholder="Filter by subject name..."
            className="min-h-11 w-full rounded-lg border border-ink/20 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-terracotta"
          />
        </div>
      )}

      {loading ? (
        <LoadingState count={3} label="Loading materials..." />
      ) : error ? (
        <ErrorState title="Could not load materials" description={error} onRetry={fetchMaterials} />
      ) : filteredMaterials.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title={materials.length === 0 ? "No materials uploaded yet" : "No matching materials"}
          description={
            materials.length === 0
              ? "Upload study guides and resource links to support your sessions."
              : "Try another subject search term."
          }
          action={
            materials.length === 0 && (
              <Button to="/dashboard/mentor/upload-materials" variant="primary" size="sm">
                Upload First Material
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredMaterials.map((material) => (
            <Card key={material._id} className="flex flex-col overflow-hidden">
              {material.imageUrl && (
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-ink/10 bg-paper-subtle">
                  <img
                    src={material.imageUrl}
                    alt={material.subjectName || "Uploaded material"}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <Badge tone="sage" className="mb-3">
                    Shared Resource
                  </Badge>
                  <h2 className="font-serif text-2xl text-ink">
                    {material.subjectName || "Untitled Subject"}
                  </h2>
                </div>

                <div className="mt-5 flex flex-col gap-2 border-t border-ink/10 pt-4 text-xs">
                  {material.imageUrl && (
                    <a
                      href={material.imageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-ink-muted hover:text-ink hover:underline"
                    >
                      View Image
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  )}
                  {material.driveLink && (
                    <a
                      href={material.driveLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-terracotta-hover hover:underline"
                    >
                      Google Drive Link
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  )}
                  {material.otherLink && (
                    <a
                      href={material.otherLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-ink-muted hover:text-ink hover:underline"
                    >
                      Other Link
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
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

export default ViewMentorMaterials;
