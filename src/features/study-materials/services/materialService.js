import { materialService as sharedMaterialService } from "../../../services/materialService";
import {
  isMissingRouteError,
  toProtectedMaterialDetail,
  toPublicMaterialMetadata,
} from "../utils/materialHelpers.js";

const createHttpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

export const studyMaterialService = {
  /**
   * Fetches materials for the public catalog and strips private delivery URLs
   * into metadata-only records.
   */
  getPublicCatalog: async () => {
    const data = await sharedMaterialService.getAll();
    const list = Array.isArray(data) ? data : [];
    return list.map(toPublicMaterialMetadata).filter(Boolean);
  },

  /**
   * Fetches a single protected material record by ID using apiClient (which
   * attaches the Firebase ID token). Falls back to matching within GET /materials
   * only if the backend has not implemented GET /materials/:id yet.
   */
  getProtectedById: async (id) => {
    const cleanId = String(id || "").trim();
    if (!cleanId) {
      throw createHttpError(400, "Invalid study material ID.");
    }

    try {
      const record = await sharedMaterialService.getById(cleanId);
      const normalized = toProtectedMaterialDetail(record);
      if (!normalized) {
        throw createHttpError(404, "Study material not found.");
      }
      return normalized;
    } catch (error) {
      if (!isMissingRouteError(error)) {
        throw error;
      }

      const list = await sharedMaterialService.getAll();
      const match = Array.isArray(list)
        ? list.find((item) => String(item?._id || item?.id || "") === cleanId)
        : null;

      const normalized = toProtectedMaterialDetail(match);
      if (!normalized) {
        throw createHttpError(404, "Study material not found.");
      }
      return normalized;
    }
  },

  getSavedIdsForStudent: async (userEmail) => {
    if (!userEmail) return new Set();
    const saved = await sharedMaterialService.getSavedByStudent(userEmail);
    const list = Array.isArray(saved) ? saved : [];
    return new Set(
      list.map((item) => String(item?.materialId || item?._id || "")).filter(Boolean)
    );
  },

  saveToStudentLibrary: async (material, userEmail) => {
    if (!material || !userEmail) {
      throw createHttpError(400, "Missing material or user email.");
    }
    return sharedMaterialService.saveForStudent({
      userEmail,
      materialId: material.id,
      subjectName: material.subject || material.title,
      imageUrl: material.imageUrl || material.thumbnailUrl || "",
      driveLink: material.driveLink || "",
      otherLink: material.otherLink || "",
      savedAt: new Date(),
    });
  },
};
