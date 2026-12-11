import { sanitizeResourceUrl } from "../../../utils/utils.js";

export { sanitizeResourceUrl };

export function isLocalUrl(url) {
  if (!url) return false;
  try {
    const { hostname } = new URL(url);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

/**
 * Extracts Google Drive / Docs preview and download URLs when applicable.
 */
export function getGoogleDriveResourceMeta(rawUrl) {
  const safeUrl = sanitizeResourceUrl(rawUrl);
  if (!safeUrl) {
    return { isGoogleDrive: false, previewUrl: "", downloadUrl: "", isLocal: false };
  }

  if (isLocalUrl(safeUrl)) {
    return { isGoogleDrive: false, previewUrl: "", downloadUrl: "", isLocal: true };
  }

  try {
    const parsed = new URL(safeUrl);
    const host = parsed.hostname.toLowerCase();

    if (host === "drive.google.com") {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const idParam = parsed.searchParams.get("id");
      const fileId = fileMatch?.[1] || idParam;
      if (fileId) {
        return {
          isGoogleDrive: true,
          previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
          downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
          isLocal: false,
        };
      }
      return { isGoogleDrive: true, previewUrl: "", downloadUrl: "", isLocal: false };
    }

    if (host === "docs.google.com") {
      const docMatch = parsed.pathname.match(
        /\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]+)/
      );
      if (docMatch) {
        const [, docType, docId] = docMatch;
        return {
          isGoogleDrive: true,
          previewUrl: `https://docs.google.com/${docType}/d/${docId}/preview`,
          downloadUrl: "",
          isLocal: false,
        };
      }
      return { isGoogleDrive: true, previewUrl: "", downloadUrl: "", isLocal: false };
    }
  } catch {
    return { isGoogleDrive: false, previewUrl: "", downloadUrl: "", isLocal: false };
  }

  return { isGoogleDrive: false, previewUrl: "", downloadUrl: "", isLocal: false };
}

/**
 * Normalizes a raw backend material record into metadata-only catalog fields.
 * Intentionally omits raw driveLink / otherLink delivery URLs from public state.
 */
export function toPublicMaterialMetadata(raw) {
  if (!raw || typeof raw !== "object") return null;

  const id = String(raw._id || raw.id || "").trim();
  if (!id) return null;

  const subject = (raw.subjectName || raw.subject || raw.category || "General").trim();
  const title = (raw.title || raw.subjectName || "Untitled Material").trim();
  const description = typeof raw.description === "string" ? raw.description.trim() : "";
  const thumbnailUrl = sanitizeResourceUrl(raw.imageUrl || raw.thumbnailUrl || "");
  const uploadedAt = raw.createdAt || raw.uploadedAt || raw.updatedAt || null;
  const authorName = (raw.tutorName || raw.mentorName || raw.authorName || "").trim();

  const hasImage = Boolean(raw.hasImage ?? thumbnailUrl);
  const hasDriveResource = Boolean(raw.hasDriveResource ?? raw.hasDriveLink ?? raw.driveLink);
  const hasExternalResource = Boolean(
    raw.hasExternalResource ?? raw.hasOtherLink ?? raw.otherLink
  );

  const resourceTags = [];
  if (hasImage) resourceTags.push("Visual Guide");
  if (hasDriveResource) resourceTags.push("Drive Resource");
  if (hasExternalResource) resourceTags.push("Reference Link");

  return {
    id,
    title,
    subject,
    description,
    thumbnailUrl,
    uploadedAt,
    authorName,
    hasImage,
    hasDriveResource,
    hasExternalResource,
    resourceTags,
  };
}

/**
 * Normalizes an authenticated material response, preserving authorized resource
 * links and optional signed download URLs for MaterialDetailsPage.
 */
export function toProtectedMaterialDetail(raw) {
  const base = toPublicMaterialMetadata(raw);
  if (!base) return null;

  const imageUrl = sanitizeResourceUrl(raw.signedImageUrl || raw.imageUrl || "");
  const driveLink = sanitizeResourceUrl(raw.signedDriveUrl || raw.driveLink || "");
  const otherLink = sanitizeResourceUrl(raw.signedOtherUrl || raw.otherLink || "");
  const downloadUrl = sanitizeResourceUrl(raw.signedDownloadUrl || raw.downloadUrl || "");

  return {
    ...base,
    imageUrl,
    driveLink,
    otherLink,
    downloadUrl,
  };
}

export function extractSubjectCategories(materials) {
  if (!Array.isArray(materials) || materials.length === 0) {
    return ["All"];
  }
  const unique = new Set();
  for (const item of materials) {
    if (item?.subject) {
      unique.add(item.subject);
    }
  }
  return ["All", ...Array.from(unique).sort((a, b) => a.localeCompare(b))];
}

export function filterMaterials(materials, { searchQuery = "", selectedSubject = "All" } = {}) {
  if (!Array.isArray(materials)) return [];
  const q = searchQuery.trim().toLowerCase();
  const subjectFilter = selectedSubject.trim().toLowerCase();

  return materials.filter((item) => {
    const matchesSubject =
      !subjectFilter ||
      subjectFilter === "all" ||
      item.subject?.toLowerCase() === subjectFilter;

    if (!matchesSubject) return false;
    if (!q) return true;

    return (
      item.title?.toLowerCase().includes(q) ||
      item.subject?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.authorName?.toLowerCase().includes(q)
    );
  });
}

export function formatMaterialDate(value) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Detects Express 404 responses caused by an unimplemented route (HTML
 * "Cannot GET ..." or JSON `{ message: "Route not found" }`) vs a real
 * missing-resource 404.
 */
export function isMissingRouteError(error) {
  if (error?.response?.status !== 404) return false;
  const data = error.response.data;
  if (typeof data === "string") {
    return data.includes("Cannot GET");
  }
  if (data && typeof data === "object") {
    const msg = String(data.message || data.error || "").toLowerCase();
    return msg.includes("route not found") || msg.includes("cannot get");
  }
  return false;
}
