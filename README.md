<div align="center">

# 🏛️ BhooME (भूमि)
### Next-Generation Unified Cadastral & Land Governance Infrastructure

**Empowering parcel-centric land administration, spatial integrity, cross-departmental interoperability, and transparent citizen services powered by the Unified Land Parcel Identification Number (ULPIN).**

<br/>

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.2+-61DAFB.svg?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2+-3178C6.svg?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostGIS](https://img.shields.io/badge/PostGIS-16--3.4-336791.svg?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgis.net/)
[![GeoServer](https://img.shields.io/badge/GeoServer-2.25+-3776AB.svg?style=for-the-badge&logo=geoserver&logoColor=white)](https://geoserver.org/)
[![OpenLayers](https://img.shields.io/badge/OpenLayers-9.1+-1F6B75.svg?style=for-the-badge&logo=openlayers&logoColor=white)](https://openlayers.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4+-38B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

<br/>

[Key Highlights](#-key-capabilities) •
[Visual Tour](#-visual-platform-tour) •
[System Architecture](#-system-architecture) •
[Data Model](#-6-dimensional-land-stack-matrix) •
[Quick Start](#-quick-start-guide) •
[Access Credentials](#-role-based-access-credentials) •
[API Reference](#-api-endpoints) •
[Team](#-project-team)

<br/>

<img src="docs/images/landing-portal.png" alt="BhooME Platform Gateway" width="100%" style="border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.12);" />

</div>

---

## 🌟 Executive Overview

Land administration historically suffers from siloed databases across fragmented departments: **Revenue & Land Records (RoR)**, **Survey & Settlement**, **Sub-Registrar (Deeds & Mortgages)**, **Town Planning & Urban Local Bodies (ULBs)**, and **Municipal Taxation**. Discrepancies between textual records and physical ground realities lead to rampant title disputes, unrecorded encumbrances, fraudulent conveyances, and slow citizen services.

**BhooME** revolutionizes this landscape by implementing an **interoperable, spatial-first digital land infrastructure**. Centered around the **Unique Land Parcel Identification Number (ULPIN)**—the geospatial digital identity for every plot of land—BhooME synthesizes geospatial boundaries with multi-departmental administrative records into a **Single Source of Truth**.

### 💡 Core Pillars

- **Unified Parcel Registry (ULPIN)**: 14-character alphanumeric geocoded identifier anchoring deeds, rights, spatial polygons, encumbrances, and tax assessments.
- **Topological GIS Precision**: Sub-meter spatial boundary mapping with PostGIS & OpenLayers, preventing overlap disputes and unauthorized parcel alterations.
- **Granular Role-Based Governance**: Strict segregation of duties across Citizens, Revenue Officers, Registrars, Municipal Authorities, Surveyors, and System Administrators.
- **Immutable Auditability**: Complete forensic trace of every mutation, boundary update, status verification, and approval workflow.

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

* **Spatial Capabilities**: Vector tile rendering, boundary centroid pinpoints, real-time KPI metrics (Mapped Land Area, Verified Records, Active Wards), and single-click profile drill-down.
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
The centralized operational engine for cross-verifying title data, resolving spatial/textual inconsistencies, and executing dual-officer signoffs.

<p align="center">
  <img src="docs/images/officer-review-queue.png" alt="Officer Review Queue" width="95%" style="border-radius: 10px; border: 1px solid #e1e4e8;" />
</p>

* **Workflow Governance**: Manages data-correction requests, discrepancy flags, application lifecycle states (`Submitted`, `Under Review`, `Approved`, `Rejected`), and automated audit logging.

---

## ⚡ Key Capabilities

| Capability | Technical Realization | Benefit |
|---|---|---|
| **ULPIN Identity Key** | 14-digit hierarchical geocoded identifier | Eliminates ambiguity; ties deeds, survey, taxes, and rights to one spatial unit. |
| **Spatial Boundary Engine** | PostGIS `MULTIPOLYGON` geometries with OpenLayers WMS/GeoJSON rendering | Prevents boundary encroachment, overlaps, and unauthorized subdivision. |
| **Cross-Department Interoperability** | 6-tier relational Land Stack domain architecture | Dismantles data silos between Revenue, Registration, Municipal, and Survey departments. |
| **Zero-Trust Role Enforcement** | FastAPI OAuth2 JWT + fine-grained RBAC middleware | Protects citizen privacy and restricts modification rights strictly to authorized officials. |
| **Transparent Audit Trails** | Append-only event logs with record integrity tokens | Provides non-repudiation and forensic accountability for judicial and administrative inquiry. |

---

## 🏗️ System Architecture

```
                                  +-------------------------------------------------------+
                                  |                     BhooME CLIENT                     |
                                  |         (React 18 + Vite + TypeScript + Tailwind)     |
                                  +---------------------------+---------------------------+
                                                              |
                                                    HTTPS / REST / WMS
                                                              |
                                  +---------------------------v---------------------------+
                                  |                   API GATEWAY & CORE                  |
                                  |                 (FastAPI + Python 3.12)               |
                                  +---------------------------+---------------------------+
                                                              |
                          +-----------------------------------+-----------------------------------+
                          |                                   |                                   |
              +-----------v-----------+           +-----------v-----------+           +-----------v-----------+
              |     AUTH & RBAC       |           |   PARCEL WORKFLOWS    |           |   SPATIAL DISPATCH    |
              | (JWT, Bcrypt, Scopes) |           | (Mutations, Auditing) |           |  (OpenLayers Adapter) |
              +-----------+-----------+           +-----------+-----------+           +-----------+-----------+
                          |                                   |                                   |
                          +-----------------+                 |                 +-----------------+
                                            |                 |                 |
                                  +---------v-----------------v-----------------v---------+
                                  |                     STORAGE LAYER                     |
                                  +---------------------------+---------------------------+
                                                              |
                                     +------------------------+------------------------+
                                     |                                                 |
                         +-----------v-----------+                         +-----------v-----------+
                         |  PostgreSQL 16 Engine |                         |   GeoServer WMS / WFS |
                         |   with PostGIS Ext.   |                         |  (Spatial Layer Pub)  |
                         +-----------------------+                         +-----------------------+
```

---

## 📊 6-Dimensional Land Stack Matrix

BhooME breaks down the traditional land records lifecycle into **6 normalized, interoperable dimensions**:

```
 1. Location Hierarchy     ->  Administrative tree (State > District > Tehsil > Village/Ward)
 2. Cadastral Geometry     ->  Spatial boundaries, survey area (sq m), WKT/GeoJSON multipolygons
 3. Land Use & Permissions ->  Zoning regulations (Residential, Commercial, Industrial, Agricultural)
 4. Record of Rights (RoR) ->  Title ownership, Khata/Khasra records, government encumbrance tags & NOCs
 5. Registration & Deeds   ->  Sub-Registrar deed references, active bank mortgages, conveyance history
 6. Taxes & Revenue        ->  Municipal property tax assessments, outstanding arrears, tax NOCs
```

---

## 💻 Tech Stack

### Frontend
- **Framework**: [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Mapping & GIS**: [OpenLayers 9](https://openlayers.org/)
- **Styling**: [Tailwind CSS 3.4](https://tailwindcss.com/)
- **State & Server Cache**: [TanStack Query v5](https://tanstack.com/query)
- **Icons**: [Lucide React](https://lucide.dev/)

### Backend & Spatial Engine
- **Web Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Asynchronous Python 3.12)
- **ORM & Database**: [SQLAlchemy 2.0 (Async)](https://www.sqlalchemy.org/) + [Alembic](https://alembic.sqlalchemy.org/)
- **Database Engine**: [PostgreSQL 16](https://www.postgresql.org/) with [PostGIS 3.4](https://postgis.net/)
- **GIS Map Server**: [GeoServer 2.25.1](https://geoserver.org/)
- **Spatial Utilities**: [Shapely](https://shapely.readthedocs.io/), [GeoJSON](https://pypi.org/project/geojson/)
- **Authentication**: JWT (JSON Web Tokens) with Passlib & Bcrypt

### Infrastructure & Tooling
- **Containerization**: Docker & Docker Compose
- **Reverse Proxy / CORS**: Configured for seamless inter-container communication

---

## 🚀 Quick Start Guide

### Prerequisites
- [Docker](https://www.docker.com/) (Engine 24.0+)
- [Docker Compose](https://docs.docker.com/compose/) (v2.0+)
- [Git](https://git-scm.com/)

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/ganeshpatel1409/Bhoome.git
cd Bhoome
```

### Step 2: Configure Environment Variables
Copy the example environment configuration:
```bash
cp .env.example .env
```
*(Default values in `.env.example` are pre-configured for instant local deployment).*

### Step 3: Launch Containers
Start the multi-tier container ecosystem:
```bash
docker-compose up --build -d
```

### Step 4: Ingest Cadastral Data & Seed Database
Once the database container is healthy, populate the PostGIS tables with cadastral parcel boundaries and departmental records:
```bash
docker-compose exec backend python -m app.cli import-data /data/landstack_synthetic_records_100.json /data/landstack_synthetic_parcels_100.geojson
```

---

## 🌐 Deployed Service Endpoints

| Service | URL | Purpose |
|---|---|---|
| **Web Application** | `http://localhost:5173` | Unified Citizen & Officer Portal UI |
| **FastAPI Interactive Docs** | `http://localhost:8000/docs` | Swagger / OpenAPI REST Specification |
| **FastAPI Alternative Docs** | `http://localhost:8000/redoc` | ReDoc API Reference |
| **GeoServer Admin Console** | `http://localhost:8080/geoserver` | OGC Spatial Data Management |

---

## 🔐 Role-Based Access Credentials

All pre-seeded test accounts use the standard password: **`password123`**

| Identity | Role | Assigned Jurisdiction | Primary Platform Privileges |
|---|---|---|---|
| `CITIZEN_DEMO_0001` | **Citizen** | Personal Portfolio | View owned parcel (`PP-NVN-SRY-000001`), submit correction requests |
| `CITIZEN_DEMO_0002` | **Citizen** | Personal Portfolio | View linked parcel portfolio and submitted applications |
| `OFFICER_DEMO_01` | **Revenue Officer** | `PP/NVN/SRY/AAROHAN` | Inspect 25 jurisdiction parcels, review mutation & RoR corrections |
| `OFFICER_DEMO_02` | **Registrar** | `PP/NVN/SRY/AAROHAN` | Deed registration checks, mortgage verification, encumbrance sign-off |
| `OFFICER_DEMO_03` | **Municipality Officer** | `PP/NVN/SRY/AAROHAN` | Property tax assessment, building permissions, zoning compliance |
| `SURVEYOR_DEMO_01` | **Cadastral Surveyor** | `PP/NVN/SRY/AAROHAN` | Cadastral boundary validation, area re-measurement, GIS coordinates |
| `ADMIN_DEMO_01` | **System Administrator**| Global Scope | System audits, user management, global GIS registry inspection |

---

## 🔌 API Endpoints Overview

The backend exposes a secure, high-performance RESTful API documented via OpenAPI:

### Authentication (`/api/v1/auth`)
- `POST /api/v1/auth/login` - Authenticate with username and password; returns JWT access tokens.
- `GET /api/v1/auth/me` - Retrieve authenticated user profile, assigned role, and jurisdiction scope.

### Parcel Management (`/api/v1/parcels`)
- `GET /api/v1/parcels` - Search and filter parcel registry by ULPIN, survey plot, or owner.
- `GET /api/v1/parcels/{ulpin}` - Retrieve 360° unified parcel profile across all 6 departments.
- `GET /api/v1/parcels/my-parcels` - Fetch parcels linked to the authenticated citizen.
- `GET /api/v1/parcels/jurisdiction` - Fetch parcels under the logged-in officer's administrative boundary.

### GIS & Spatial Services (`/api/v1/gis`)
- `GET /api/v1/gis/parcels.geojson` - Return GeoJSON FeatureCollection of surveyed cadastral boundaries.
- `GET /api/v1/gis/roads.geojson` - Vector layer of bounding road networks and access corridors.

### Correction Workflows (`/api/v1/applications`)
- `POST /api/v1/applications` - File a data-correction application for a specific parcel attribute.
- `GET /api/v1/applications/my` - Citizen track application status and officer remarks.
- `GET /api/v1/applications/queue` - Officer review queue for pending jurisdiction requests.
- `POST /api/v1/applications/{id}/action` - Approve, reject, or request information with audit recording.

### Audit & Governance (`/api/v1/admin`)
- `GET /api/v1/admin/audit-logs` - Query cryptographic audit event stream with filterable timestamps.

---

## 📁 Repository Structure

```
Bhoome/
├── .env.example                     # Environment configuration template
├── .gitignore                       # Standard git ignore definitions
├── docker-compose.yml               # Multi-container orchestration (DB, GeoServer, App, UI)
├── README.md                        # Master project documentation
│
├── backend/                         # FastAPI Application Core
│   ├── Dockerfile                   # Python 3.12 container specification
│   ├── requirements.txt             # Python dependencies
│   └── app/
│       ├── main.py                  # API entry point & middleware
│       ├── database.py              # Async SQLAlchemy engine configuration
│       ├── models.py                # PostGIS & ORM data models
│       ├── schemas.py               # Pydantic request/response schemas
│       ├── auth.py                  # JWT authentication & password hashing
│       ├── cli.py                   # Data ingestion and database seed CLI
│       └── routers/                 # Modular API route controllers
│           ├── admin.py             # Administrative governance routes
│           ├── applications.py      # Mutation & correction workflow routes
│           ├── auth.py              # User authentication routes
│           ├── departments.py       # Departmental integration handlers
│           ├── gis.py               # GeoJSON & spatial endpoint handlers
│           └── parcels.py           # Core parcel registry routes
│
├── frontend/                        # React + TypeScript Web Client
│   ├── Dockerfile                   # Node/Vite web server container
│   ├── package.json                 # Frontend dependencies & scripts
│   ├── tailwind.config.js           # Tailwind CSS configuration
│   └── src/
│       ├── components/              # Reusable UI & GIS Map components
│       │   ├── Layout.tsx           # Dashboard shell & navigation
│       │   ├── Map.tsx              # OpenLayers GIS interactive map engine
│       │   └── UniversalMapComponent.tsx # Master spatial cadastral viewer
│       ├── pages/                   # Application views
│       │   ├── Landing.tsx          # Public landing portal
│       │   ├── Login.tsx            # Role-based login interface
│       │   ├── Dashboard.tsx        # Citizen & Officer dashboards
│       │   ├── ParcelDetails.tsx    # 360-degree unified parcel view
│       │   ├── ReviewQueue.tsx      # Discrepancy & workflow queue
│       │   └── UniversalMap.tsx     # Full-screen GIS cadastral portal
│       └── utils/api.ts             # Axios HTTP client with auth interceptors
│
├── data/                            # Cadastral & Departmental Datasets
│   ├── landstack_synthetic_parcels_100.geojson  # Spatial polygon geometries
│   ├── landstack_synthetic_records_100.csv      # Tabular multi-department records
│   └── landstack_synthetic_records_100.json     # Normalized JSON dataset
│
└── docs/
    └── images/                      # High-resolution platform screenshots
        ├── landing-portal.png
        ├── citizen-dashboard.png
        ├── officer-jurisdiction.png
        ├── officer-review-queue.png
        └── universal-gis-map.png
```

---

## 🔮 Strategic Roadmap

- [ ] **State & National API Gateway Integration**: Connect live gateways with Aadhaar, state Bhoomi/e-Dharani portals, and CERSAI.
- [ ] **Blockchain Notarization**: Append-only cryptographic anchoring of finalized property deeds using smart contracts.
- [ ] **AI Cadastral Boundary Validation**: Computer vision algorithms cross-referencing satellite imagery and drone ortho-mosaics against cadastral survey records.
- [ ] **Dispute Risk Scoring**: Automated risk flags identifying parcels subject to active civil litigation or overlapping claims.

---

## 👥 Project Team

<div align="center">

<table>
  <tr>
    <td align="center" width="33%">
      <a href="https://github.com/ganeshpatel1409">
        <img src="https://github.com/ganeshpatel1409.png" width="90px;" alt="Ganesh Patel" style="border-radius:50%;"/><br />
        <sub><b>Ganesh Patel</b></sub>
      </a>
      <br />
      <a href="https://github.com/ganeshpatel1409">@ganeshpatel1409</a>
    </td>
    <td align="center" width="33%">
      <a href="https://github.com/manas-3321">
        <img src="https://github.com/manas-3321.png" width="90px;" alt="Manas Kumar" style="border-radius:50%;"/><br />
        <sub><b>Manas Kumar</b></sub>
      </a>
      <br />
      <a href="https://github.com/manas-3321">@manas-3321</a>
    </td>
    <td align="center" width="33%">
      <a href="https://github.com/organic-gaurav">
        <img src="https://github.com/organic-gaurav.png" width="90px;" alt="Gaurav Bhatt" style="border-radius:50%;"/><br />
        <sub><b>Gaurav Bhatt</b></sub>
      </a>
      <br />
      <a href="https://github.com/organic-gaurav">@organic-gaurav</a>
    </td>
  </tr>
</table>

</div>

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <sub>Engineered for modern, transparent, and spatial-first land administration.</sub>
</div>
