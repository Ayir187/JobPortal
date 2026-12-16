# JobPortal – Full-Stack Recruitment & Career Platform

A full-stack web application built with **React (Vite)**, **Node.js (Express)**, and **MySQL**, designed to connect job seekers with recruiters through role-based dashboards, job listings, skill tracking, assessments, and application workflows.

## Live Deployment Links

* **Frontend Web Application (Vercel):** https://job-portal-woad-two-17.vercel.app
* **Backend REST API (Render):** https://jobportal-backend-cp97.onrender.com
* **Database Health Check Endpoint:** https://jobportal-backend-cp97.onrender.com/api/db-test
* **GitHub Repository:** https://github.com/Ayir187/JobPortal

---

## System Architecture

The application follows a decoupled three-tier cloud architecture:

* **Presentation Layer (Vercel):** React + Vite single-page application communicating with the backend via REST API calls configured through `VITE_API_BASE_URL`.
* **Application Layer (Render):** Node.js & Express server handling authentication (`JWT`), role-based access control, file uploads, and business logic.
* **Data Layer (Railway):** Managed MySQL relational database storing 15 normalized tables with foreign-key relationships.

---

## Key Features

### Job Seeker Portal
* Account registration and secure JWT-based login
* Profile management, skills tracking, and resume upload
* Browse, search, and filter active job opportunities
* Save jobs for later and submit applications
* View application statuses, scheduled interviews, assessments, and job offers

### Recruiter Portal
* Company and recruiter profile management
* Post, edit, and manage job listings across categories
* Review incoming candidate applications and resumes
* Schedule interviews, assign assessments, and issue job offers

---

## Database Schema (15 Tables)

The MySQL database (`railway` / `jobportal`) consists of 15 relational tables:

| Category | Tables |
| :--- | :--- |
| **Core Users & Roles** | `users`, `job_seekers`, `recruiters`, `companies` |
| **Jobs & Discovery** | `jobs`, `categories`, `saved_jobs` |
| **Applications & Hiring** | `applications`, `interviews`, `job_offers` |
| **Candidate Profile & Tests** | `resumes`, `candidate_skills`, `assessments`, `assessment_results` |
| **System** | `notifications` |

---

## Tech Stack

* **Frontend:** React, Vite, JavaScript (ES6+), CSS
* **Backend:** Node.js, Express.js, `mysql2/promise`, `jsonwebtoken`, `cors`, `dotenv`
* **Database:** MySQL
* **Cloud Hosting:** Vercel (Frontend), Render (Backend), Railway (MySQL Database)

---

## Local Development Setup

### 1. Clone the Repository
```bash
git clone [https://github.com/Ayir187/JobPortal.git](https://github.com/Ayir187/JobPortal.git)
cd JobPortal
```

### 2. Backend Setup (`jobportal-backend`)
```bash
cd jobportal-backend
npm install
```

Create a `.env` file inside `jobportal-backend/`:
```env
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=jobportal
JWT_SECRET=your_jwt_secret
```

Start the backend server:
```bash
node server.js
```

### 3. Frontend Setup (`jobportal-frontend`)
```bash
cd ../jobportal-frontend
npm install
```

Create a `.env` file inside `jobportal-frontend/`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend development server:
```bash
npm run dev
```