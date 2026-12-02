import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { BookmarkPlus, ExternalLink, FolderOpen, Search } from "lucide-react";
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

const ViewMaterials = () => {
  const axios = useAxios();
  const { user } = useAuth();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchMaterials = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("/materials");
      setMaterials(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setError("Failed to load study materials.");
    } finally {
      setLoading(false);
    }
  }, [axios]);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const handleSaveMaterial = async (material) => {
    if (!user?.email) {
      Swal.fire({
        icon: "warning",
        title: "Not logged in",
        text: "You must be logged in to save materials.",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        confirmButtonColor: THEME_PALETTE.terracotta,
      });
      return;
    }

    setSavingId(material._id);
    try {
      const payload = {
        userEmail: user.email,
        materialId: material._id,
        subjectName: material.subjectName,
        imageUrl: material.imageUrl,
        driveLink: material.driveLink,
        otherLink: material.otherLink,
        savedAt: new Date(),
      };
      const res = await axios.post("/student-materials", payload);

      if (res.data.insertedId) {
        Swal.fire({
          icon: "success",
          title: "Saved",
          text: `"${material.subjectName}" was saved to your materials library.`,
          background: THEME_PALETTE.paper,
          color: THEME_PALETTE.ink,
          confirmButtonColor: THEME_PALETTE.terracotta,
        });
      } else {
        throw new Error("Save did not return insertedId");
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Could not save",
        text: "Error saving material. Please try again.",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        confirmButtonColor: THEME_PALETTE.terracotta,
      });
    } finally {
      setSavingId(null);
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
        eyebrow="Resources"
        title="Available Study Materials"
        description="Browse mentor-uploaded visual guides and links, and save resources to your library."
        actions={
          <Button to="/dashboard/student/study-materials" variant="outline" size="sm">
            View Saved Library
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
          aria-label="Filter materials by subject"
          placeholder="Search by subject name..."
          className="min-h-11 w-full rounded-lg border border-ink/20 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-terracotta"
        />
      </div>

      {loading ? (
        <LoadingState count={3} label="Loading study materials..." />
      ) : error ? (
        <ErrorState title="Could not load materials" description={error} onRetry={fetchMaterials} />
      ) : filteredMaterials.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title={materials.length === 0 ? "No materials uploaded yet" : "No matching materials"}
          description={
            materials.length === 0
              ? "Check back when mentors upload new resources."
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
                    alt={material.subjectName || "Study material preview"}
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
                    {material.subjectName || "Untitled Subject"}
                  </h2>

                  <div className="mt-4 flex flex-col gap-2 text-xs">
                    {material.imageUrl && (
                      <a
                        href={material.imageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-ink-muted hover:text-ink hover:underline"
                      >
                        Open Image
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
                        External Resource Link
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-6 border-t border-ink/10 pt-4">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={savingId === material._id}
                    onClick={() => handleSaveMaterial(material)}
                    className="w-full"
                  >
                    <BookmarkPlus size={15} aria-hidden="true" />
                    {savingId === material._id ? "Saving..." : "Save Material"}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ViewMaterials;
