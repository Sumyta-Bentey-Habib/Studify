import { createBrowserRouter } from "react-router-dom";
import HomeLayout from "../layouts/HomeLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import PrivateRoute from "../routes/PrivateRoute";

// Public pages
import Home from "../pages/public/Home";
import About from "../pages/public/About";
import ContactUs from "../pages/public/ContactUs";
import ErrorPage from "../pages/public/ErrorPage";
import StudyMaterialsPage from "../features/study-materials/pages/StudyMaterialsPage";
import MaterialDetailsPage from "../features/study-materials/pages/MaterialDetailsPage";

// Auth pages
import LogIn from "../features/auth/pages/LogIn";
import RegistrationPage from "../features/auth/pages/RegistrationPage";

// Shared dashboard & session/payment pages
import DashboardIndex from "../pages/dashboard/DashboardIndex";
import ProfilePage from "../pages/dashboard/ProfilePage";
import SessionDetails from "../features/sessions/pages/SessionDetails";
import PaymentSuccess from "../features/payments/pages/PaymentSuccess";

// Admin pages
import Admin from "../features/users/admin/pages/Admin";
import ViewAllStudyMaterials from "../features/users/admin/pages/ViewAllStudyMaterials";
import ViewAllStudySessions from "../features/users/admin/pages/ViewAllStudySessions";
import ViewAllUsers from "../features/users/admin/pages/ViewAllUsers";
import AdminUpgradeRequests from "../features/users/admin/pages/AdminUpgradeRequests";

// Mentor pages
import Mentor from "../features/users/mentor/pages/Mentor";
import CreateSession from "../features/users/mentor/pages/CreateSession";
import UploadMaterials from "../features/users/mentor/pages/UploadMaterials";
import ViewSessions from "../features/users/mentor/pages/ViewSessions";
import ViewMentorMaterials from "../features/users/mentor/pages/ViewMentorMaterials";

// Student & Notes pages
import Student from "../features/users/student/pages/Student";
import BookedSession from "../features/users/student/pages/BookedSession";
import ViewMaterials from "../features/users/student/pages/ViewMaterials";
import StudySessionsView from "../features/users/student/pages/StudySessionsView";
import StudentMaterials from "../features/users/student/pages/StudentMaterials";
import BeTutorRequest from "../features/users/student/pages/BeTutorRequest";
import CreateNote from "../features/notes/pages/CreateNote";
import ViewNotes from "../features/notes/pages/ViewNotes";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <HomeLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "study-materials",
        element: <StudyMaterialsPage />,
      },
      {
        path: "study-materials/:id",
        element: (
          <PrivateRoute>
            <MaterialDetailsPage />
          </PrivateRoute>
        ),
      },
      {
        path: "about",
        element: <About />,
      },
      {
        path: "contact",
        element: <ContactUs />,
      },
    ],
  },
  {
    path: "/login",
    element: <LogIn />,
  },
  {
    path: "/register",
    element: <RegistrationPage />,
  },
  {
    path: "/dashboard",
    element: (
      <PrivateRoute>
        <DashboardLayout />
      </PrivateRoute>
    ),
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <DashboardIndex />,
      },
      {
        path: "profile",
        element: <ProfilePage />,
      },
      {
        path: "admin",
        element: (
          <PrivateRoute allowedRoles={["admin"]}>
            <Admin />
          </PrivateRoute>
        ),
        children: [
          { path: "view-study-materials", element: <ViewAllStudyMaterials /> },
          { path: "view-study-sessions", element: <ViewAllStudySessions /> },
          { path: "view-users", element: <ViewAllUsers /> },
          { path: "upgrade-the-user", element: <AdminUpgradeRequests /> },
        ],
      },
      {
        path: "mentor",
        element: (
          <PrivateRoute allowedRoles={["tutor", "mentor"]}>
            <Mentor />
          </PrivateRoute>
        ),
        children: [
          { path: "create-session", element: <CreateSession /> },
          { path: "upload-materials", element: <UploadMaterials /> },
          { path: "view-sessions", element: <ViewSessions /> },
          { path: "view-materials", element: <ViewMentorMaterials /> },
        ],
      },
      {
        path: "student",
        element: (
          <PrivateRoute allowedRoles={["student"]}>
            <Student />
          </PrivateRoute>
        ),
        children: [
          { path: "create-note", element: <CreateNote /> },
          { path: "booked-session", element: <BookedSession /> },
          { path: "view-notes", element: <ViewNotes /> },
          { path: "view-materials", element: <ViewMaterials /> },
          { path: "view-sessions", element: <StudySessionsView /> },
          { path: "view-sessions/:id", element: <SessionDetails /> },
          { path: "study-materials", element: <StudentMaterials /> },
          { path: "sent-request", element: <BeTutorRequest /> },
        ],
      },
    ],
  },
  {
    path: "/payment-success",
    element: (
      <PrivateRoute>
        <PaymentSuccess />
      </PrivateRoute>
    ),
  },
]);
