import React from "react";
import { ArrowUpRight, Calendar, FileText, Lock } from "lucide-react";
import Badge from "../../../components/common/Badge";
import Button from "../../../components/common/Button";
import MaterialPreview from "./MaterialPreview";
import { formatMaterialDate } from "../utils/materialHelpers";

const MaterialCard = ({ material, isAuthenticated }) => {
  const formattedDate = formatMaterialDate(material.uploadedAt);
  const summaryText =
    material.description ||
    `Curated ${material.subject} study guide and reference resources shared by Studify mentors.`;

  return (
    <article className="sm-card">
      <MaterialPreview
        src={material.thumbnailUrl}
        alt={material.title}
        subject={material.subject}
      />

      <div className="sm-card-body">
        <div>
          <div className="sm-card-meta-top">
            <Badge tone="sage">{material.subject}</Badge>
            {formattedDate && (
              <span className="sm-card-date">
                <Calendar size={13} aria-hidden="true" />
                <time dateTime={material.uploadedAt}>{formattedDate}</time>
              </span>
            )}
          </div>

          <h2 className="sm-card-title">{material.title}</h2>

          <p className="sm-card-desc">{summaryText}</p>

          {material.resourceTags.length > 0 && (
            <div className="sm-card-tags" aria-label="Included resource types">
              {material.resourceTags.map((tag) => (
                <span key={tag} className="sm-resource-pill">
                  <FileText size={12} aria-hidden="true" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="sm-card-footer">
          <span className="sm-auth-hint">
            {!isAuthenticated && <Lock size={13} aria-hidden="true" />}
            <span>{isAuthenticated ? "Ready to view" : "Sign in to access"}</span>
          </span>

          <Button to={`/study-materials/${material.id}`} variant="primary" size="sm">
            View Material
            <ArrowUpRight size={14} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
};

export default MaterialCard;
