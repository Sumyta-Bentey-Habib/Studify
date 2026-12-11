import { useCallback, useEffect, useMemo, useState } from "react";
import { studyMaterialService } from "../services/materialService";
import {
  extractSubjectCategories,
  filterMaterials,
} from "../utils/materialHelpers";
import { normalizeRole, USER_ROLES } from "../../../utils/utils";

function extractApiErrorMessage(err, fallback) {
  const status = err?.status || err?.response?.status;
  if (status === 401) {
    return {
      status,
      title: "Authentication required",
      message: "Please sign in to access this study material.",
    };
  }
  if (status === 403) {
    return {
      status,
      title: "Access denied",
      message:
        err?.response?.data?.message ||
        "Your account does not have permission to view this study material.",
    };
  }
  if (status === 404) {
    return {
      status,
      title: "Study material not found",
      message: "This study material could not be found or may have been removed.",
    };
  }
  return {
    status: status || 500,
    title: "Unable to load study material",
    message:
      (typeof err?.response?.data === "object" && err?.response?.data?.message) ||
      err?.message ||
      fallback,
  };
}

export function useStudyMaterials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All");

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const items = await studyMaterialService.getPublicCatalog();
      setMaterials(items);
    } catch (err) {
      console.error("Failed to fetch study materials catalog:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Could not load the study materials catalog right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const subjects = useMemo(
    () => extractSubjectCategories(materials),
    [materials]
  );

  const activeSubject = subjects.includes(selectedSubject)
    ? selectedSubject
    : "All";

  const filteredMaterials = useMemo(
    () =>
      filterMaterials(materials, {
        searchQuery,
        selectedSubject: activeSubject,
      }),
    [materials, searchQuery, activeSubject]
  );

  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedSubject("All");
  }, []);

  return {
    materials,
    filteredMaterials,
    subjects,
    selectedSubject: activeSubject,
    setSelectedSubject,
    searchQuery,
    setSearchQuery,
    resetFilters,
    loading,
    error,
    refetch: fetchCatalog,
  };
}

export function useStudyMaterialDetail(materialId, user) {
  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorInfo, setErrorInfo] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState({ type: "", message: "" });

  const isStudent = normalizeRole(user?.role) === USER_ROLES.STUDENT;

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setErrorInfo(null);
    setSaveFeedback({ type: "", message: "" });

    try {
      const detail = await studyMaterialService.getProtectedById(materialId);
      setMaterial(detail);

      if (isStudent && user?.email) {
        try {
          const savedIds = await studyMaterialService.getSavedIdsForStudent(user.email);
          setIsSaved(savedIds.has(detail.id));
        } catch {
          setIsSaved(false);
        }
      }
    } catch (err) {
      console.error("Failed to fetch protected material detail:", err);
      setMaterial(null);
      setErrorInfo(
        extractApiErrorMessage(err, "Unable to retrieve this study material.")
      );
    } finally {
      setLoading(false);
    }
  }, [materialId, isStudent, user?.email]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const saveMaterial = useCallback(async () => {
    if (!material || !user?.email || isSaved) return;

    setSaving(true);
    setSaveFeedback({ type: "", message: "" });
    try {
      const res = await studyMaterialService.saveToStudentLibrary(material, user.email);
      if (res?.insertedId || res?.acknowledged) {
        setIsSaved(true);
        setSaveFeedback({
          type: "success",
          message: "Saved to your student materials library.",
        });
      } else {
        throw new Error("Could not verify saved status.");
      }
    } catch (err) {
      console.error("Failed to save material:", err);
      setSaveFeedback({
        type: "error",
        message:
          err?.response?.data?.message ||
          "Could not save this material right now. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }, [material, user?.email, isSaved]);

  return {
    material,
    loading,
    errorInfo,
    isStudent,
    isSaved,
    saving,
    saveFeedback,
    saveMaterial,
    refetch: fetchDetail,
  };
}
