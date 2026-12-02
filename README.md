<div align="center">

# StudiFy

**A collaborative, editorial learning platform connecting students, mentors, and administrators.**

[Live Demo](https://studify-749d1.web.app/) · [Features by Role](#-role-explorer-click-to-expand) · [Architecture](#-architecture--routes) · [Quick Start](#-quick-start) · [Environment Setup](#-environment-variables)

![React](https://img.shields.io/badge/React-19.1-20221F?style=flat-square&logo=react&logoColor=F6F4EF)
![Vite](https://img.shields.io/badge/Vite-7.0-D85C45?style=flat-square&logo=vite&logoColor=FFFFFF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1-20221F?style=flat-square&logo=tailwindcss&logoColor=E7CFA7)
![Firebase](https://img.shields.io/badge/Firebase_Auth-11.10-D85C45?style=flat-square&logo=firebase&logoColor=FFFFFF)
![Stripe](https://img.shields.io/badge/Stripe-Checkout-20221F?style=flat-square&logo=stripe&logoColor=FFFFFF)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-5.83-D9DFD2?style=flat-square&logo=reactquery&logoColor=20221F)

</div>

---

## Overview

**Studify** is a role-aware educational web application built with React, Vite, Tailwind CSS v4, Firebase Authentication, and Stripe Checkout. It brings live mentor-led study sessions, shared study materials, and private student note-taking into one structured workspace.

- **Live Deployment:** [https://studify-749d1.web.app/](https://studify-749d1.web.app/)
- **Backend API Base:** `https://studify-server-site.vercel.app` *(configurable via `VITE_API_BASE_URL`)*

---

## How Studify Works

```mermaid
flowchart LR
  Visitor["Public Visitor"] -->|"Register / Google Sign-In"| Auth["Firebase Auth + JWT"]
  Auth -->|"Default Role: student"| Student["Student Workspace"]
  Student -->|"Book Free or Paid Session"| Stripe["Stripe Checkout & Verification"]
  Student -->|"Save Guides & Links"| Library["Saved Study Materials"]
  Student -->|"Write Private Notes"| Notes["Personal Notes + ImgBB"]
  Student -->|"Submit Upgrade Request"| Admin["Admin Workspace"]
  Admin -->|"Approve Role -> tutor"| Mentor["Mentor Workspace"]
  Mentor -->|"Create Sessions & Upload Materials"| Platform["Shared Learning Catalog"]
```

---

## Role Explorer *(Click to Expand)*

Use the interactive panels below to explore what each user role can do in Studify.

<details open>
<summary><strong>Public Visitors</strong> — Explore sessions, platform overview, and contact</summary>

- **Editorial Homepage (`/`):** Full-bleed background video hero, platform introduction, About overview, live featured study sessions (`GET /sessions`), platform benefits, workflow guide, study materials preview (`GET /materials`), member stories, and interactive FAQ.
- **About (`/about`):** Detailed overview of Studify's purpose, capabilities, and student/mentor experiences.
- **Contact (`/contact`):** Validated inquiry form that prepares an email draft (`mailto:` / copy-to-clipboard handoff to `support@studify.com`) alongside official contact details.
- **Authentication (`/login`, `/register`):** Email/password authentication and Google OAuth powered by Firebase.

</details>

<details>
<summary><strong>Students (`role: "student"`)</strong> — Book sessions, save materials, and take private notes</summary>

- **Overview (`/dashboard/student`):** Live counts and previews of booked sessions, saved materials, personal notes, and available sessions.
- **Browse & Book Sessions (`/dashboard/student/view-sessions`):** Search sessions by title, tutor, or topic; filter by free vs. paid; book free sessions or open session details (`/dashboard/student/view-sessions/:id`) for **Stripe Checkout** (`/payment-success`).
- **Booked Sessions (`/dashboard/student/booked-session`):** Review active bookings and cancel reservations.
- **Study Materials (`/dashboard/student/view-materials` & `/dashboard/student/study-materials`):** Browse mentor-shared visual guides and Google Drive links, and bookmark resources to a personal library.
- **Private Notes (`/dashboard/student/create-note` & `/dashboard/student/view-notes`):** Create private study notes with optional ImgBB image attachments, search notes, and delete entries.
- **Become a Tutor (`/dashboard/student/sent-request`):** Submit a mentor upgrade application for admin review.

</details>

<details>
<summary><strong>Mentors (`role: "tutor"`)</strong> — Publish study sessions and share learning materials</summary>

- **Overview (`/dashboard/mentor`):** Summary of sessions created under your email, upcoming schedule counts, and shared platform materials.
- **Create Session (`/dashboard/mentor/create-session`):** Publish study sessions with registration windows, class dates, duration, description, and fee (`free` or numeric price).
- **My Sessions (`/dashboard/mentor/view-sessions`):** Manage and delete your published sessions powered by TanStack Query.
- **Upload & View Materials (`/dashboard/mentor/upload-materials` & `/dashboard/mentor/view-materials`):** Upload reference images via ImgBB, attach Google Drive or external resource links, and review published materials.

</details>

<details>
<summary><strong>Administrators (`role: "admin"`)</strong> — Manage users, upgrade requests, sessions, and materials</summary>

- **Overview (`/dashboard/admin`):** Live platform metrics across registered users, pending tutor upgrade requests, study sessions, and study materials.
- **User Directory (`/dashboard/admin/view-users`):** Search users by name/email, filter by role, update user roles (`student` / `tutor` / `admin`), approve pending upgrade requests inline, paginate results, and delete accounts.
- **Upgrade Requests (`/dashboard/admin/upgrade-the-user`):** Filter applications by status (`all`, `pending`, `approved`, `rejected`) and approve or reject requests.
- **Session Moderation (`/dashboard/admin/view-study-sessions`):** Search and inspect all published study sessions and remove entries when needed.
- **Material Moderation (`/dashboard/admin/view-study-materials`):** Search uploaded study materials and delete invalid or outdated resources.

</details>

---

## Architecture & Routes

<details>
<summary><strong>Folder Structure (`src/`)</strong> — Feature-oriented React architecture</summary>

```text
src/
├── assets/
│   ├── images/          # Hero poster, slide photos, member review portraits
│   ├── logo/            # Optimized brand mark and logo assets
│   ├── lottie/          # Lottie JSON animations (loading, error, auth)
│   └── videos/          # Homepage hero background video (hero-web.mp4)
├── components/
│   ├── common/          # Reusable UI primitives (Button, Card, Input, Modal, ConfirmationDialog, etc.)
│   ├── home/            # Homepage editorial sections (HeroSection, FAQ, UserReviews, etc.)
│   └── layout/          # Public NavBar and Footer
├── contexts/
│   └── authcontext/     # Firebase AuthContext & AuthProvider with backend role sync
├── features/
│   ├── auth/            # Login, Registration, and Google SocialLogin
│   ├── notes/           # Student private note creation and management
│   ├── payments/        # Stripe payment verification handler
│   ├── sessions/        # Shared session listing & SessionDetails checkout flow
│   └── users/           # Role-isolated workspaces (admin, mentor, student)
├── firebase/            # Firebase app & auth initialization
├── hooks/               # Stable Axios hook wrapper
├── layouts/             # HomeLayout and shared sidebar DashboardLayout
├── pages/               # Public pages (Home, About, ContactUs, ErrorPage) & ProfilePage
├── router/              # React Router 7 route definitions
├── routes/              # PrivateRoute role & authentication guard
├── services/            # Centralized apiClient and domain API modules
├── styles/              # Tailwind CSS v4 tokens, animations, base & component styles
└── utils/               # Shared constants, palette tokens, navigation config, ImgBB helper
```

</details>

<details>
<summary><strong>Route Map & Access Control</strong> — Protected via <code>PrivateRoute</code></summary>

| Route | Access | Component |
| :--- | :--- | :--- |
| `/` | Public | `Home` |
| `/about` | Public | `About` |
| `/contact` | Public | `ContactUs` |
| `/login` | Public | `LogIn` |
| `/register` | Public | `RegistrationPage` |
| `/payment-success` | Authenticated | `PaymentSuccess` |
| `/dashboard` | Authenticated | Role redirect (`DashboardIndex`) |
| `/dashboard/profile` | Authenticated | `ProfilePage` |
| `/dashboard/student/*` | `student` | `Student` workspace & sub-routes |
| `/dashboard/mentor/*` | `tutor` / `mentor` | `Mentor` workspace & sub-routes |
| `/dashboard/admin/*` | `admin` | `Admin` workspace & sub-routes |

</details>

<details>
<summary><strong>Design System Tokens</strong> — Editorial palette & typography</summary>

| Token | Value | Usage |
| :--- | :--- | :--- |
| **Paper** | `#F6F4EF` | Primary page canvas |
| **Ink** | `#20221F` | Primary text, dark contrast bands, active nav |
| **Terracotta** | `#D85C45` | Primary CTA actions, eyebrow accents, focus rings |
| **Sage** | `#D9DFD2` | Calm feature surfaces and positive status badges |
| **Sand** | `#E7CFA7` | Warm accent surfaces and step/pending badges |
| **Display Font** | `DM Serif Display` | Editorial headings and pull quotes |
| **Interface Font** | `Inter` | Body copy, forms, tables, and navigation |

</details>

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Core** | React 19, Vite 7, JavaScript (ES Modules), React Router 7 |
| **Styling** | Tailwind CSS 4 (`@tailwindcss/vite`), DaisyUI 5, CSS Custom Properties |
| **State & Data** | TanStack Query 5, Axios (centralized JWT interceptor) |
| **Auth & Media** | Firebase Authentication 11, ImgBB Image Upload API, Lottie |
| **Payments & UI** | Stripe Checkout (`@stripe/stripe-js`), Lucide React, SweetAlert2 |

---

## Quick Start

### 1. Prerequisites

- **Node.js** `18+` and **npm**
- A Firebase project with Authentication enabled (Email/Password and Google provider)
- An active Studify backend API instance, Stripe publishable key, and ImgBB API key

### 2. Install & Run Locally

```bash
# Clone the repository
git clone https://github.com/Sumyta-Bentey-Habib/Studify.git
cd Studify

# Install dependencies
npm install

# Configure environment variables (see below)
cp .env.example .env   # or create .env manually

# Start the Vite development server
npm run dev
```

### 3. Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local Vite dev server with HMR |
| `npm run lint` | Run ESLint across all `.js` and `.jsx` files |
| `npm run build` | Bundle production assets into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run deploy` | Build production assets and deploy to Firebase Hosting |

---

## Environment Variables

Create a `.env` file in the project root (ignored by Git via `.gitignore`) with the following variables:

```env
# Firebase Web SDK Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id

# Backend API & Integrations
VITE_API_BASE_URL=https://studify-server-site.vercel.app
VITE_IMGBB_API_KEY=your_imgbb_api_key
VITE_STRIPE_PUBLIC_KEY=pk_test_your_stripe_publishable_key
```

> [!WARNING]
> Keep each environment variable on a **single line** without line breaks, and never commit `.env` files or admin credentials into source control or documentation.

---

## Backend API Endpoints

<details>
<summary><strong>API Integration Reference</strong> — Endpoints consumed via <code>src/services/</code></summary>

All authenticated requests automatically include `Authorization: Bearer <firebase-id-token>` via [apiClient.js](file:///Users/sumytabenteyhabib/Developer/Studify/src/services/apiClient.js).

- **Users & Roles:** `GET /users`, `GET /users/:email`, `POST /users`, `PATCH /users/:id/role`, `DELETE /users/:id`
- **Mentor Upgrades:** `POST /upgrade-request`, `GET /admin/upgrade-requests`, `POST /admin/upgrade-requests/:id/approve`, `POST /admin/upgrade-requests/:id/reject`
- **Study Sessions:** `GET /sessions`, `GET /sessions/:id`, `POST /sessions`, `DELETE /sessions/:id`
- **Bookings & Stripe:** `GET /booked-sessions`, `POST /booked-sessions`, `DELETE /booked-sessions/:id`, `POST /create-checkout-session`, `GET /verify-payment-session?sessionId=...`
- **Study Materials:** `GET /materials`, `POST /materials`, `DELETE /materials/:id`, `GET /student-materials?userEmail=...`, `POST /student-materials`
- **Notes:** `GET /notes?userEmail=...`, `POST /notes`, `DELETE /notes/:id`

</details>

---

## Security & Deployment

- **Role Management:** New accounts default to the `student` role. Promote accounts via the Admin dashboard or directly in the database—never publish default admin passwords in `README.md` or client code.
- **Authorization:** Frontend route guards (`PrivateRoute`) improve UX, while final permission checks for administrative mutations and user data must be enforced by the backend API using verified Firebase ID tokens.
- **Firebase Hosting:** Configured in [firebase.json](file:///Users/sumytabenteyhabib/Developer/Studify/firebase.json) and [.firebaserc](file:///Users/sumytabenteyhabib/Developer/Studify/.firebaserc) to serve `dist/` with SPA rewrites:

```bash
npm run build
npx -y firebase-tools@latest deploy --only hosting
# Or run both together:
# npm run deploy
```
