# Senchola Technology Solutions — Java Full Stack & ReactJS Platform

Full-stack migration of the Senchola Technology Solutions WordPress website (`senchola.com`) into a modern **Java 17 + Spring Boot 3.3.5 Microservices + Hibernate/JPA + JSP + ReactJS (Vite)** architecture with **Spring Cloud LoadBalancer + Nginx Load Balancing**, **Cookie Consent Governance (`HttpOnly`, `SameSite=Lax`)**, **Refund & Cancellation Policy + Ticketing**, **Spring Security**, **Dynamic SEO (`/sitemap.xml`, `/robots.txt`, JSON-LD)**, and **GitHub Actions CI/CD**.

---

## 1. Architecture Overview

- **Frontend (`frontend/`)**: React 18 + Vite 5 + React Router 6
  - Recreates the full Senchola Home page (`src/pages/SencholaHome.jsx` & `SencholaHome.css`) with all 14 sections, original logos, awards SVGs, video hero, interactive service & FAQ accordions, consultation booking form, and responsive desktop/tablet/mobile layout.
  - Preserves all **156 WordPress pages** (`src/data/sitePages.json`), **6 Blog & Case Study articles** (`src/data/blogPosts.json`), **7 Job Openings** (`src/data/jobOpenings.json`), and **249 media assets** (`public/media/`).
  - Legal & Governance pages: **Privacy Policy** (`/privacy-policy`), **Cookie Policy & Consent Banner/Modal** (`/cookie-policy`), **Refund & Cancellation Policy + Ticket Submission** (`/refund-policy`).
- **Backend Microservices (`backend/`)**:
  1. `discovery-service` (`:8761`): Netflix Eureka Service Registry.
  2. `api-gateway` (`:8080`): Spring Cloud Gateway + Spring Cloud LoadBalancer (`lb://...`) + security response headers + CORS.
  3. `content-service` (`:8081`): Hibernate/JPA CMS & Catalog seeded from `seed-data.json` (156 pages, 6 blogs, 7 jobs), REST APIs (`/api/content/**`), dynamic `/sitemap.xml` and `/robots.txt`, Spring Security.
  4. `inquiry-service` (`:8082`): Hibernate/JPA persistence for Consultation Requests, Job Applications (with secure allowlisted multipart uploads), Refund & Cancellation Tickets, and GDPR Cookie Consents (`HttpOnly`, `SameSite=Lax` cookies).
  5. `admin-jsp-service` (`:8083`): Server-rendered **JSP + JSTL** Admin Portal (`/jsp/login`, `/jsp/admin/dashboard`) secured by Spring Security and communicating with microservices via `@LoadBalanced RestTemplate`.
- **Infrastructure & CI/CD**:
  - `infrastructure/nginx/nginx.conf`: Nginx HTTP Load Balancer (`least_conn` upstream cluster across API Gateway nodes), gzip, asset caching, SPA fallback, security headers.
  - `database/init.sql`: MySQL 8 schemas (`senchola_content_db`, `senchola_inquiry_db`).
  - `docker-compose.yml`: Full multi-container deployment with scaled `content-service` & `api-gateway` replicas.
  - `.github/workflows/ci.yml`: Automated frontend build, backend Maven test/package, and Docker Compose validation.

---

## 2. Quick Start on Windows (Local Development)

### Prerequisites
- **Node.js 20+** (tested with Node 22)
- **Java 17+** (Temurin JDK 17 installed)

### Option A: Run Frontend Only (Standalone Preview)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. All 156 pages, blogs, job openings, and forms run seamlessly using the extracted WordPress datasets (form submissions validate locally if the backend is offline).

### Option B: Run Full Java Microservices + React Frontend
1. Build backend artifacts (uses included Maven wrapper `mvnw.cmd` in `backend/`):
```powershell
cd backend
.\mvnw.cmd test package
```
2. Start all services using the helper script from the project root:
```powershell
.\start-local.ps1
```
3. URLs:
   - **React Frontend**: `http://localhost:5173`
   - **API Gateway**: `http://localhost:8080`
   - **Eureka Registry**: `http://localhost:8761`
   - **Dynamic XML Sitemap**: `http://localhost:8080/sitemap.xml`
   - **JSP Admin Portal**: `http://localhost:8080/jsp/admin/dashboard`
     - Default dev login: `admin` / `SencholaAdmin@2026` (override via `SENCHOLA_ADMIN_USER` / `SENCHOLA_ADMIN_PASS` environment variables in production).

### Option C: Full Load-Balanced Production Stack with Docker + MySQL + Nginx
```powershell
docker compose up --build
```
Open `http://localhost` (port 80 via Nginx Load Balancer).

---

## 3. Split Cloud Deployment (GitHub Pages Frontend + Railway Java/MySQL Backend)

1. **Create a Railway project** from `JAGANVISHAL/senchola_webpage` with **1 MySQL database** and **4 backend services** (each using Root Directory `backend` and Dockerfile `Dockerfile.service`):
   - **`content-service`**: `MODULE_NAME=content-service`, `PORT=8081`, `EUREKA_ENABLED=false`, `SPRING_PROFILES_ACTIVE=mysql`, `MYSQLHOST`/`MYSQLPORT`/`MYSQLDATABASE`/`MYSQLUSER`/`MYSQLPASSWORD` (linked from Railway MySQL), `SENCHOLA_INTERNAL_USER`, `SENCHOLA_INTERNAL_PASS`
   - **`inquiry-service`**: `MODULE_NAME=inquiry-service`, `PORT=8082`, `EUREKA_ENABLED=false`, `SPRING_PROFILES_ACTIVE=mysql`, linked MySQL vars, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=None`, `SENCHOLA_INTERNAL_USER`, `SENCHOLA_INTERNAL_PASS`
   - **`admin-jsp-service`**: `MODULE_NAME=admin-jsp-service`, `PORT=8083`, `EUREKA_ENABLED=false`, `CONTENT_SERVICE_URL=http://content-service.railway.internal:8081`, `INQUIRY_SERVICE_URL=http://inquiry-service.railway.internal:8082`, `SENCHOLA_ADMIN_USER`, `SENCHOLA_ADMIN_PASS`, `SENCHOLA_INTERNAL_USER`, `SENCHOLA_INTERNAL_PASS`
   - **`api-gateway`** *(generate a Public Domain in Railway Networking)*: `MODULE_NAME=api-gateway`, `EUREKA_ENABLED=false`, `CONTENT_SERVICE_URI=http://content-service.railway.internal:8081`, `INQUIRY_SERVICE_URI=http://inquiry-service.railway.internal:8082`, `ADMIN_SERVICE_URI=http://admin-jsp-service.railway.internal:8083`, `CORS_ALLOWED_ORIGIN=https://jaganvishal.github.io`
2. **Connect GitHub Pages to your Railway Gateway HTTPS URL**:
   - In GitHub **Settings → Secrets and variables → Actions → Variables**, add `VITE_BACKEND_URL` set to your Railway `api-gateway` URL (e.g. `https://api-gateway-production-xxxx.up.railway.app`, no trailing slash).
   - Re-run the **Deploy Frontend to GitHub Pages** workflow so forms, content sync, and the **Admin Portal (JSP)** link target your live HTTPS backend.

---

## 4. Content Review Note
- In the WordPress SQL export (`cjdqpthcjc.sql`), the **E-Learning Application** case study (`#38611`) mentions `"ValueCoders"` in its body text. That original text has been preserved faithfully without silent rewriting and is flagged here for your editorial review before publishing.
