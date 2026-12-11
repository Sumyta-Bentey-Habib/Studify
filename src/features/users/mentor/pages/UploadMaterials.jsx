import React, { useState } from "react";
import { BookOpen, ExternalLink, Eye, Upload } from "lucide-react";
import useAxios from "../../../../hooks/useAxios";
import { useImageUpload } from "../../../../hooks/useImageUpload";
import { sanitizeResourceUrl } from "../../../../utils/utils";
import PageHeader from "../../../../components/common/PageHeader";
import Card from "../../../../components/common/Card";
import Badge from "../../../../components/common/Badge";
import Input from "../../../../components/common/Input";
import Button from "../../../../components/common/Button";
import ImageAttachmentField from "../../../../components/common/ImageAttachmentField";

const UploadMaterials = () => {
  const axios = useAxios();
  const {
    fileInputRef,
    selectedImage,
    previewImage,
    imageUrl,
    uploading,
    selectImage,
    uploadSelectedImage,
    resetImage,
  } = useImageUpload();

  const [submitting, setSubmitting] = useState(false);
  const [driveLink, setDriveLink] = useState("");
  const [otherLink, setOtherLink] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSelectImage = (file) => {
    selectImage(file);
    setError("");
    setSuccessMsg("");
  };

  const handleUploadImage = async () => {
    if (!selectedImage) {
      setError("Please select an image first.");
      return;
    }
    setError("");
    setSuccessMsg("");
    try {
      await uploadSelectedImage();
      setSuccessMsg("Image uploaded successfully. Complete the form below to publish.");
    } catch (err) {
      setError(err.message || "Image upload failed.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!subjectName.trim()) {
      setError("Please enter a subject name.");
      return;
    }
    if (!imageUrl && !selectedImage) {
      setError("Please select a reference image before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const finalImageUrl = imageUrl || (await uploadSelectedImage());
      const payload = {
        subjectName: subjectName.trim(),
        imageUrl: finalImageUrl,
        driveLink: driveLink.trim(),
        otherLink: otherLink.trim(),
      };

      const res = await axios.post("/materials", payload);
      if (res.data.insertedId || res.data.acknowledged) {
        setSuccessMsg("Material submitted successfully!");
        resetImage();
        setDriveLink("");
        setOtherLink("");
        setSubjectName("");
      } else {
        setError("Error: Material not saved.");
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || "Error submitting material.");
    } finally {
      setSubmitting(false);
    }
  };

  const previewCover = imageUrl || previewImage;
  const safeDriveUrl = sanitizeResourceUrl(driveLink);
  const safeOtherUrl = sanitizeResourceUrl(otherLink);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentor Resources"
        title="Upload Study Materials"
        description="Upload a cover or reference image and link Google Drive or external reading resources."
        actions={
          <Button to="/dashboard/mentor/view-materials" variant="outline" size="sm">
            Uploaded Materials
          </Button>
        }
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <Card className="p-6 sm:p-8 lg:col-span-7">
          {error && (
            <p
              role="alert"
              className="mb-5 rounded-lg border border-terracotta/30 bg-terracotta-soft px-4 py-3 text-sm font-medium text-terracotta-hover"
            >
              {error}
            </p>
          )}
          {successMsg && (
            <p
              role="status"
              className="mb-5 rounded-lg border border-sage-strong/35 bg-sage/45 px-4 py-3 text-sm font-medium text-ink"
            >
              {successMsg}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Subject Name"
              type="text"
              placeholder="e.g. Mathematics"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              required
            />

            <ImageAttachmentField
              id="material-image-input"
              label="Reference Image"
              required
              fileInputRef={fileInputRef}
              selectedImage={selectedImage}
              previewImage={previewImage}
              imageUrl={imageUrl}
              uploading={uploading}
              disabled={submitting}
              previewAlt="Selected material preview"
              helperText="Select an image to auto-upload when submitting, or click Upload Image to upload it first."
              onSelectFile={handleSelectImage}
              onUploadClick={handleUploadImage}
            />

            <Input
              label="Google Drive Link"
              type="url"
              placeholder="https://drive.google.com/..."
              value={driveLink}
              onChange={(e) => setDriveLink(e.target.value)}
            />

            <Input
              label="Other Resource Link"
              type="url"
              placeholder="https://example.com/..."
              value={otherLink}
              onChange={(e) => setOtherLink(e.target.value)}
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={(!imageUrl && !selectedImage) || !subjectName.trim() || uploading || submitting}
              >
                <Upload size={16} aria-hidden="true" />
                {uploading ? "Uploading Image..." : submitting ? "Publishing..." : "Submit Materials"}
              </Button>
            </div>
          </form>
        </Card>

        {/* Live Material Preview Section */}
        <aside aria-label="Material live preview" className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-ink-subtle">
              <Eye size={14} className="text-terracotta" aria-hidden="true" />
              Live Preview
            </p>
            <span className="text-xs text-ink-subtle">How students see this material</span>
          </div>

          <Card className="flex flex-col overflow-hidden">
            <div className="aspect-[16/10] w-full overflow-hidden border-b border-ink/10 bg-paper-subtle">
              {previewCover ? (
                <img
                  src={previewCover}
                  alt={subjectName.trim() || "Material cover preview"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-ink-subtle">
                  <BookOpen size={24} aria-hidden="true" />
                  <span className="text-xs font-medium">
                    Cover image preview will appear here
                  </span>
                </div>
              )}
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone="sage">Study Material</Badge>
                <Badge tone={imageUrl ? "sage" : selectedImage ? "sand" : "neutral"}>
                  {imageUrl ? "Uploaded" : selectedImage ? "Ready to upload" : "Draft"}
                </Badge>
              </div>

              <h2 className="font-serif text-2xl text-ink break-words">
                {subjectName.trim() || "Untitled Subject"}
              </h2>

              <div className="flex flex-col gap-2 border-t border-ink/10 pt-4 text-xs">
                {previewCover ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink-muted">
                    Reference image attached
                  </span>
                ) : (
                  <span className="text-ink-subtle italic">No image selected yet.</span>
                )}

                {safeDriveUrl ? (
                  <a
                    href={safeDriveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-terracotta-hover hover:underline break-all"
                  >
                    Google Drive Link
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                ) : driveLink.trim() ? (
                  <span className="text-terracotta-hover italic">
                    Enter a valid https:// Drive URL to preview link.
                  </span>
                ) : (
                  <span className="text-ink-subtle italic">No Google Drive link added.</span>
                )}

                {safeOtherUrl ? (
                  <a
                    href={safeOtherUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-ink-muted hover:text-ink hover:underline break-all"
                  >
                    External Resource Link
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                ) : otherLink.trim() ? (
                  <span className="text-terracotta-hover italic">
                    Enter a valid https:// resource URL to preview link.
                  </span>
                ) : (
                  <span className="text-ink-subtle italic">No external resource link added.</span>
                )}
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
};

export default UploadMaterials;
