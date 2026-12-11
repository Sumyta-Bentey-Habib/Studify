import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, FolderOpen, FileText, Lock } from "lucide-react";
import { studyMaterialService } from "../../features/study-materials/services/materialService";
import { useAuth } from "../../contexts/authcontext/AuthContext";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";
import Card from "../common/Card";
import Badge from "../common/Badge";
import Button from "../common/Button";
import LoadingState from "../common/LoadingState";
import EmptyState from "../common/EmptyState";

const FeaturedMaterialsSection = ({ limit = 3 }) => {
  const { user } = useAuth();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requiresAuthOrUnavailable, setRequiresAuthOrUnavailable] = useState(false);

  const fetchMaterials = useCallback(async () => {
    setLoading(true);
    setRequiresAuthOrUnavailable(false);
    try {
      const data = await studyMaterialService.getPublicCatalog();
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

  const visibleMaterials = materials.slice(0, limit);

  return (
    <section id="materials" className="border-b border-ink/10 bg-paper py-20 sm:py-28">
      <Container>
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Study Materials"
            title="Curated guides & shared resources"
            description="Browse metadata previews of visual guides, Drive packs, and supplementary reading links curated by Studify mentors."
          />

          <Button to="/study-materials" variant="outline" size="md" className="self-start md:self-auto">
            Browse Study Materials
            <ArrowUpRight size={15} aria-hidden="true" />
          </Button>
        </div>

        {loading ? (
          <LoadingState count={limit} label="Loading study materials..." />
        ) : requiresAuthOrUnavailable ? (
          <EmptyState
            icon={FolderOpen}
            title="Explore the Study Materials catalog"
            description="Browse material previews publicly and sign in to unlock full documents, resource links, and personal library saving."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button to="/study-materials" variant="primary" size="sm">
                  Open Catalog
                </Button>
                <Button to="/login" variant="outline" size="sm">
                  Log in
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
                key={material.id}
                as="article"
                className="flex flex-col overflow-hidden hover:border-ink/25"
              >
                {material.thumbnailUrl && (
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-ink/10 bg-paper-subtle">
                    <img
                      src={material.thumbnailUrl}
                      alt={material.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <Badge tone="sage" className="mb-3">
                      {material.subject}
                    </Badge>
                    <h3 className="font-serif text-2xl text-ink">
                      {material.title}
                    </h3>
                    {material.resourceTags.length > 0 && (
                      <p className="mt-2 text-xs text-ink-muted">
                        Includes: {material.resourceTags.join(" · ")}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-ink-muted">
                      {!user && <Lock size={12} aria-hidden="true" />}
                      {user ? "Full access ready" : "Sign in to open"}
                    </span>

                    <Button to={`/study-materials/${material.id}`} variant="ghost" size="sm" className="px-3">
                      View Material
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
