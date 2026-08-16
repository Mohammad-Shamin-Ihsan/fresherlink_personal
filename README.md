# FresherLink

FresherLink is a job and internship platform connecting fresh graduates with companies. Students can build a profile, discover and apply to jobs, track application status, and follow a social feed of posts, while companies manage postings and applicants, and admins moderate the platform.

## Tech Stack

**Frontend**
- React 19 + Vite
- React Router
- Axios

**Backend**
- Node.js + Express 5
- MongoDB + Mongoose
- JWT authentication (`jsonwebtoken`, `bcryptjs`)
- Multer (file uploads: resumes, avatars, post media)

## Project Structure

```
fresherlink/
├── backend/
│   ├── controllers/     # Request handlers per resource
│   ├── middlewares/      # auth (JWT) & role guards, file upload
│   ├── models/            # Mongoose schemas
│   ├── routes/            # Express routers, grouped by resource
│   ├── scripts/           # One-off/admin scripts (e.g. create admin user)
│   ├── uploads/            # Uploaded files (gitignored)
│   └── index.js            # App entry point
└── frontend/
    ├── src/
    │   ├── components/     # Reusable UI components
    │   ├── context/        # React context providers
    │   ├── hooks/          # Custom hooks
    │   ├── pages/           # Route-level views (student, company, admin)
    │   ├── services/        # API client layer
    │   └── styles/          # Shared styles
    └── public/
```

## Features

### Student
- Sign up / log in with JWT-based authentication
- Build and manage a profile (institution, department, resume upload)
- Browse jobs and internships, view full job details
- Apply to jobs and track application status (pending, shortlisted, rejected)
- Save/unsave jobs to a favourites list
- View personalized job recommendations
- Comment on job posts
- Follow a social feed of posts from the community

### Company
- Manage a company profile (logo, description, details)
- Create, update, and delete job/internship postings
- View and manage applicants per job
- Shortlist or reject applicants
- See applicant insight totals per posting

### Admin
- Separate admin authentication and role-based access control
- Manage users (view, update status, delete)
- Moderate job posts and reported content
- Dashboard statistics (users, jobs, companies)
- Broadcast announcements to all users

> Note: some modules (admin moderation, posts/comments feed, notifications, reports, user directory) have controllers, models, and routes implemented in `backend/` but are still being wired into new features on the frontend — expect active development on these areas.

## Getting Started

### Prerequisites
- Node.js 18+
- A running MongoDB instance (local or Atlas)

### 1. Clone and install

```bash
git clone https://github.com/Shovon8054/fresherlink.git
cd fresherlink
```

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

### 2. Configure environment variables

In `backend/`, copy the example env file and fill in your own values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `PORT` | Port the backend listens on |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs — use a strong, unique value |

### 3. Run the app

Start the backend (from `backend/`):

```bash
npm run dev
```

Start the frontend (from `frontend/`):

```bash
npm run dev
```

The frontend dev server proxies/consumes the API from the backend; by default the API is served under `/api`.

## API Overview

All routes are mounted under `/api`.

| Resource | Base path | Description |
|---|---|---|
| Auth | `/api/signup/student`, `/api/signup/company`, `/api/login` | Registration & login |
| Profiles | `/api/profile` | Get/update student profile, delete profile fields |
| Jobs | `/api/jobs` | List, create, update, delete jobs; company job listings; applicants; recommendations |
| Applications | `/api/apply`, `/api/applications` | Apply to jobs, view applications, update status |
| Favorites | `/api/favorites` | Save, remove, list, and check favourite jobs |

## Scripts

**Backend** (`backend/package.json`)
- `nodemon index.js` — run the API with auto-reload (`npm run dev`)

**Frontend** (`frontend/package.json`)
- `npm run dev` — start the Vite dev server
- `npm run build` — production build
- `npm run preview` — preview the production build
- `npm run lint` — run ESLint

## Security Notes

- Never commit `backend/.env` — it's gitignored; use `backend/.env.example` as a template.
- Rotate any secret (e.g. `JWT_SECRET`) that may have been exposed in earlier commits before deploying to production.

## License

No license specified yet — all rights reserved by the authors unless stated otherwise.
