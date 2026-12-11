// ─── Design Tokens & Shared App Constants ───────────────────────────────────
export const BRAND = {
  name: "StudiFy",
  shortName: "Studify",
  tagline: "Learn together, grow together.",
  supportEmail: "support@studify.com",
  supportPhone: "+8801700000000",
  address: "24 Knowledge Road, Khulna, Bangladesh",
};

export const THEME_PALETTE = {
  paper: "#F6F4EF",
  paperSubtle: "#EFECE4",
  ink: "#20221F",
  inkMuted: "#52564F",
  inkSubtle: "#6F746B",
  terracotta: "#D85C45",
  terracottaHover: "#BF4A34",
  terracottaSoft: "#F9E9E5",
  sage: "#D9DFD2",
  sageStrong: "#6A7D5E",
  sand: "#E7CFA7",
  sandSoft: "#F7EFE0",
  white: "#FFFFFF",
};

// Backwards-compatible token map during incremental phase migration
export const COLORS = {
  primary: "terracotta",
  primaryLight: "terracotta-soft",
  primaryDark: "terracotta-hover",
  primaryBg: "paper",
  primaryBgLight: "paper-subtle",
  primaryText: "ink",
  primaryTextDark: "ink",
  primaryBorder: "sage",
  accent: "sage",
  accentHover: "sand",
};

export const FAQ_BG_COLOR = THEME_PALETTE.paper;

export const USER_ROLES = {
  ADMIN: "admin",
  TUTOR: "tutor",
  MENTOR: "mentor",
  STUDENT: "student",
};

export const ROLE_DASHBOARD_PATHS = {
  admin: "/dashboard/admin",
  tutor: "/dashboard/mentor",
  mentor: "/dashboard/mentor",
  student: "/dashboard/student",
};

export function normalizeRole(role) {
  return (role || USER_ROLES.STUDENT).toLowerCase().trim();
}

export function getDashboardPathForRole(role) {
  const normalized = normalizeRole(role);
  return ROLE_DASHBOARD_PATHS[normalized] || ROLE_DASHBOARD_PATHS.student;
}

const AUTH_ROUTE_PATHS = new Set(["/login", "/register"]);

/**
 * Resolves the post-authentication destination: honors a protected route saved
 * in router state when present, otherwise routes to the role dashboard.
 */
export function getPostAuthRedirectPath(fromLocation, role) {
  const pathname = fromLocation?.pathname;
  if (pathname && !AUTH_ROUTE_PATHS.has(pathname) && pathname !== "/") {
    return `${pathname}${fromLocation.search || ""}${fromLocation.hash || ""}`;
  }
  return role ? getDashboardPathForRole(role) : "/dashboard";
}

/**
 * Navigates to the public home page before signing out so protected route
 * wrappers unmount without redirecting through /login.
 */
export async function logoutAndRedirect(logout, navigate) {
  navigate("/", { replace: true });
  try {
    await logout();
  } catch (err) {
    console.error("Logout failed:", err);
  }
}

/**
 * Resolves a human-readable applicant name (and optional secondary email) for
 * an upgrade request without exposing raw database IDs in the UI.
 */
export function resolveApplicantInfo(request, users = []) {
  if (!request) {
    return { name: "Unknown Applicant", email: "" };
  }

  const reqEmail = (request.userEmail || request.email || "").trim();
  const reqEmailLower = reqEmail.toLowerCase();
  const reqUserId = request.userId;

  const matchedUser = Array.isArray(users)
    ? users.find(
        (u) =>
          (reqUserId &&
            (u._id === reqUserId || u.uid === reqUserId || u.id === reqUserId)) ||
          (reqEmailLower && u.email?.toLowerCase() === reqEmailLower)
      )
    : null;

  const rawName =
    matchedUser?.name ||
    matchedUser?.displayName ||
    request.userName ||
    request.name ||
    request.applicantName ||
    "";
  const cleanName =
    rawName && rawName.trim().toUpperCase() !== "N/A" ? rawName.trim() : "";
  const email = (matchedUser?.email || reqEmail).trim();

  return {
    name: cleanName || email || "Unknown Applicant",
    email: cleanName && email && email !== cleanName ? email : "",
  };
}

/**
 * Validates that a URL uses an explicit HTTP(S) protocol before rendering links.
 */
export function sanitizeResourceUrl(rawUrl) {
  if (typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export const DEFAULT_API_BASE_URL = "https://studify-server-site.vercel.app";

export async function uploadImageToImgBB(imageFile) {
  const apiKey = import.meta.env.VITE_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error("Image upload service is not configured.");
  }

  const formData = new FormData();
  formData.append("image", imageFile);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json();
  if (data.success) {
    return data.data.url;
  }
  throw new Error(data.error?.message || "Image upload failed");
}
