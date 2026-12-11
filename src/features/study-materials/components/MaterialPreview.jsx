import React, { useState } from "react";
import { BookOpen } from "lucide-react";

const MaterialPreview = ({ src, alt, subject }) => {
  const [failedSrc, setFailedSrc] = useState("");
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <div className="sm-preview">
      {showImage ? (
        <img
          src={src}
          alt={alt || `${subject || "Study"} material preview`}
          loading="lazy"
          onError={() => setFailedSrc(src)}
          className="sm-preview-img"
        />
      ) : (
        <div className="sm-preview-placeholder">
          <BookOpen size={24} aria-hidden="true" />
          <span className="sm-preview-placeholder-label">
            {subject ? `${subject} Resource` : "Study Resource"}
          </span>
        </div>
      )}
    </div>
  );
};

export default MaterialPreview;
