import React from "react";
import { CheckCircle2, ImagePlus } from "lucide-react";
import Button from "./Button";

const ImageAttachmentField = ({
  id,
  label,
  required = false,
  optionalLabel = "(optional)",
  fileInputRef,
  selectedImage,
  previewImage,
  imageUrl,
  uploading = false,
  disabled = false,
  previewAlt = "Selected image preview",
  helperText,
  onSelectFile,
  onUploadClick,
}) => {
  const activePreview = imageUrl || previewImage;

  return (
    <div className="rounded-xl border border-ink/10 bg-paper p-4 space-y-3">
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}{" "}
        {required ? (
          <span className="text-terracotta" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="text-xs font-normal text-ink-subtle">
            {optionalLabel}
          </span>
        )}
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          ref={fileInputRef}
          id={id}
          type="file"
          accept="image/*"
          onChange={(e) => onSelectFile(e.target.files?.[0] || null)}
          className="block w-full text-sm text-ink-muted file:mr-3 file:rounded-full file:border file:border-ink/20 file:bg-white file:px-4 file:py-2 file:text-xs file:font-medium file:text-ink hover:file:bg-paper-subtle cursor-pointer"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading || disabled || !selectedImage || Boolean(imageUrl)}
          onClick={onUploadClick}
          className="shrink-0"
        >
          {imageUrl ? (
            <>
              <CheckCircle2 size={14} aria-hidden="true" />
              Image Uploaded
            </>
          ) : (
            <>
              <ImagePlus size={14} aria-hidden="true" />
              {uploading ? "Uploading..." : "Upload Image"}
            </>
          )}
        </Button>
      </div>

      {helperText && <p className="text-xs text-ink-muted">{helperText}</p>}

      {activePreview && (
        <div className="overflow-hidden rounded-lg border border-ink/10 bg-white p-2">
          <img
            src={activePreview}
            alt={previewAlt}
            className="mx-auto max-h-48 rounded object-contain"
          />
        </div>
      )}
    </div>
  );
};

export default ImageAttachmentField;
