import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, ExternalLink, FolderOpen, FileText } from "lucide-react";
import { materialService } from "../../services/materialService";
import { useAuth } from "../../contexts/authcontext/AuthContext";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";
import Card from "../common/Card";
import Badge from "../common/Badge";
import Button from "../common/Button";
import LoadingState from "../common/LoadingState";
import EmptyState from "../common/EmptyState";
import { getDashboardPathForRole, normalizeRole } from "../../utils/utils";

const FeaturedMaterialsSection = ({ limit = 3 }) => {
  const { user } = useAuth();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requiresAuthOrUnavailable, setRequiresAuthOrUnavailable] = useState(false);

  const fetchMaterials = useCallback(async () => {
    setLoading(true);
    setRequiresAuthOrUnavailable(false);
    try {
      const data = await materialService.getAll();
      setMaterials(Array.isArray(data) ? data : []);
    } catch {
      setRequiresAuthOrUnavailable(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const userRole = normalizeRole(user?.role);
  const materialsPath = user
    ? userRole === "student"
      ? "/dashboard/student/view-materials"
      : userRole === "admin"
        ? "/dashboard/admin/view-study-materials"
        : getDashboardPathForRole(userRole)
    : "/login";

  const visibleMaterials = materials.slice(0, limit);

  return (
    <section id="materials" className="border-b border-ink/10 bg-paper py-20 sm:py-28">
      <Container>
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Study Materials"
            title="Curated guides & shared resources"
            description="Mentors share visual references, Google Drive packs, and supplementary reading links that students can save directly to their accounts."
          />

          <Button to={materialsPath} variant="outline" size="md" className="self-start md:self-auto">
            {user ? "Open Materials Library" : "Sign in to Access"}
            <ArrowUpRight size={15} aria-hidden="true" />
          </Button>
        </div>

        {loading ? (
          <LoadingState count={limit} label="Loading study materials..." />
        ) : requiresAuthOrUnavailable ? (
          <EmptyState
            icon={FolderOpen}
            title="Sign in to browse shared study materials"
            description="Study materials uploaded by Studify mentors—including reference images and Drive links—are available once you log in."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button to="/login" variant="primary" size="sm">
                  Log in to View
                </Button>
                <Button to="/register" variant="outline" size="sm">
                  Create Account
                </Button>
              </div>
            }
          />
        ) : visibleMaterials.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No study materials uploaded yet"
            description="Uploaded mentor materials and reference links will appear here once shared."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleMaterials.map((material) => (
              <Card
                key={material._id}
                as="article"
                className="flex flex-col overflow-hidden hover:border-ink/25"
              >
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
                      Study Resource
                    </Badge>
                    <h3 className="font-serif text-2xl text-ink">
                      {material.subjectName || "Untitled Subject"}
                    </h3>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4 text-xs">
                    <div className="flex flex-wrap gap-3">
                      {material.driveLink && (
                        <a
                          href={material.driveLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-terracotta-hover hover:underline"
                        >
                          Drive Link
                          <ExternalLink size={12} aria-hidden="true" />
                        </a>
                      )}
                      {material.otherLink && (
                        <a
                          href={material.otherLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-ink-muted hover:text-ink hover:underline"
                        >
                          Resource Link
                          <ExternalLink size={12} aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    <Button to={materialsPath} variant="ghost" size="sm" className="px-3">
                      {user ? "Save" : "Sign in"}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
};

export default FeaturedMaterialsSection;
