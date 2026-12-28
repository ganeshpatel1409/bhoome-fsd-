import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import User from './models/User.js';
import Parcel from './models/Parcel.js';
import { getNextSequence } from './models/Counter.js';
import { hashPassword } from './utils/auth.js';
import { getRoadAlignedMultiPolygon } from './utils/geometryUtils.js';
import {
  LOCATION_DATA,
  PARCEL_DATA,
  PLANNING_DATA,
  ROR_DATA,
  REGISTRATION_DATA,
  TAX_DATA,
} from './utils/csvLoader.js';
import { connectDB, disconnectDB } from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

export async function seedDatabase({ force = false } = {}) {
  const existingUsers = await User.countDocuments();
  const existingParcels = await Parcel.countDocuments();
  if (!force && existingUsers > 0 && existingParcels > 0) {
    console.log(`Database already seeded (${existingUsers} users, ${existingParcels} parcels).`);
    return;
  }

  const hashedPassword = await hashPassword('password123');

  const demoUsers = [
    { username: 'CITIZEN_DEMO_0001', role: 'Citizen', citizen_reference: 'CITIZEN_DEMO_0001' },
    { username: 'CITIZEN_DEMO_0002', role: 'Citizen', citizen_reference: 'CITIZEN_DEMO_0002' },
    { username: 'CITIZEN_DEMO_0003', role: 'Citizen', citizen_reference: 'CITIZEN_DEMO_0003' },
    { username: 'CITIZEN_DEMO_0004', role: 'Citizen', citizen_reference: 'CITIZEN_DEMO_0004' },
    { username: 'CITIZEN_DEMO_0005', role: 'Citizen', citizen_reference: 'CITIZEN_DEMO_0005' },
    { username: 'CITIZEN_DEMO_0006', role: 'Citizen', citizen_reference: 'CITIZEN_DEMO_0006' },
    {
      username: 'OFFICER_DEMO_01',
      role: 'Revenue Officer',
      officer_reference: 'OFFICER_DEMO_01',
      jurisdiction_code: 'PP/NVN/SRY/AAROHAN',
    },
    {
      username: 'OFFICER_DEMO_02',
      role: 'Registrar',
      officer_reference: 'OFFICER_DEMO_02',
      jurisdiction_code: 'PP/NVN/SRY/AAROHAN',
    },
    {
      username: 'OFFICER_DEMO_03',
      role: 'Municipality Officer',
      officer_reference: 'OFFICER_DEMO_03',
      jurisdiction_code: 'PP/NVN/SRY/AAROHAN',
    },
    {
      username: 'SURVEYOR_DEMO_01',
      role: 'Surveyor',
      officer_reference: 'SURVEYOR_DEMO_01',
      jurisdiction_code: 'PP/NVN/SRY/AAROHAN',
    },
    {
      username: 'ADMIN_DEMO_01',
      role: 'System Admin',
      officer_reference: 'ADMIN_DEMO_01',
    },
  ];

  for (const u of demoUsers) {
    const exists = await User.findOne({ username: u.username }).lean();
    if (!exists) {
      const id = await getNextSequence('users');
      await User.create({ id, hashed_password: hashedPassword, ...u });
    }
  }
  console.log('Demo users seeded.');

  // 1. Import 100 synthetic JSON/GeoJSON parcels
  const jsonPath = path.join(ROOT_DIR, 'landstack_synthetic_records_100.json');
  const geojsonPath = path.join(ROOT_DIR, 'landstack_synthetic_parcels_100.geojson');

  if (fs.existsSync(jsonPath) && fs.existsSync(geojsonPath)) {
    const recordsData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    const geojsonData = JSON.parse(fs.readFileSync(geojsonPath, 'utf-8'));

    const featuresByUlpin = {};
    for (const feature of geojsonData.features || []) {
      const u = feature.properties?.ulpin;
      if (u) featuresByUlpin[u] = feature;
    }

    let imported = 0;
    for (const record of (recordsData.records || []).slice(0, 100)) {
      const ulpin = record.ulpin;
      if (!ulpin) continue;
      const existing = await Parcel.findOne({ ulpin }).lean();
      if (existing) continue;

      const feature = featuresByUlpin[ulpin];
      let geometry = getRoadAlignedMultiPolygon(ulpin);
      if (feature?.geometry?.type === 'Polygon') {
        geometry = { type: 'MultiPolygon', coordinates: [feature.geometry.coordinates] };
      } else if (feature?.geometry?.type === 'MultiPolygon') {
        geometry = feature.geometry;
      }

      const id = await getNextSequence('parcels');
      await Parcel.create({
        id,
        ulpin,
        parcel_id: record.parcelId,
        survey_plot_number: record.surveyPlotNumber,
        state: record.state,
        district: record.district,
        tehsil: record.tehsil,
        village_ward: record.villageWard,
        jurisdiction_code: record.jurisdictionCode,
        area_sq_m: record.areaSqM,
        land_use: record.landUse,
        centroid_lon: record.centroidLongitude,
        centroid_lat: record.centroidLatitude,
        geometry,
        owner_reference: record.ownerReference,
        linked_citizen_reference: record.linkedCitizenAccountReference,
        ror_status: record.rorStatus,
        registration_status: record.registrationStatus,
        encumbrance_status: record.encumbranceStatus,
        mortgage_reference: record.mortgageReference,
        property_tax_status: record.propertyTaxStatus,
        property_tax_due_amount: record.propertyTaxDueAmountINR ?? 0.0,
        property_tax_last_assessed_fy: record.propertyTaxLastAssessedFY,
        building_permission_status: record.buildingPermissionStatus,
        noc_status: record.nocStatus,
        citizen_workflow_status: record.citizenWorkflowStatus,
        admin_workflow_status: record.adminWorkflowStatus,
        assigned_officer_reference: record.assignedOfficerReference,
        verification_status: record.verificationStatus,
        risk_flag: record.riskFlag,
        synthetic_data_notice: record.syntheticDataNotice,
        record_integrity_token: record.recordIntegrityToken,
      });
      imported++;
    }
    console.log(`Imported ${imported} JSON/GeoJSON parcels.`);
  }

  // 2. Seed/assign CSV dataset parcels round-robin across Citizens 1..6
  const sortedUlpins = Object.keys(LOCATION_DATA).sort();
  let csvAdded = 0;
  let csvUpdated = 0;

  for (let idx = 0; idx < sortedUlpins.length; idx++) {
    const ulpin = sortedUlpins[idx];
    const loc = LOCATION_DATA[ulpin];
    const par = PARCEL_DATA[ulpin] || {};
    const plan = PLANNING_DATA[ulpin] || {};
    const ror = ROR_DATA[ulpin] || {};
    const reg = REGISTRATION_DATA[ulpin] || {};
    const tax = TAX_DATA[ulpin] || {};

    const citizenNum = (idx % 6) + 1;
    const citizenRef = `CITIZEN_DEMO_000${citizenNum}`;

    const existing = await Parcel.findOne({ ulpin });
    if (!existing) {
      const id = await getNextSequence('parcels');
      const st = loc.state_code || 'MP';
      const dt = loc.district_code || 'BH';
      const th = loc.tehsil_code || 'HZ';

      await Parcel.create({
        id,
        ulpin,
        parcel_id: par.parcel_id || `PAR-${ulpin.slice(-4)}`,
        survey_plot_number: par.survey_plot_no || '1/1',
        state: loc.state || 'Madhya Pradesh',
        district: loc.district || 'Bhopal',
        tehsil: loc.tehsil || 'Huzur',
        village_ward: loc.village || 'Navgaon',
        jurisdiction_code: `${st}/${dt}/${th}`,
        area_sq_m: par.area_sq_m || 500.0,
        land_use: plan.current_land_use || 'Residential',
        centroid_lon: par.centroid_lng || 77.5948,
        centroid_lat: par.centroid_lat || 12.9714,
        geometry: getRoadAlignedMultiPolygon(ulpin),
        owner_reference: reg.owner_reference || 'OWN-001',
        linked_citizen_reference: citizenRef,
        ror_status: ror.ror_status || 'Active',
        registration_status: reg.registration_status || 'Registered',
        encumbrance_status: reg.mortgage_status || 'No Mortgage Recorded',
        property_tax_status: tax.payment_status || 'Paid',
        property_tax_due_amount: tax.total_due_inr || 0.0,
        building_permission_status: plan.building_permission_status || 'Approved',
        noc_status: ror.noc_status || 'NOC Clear',
        citizen_workflow_status: 'Clear',
        admin_workflow_status: 'Clear',
        assigned_officer_reference: 'OFFICER_DEMO_01',
        verification_status: 'Verified',
        synthetic_data_notice: 'Synthetic Land Stack dataset',
        record_integrity_token: `SHA256:${ulpin}`,
      });
      csvAdded++;
    } else {
      existing.linked_citizen_reference = citizenRef;
      await existing.save();
      csvUpdated++;
    }
  }
  console.log(`CSV parcels seeded: ${csvAdded} added, ${csvUpdated} updated.`);
}

// Allow standalone CLI execution: `npm run seed`
const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  connectDB()
    .then(() => seedDatabase({ force: true }))
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
