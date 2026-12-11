import React, { useState } from "react";
import { Eye, NotebookPen, Save } from "lucide-react";
import useAxios from "../../../hooks/useAxios";
import { useImageUpload } from "../../../hooks/useImageUpload";
import { useAuth } from "../../../contexts/authcontext/AuthContext";
import PageHeader from "../../../components/common/PageHeader";
import Card from "../../../components/common/Card";
import Badge from "../../../components/common/Badge";
import Input from "../../../components/common/Input";
import Textarea from "../../../components/common/Textarea";
import Button from "../../../components/common/Button";
import ImageAttachmentField from "../../../components/common/ImageAttachmentField";

const CreateNote = () => {
  const axios = useAxios();
  const { user } = useAuth();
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

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const handleSelectImage = (file) => {
    selectImage(file);
    setFeedback({ type: "", text: "" });
  };

  const handleImageUpload = async () => {
    if (!selectedImage) {
      setFeedback({ type: "error", text: "Please select an image to upload first." });
      return;
    }

    setFeedback({ type: "", text: "" });
    try {
      await uploadSelectedImage();
      setFeedback({ type: "success", text: "Image uploaded and attached to this note." });
    } catch (error) {
      console.error("Image upload failed:", error);
      setFeedback({ type: "error", text: error.message || "Failed to upload image." });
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
      const finalImageUrl =
        imageUrl || (selectedImage ? await uploadSelectedImage() : "");

      const payload = {
        userEmail: user.email,
        title: title.trim(),
        content: content.trim(),
        imageUrl: finalImageUrl,
        createdAt: new Date(),
      };

      const response = await axios.post("/notes", payload);

      if (response.data.insertedId || response.data.acknowledged) {
        setFeedback({ type: "success", text: "Note created successfully!" });
        setTitle("");
        setContent("");
        resetImage();
      } else {
        setFeedback({ type: "error", text: "Failed to create note." });
      }
    } catch (error) {
      console.error("Error creating note:", error);
      setFeedback({
        type: "error",
        text: error.response?.data?.message || error.message || "Error creating note. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const previewAttachment = imageUrl || previewImage;
  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();

  return (
    <div className="space-y-6">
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

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <Card className="p-6 sm:p-8 lg:col-span-7">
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

            <ImageAttachmentField
              id="note-image-file"
              label="Attach Image"
              fileInputRef={fileInputRef}
              selectedImage={selectedImage}
              previewImage={previewImage}
              imageUrl={imageUrl}
              uploading={uploading}
              disabled={saving}
              previewAlt="Note attachment preview"
              helperText="Optional. Selected images auto-upload when saving, or click Upload Image first."
              onSelectFile={handleSelectImage}
              onUploadClick={handleImageUpload}
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={!trimmedTitle || !trimmedContent || uploading || saving}
              >
                <Save size={16} aria-hidden="true" />
                {uploading ? "Uploading Image..." : saving ? "Saving Note..." : "Save Note"}
              </Button>
            </div>
          </form>
        </Card>

        {/* Live Note Preview Section */}
        <aside aria-label="Note live preview" className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-ink-subtle">
              <Eye size={14} className="text-terracotta" aria-hidden="true" />
              Live Preview
            </p>
            <span className="text-xs text-ink-subtle">How this note appears in My Notes</span>
          </div>

          <Card className="flex flex-col justify-between p-6">
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <Badge tone="sand">
                  <NotebookPen size={12} aria-hidden="true" />
                  Private Note
                </Badge>
                {previewAttachment && (
                  <Badge tone={imageUrl ? "sage" : "neutral"}>
                    {imageUrl ? "Image uploaded" : "Image attached"}
                  </Badge>
                )}
              </div>

              <h2 className="font-serif text-2xl text-ink break-words">
                {trimmedTitle || "Untitled Note"}
              </h2>

              {previewAttachment && (
                <div className="mt-4 overflow-hidden rounded-lg border border-ink/10 bg-paper-subtle">
                  <img
                    src={previewAttachment}
                    alt={trimmedTitle || "Note attachment preview"}
                    className="max-h-48 w-full object-cover"
                  />
                </div>
              )}

              <p
                className={`mt-3 whitespace-pre-wrap text-sm leading-relaxed break-words ${
                  trimmedContent ? "text-ink-muted" : "text-ink-subtle italic"
                }`}
              >
                {trimmedContent ||
                  "Start typing your study summary, definitions, or questions to see a live preview here..."}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-ink/10 pt-4 text-xs text-ink-subtle">
              <span>{user?.email ? "Private to your account" : "Sign in required"}</span>
              <span>{trimmedContent.length} chars</span>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
};

export default CreateNote;
