<div align="center">

# 🏛️ BhooME (भूमि)
### Next-Generation Unified Cadastral & Land Governance Infrastructure

**Empowering parcel-centric land administration, spatial integrity, cross-departmental interoperability, and transparent citizen services powered by the Unique Land Parcel Identification Number (ULPIN).**

<br/>

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000.svg?style=for-the-badge&logo=vercel&logoColor=white)](https://bhoome-fsd.vercel.app/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248.svg?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express.js](https://img.shields.io/badge/Express.js-4.19+-000000.svg?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-18.2+-61DAFB.svg?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_API-339933.svg?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2+-3178C6.svg?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![OpenLayers](https://img.shields.io/badge/OpenLayers-9.1+-1F6B75.svg?style=for-the-badge&logo=openlayers&logoColor=white)](https://openlayers.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4+-38B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

<br/>

**🌐 Live Deployment:** [https://bhoome-fsd.vercel.app/](https://bhoome-fsd.vercel.app/)

<br/>

[Key Capabilities](#-core-pillars) •
[Visual Tour](#-visual-platform-tour) •
[MERN Architecture](#-system-architecture) •
[Data Model](#-6-dimensional-land-stack-matrix) •
[Quick Start](#-quick-start-guide) •
[Access Credentials](#-role-based-access-credentials) •
[API Reference](#-api-endpoints-overview)

<br/>

<img src="docs/images/landing-portal.png" alt="BhooME Platform Gateway" width="100%" style="border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.12);" />

</div>

---

## 🌟 Executive Overview

Land administration historically suffers from siloed databases across fragmented departments: **Revenue & Land Records (RoR)**, **Survey & Settlement**, **Sub-Registrar (Deeds & Mortgages)**, **Town Planning & Urban Local Bodies (ULBs)**, and **Municipal Taxation**. Discrepancies between textual records and physical ground realities lead to title disputes, unrecorded encumbrances, fraudulent conveyances, and slow citizen services.

**BhooME** revolutionizes this landscape by implementing an **interoperable, spatial-first digital land infrastructure** on the **MERN stack (MongoDB, Express.js, React, Node.js)**. Centered around the **Unique Land Parcel Identification Number (ULPIN)**—the geospatial digital identity for every plot of land—BhooME synthesizes geospatial boundaries with multi-departmental administrative records into a **Single Source of Truth**.

### 💡 Core Pillars

- **Unified Parcel Registry (ULPIN)**: Alphanumeric geocoded identifier anchoring deeds, rights, spatial polygons, encumbrances, and tax assessments.
- **Topological GIS Precision**: Spatial boundary mapping with MongoDB GeoJSON (`2dsphere` index) & OpenLayers, preventing overlap disputes and unauthorized parcel alterations.
- **Granular Role-Based Governance**: Strict segregation of duties across Citizens, Revenue Officers, Registrars, Municipal Authorities, Surveyors, and System Administrators.
- **Immutable Auditability**: Complete forensic trace of every mutation, boundary update, status verification, and approval workflow in MongoDB.

---

## 📸 Visual Platform Tour

### 1. 🌐 Public & Officer Portal Gateway
The unified entry point providing dedicated access channels for both citizens seeking transparent land data and government authorities executing statutory workflows.

<p align="center">
  <img src="docs/images/landing-portal.png" alt="BhooME Public & Officer Gateway" width="95%" style="border-radius: 10px; border: 1px solid #e1e4e8;" />
</p>

---

### 2. 🗺️ Universal GIS Cadastral Land Portal
The interactive master spatial interface rendering vectorized parcel polygons, administrative boundary layers, road network overlays, and real-time parcel inspection sidebars with live departmental status indicators.

<p align="center">
  <img src="docs/images/universal-gis-map.png" alt="Universal GIS Land Portal" width="95%" style="border-radius: 10px; border: 1px solid #e1e4e8;" />
</p>

* **Spatial Capabilities**: Vector GeoJSON rendering, boundary centroid pinpoints, real-time KPI metrics, and single-click profile drill-down.
* **Instant Inspector**: Displays Survey/Plot Number, Zoning Classification, Ownership Reference, RoR Status, Deed Registration, Encumbrance, and Tax Clearance.

---

### 3. 👤 Citizen Land Portfolio & Self-Service Portal
A transparent dashboard enabling property owners to monitor their registered properties, track pending service applications, and verify official compliance badges.

<p align="center">
  <img src="docs/images/citizen-dashboard.png" alt="Citizen Dashboard" width="95%" style="border-radius: 10px; border: 1px solid #e1e4e8;" />
</p>

* **Citizen Empowerment**: Direct view of linked ULPINs, administrative ward mapping, verification badges, and fast-track submission of data correction applications.

---

### 4. 🛡️ Departmental Officer Jurisdiction Console
A tailored operational view scoped strictly to the assigned officer's administrative jurisdiction (e.g., Revenue Ward), ensuring localized governance and data privacy.

<p align="center">
  <img src="docs/images/officer-jurisdiction.png" alt="Officer Jurisdiction Dashboard" width="95%" style="border-radius: 10px; border: 1px solid #e1e4e8;" />
</p>

* **Jurisdiction Scoping**: Filters parcel records, ownership assignments, and verification pipelines directly by administrative codes (`PP/NVN/SRY/AAROHAN`).

---

### 5. 📋 Role-Based Discrepancy & Review Queue
The centralized operational engine for cross-verifying title data, resolving spatial/textual inconsistencies, and executing department-scoped officer sign-offs.

<p align="center">
  <img src="docs/images/officer-review-queue.png" alt="Officer Review Queue" width="95%" style="border-radius: 10px; border: 1px solid #e1e4e8;" />
</p>

---

## 🏗️ System Architecture

BhooME is built on a decoupled **MERN** architecture:

- **Frontend (`frontend/`)**: React 18 + TypeScript + Vite + TailwindCSS + OpenLayers 9 + TanStack React Query. Deployed on Vercel at [https://bhoome-fsd.vercel.app/](https://bhoome-fsd.vercel.app/).
- **Backend (`backend-mern/`)**: Node.js + Express.js REST API (`cookie-parser`, `cors`, `jsonwebtoken`, `bcryptjs`, `csv-parse`).
- **Database**: MongoDB + Mongoose ODM with GeoJSON `2dsphere` spatial indexing (`bhoome_db`), with automatic `mongodb-memory-server` fallback for zero-config local development.

---

## 🗂️ 6-Dimensional Land Stack Matrix

Every ULPIN aggregates records across 6 independent departmental datasets (`land_stack_mock_data/`):

| Dimension | Department / Authority | Core Attributes |
|---|---|---|
| **1. Location Hierarchy** | Revenue / Administration | State, District, Tehsil, Village/Ward, Census Code |
| **2. Parcel Geometry & Area** | Survey & Settlement | Parcel ID, Survey/Plot No., Area (sq.m / ha), GeoJSON MultiPolygon |
| **3. Planning & Permissions** | Town Planning / ULB | Land Use, Zoning Status, Building Permission, Max Permitted Floors |
| **4. Land Records (RoR)** | Revenue Department | RoR Status, RoR Reference, Property Tags, NOC Status |
| **5. Registration & Encumbrance** | Sub-Registrar | Registration Status, Deed Ref, Mortgage Status, Owner Reference |
| **6. Municipal Taxation** | Municipal Corporation | Property Tax, Land Tax, Water Tax, Cesses, Arrears, Payment Status |

---

## 🚀 Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) (local Community Server or MongoDB Atlas — optional, as `backend-mern` automatically falls back to `mongodb-memory-server` if no local MongoDB is running)

### Step 1: Clone the Repository
```bash
git clone https://github.com/ganeshpatel1409/bhoome-fsd-.git
cd bhoome-fsd-
```

### Step 2: Start the Express + MongoDB Backend (`backend-mern`)
```bash
cd backend-mern
cp .env.example .env
npm install
npm start
```
The server automatically connects to MongoDB (`MONGO_URI` in `.env`, or in-memory MongoDB fallback), seeds demo users and 100 synthetic parcels/CSV datasets, and listens on `http://localhost:8000`.

### Step 3: Start the React Frontend (`frontend`)
In a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend dev server will launch at `http://localhost:5173`.

---

## 🌐 Deployed Service Endpoints

| Service | URL | Purpose |
|---|---|---|
| **Live Production Web App** | `https://bhoome-fsd.vercel.app/` | Hosted BhooME Citizen & Officer Portal |
| **Local Web Application** | `http://localhost:5173/` | Local Vite + React UI |
| **Local Express API** | `http://localhost:8000/` | Node.js + Express REST API |
| **API Health Check** | `http://localhost:8000/health` | Service & MERN stack health status |

---

## 🔐 Role-Based Access Credentials

All pre-seeded demo accounts use the standard password: **`password123`**

| Identity | Role | Assigned Jurisdiction | Primary Platform Privileges |
|---|---|---|---|
| `CITIZEN_DEMO_0001` | **Citizen** | Personal Portfolio | View owned parcels, inspect 6-panel records, submit correction requests |
| `CITIZEN_DEMO_0002` – `0006` | **Citizen** | Personal Portfolio | View linked parcel portfolios and submitted applications |
| `OFFICER_DEMO_01` | **Revenue Officer** | `PP/NVN/SRY/AAROHAN` | Inspect jurisdiction parcels, review RoR & Location corrections |
| `OFFICER_DEMO_02` | **Registrar** | `PP/NVN/SRY/AAROHAN` | Deed registration checks, mortgage verification, encumbrance sign-off |
| `OFFICER_DEMO_03` | **Municipality Officer** | `PP/NVN/SRY/AAROHAN` | Property tax assessment & Municipal Tax correction approvals |
| `SURVEYOR_DEMO_01` | **Cadastral Surveyor** | `PP/NVN/SRY/AAROHAN` | Cadastral boundary validation, area re-measurement, GIS coordinates |
| `ADMIN_DEMO_01` | **System Admin** | Global Scope | System audits, parcel registration, global GIS registry inspection |

---

## 🔌 API Endpoints Overview

The Express backend exposes RESTful JSON endpoints under `/api/v1`:

### Authentication (`/api/v1/auth`)
- `POST /api/v1/auth/login` — Authenticate with `username` or `ulpin` + `password`; sets HTTP-only JWT cookies.
- `POST /api/v1/auth/logout` — Clear authentication cookies.
- `GET /api/v1/auth/me` — Retrieve authenticated user profile, role, and jurisdiction.

### Parcel Management (`/api/v1/parcels`)
- `GET /api/v1/parcels` — List parcels scoped by user role/jurisdiction.
- `GET /api/v1/parcels/:ulpin` — Retrieve parcel record by ULPIN.
- `GET /api/v1/parcels/geometry/all` — GeoJSON FeatureCollection of cadastral parcel boundaries.
- `GET /api/v1/parcels/:ulpin/geometry` — GeoJSON polygon for a specific ULPIN.

### 6-Department Land Stack (`/api/v1`)
- `GET /api/v1/parcels/unified/:ulpin` — Central aggregation endpoint querying all 6 departments.
- `GET /api/v1/location/:ulpin`, `/parcel/:ulpin`, `/planning/:ulpin`, `/ror/:ulpin`, `/registration/:ulpin`, `/tax/:ulpin` — Individual departmental APIs.

### Data Correction Applications (`/api/v1/applications`)
- `POST /api/v1/applications/submit` — Citizen submits a panel data-correction application.
- `GET /api/v1/applications/my-applications` — Track citizen-submitted applications.
- `GET /api/v1/applications/review-queue` — Officer review queue scoped by role.
- `POST /api/v1/applications/:appId/approve` — Approve and apply proposed changes to underlying records.
- `POST /api/v1/applications/:appId/reject` — Reject with mandatory review notes.
- `POST /api/v1/applications/:appId/reassign` — Reassign to another department role.

### Audit & Admin (`/api/v1/admin`)
- `GET /api/v1/admin/audit-logs` — Query audit event stream.
- `POST /api/v1/admin/parcels` — Register a new ULPIN parcel.
- `GET /api/v1/admin/universal-parcels` — Universal GIS registry view.

---

## 📁 Repository Structure

```text
bhoome-fsd-/
├── .env.example                            # Root environment template
├── .gitignore                              # Git ignore rules
├── README.md                               # Project documentation
├── landstack_synthetic_parcels_100.geojson # Synthetic GeoJSON cadastral boundaries
├── landstack_synthetic_records_100.json    # Synthetic parcel metadata records
├── land_stack_mock_data/                   # 6 departmental CSV datasets
├── docs/
│   └── images/                             # Platform screenshots
│
├── backend-mern/                           # Node.js + Express + MongoDB Backend
│   ├── package.json                        # Backend dependencies & scripts
│   ├── .env.example                        # Backend environment template
│   └── src/
│       ├── server.js                       # Express app entry point
│       ├── seed.js                         # MongoDB & CSV data seeder
│       ├── config/
│       │   └── db.js                       # Mongoose connection + memory fallback
│       ├── middleware/
│       │   └── auth.js                     # JWT cookie & role-based guards
│       ├── models/                         # Mongoose schemas (User, Parcel, etc.)
│       ├── routes/                         # Express API routers
│       └── utils/                          # Auth, audit, CSV loader & GIS helpers
│
└── frontend/                               # React + TypeScript + Vite Frontend
    ├── package.json                        # Frontend dependencies & scripts
    ├── vite.config.ts                      # Vite dev server configuration
    └── src/
        ├── App.tsx                         # Router & protected routes
        ├── pages/                          # Portal pages (Landing, Map, Queues, etc.)
        └── components/                     # UI modals, panels & map components
```
