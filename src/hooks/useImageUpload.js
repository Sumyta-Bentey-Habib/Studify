import { useCallback, useRef, useState } from "react";
import { uploadImageToImgBB } from "../utils/utils";

/**
 * Manages image file selection, instant local DataURL preview, ImgBB upload,
 * and input reset across forms such as UploadMaterials and CreateNote.
 */
export function useImageUpload() {
  const fileInputRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  const selectImage = useCallback((file) => {
    setSelectedImage(file || null);
    setImageUrl("");

    if (!file) {
      setPreviewImage(null);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result);
    };
    reader.readAsDataURL(file);
  }, []);

  const uploadSelectedImage = useCallback(async () => {
    if (imageUrl) return imageUrl;
    if (!selectedImage) return "";

    setUploading(true);
    try {
      const uploadedUrl = await uploadImageToImgBB(selectedImage);
      setImageUrl(uploadedUrl);
      return uploadedUrl;
    } finally {
      setUploading(false);
    }
  }, [imageUrl, selectedImage]);

  const resetImage = useCallback(() => {
    setSelectedImage(null);
    setPreviewImage(null);
    setImageUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  return {
    fileInputRef,
    selectedImage,
    previewImage,
    imageUrl,
    uploading,
    selectImage,
    uploadSelectedImage,
    resetImage,
  };
}
