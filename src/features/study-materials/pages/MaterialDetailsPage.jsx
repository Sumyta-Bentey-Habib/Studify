import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../../contexts/authcontext/AuthContext";
import Container from "../../../components/common/Container";
import Badge from "../../../components/common/Badge";
import Button from "../../../components/common/Button";
import LoadingState from "../../../components/common/LoadingState";
import ErrorState from "../../../components/common/ErrorState";
import { useStudyMaterialDetail } from "../hooks/useStudyMaterials";
import {
  formatMaterialDate,
  getGoogleDriveResourceMeta,
  isLocalUrl,
} from "../utils/materialHelpers";
import { getDashboardPathForRole } from "../../../utils/utils";
import "../styles/material-details.css";

const MaterialDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const {
    material,
    loading,
    errorInfo,
    isStudent,
    isSaved,
    saving,
    saveFeedback,
    saveMaterial,
    refetch,
  } = useStudyMaterialDetail(id, user);

  const [viewerSelection, setViewerSelection] = useState({ id: "", mode: "auto" });
  const [failedImageUrl, setFailedImageUrl] = useState("");

  useEffect(() => {
    document.title = material
      ? `${material.title} — Study Materials | Studify`
      : "Study Material | Studify";
  }, [material]);

  const driveMeta = getGoogleDriveResourceMeta(material?.driveLink);
  const hasImageViewer =
    Boolean(material?.imageUrl) && failedImageUrl !== material.imageUrl;
  const hasDrivePreview = Boolean(driveMeta.previewUrl);
  const viewerMode = viewerSelection.id === id ? viewerSelection.mode : "auto";

  const activeViewer =
    viewerMode === "drive" && hasDrivePreview
      ? "drive"
      : viewerMode === "image" && hasImageViewer
        ? "image"
        : hasImageViewer
          ? "image"
          : hasDrivePreview
            ? "drive"
            : "none";

  const formattedDate = formatMaterialDate(material?.uploadedAt);
  const dashboardPath = getDashboardPathForRole(user?.role);
  const otherIsLocal = isLocalUrl(material?.otherLink);

  return (
    <section className="md-page" aria-label="Study material details">
      <Container>
        <div className="md-topbar">
          <Button to="/study-materials" variant="outline" size="sm">
            <ArrowLeft size={14} aria-hidden="true" />
            Back to Study Materials
          </Button>

          {user && (
            <Button
              to={isStudent ? "/dashboard/student/study-materials" : dashboardPath}
              variant="ghost"
              size="sm"
            >
              {isStudent ? "My Saved Materials" : "Open Dashboard"}
            </Button>
          )}
        </div>

        {loading ? (
          <LoadingState variant="inline" label="Loading protected study material..." />
        ) : errorInfo ? (
          <ErrorState
            title={errorInfo.title}
            description={errorInfo.message}
            onRetry={errorInfo.status >= 500 ? refetch : undefined}
            action={
              <Button to="/study-materials" variant="primary" size="sm">
                Return to Catalog
              </Button>
            }
          />
        ) : material ? (
          <div className="md-layout">
            {/* Primary Material Viewer & Details */}
            <article className="md-card">
              <header className="md-header">
                <div className="md-badges">
                  <Badge tone="sage">{material.subject}</Badge>
                  <Badge tone="sand">
                    <ShieldCheck size={13} aria-hidden="true" />
                    Authenticated Access
                  </Badge>
                  {formattedDate && (
                    <Badge tone="neutral">
                      <Calendar size={13} aria-hidden="true" />
                      {formattedDate}
                    </Badge>
                  )}
                </div>

                <h1 className="md-title">{material.title}</h1>

                <p className="md-description">
                  {material.description ||
                    `Protected study material pack for ${material.subject}. Review the embedded preview or open authorized resource links from the panel.`}
                </p>
              </header>

              {hasImageViewer && hasDrivePreview && (
                <div
                  className="sm-filters md-viewer-tabs"
                  role="tablist"
                  aria-label="Material preview mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeViewer === "image"}
                    onClick={() => setViewerSelection({ id, mode: "image" })}
                    className={`sm-filter-chip ${
                      activeViewer === "image" ? "sm-filter-chip--active" : ""
                    }`}
                  >
                    Visual Guide
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeViewer === "drive"}
                    onClick={() => setViewerSelection({ id, mode: "drive" })}
                    className={`sm-filter-chip ${
                      activeViewer === "drive" ? "sm-filter-chip--active" : ""
                    }`}
                  >
                    Document Preview
                  </button>
                </div>
              )}

              {activeViewer === "image" && (
                <div className="md-viewer">
                  <img
                    src={material.imageUrl}
                    alt={material.title}
                    onError={() => setFailedImageUrl(material.imageUrl)}
                    className="md-viewer-image"
                  />
                  <div className="md-viewer-caption">
                    <span>Reference visual preview</span>
                    <a
                      href={material.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sm-auth-hint"
                    >
                      Open full image
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}

              {activeViewer === "drive" && (
                <div className="md-viewer">
                  <iframe
                    src={driveMeta.previewUrl}
                    title={`${material.title} document preview`}
                    sandbox="allow-scripts allow-same-origin allow-popups"
                    className="md-viewer-iframe"
                    loading="lazy"
                  />
                  <div className="md-viewer-caption">
                    <span>Embedded Google Drive preview</span>
                    <a
                      href={material.driveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sm-auth-hint"
                    >
                      Open in Google Drive
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}

              {activeViewer === "none" && (
                <div className="md-viewer">
                  <div className="sm-preview-placeholder md-empty-viewer">
                    <FolderOpen size={28} aria-hidden="true" />
                    <span className="sm-preview-placeholder-label">
                      Inline preview unavailable — access linked resources from the sidebar.
                    </span>
                  </div>
                </div>
              )}
            </article>

            {/* Sidebar: Metadata & Resource Actions */}
            <aside className="md-sidebar-stack" aria-label="Material metadata and downloads">
              <div className="md-card">
                <h2 className="md-section-title">Material Overview</h2>
                <dl className="md-meta-list">
                  <div>
                    <dt className="md-meta-term">Subject</dt>
                    <dd className="md-meta-value">{material.subject}</dd>
                  </div>

                  {material.authorName && (
                    <div>
                      <dt className="md-meta-term">Shared By</dt>
                      <dd className="md-meta-value">{material.authorName}</dd>
                    </div>
                  )}

                  {formattedDate && (
                    <div>
                      <dt className="md-meta-term">Uploaded</dt>
                      <dd className="md-meta-value">{formattedDate}</dd>
                    </div>
                  )}

                  <div>
                    <dt className="md-meta-term">Available Formats</dt>
                    <dd className="md-meta-value">
                      {material.resourceTags.length > 0
                        ? material.resourceTags.join(" · ")
                        : "Metadata only"}
                    </dd>
                  </div>
                </dl>

                {isStudent && (
                  <div className="md-save-wrap">
                    <Button
                      type="button"
                      variant={isSaved ? "outline" : "primary"}
                      size="md"
                      disabled={saving || isSaved}
                      onClick={saveMaterial}
                      className="w-full"
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck size={16} aria-hidden="true" />
                          Saved in Library
                        </>
                      ) : (
                        <>
                          <BookmarkPlus size={16} aria-hidden="true" />
                          {saving ? "Saving..." : "Save to My Library"}
                        </>
                      )}
                    </Button>

                    {saveFeedback.message && (
                      <p
                        role="status"
                        className={`md-feedback ${
                          saveFeedback.type === "success"
                            ? "md-feedback--success"
                            : "md-feedback--error"
                        }`}
                      >
                        {saveFeedback.message}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="md-card">
                <h2 className="md-section-title">Authorized Resources</h2>

                <div className="md-resource-list">
                  {material.imageUrl && (
                    <div className="md-resource-item">
                      <div className="md-resource-head">
                        <span className="md-resource-label">
                          <ImageIcon size={16} aria-hidden="true" />
                          Visual Study Guide
                        </span>
                      </div>
                      <div className="md-resource-actions">
                        <Button
                          href={material.imageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="outline"
                          size="sm"
                        >
                          Open Image
                          <ExternalLink size={13} aria-hidden="true" />
                        </Button>
                        <Button
                          href={material.downloadUrl || material.imageUrl}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="ghost"
                          size="sm"
                        >
                          <Download size={13} aria-hidden="true" />
                          Download
                        </Button>
                      </div>
                    </div>
                  )}

                  {material.driveLink && (
                    <div className="md-resource-item">
                      <div className="md-resource-head">
                        <span className="md-resource-label">
                          <FolderOpen size={16} aria-hidden="true" />
                          Google Drive Resource
                        </span>
                      </div>
                      {driveMeta.isLocal ? (
                        <p className="md-warning-note">
                          This entry contains a local development placeholder URL instead of a hosted file link.
                        </p>
                      ) : (
                        <div className="md-resource-actions">
                          <Button
                            href={material.driveLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="primary"
                            size="sm"
                          >
                            Open Drive Link
                            <ExternalLink size={13} aria-hidden="true" />
                          </Button>
                          {(material.downloadUrl || driveMeta.downloadUrl) && (
                            <Button
                              href={material.downloadUrl || driveMeta.downloadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              variant="outline"
                              size="sm"
                            >
                              <Download size={13} aria-hidden="true" />
                              Download
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {material.otherLink && (
                    <div className="md-resource-item">
                      <div className="md-resource-head">
                        <span className="md-resource-label">
                          <FileText size={16} aria-hidden="true" />
                          Supplementary Resource
                        </span>
                      </div>
                      {otherIsLocal ? (
                        <p className="md-warning-note">
                          This entry contains a local development placeholder URL instead of an external resource link.
                        </p>
                      ) : (
                        <div className="md-resource-actions">
                          <Button
                            href={material.otherLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="outline"
                            size="sm"
                          >
                            Open Resource
                            <ExternalLink size={13} aria-hidden="true" />
                          </Button>
                        </div>
                      )}
                    </div>
                  )}

                  {!material.imageUrl && !material.driveLink && !material.otherLink && (
                    <p className="md-warning-note">
                      No downloadable files or external links were attached to this entry.
                    </p>
                  )}
                </div>
              </div>
            </aside>
          </div>
        ) : null}
      </Container>
    </section>
  );
};

export default MaterialDetailsPage;
