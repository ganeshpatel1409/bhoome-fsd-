import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'csv-parse/sync';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const candidatePaths = [
  path.resolve(__dirname, '../../../land_stack_mock_data'),
  path.resolve(__dirname, '../../../backend/land_stack_mock_data'),
  '/land_stack_mock_data',
];

const MOCK_DATA_DIR = candidatePaths.find((p) => fs.existsSync(p)) || candidatePaths[0];

export const LOCATION_DATA = {};
export const PARCEL_DATA = {};
export const PLANNING_DATA = {};
export const ROR_DATA = {};
export const REGISTRATION_DATA = {};
export const TAX_DATA = {};

function readCsv(filename) {
  const filePath = path.join(MOCK_DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf-8');
  return parse(raw, { columns: true, skip_empty_lines: true, trim: true });
}

function safeFloat(val, fallback = 0.0) {
  const n = parseFloat(val);
  return Number.isFinite(n) ? n : fallback;
}

export function loadCsvDatasets() {
  if (!fs.existsSync(MOCK_DATA_DIR)) {
    console.warn(`Warning: Mock data directory not found at ${MOCK_DATA_DIR}`);
    return;
  }

  for (const row of readCsv('01_location_hierarchy.csv')) {
    const ulpin = row.ulpin?.trim();
    if (!ulpin) continue;
    LOCATION_DATA[ulpin] = {
      ulpin,
      location_record_id: row.location_record_id,
      state_code: row.state_code,
      state: row.state,
      district_code: row.district_code,
      district: row.district,
      tehsil_code: row.tehsil_code,
      tehsil: row.tehsil,
      village_code: row.village_code,
      village: row.village,
      census_style_village_code: row.census_style_village_code,
      data_source: 'Synthetic Location Hierarchy API',
    };
  }

  for (const row of readCsv('02_parcel_geometry_area.csv')) {
    const ulpin = row.ulpin?.trim();
    if (!ulpin) continue;
    PARCEL_DATA[ulpin] = {
      ulpin,
      parcel_id: row.parcel_id,
      survey_plot_no: row.survey_plot_no,
      area_sq_m: safeFloat(row.area_sq_m, 0.0),
      area_hectare: safeFloat(row.area_hectare, 0.0),
      geometry_format: row.geometry_format,
      geometry_wkt: row.geometry_wkt,
      centroid_lat: safeFloat(row.centroid_lat, 12.9714),
      centroid_lng: safeFloat(row.centroid_lng, 77.5948),
      geometry_quality: row.geometry_quality,
      data_source: 'Synthetic Parcel GIS API',
    };
  }

  for (const row of readCsv('03_land_use_building_permission.csv')) {
    const ulpin = row.ulpin?.trim();
    if (!ulpin) continue;
    const maxFloors = parseInt(row.max_permitted_floors, 10);
    PLANNING_DATA[ulpin] = {
      ulpin,
      current_land_use: row.current_land_use,
      land_use_code: row.land_use_code,
      zoning_status: row.zoning_status,
      building_permission_status: row.building_permission_status,
      permission_reference: row.permission_reference,
      permission_issue_date: row.permission_issue_date,
      max_permitted_floors: Number.isFinite(maxFloors) ? maxFloors : 1,
      data_source: row.data_source || 'Synthetic Planning Department API',
    };
  }

  for (const row of readCsv('04_ror_property_tags_noc.csv')) {
    const ulpin = row.ulpin?.trim();
    if (!ulpin) continue;
    ROR_DATA[ulpin] = {
      ulpin,
      ror_status: row.ror_status,
      ror_reference: row.ror_reference,
      property_tags: row.property_tags,
      noc_status: row.noc_status,
      noc_reference: row.noc_reference,
      last_record_update: row.last_record_update,
      data_source: row.data_source || 'Synthetic Land Records API',
    };
  }

  for (const row of readCsv('05_registration_mortgage_owner.csv')) {
    const ulpin = row.ulpin?.trim();
    if (!ulpin) continue;
    REGISTRATION_DATA[ulpin] = {
      ulpin,
      registration_status: row.registration_status,
      registration_reference: row.registration_reference,
      registration_date: row.registration_date,
      mortgage_status: row.mortgage_status,
      mortgage_reference: row.mortgage_reference,
      owner_reference: row.owner_reference,
      owner_display_name: row.owner_display_name,
      owner_data_notice: row.owner_data_notice,
      data_source: row.data_source || 'Synthetic Registration API',
    };
  }

  for (const row of readCsv('06_land_applied_taxes.csv')) {
    const ulpin = row.ulpin?.trim();
    if (!ulpin) continue;
    TAX_DATA[ulpin] = {
      ulpin,
      assessment_year: row.assessment_year,
      water_tax_inr: safeFloat(row.water_tax_inr),
      land_tax_inr: safeFloat(row.land_tax_inr),
      property_tax_inr: safeFloat(row.property_tax_inr),
      sanitation_cess_inr: safeFloat(row.sanitation_cess_inr),
      development_cess_inr: safeFloat(row.development_cess_inr),
      outstanding_arrears_inr: safeFloat(row.outstanding_arrears_inr),
      total_due_inr: safeFloat(row.total_due_inr),
      payment_status: row.payment_status,
      due_date: row.due_date,
      data_source: row.data_source || 'Synthetic Municipal Tax API',
    };
  }

  console.log(
    `Loaded CSV datasets: Loc=${Object.keys(LOCATION_DATA).length}, Par=${Object.keys(PARCEL_DATA).length}, Plan=${Object.keys(PLANNING_DATA).length}, RoR=${Object.keys(ROR_DATA).length}, Reg=${Object.keys(REGISTRATION_DATA).length}, Tax=${Object.keys(TAX_DATA).length}`
  );
}

loadCsvDatasets();
