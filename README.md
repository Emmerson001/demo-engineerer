# BuildPro Engineering & Construction Platform

**A full-stack, professional web application** for a Nigerian engineering and construction company — built with Node.js, Express, Vanilla JS, and Supabase (PostgreSQL).

---

## 🏗️ What This Platform Does

| Feature | Description |
|---|---|
| 🏠 **Structure Catalog** | Browse house bungalows, duplexes, swimming pools with ₦ Naira pricing |
| 📋 **Project Requests** | 5-step wizard with drawing/document uploads |
| 💬 **Messaging** | Real-time client ↔ admin communication |
| 📊 **Project Tracking** | Milestone progress bars, stage updates, financial breakdown |
| 🧾 **Quotation Builder** | Admin generates itemized quotes with 7.5% Nigerian VAT |
| 💳 **Payment Tracking** | Bank transfer reference submission & admin verification |
| 🔐 **Auth & Security** | JWT authentication, role-based access (admin / client), bcrypt password hashing |
| 📸 **Image Uploads** | Upload real structure photos/pictures to the admin catalog |

---

## 🚀 Quick Start (Local Development)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/buildpro-engineering.git
cd buildpro-engineering
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` inside the `backend/` folder:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and fill in your values:

```env
PORT=5000
JWT_SECRET=your-very-long-random-secret-here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
```

> **Note:** If you don't have a Supabase project yet, the app will automatically run using in-memory mock data — no database required for local testing.

### 4. Start the Backend Server

```bash
cd backend
node src/server.js
```

Server runs at **`http://localhost:5000`**

### 5. Open the Web App

Simply open your browser at: **`http://localhost:5000`**

---

## 🔑 Default Test Login Credentials

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@buildpro.ng` | `Admin123!` |
| **Client** | `emeka@example.ng` | `Client123!` |

---

## 📁 Project Structure

```
buildpro-engineering/
├── backend/
│   ├── src/
│   │   ├── config/        # Supabase client + mock data store
│   │   ├── controllers/   # Business logic (auth, structures, projects, etc.)
│   │   ├── middleware/     # JWT auth, role guards, error handler
│   │   ├── routes/        # Express API route definitions
│   │   └── utils/         # Currency formatter, input validation
│   ├── uploads/           # User-uploaded structure images (git-ignored)
│   ├── .env.example       # Environment variable template
│   └── package.json
├── frontend/
│   ├── assets/
│   │   ├── css/           # style.css, dashboard.css, responsive.css
│   │   └── js/            # api.js, auth.js, admin.js, client.js, etc.
│   ├── admin/             # Admin portal pages (dashboard, quotations, etc.)
│   ├── client/            # Client portal pages (requests, projects, etc.)
│   └── *.html             # Public pages (home, services, structures, contact)
└── supabase/
    ├── schema.sql         # Full PostgreSQL schema with RLS policies
    └── seed.sql           # Seed data (services, structures, sample users)
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new client | Public |
| `POST` | `/api/auth/login` | Login (returns JWT) | Public |
| `GET` | `/api/structures` | List all structure packages | Public |
| `POST` | `/api/structures` | Create structure (with image upload) | Admin |
| `GET` | `/api/services` | List all services | Public |
| `POST` | `/api/project-requests` | Submit project request | Client |
| `GET` | `/api/projects` | List projects | Client/Admin |
| `POST` | `/api/quotations` | Generate quotation | Admin |
| `GET` | `/api/admin/dashboard-stats` | Executive dashboard KPIs | Admin |

---

## 🗄️ Database Setup (Supabase)

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run `supabase/schema.sql`
3. Then run `supabase/seed.sql` to populate initial data
4. Copy your **Project URL** and **anon key** into `backend/.env`

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Backend** | Node.js, Express.js |
| **Database** | Supabase (PostgreSQL) with RLS |
| **Auth** | JWT + bcrypt |
| **File Uploads** | Multer (disk storage) |
| **Currency** | Nigerian Naira ₦ (NGN) |

---

## 📜 License

MIT License — Free to use and modify.
