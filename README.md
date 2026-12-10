# 🎓 University Portal

**An integrated university platform that brings three systems — SIS, LMS and Admissions — behind a single sign-in, with a dedicated admin console.**

Built with **React 19**, **Vite**, **Tailwind CSS v4** and **React Router**. Runs entirely in the browser, with no backend required.

[![Live Demo](https://img.shields.io/badge/Live-Demo-4f46e5?style=for-the-badge)](https://abdelrahmannagh70-dot.github.io/Front_End_Project/)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![Deploy](https://img.shields.io/badge/Deployed%20on-GitHub%20Pages-222?logo=github)

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Demo Accounts](#-demo-accounts)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Deployment](#-deployment)
- [Design Decisions](#-design-decisions)
- [Limitations](#-limitations)
- [Future Improvements](#-future-improvements)

---

## 🌟 Overview

Universities usually run separate systems for student records, online learning and admissions, and students have to log in to each one. **University Portal** shows how these can be unified:

| Platform | Purpose |
|---|---|
| **SIS** — Student Information System | Transcript, GPA, and course registration |
| **LMS** — Learning Management System | Courses, assignments, and learning materials |
| **Admissions** | Program applications, status tracking, and documents |

Users sign in once and move between platforms freely. Access is controlled by role (**Student**, **Staff**, **Admin**).

---

## ✨ Features

### 👨‍🎓 Student
- **Dashboard** with GPA trend chart, credit progress, upcoming deadlines, notifications and a cross-platform activity feed
- **SIS**
  - Searchable and filterable transcript, with GPA calculated from the credit-weighted grades
  - Course registration with a 15 credit-hour limit, live seat availability and a schedule summary
- **LMS**
  - Course cards with progress
  - Course detail pages with assignments (pending / submitted / graded) and materials
  - One-click assignment submission
- **Admissions**
  - Visual application timeline (5 stages)
  - Multi-step application wizard with per-step validation
  - Required documents status
- **Global search** and **notifications** in the navbar

### 🛡️ Admin Console
- **Overview** dashboard with live statistics and charts
- **Students**: add, edit, suspend/activate and delete accounts (takes effect on sign-in immediately)
- **Courses**: manage the registration catalog students see in SIS
- **Grades**: post and remove grades, which update the student's transcript and GPA
- **Admissions**: review applications, advance or step back stages, reject, reopen or delete
- **Activity log** of every admin action, plus a one-click reset to demo data

### 🔐 Security & UX
- Route protection (`ProtectedRoute`) and role-based access (`RoleRoute`)
- Form validation with clear messages
- Confirmation dialogs before destructive actions
- Fully responsive layout (mobile drawer navigation)
- Accessibility: ARIA roles and labels, focus management in dialogs, keyboard support (`Esc`)

---

## 🔑 Demo Accounts

| Role | Email | Password |
|---|---|---|
| Student | `student@uni.edu` | `123456` |
| Staff | `staff@uni.edu` | `123456` |
| Admin | `admin@uni.edu` | `123456` |

> Students created by the admin can sign in with the email and password the admin set.

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Language | JavaScript (ES2022+ modules), JSX, HTML5, CSS3 |
| UI library | [React 19](https://react.dev) |
| Build tool | [Vite](https://vite.dev) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) with custom theme tokens |
| Routing | [React Router v7](https://reactrouter.com) (`HashRouter`) |
| Charts | [Recharts](https://recharts.org) |
| Icons | [Lucide React](https://lucide.dev) |
| Linting | [Oxlint](https://oxc.rs) |
| State | React Context + `useReducer` |
| Persistence | Browser `localStorage` |
| CI/CD | GitHub Actions → GitHub Pages |

---

## 🏗 Architecture

### Provider tree

```
HashRouter
 └─ AuthProvider        who is signed in (session)
     └─ AdminProvider   admin-managed data (students, catalog, grades, decisions, log)
         └─ StoreProvider   student actions (submissions, registrations, applications)
             └─ App     routes
```

### Routing

```
/login                         public
─ ProtectedRoute               must be signed in
   ├─ RoleRoute (Admin)        /admin, /admin/students, /courses, /grades, /admissions, /activity
   └─ RoleRoute (not Admin)    /, /sis, /lms, /lms/:courseId, /admissions
*                              404 page
```

### Data flow: the merge pattern

The original seed data is **never mutated**. Every screen shows a merged view:

```
 Base data (studentData.js)
        +
 Student changes (StoreContext)      submissions, registrations, applications
        +
 Admin changes (AdminProvider)       catalog, grades, application decisions
        ▼
 mergeStudent()  →  useStudent()  →  pages
```

Only the **changes** are saved to `localStorage`, which keeps storage small, makes "reset" trivial, and lets admin edits show up on the student side instantly.

---

## 📁 Project Structure

```
uni-portal/
├── .github/workflows/deploy.yml   # Build & deploy to GitHub Pages
├── public/                        # Static assets (favicon, icons)
├── src/
│   ├── main.jsx                   # Entry point + providers
│   ├── App.jsx                    # Route table
│   ├── index.css                  # Tailwind import + theme tokens + animations
│   ├── context/                   # Auth, Admin and Student stores
│   ├── hooks/                     # useAuth, useAdmin
│   ├── data/                      # users, studentData (mock database), platform metadata
│   ├── utils/                     # GPA, merge, admissions, validation, stats, storage
│   ├── layouts/                   # MainLayout (student), AdminLayout
│   ├── components/                # Reusable UI (StatCard, Tabs, forms, timeline, ...)
│   │   └── admin/                 # Modal, ConfirmDialog, forms, admin nav
│   └── pages/                     # Login, Dashboard, SIS, LMS, CourseDetail, Admissions
│       └── admin/                 # Admin pages
├── index.html
├── vite.config.js
└── package.json
```

---

## 🚀 Getting Started

**Prerequisites:** Node.js 20 or newer.

```bash
# 1. Clone
git clone https://github.com/abdelrahmannagh70-dot/Front_End_Project.git
cd Front_End_Project

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open the URL printed in the terminal (usually `http://localhost:5173`).

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Create an optimized production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

---

## 🌐 Deployment

The site is deployed automatically to **GitHub Pages** by a GitHub Actions workflow on every push to `main`.

To set it up on your own fork:

1. Push the project to GitHub.
2. Go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` and wait for the workflow in the **Actions** tab to finish.

Your site will be available at `https://<username>.github.io/<repository>/`.

---

## 🧠 Design Decisions

| Decision | Reason |
|---|---|
| **`HashRouter`** | GitHub Pages is static hosting with no server-side rewrites, so path-based routes would return 404 on refresh |
| **`localStorage` as the data layer** | No backend is needed, and the app stays fully deployable as a static site |
| **Context + `useReducer`** | Three focused stores are enough for this size, with no extra dependency |
| **Separate `utils/`** | Business logic (GPA, validation, stage tracking) is kept out of components and is easy to test |
| **Merge pattern** | Immutable base data, small saved deltas, and instant cross-role updates |
| **Split context files** | Keeps components and non-components in separate files so React Fast Refresh works reliably |
| **Soft delete for applications** | A `deleted` flag preserves the original record and keeps the merge logic simple |

---

## ⚠️ Limitations

This is a front-end prototype, so:

- Data lives in the browser's `localStorage`; it is **not shared between devices** or users.
- Passwords are stored in plain text for demonstration only. **Do not use real credentials.**
- Authorization is enforced on the client only.
- Only the seeded student has an academic record; students created from the admin console have none yet.

---

## 🔮 Future Improvements

- REST or GraphQL **backend** (Node.js / Django) with a real database
- Secure authentication: password hashing, JWT or sessions, refresh tokens
- File uploads for admissions documents and assignment submissions
- Automated tests (Vitest and React Testing Library)
- Internationalization (Arabic / English) with RTL support
- TypeScript migration

---

## 👤 Author

**Abdelrahman**: [GitHub](https://github.com/abdelrahmannagh70-dot)

---

<p align="center">Built with ❤️ using React, Vite and Tailwind CSS</p>