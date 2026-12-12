# PaveTrack 🛣️

**An AI-Assisted Civic Repair Accountability Platform**

PaveTrack is an end-to-end lifecycle management platform designed to solve a critical gap in civic infrastructure: **accountability**.

While many apps allow citizens to report potholes, very few provide a transparent, traceable workflow to prove that the reported issue was *actually repaired*. PaveTrack connects citizens, municipalities, road contractors, and system administration into one ecosystem, backed by an AI-assisted forensic verification pipeline.

---

## 🛑 The Problem
The problem isn't only that potholes go unreported. The bigger problem is **knowing whether a reported pothole was actually repaired**. Citizens lack transparency, and municipalities lack the manpower to physically inspect every contractor's claimed repair.

## 💡 The Solution
PaveTrack tracks the complete repair lifecycle in 6 verified stages:
**Reported** ➔ **Assigned** ➔ **Work Started** ➔ **Repair Submitted** ➔ **AI Verification** *(or Manual Review)* ➔ **Closed**

## 🚀 Key Innovation: AI-Assisted Verification
Our core differentiator is the **repair-verification workflow**. Contractors cannot simply mark a ticket as "Closed." They must submit geotagged "After" photographic evidence, which enters an automated verification pipeline:

### AI Verification Methodology
We use **Google Gemini 2.5 Flash** (via the `google-genai` SDK, configurable via `GEMINI_MODEL`) combined with Haversine GPS calculations as a preliminary inspection layer. `compute_full_verification()` evaluates:
1. **GPS Coordinate Match (25%):** Haversine distance between the citizen's initial report and the contractor's repair submission (`<= 5m` = 100%, `>= 100m` = 0%).
2. **Camera Angle Consistency (15%):** Ensuring the contractor's photo matches the perspective of the original report.
3. **Background & Surroundings Match (20%):** Verifying permanent landmarks (trees, curbs, buildings) to confirm location authenticity.
4. **Road Region Alignment (20%):** Confirming the exact road surface patch aligns across before/after photos.
5. **Repair Quality Assessment (20%):** Evaluating whether the pothole has been adequately filled and paved.

* **Pass / Review Threshold:** If `overall_score >= 75` and `gps_match_score >= 30`, the ticket transitions to `ai_verified`; otherwise it is flagged as `manual_review` for physical municipal inspection.
* **Fraud Check:** Authenticated users can also run a standalone Gemini authenticity check (`POST /complaints/{code}/check-authenticity`) to detect screen photos, printouts, or manipulated images.
* **Closing Authority:** Only the reporting citizen (or Admin) can close an `ai_verified` complaint.

---

## 🏗️ Architecture & Tech Stack

* **Frontend:** React 18 (Vite), Tailwind CSS, Lucide Icons, Leaflet (`react-leaflet` + OpenStreetMap)
* **Backend:** Python, FastAPI, Uvicorn
* **Database:** MongoDB Atlas (`pymongo[srv]`)
* **Cloud Storage:** Cloudinary (`pavetrack/before`, `pavetrack/after` HTTPS hosting)
* **AI Engine:** Google Gemini (`google-genai`, default `gemini-2.5-flash`)
* **Authentication:** bcrypt + 7-day HS256 JWT + Google OAuth 2.0 (`google-auth` & Google Identity Services)

---

## 👥 User Roles & Approval Governance

PaveTrack enforces a 4-role hierarchy with strict backend and frontend guards:

* **👤 Citizen:** Auto-approved on signup. Reports potholes with photo & map pin, tracks status timelines, inspects AI verification reports, and closes `ai_verified` complaints.
* **🏛️ Municipal Authority:** Enters `pending` status on signup until approved by Admin. Once approved, triages complaints, assigns contractors, reviews flagged repairs, and approves/rejects pending Contractor registrations.
* **🛠️ Road Contractor:** Enters `pending` status on signup until approved by Admin or an approved Municipal Authority. Once approved, updates work status and uploads after-repair photo evidence.
* **🛡️ Admin:** Single root system administrator (`admin@pavetrack.gov`, bootstrapped on startup via `init_approvals.py`; admin accounts cannot be created through signup). Manages all pending Municipal/Contractor approvals and the full user registry.

Pending or rejected Municipal/Contractor accounts are redirected to a dedicated status portal and restricted from operational dashboards while retaining access to public features (Home, Report, Track, Live Map, About).

---

## ⚙️ Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yuvrajdhake25-lgtm/PaveTrack-2.git
cd "PaveTrack 2"
```

### 2. Backend Setup (FastAPI)
```bash
cd backend
pip install -r requirements.txt
```
Create a `.env` file in `/backend` (see [`backend/.env.example`](backend/.env.example)):
```env
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_google_gemini_key
GEMINI_MODEL=gemini-2.5-flash
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id
```
Run the backend server on port `8000`:
```bash
uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup (React / Vite)
```bash
cd frontend
npm install
```
Create a `.env.local` file in `/frontend`:
```env
VITE_API_URL=http://localhost:8000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```
Run the frontend client:
```bash
npm run dev
```

*(On Windows, you can also launch both servers at once by running [`start-all.bat`](start-all.bat).)*

---

## 🧪 Demo Credentials
You can register a new account (via email or Google OAuth) or sign in with the pre-configured accounts shown on the Login page:
* **🛡️ Admin:** `admin@pavetrack.gov` / `admin123`
* **🏛️ Municipal (Approved):** `muncipal12@gmail.com` / `password`
* **🛠️ Contractor (Approved):** `contractor12@gmail.com` / `password`
* **👤 Citizen:** `jane@example.com` / `password`

---

## ⚠️ Limitations & Future Scope
* **AI Limitations:** Image-based AI is *not* equivalent to ground-truth physical inspection. It is an assistive audit layer designed to flag likely fraud and reduce municipal inspection workload.
* **Future Enhancements:** Stronger anti-spoofing controls, including cryptographic EXIF verification, strict mobile geofencing enforcement at upload time, and automated contractor SLA alerts.

---
*Built as a technical case study for civic infrastructure accountability.*
