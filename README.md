# Bhoome (SIH26014 Prototype)

> "Synthetic hackathon demo data. Not a legal land record."

Bhoome is a secure, parcel-centric land-governance platform prototype that demonstrates how fragmented land-related information can be unified around one parcel identity (the ULPIN).

## Overview

A citizen or authorized government officer can find a land parcel by ULPIN, view permitted record details and GIS context, securely process demo workflows, and see a complete audit trail. 

## Real Government Integration Roadmap
*Note: This platform currently operates strictly on synthetic data for demonstration purposes.*
In a production deployment, this system would not use its internal models for real citizen identities or core property records. Instead, it would integrate with authorized state and national APIs (e.g., Aadhaar for identity verification, existing state land record databases via secure API gateways, and payment gateways for taxes/fees). Real deployments require rigorous security audits, localized compliance with land laws, and secure network environments.

## Tech Stack
- Frontend: React, TypeScript, Vite, Tailwind CSS, TanStack Query, OpenLayers
- Backend: Python 3.12, FastAPI, SQLAlchemy 2, Pydantic
- Database: PostgreSQL 16 + PostGIS
- GIS: GeoServer

## Getting Started

1. Clone or open the repository.
2. Ensure you have Docker and Docker Compose installed.
3. Start the application:
   ```bash
   docker-compose up --build -d
   ```
4. Check that containers are healthy.
5. Initialize the database and import synthetic data:
   ```bash
   docker-compose exec backend python -m app.cli import-data /data/landstack_synthetic_records_100.json /data/landstack_synthetic_parcels_100.geojson
   ```

## Services
- **Frontend App**: `http://localhost:5173`
- **Backend API Docs**: `http://localhost:8000/docs`
- **GeoServer**: `http://localhost:8080/geoserver`

## Demo Accounts

All accounts use the password: `password123`

### Citizens
- `CITIZEN_DEMO_0001` (owns ULPIN: PP-NVN-SRY-000001)
- `CITIZEN_DEMO_0002`

### Officials
- `OFFICER_DEMO_01` (Role: Revenue Officer)
- `OFFICER_DEMO_02` (Role: Registrar)
- `OFFICER_DEMO_03` (Role: Municipality Officer)
- `SURVEYOR_DEMO_01` (Role: Surveyor)
- `ADMIN_DEMO_01` (Role: System Admin)

## Demo Script for Judges (3-5 mins)
1. **Citizen Portal Login**: Log in as `CITIZEN_DEMO_0001`.
2. **View Dashboard**: Show that the citizen can only see their single parcel.
3. **Parcel Detail & Map**: Click into the parcel. Highlight the map centering on the parcel polygon, and the status cards showing Taxes Paid, RoR status, etc.
4. **Correction Request**: Submit a correction request via the citizen portal. Show the generated audit event.
5. **Officer Review**: Log out, then log in as `OFFICER_DEMO_01`. Navigate to the Review Queue.
6. **Action & Audit**: Show the pending request. Approve it. Show that the audit log updates to reflect this change securely. Note the immutable nature of the audit log.
7. **Security Feature**: Attempt to access a parcel directly by ID that doesn't belong to the citizen or falls outside the officer's jurisdiction. Demonstrate the 403 Forbidden page.

## Troubleshooting
- If GeoServer fails to map the layer automatically, you can manually publish it by logging into `http://localhost:8080/geoserver` (admin/geoserver), creating a workspace `bhoome`, adding the PostGIS datastore (`db` host, `bhoome_db`), and publishing the `parcels` table. The frontend has a fallback to render GeoJSON if WMS is unconfigured.
