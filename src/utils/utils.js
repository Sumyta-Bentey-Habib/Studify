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
