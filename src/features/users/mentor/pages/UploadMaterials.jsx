import React, { useState } from "react";
import { ImagePlus, Upload } from "lucide-react";
import { uploadImageToImgBB } from "../../../../utils/utils";
import useAxios from "../../../../hooks/useAxios";
import PageHeader from "../../../../components/common/PageHeader";
import Card from "../../../../components/common/Card";
import Input from "../../../../components/common/Input";
import Button from "../../../../components/common/Button";

const UploadMaterials = () => {
  const axios = useAxios();

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [driveLink, setDriveLink] = useState("");
  const [otherLink, setOtherLink] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSelectImage = (file) => {
    setSelectedImage(file || null);
    setError("");
    setSuccessMsg("");
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewImage(null);
    }
  };

  const handleUploadImage = async () => {
    if (!selectedImage) {
      setError("Please select an image first.");
      return;
    }
    setUploading(true);
    setError("");
    setSuccessMsg("");
    try {
      const url = await uploadImageToImgBB(selectedImage);
      setImageUrl(url);
      setSuccessMsg("Image uploaded successfully. Complete the form below to publish.");
    } catch (err) {
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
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
    if (!imageUrl) {
      setError("Please upload an image before submitting.");
      return;
    }

    const payload = {
      subjectName: subjectName.trim(),
      imageUrl,
      driveLink: driveLink.trim(),
      otherLink: otherLink.trim(),
    };

    setSubmitting(true);
    try {
      const res = await axios.post("/materials", payload);
      if (res.data.insertedId || res.data.acknowledged) {
        setSuccessMsg("Material submitted successfully!");
        setSelectedImage(null);
        setPreviewImage(null);
        setImageUrl("");
        setDriveLink("");
        setOtherLink("");
        setSubjectName("");
      } else {
        setError("Error: Material not saved.");
      }
    } catch (err) {
      console.error(err);
      setError("Error submitting material.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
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

      <Card className="p-6 sm:p-8">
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

          <div className="rounded-xl border border-ink/10 bg-paper p-4 space-y-4">
            <label
              htmlFor="material-image-input"
              className="block text-sm font-medium text-ink"
            >
              Reference Image <span className="text-terracotta" aria-hidden="true">*</span>
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                id="material-image-input"
                type="file"
                accept="image/*"
                onChange={(e) => handleSelectImage(e.target.files?.[0])}
                className="block w-full text-sm text-ink-muted file:mr-3 file:rounded-full file:border file:border-ink/20 file:bg-white file:px-4 file:py-2 file:text-xs file:font-medium file:text-ink hover:file:bg-paper-subtle cursor-pointer"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading || !selectedImage}
                onClick={handleUploadImage}
                className="shrink-0"
              >
                <ImagePlus size={14} aria-hidden="true" />
                {uploading ? "Uploading..." : "Upload Image"}
              </Button>
            </div>

            {previewImage && (
              <div className="overflow-hidden rounded-lg border border-ink/10 bg-white p-2">
                <img
                  src={previewImage}
                  alt="Selected material preview"
                  className="mx-auto max-h-48 rounded object-contain"
                />
              </div>
            )}
          </div>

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
              disabled={!imageUrl || !subjectName.trim() || submitting}
            >
              <Upload size={16} aria-hidden="true" />
              {submitting ? "Publishing..." : "Submit Materials"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default UploadMaterials;
