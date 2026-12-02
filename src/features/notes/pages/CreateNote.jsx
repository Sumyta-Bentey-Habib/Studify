import React, { useState } from "react";
import { ImagePlus, Save } from "lucide-react";
import useAxios from "../../../hooks/useAxios";
import { useAuth } from "../../../contexts/authcontext/AuthContext";
import { uploadImageToImgBB } from "../../../utils/utils";
import PageHeader from "../../../components/common/PageHeader";
import Card from "../../../components/common/Card";
import Input from "../../../components/common/Input";
import Textarea from "../../../components/common/Textarea";
import Button from "../../../components/common/Button";

const CreateNote = () => {
  const axios = useAxios();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const handleImageChange = (e) => {
    setSelectedImage(e.target.files?.[0] || null);
    setFeedback({ type: "", text: "" });
  };

  const handleImageUpload = async () => {
    if (!selectedImage) {
      setFeedback({ type: "error", text: "Please select an image to upload first." });
      return;
    }

    setUploading(true);
    setFeedback({ type: "", text: "" });
    try {
      const url = await uploadImageToImgBB(selectedImage);
      setImageUrl(url);
      setFeedback({ type: "success", text: "Image uploaded and attached to this note." });
    } catch (error) {
      console.error("Image upload failed:", error);
      setFeedback({ type: "error", text: error.message || "Failed to upload image." });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user?.email) {
      setFeedback({ type: "error", text: "You must be logged in to create a note." });
      return;
    }

    if (!title.trim() || !content.trim()) {
      setFeedback({ type: "error", text: "Title and content are required." });
      return;
    }

    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      const payload = {
        userEmail: user.email,
        title: title.trim(),
        content: content.trim(),
        imageUrl,
        createdAt: new Date(),
      };

      const response = await axios.post("/notes", payload);

      if (response.data.insertedId) {
        setFeedback({ type: "success", text: "Note created successfully!" });
        setTitle("");
        setContent("");
        setSelectedImage(null);
        setImageUrl("");
      } else {
        setFeedback({ type: "error", text: "Failed to create note." });
      }
    } catch (error) {
      console.error("Error creating note:", error);
      setFeedback({ type: "error", text: "Error creating note. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        eyebrow="Personal Notebook"
        title="Create Note"
        description="Write private study notes and optionally attach a reference image."
        actions={
          <Button to="/dashboard/student/view-notes" variant="outline" size="sm">
            View My Notes
          </Button>
        }
      />

      <Card className="p-6 sm:p-8">
        {feedback.text && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`mb-6 rounded-lg border px-4 py-3 text-sm font-medium ${
              feedback.type === "success"
                ? "border-sage-strong/35 bg-sage/45 text-ink"
                : "border-terracotta/30 bg-terracotta-soft text-terracotta-hover"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Note Title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Organic Chemistry Mechanisms"
            required
          />

          <Textarea
            label="Content"
            rows={6}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your summary, key definitions, or questions..."
            required
          />

          <div className="rounded-xl border border-ink/10 bg-paper p-4 space-y-3">
            <label
              htmlFor="note-image-file"
              className="block text-sm font-medium text-ink"
            >
              Attach Image{" "}
              <span className="text-xs font-normal text-ink-subtle">(optional)</span>
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                id="note-image-file"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="block w-full text-sm text-ink-muted file:mr-3 file:rounded-full file:border file:border-ink/20 file:bg-white file:px-4 file:py-2 file:text-xs file:font-medium file:text-ink hover:file:bg-paper-subtle cursor-pointer"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading || !selectedImage}
                onClick={handleImageUpload}
                className="shrink-0"
              >
                <ImagePlus size={14} aria-hidden="true" />
                {uploading ? "Uploading..." : "Upload Image"}
              </Button>
            </div>

            {imageUrl && (
              <div className="pt-2">
                <img
                  src={imageUrl}
                  alt="Uploaded note attachment"
                  className="max-h-48 rounded-lg border border-ink/10 object-contain bg-white"
                />
              </div>
            )}
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" size="lg" disabled={saving}>
              <Save size={16} aria-hidden="true" />
              {saving ? "Saving Note..." : "Save Note"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CreateNote;
