import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { ExternalLink, FileText, Search, Trash2 } from "lucide-react";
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

const ViewAllStudyMaterials = () => {
  const axios = useAxios();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMaterials = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("/materials");
      setMaterials(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch study materials:", err);
      setError("Failed to load study materials.");
    } finally {
      setLoading(false);
    }
  }, [axios]);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const confirmDelete = async () => {
    if (!targetDelete) return;
    setDeleting(true);
    try {
      await axios.delete(`/materials/${targetDelete._id}`);
      setMaterials((prev) => prev.filter((m) => m._id !== targetDelete._id));
      setTargetDelete(null);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Material deleted",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        showConfirmButton: false,
        timer: 2000,
      });
    } catch (err) {
      console.error("Failed to delete material:", err);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: "Failed to delete material",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        showConfirmButton: false,
        timer: 2200,
      });
    } finally {
      setDeleting(false);
    }
  };

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return materials;
    return materials.filter((m) => m.subjectName?.toLowerCase().includes(q));
  }, [materials, searchQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Resource Moderation"
        title="All Study Materials"
        description="Inspect uploaded materials and remove outdated or invalid resources."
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
            aria-label="Search study materials"
            placeholder="Search by subject name..."
            className="min-h-11 w-full rounded-lg border border-ink/20 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-terracotta"
          />
        </div>
      )}

      {loading ? (
        <LoadingState count={3} label="Loading study materials..." />
      ) : error ? (
        <ErrorState title="Could not load materials" description={error} onRetry={fetchMaterials} />
      ) : filteredMaterials.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={materials.length === 0 ? "No study materials available" : "No matching materials"}
          description={
            materials.length === 0
              ? "Study materials uploaded by mentors will appear here."
              : "Try another subject search term."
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
                    alt={material.subjectName || "Study Material"}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <Badge tone="sage" className="mb-3">
                    Study Material
                  </Badge>
                  <h2 className="font-serif text-2xl text-ink">
                    {material.subjectName || "No Subject"}
                  </h2>

                  <div className="mt-4 flex flex-col gap-2 text-xs">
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
                      <p className="text-ink-subtle italic">No image.</p>
                    )}
                    {material.driveLink ? (
                      <a
                        href={material.driveLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-terracotta-hover hover:underline"
                      >
                        Google Drive
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    ) : (
                      <p className="text-ink-subtle italic">No Drive link.</p>
                    )}
                    {material.otherLink ? (
                      <a
                        href={material.otherLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-ink-muted hover:text-ink hover:underline"
                      >
                        Other Link
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    ) : (
                      <p className="text-ink-subtle italic">No other link.</p>
                    )}
                  </div>
                </div>

                <div className="mt-6 border-t border-ink/10 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTargetDelete(material)}
                    className="w-full border-red-200 text-red-700 hover:border-red-400 hover:bg-red-50"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Delete Material
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(targetDelete)}
        onClose={() => setTargetDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        destructive
        title="Delete study material?"
        description={`"${targetDelete?.subjectName || "This material"}" will be permanently removed.`}
        confirmLabel="Yes, delete material"
        cancelLabel="Cancel"
      />
    </div>
  );
};

export default ViewAllStudyMaterials;
