import {
  ArrowUpCircle,
  BookOpen,
  CalendarCheck,
  FilePlus2,
  FileText,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  PlusCircle,
  Send,
  Upload,
  User,
  Users,
} from "lucide-react";
import { normalizeRole } from "./utils";

export const ROLE_META = {
  admin: {
    label: "Admin",
    badgeTone: "terracotta",
    basePath: "/dashboard/admin",
  },
  tutor: {
    label: "Mentor",
    badgeTone: "sand",
    basePath: "/dashboard/mentor",
  },
  mentor: {
    label: "Mentor",
    badgeTone: "sand",
    basePath: "/dashboard/mentor",
  },
  student: {
    label: "Student",
    badgeTone: "sage",
    basePath: "/dashboard/student",
  },
};

export const ROLE_NAV_ITEMS = {
  student: [
    {
      to: "/dashboard/student",
      label: "Overview",
      description: "Summary of sessions, materials, and notes",
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: "/dashboard/student/view-sessions",
      label: "Browse Sessions",
      description: "Discover and book upcoming study sessions",
      icon: BookOpen,
    },
    {
      to: "/dashboard/student/booked-session",
      label: "Booked Sessions",
      description: "Manage your reserved study sessions",
      icon: CalendarCheck,
    },
    {
      to: "/dashboard/student/view-materials",
      label: "Study Materials",
      description: "Explore mentor-shared guides and links",
      icon: FolderOpen,
    },
    {
      to: "/dashboard/student/study-materials",
      label: "Saved Materials",
      description: "Resources bookmarked to your library",
      icon: GraduationCap,
    },
    {
      to: "/dashboard/student/create-note",
      label: "Create Note",
      description: "Write a private study note",
      icon: FilePlus2,
    },
    {
      to: "/dashboard/student/view-notes",
      label: "My Notes",
      description: "Read and organize your personal notes",
      icon: NotebookPen,
    },
    {
      to: "/dashboard/student/sent-request",
      label: "Become a Tutor",
      description: "Submit a mentor role upgrade request",
      icon: Send,
    },
  ],
  tutor: [
    {
      to: "/dashboard/mentor",
      label: "Overview",
      description: "Your created sessions and quick actions",
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: "/dashboard/mentor/create-session",
      label: "Create Session",
      description: "Publish a new mentor-led study session",
      icon: PlusCircle,
    },
    {
      to: "/dashboard/mentor/view-sessions",
      label: "My Sessions",
      description: "Manage sessions created under your account",
      icon: BookOpen,
    },
    {
      to: "/dashboard/mentor/upload-materials",
      label: "Upload Materials",
      description: "Share visual guides and resource links",
      icon: Upload,
    },
    {
      to: "/dashboard/mentor/view-materials",
      label: "Uploaded Materials",
      description: "Browse uploaded study materials",
      icon: FolderOpen,
    },
  ],
  admin: [
    {
      to: "/dashboard/admin",
      label: "Overview",
      description: "Platform summary across users, sessions, and materials",
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: "/dashboard/admin/view-users",
      label: "All Users",
      description: "Manage accounts, roles, and pending upgrades",
      icon: Users,
    },
    {
      to: "/dashboard/admin/upgrade-the-user",
      label: "Upgrade Requests",
      description: "Approve or reject tutor upgrade applications",
      icon: ArrowUpCircle,
    },
    {
      to: "/dashboard/admin/view-study-sessions",
      label: "Study Sessions",
      description: "Review and moderate published study sessions",
      icon: BookOpen,
    },
    {
      to: "/dashboard/admin/view-study-materials",
      label: "Study Materials",
      description: "Inspect and manage uploaded study resources",
      icon: FileText,
    },
  ],
};

export function getRoleMeta(role) {
  const normalized = normalizeRole(role);
  return ROLE_META[normalized] || ROLE_META.student;
}

export function getRoleNavItems(role) {
  const normalized = normalizeRole(role);
  if (normalized === "mentor") return ROLE_NAV_ITEMS.tutor;
  return ROLE_NAV_ITEMS[normalized] || ROLE_NAV_ITEMS.student;
}

export function getDashboardPageInfo(pathname, role) {
  const meta = getRoleMeta(role);
  const items = getRoleNavItems(role);

  if (pathname === "/dashboard/profile") {
    return {
      roleLabel: meta.label,
      pageTitle: "Profile",
      basePath: meta.basePath,
    };
  }

  if (pathname.startsWith("/dashboard/student/view-sessions/")) {
    return {
      roleLabel: meta.label,
      pageTitle: "Session Details",
      basePath: meta.basePath,
    };
  }

  const normalizedPath = pathname.replace(/\/+$/, "");
  const matched =
    items.find((item) => item.to === normalizedPath) ||
    items.find((item) => !item.end && normalizedPath.startsWith(item.to)) ||
    items[0];

  return {
    roleLabel: meta.label,
    pageTitle: matched?.label || "Overview",
    basePath: meta.basePath,
  };
}

export const ACCOUNT_LINKS = [
  {
    to: "/dashboard/profile",
    label: "Profile",
    icon: User,
  },
];
