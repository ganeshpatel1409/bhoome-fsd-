import express from 'express';
import Parcel from '../models/Parcel.js';
import {
  LOCATION_DATA,
  PARCEL_DATA,
  PLANNING_DATA,
  ROR_DATA,
  REGISTRATION_DATA,
  TAX_DATA,
} from '../utils/csvLoader.js';
import { getRoadAlignedGeometry } from '../utils/geometryUtils.js';

const router = express.Router();

async function resolveLocation(cleanUlpin) {
  if (LOCATION_DATA[cleanUlpin]) return LOCATION_DATA[cleanUlpin];
  const parcel = await Parcel.findOne({ ulpin: cleanUlpin }).lean();
  if (!parcel) return null;
  return {
    ulpin: parcel.ulpin,
    location_record_id: `LOC-${parcel.ulpin.slice(-4)}`,
    state_code: 'PP',
    state: parcel.state || 'Pragati Pradesh',
    district_code: 'NVN',
    district: parcel.district || 'Navanagar',
    tehsil_code: 'SRY',
    tehsil: parcel.tehsil || 'Suryapur',
    village_code: 'VIL-001',
    village: parcel.village_ward || 'Aarohan Ward',
    census_style_village_code: `SYNV${parcel.ulpin.slice(-5)}`,
    data_source: 'Synthetic Location Hierarchy API',
  };
}

async function resolveParcelDept(cleanUlpin) {
  const data = PARCEL_DATA[cleanUlpin];
  const parcelDb = await Parcel.findOne({ ulpin: cleanUlpin }).lean();
  if (!data && !parcelDb) return null;

  const lon = data?.centroid_lng ?? parcelDb?.centroid_lon ?? 77.5948;
  const lat = data?.centroid_lat ?? parcelDb?.centroid_lat ?? 12.9714;
  const geom = getRoadAlignedGeometry(cleanUlpin);

  if (data) {
    return {
      ulpin: cleanUlpin,
      parcel_id: data.parcel_id,
      survey_plot_no: data.survey_plot_no,
      area_sq_m: data.area_sq_m ?? 0.0,
      area_hectare: data.area_hectare ?? 0.0,
      geometry_format: data.geometry_format || 'WKT',
      geometry_wkt: data.geometry_wkt,
      geometry: geom,
      centroid_lat: lat,
      centroid_lng: lon,
      geometry_quality: data.geometry_quality || 'Synthetic prototype geometry',
      data_source: 'Synthetic Parcel GIS API',
    };
  }

  return {
    ulpin: parcelDb.ulpin,
    parcel_id: parcelDb.parcel_id,
    survey_plot_no: parcelDb.survey_plot_number,
    area_sq_m: parcelDb.area_sq_m,
    area_hectare: Math.round((parcelDb.area_sq_m / 10000.0) * 10000) / 10000,
    geometry_format: 'WKT',
    geometry_wkt: `POLYGON((${lon} ${lat}))`,
    geometry: geom,
    centroid_lat: lat,
    centroid_lng: lon,
    geometry_quality: 'Synthetic prototype geometry',
    data_source: 'Synthetic Parcel GIS API',
  };
}

async function resolvePlanning(cleanUlpin) {
  if (PLANNING_DATA[cleanUlpin]) return PLANNING_DATA[cleanUlpin];
  const parcel = await Parcel.findOne({ ulpin: cleanUlpin }).lean();
  if (!parcel) return null;
  return {
    ulpin: parcel.ulpin,
    current_land_use: parcel.land_use || 'Residential',
    land_use_code: `LU-${(parcel.land_use || 'RESIDENTIAL').toUpperCase()}`,
    zoning_status: 'Planned Development Zone',
    building_permission_status: parcel.building_permission_status || 'Approved',
    permission_reference: `BP-SYN-${parcel.ulpin.slice(-5)}`,
    permission_issue_date: '2024-01-15',
    max_permitted_floors: 4,
    data_source: 'Synthetic Planning Department API',
  };
}

async function resolveRoR(cleanUlpin) {
  if (ROR_DATA[cleanUlpin]) return ROR_DATA[cleanUlpin];
  const parcel = await Parcel.findOne({ ulpin: cleanUlpin }).lean();
  if (!parcel) return null;
  return {
    ulpin: parcel.ulpin,
    ror_status: parcel.ror_status || 'Active',
    ror_reference: `ROR-SYN-${parcel.ulpin.slice(-5)}`,
    property_tags: 'standard_plot|local_access',
    noc_status: parcel.noc_status || 'NOC Clear',
    noc_reference: `NOC-SYN-${parcel.ulpin.slice(-5)}`,
    last_record_update: '2026-02-02',
    data_source: 'Synthetic Land Records API',
  };
}

async function resolveRegistration(cleanUlpin) {
  if (REGISTRATION_DATA[cleanUlpin]) return REGISTRATION_DATA[cleanUlpin];
  const parcel = await Parcel.findOne({ ulpin: cleanUlpin }).lean();
  if (!parcel) return null;
  return {
    ulpin: parcel.ulpin,
    registration_status: parcel.registration_status || 'Registered',
    registration_reference: `REG-SYN-${parcel.ulpin.slice(-6)}`,
    registration_date: '2022-04-10',
    mortgage_status: parcel.encumbrance_status || 'No Mortgage Recorded',
    mortgage_reference: null,
    owner_reference: parcel.owner_reference || parcel.linked_citizen_reference || 'OWN-SYN-00001',
    owner_display_name: 'Synthetic Owner',
    owner_data_notice: 'Fictional prototype record — not a real person',
    data_source: 'Synthetic Registration API',
  };
}

async function resolveTax(cleanUlpin) {
  if (TAX_DATA[cleanUlpin]) return TAX_DATA[cleanUlpin];
  const parcel = await Parcel.findOne({ ulpin: cleanUlpin }).lean();
  if (!parcel) return null;
  const due = parcel.property_tax_due_amount || 0.0;
  return {
    ulpin: parcel.ulpin,
    assessment_year: '2026-27',
    water_tax_inr: 0.0,
    land_tax_inr: Math.round(parcel.area_sq_m * 4.0 * 100) / 100,
    property_tax_inr: due,
    sanitation_cess_inr: 100.0,
    development_cess_inr: 50.0,
    outstanding_arrears_inr: 0.0,
    total_due_inr: Math.round((due + parcel.area_sq_m * 4.0 + 150.0) * 100) / 100,
    payment_status: due <= 0 ? 'Paid' : 'Pending',
    due_date: '2026-09-30',
    data_source: 'Synthetic Municipal Tax API',
  };
}

function wrapSection(data, notFoundMsg) {
  if (data) return { status: 'available', message: null, data };
  return { status: 'not_found', message: notFoundMsg, data: null };
}

router.get('/location/:ulpin', async (req, res, next) => {
  try {
    const clean = req.params.ulpin.trim().toUpperCase();
    const data = await resolveLocation(clean);
    if (!data) return res.status(404).json({ detail: `Location record not found for ULPIN: ${req.params.ulpin}` });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get(['/parcel/:ulpin', '/geometry/:ulpin'], async (req, res, next) => {
  try {
    const clean = req.params.ulpin.trim().toUpperCase();
    const data = await resolveParcelDept(clean);
    if (!data) return res.status(404).json({ detail: `Parcel GIS record not found for ULPIN: ${req.params.ulpin}` });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get(['/planning/:ulpin', '/land-use/:ulpin'], async (req, res, next) => {
  try {
    const clean = req.params.ulpin.trim().toUpperCase();
    const data = await resolvePlanning(clean);
    if (!data) return res.status(404).json({ detail: `Planning record not found for ULPIN: ${req.params.ulpin}` });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/ror/:ulpin', async (req, res, next) => {
  try {
    const clean = req.params.ulpin.trim().toUpperCase();
    const data = await resolveRoR(clean);
    if (!data) return res.status(404).json({ detail: `RoR record not found for ULPIN: ${req.params.ulpin}` });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/registration/:ulpin', async (req, res, next) => {
  try {
    const clean = req.params.ulpin.trim().toUpperCase();
    const data = await resolveRegistration(clean);
    if (!data) return res.status(404).json({ detail: `Registration record not found for ULPIN: ${req.params.ulpin}` });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/tax/:ulpin', async (req, res, next) => {
  try {
    const clean = req.params.ulpin.trim().toUpperCase();
    const data = await resolveTax(clean);
    if (!data) return res.status(404).json({ detail: `Tax record not found for ULPIN: ${req.params.ulpin}` });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get(['/parcels/unified/:ulpin', '/parcels/:ulpin/unified'], async (req, res, next) => {
  try {
    const clean = req.params.ulpin.trim().toUpperCase();
    const [loc, par, plan, ror, reg, tax] = await Promise.all([
      resolveLocation(clean),
      resolveParcelDept(clean),
      resolvePlanning(clean),
      resolveRoR(clean),
      resolveRegistration(clean),
      resolveTax(clean),
    ]);

    res.json({
      ulpin: clean,
      location: wrapSection(loc, `Location record not found for ULPIN: ${req.params.ulpin}`),
      parcel: wrapSection(par, `Parcel GIS record not found for ULPIN: ${req.params.ulpin}`),
      planning: wrapSection(plan, `Planning record not found for ULPIN: ${req.params.ulpin}`),
      ror: wrapSection(ror, `RoR record not found for ULPIN: ${req.params.ulpin}`),
      registration: wrapSection(reg, `Registration record not found for ULPIN: ${req.params.ulpin}`),
      tax: wrapSection(tax, `Tax record not found for ULPIN: ${req.params.ulpin}`),
    });
  } catch (err) {
    next(err);
  }
});

router.get(['/geo/jurisdiction', '/geo/jurisdiction/:code'], (req, res) => {
  res.json({
    jurisdiction_code: req.params.code || 'KA-NVN-001',
    state_code: 'KA',
    state_name: 'Karnataka',
    district_code: 'NVN',
    district_name: 'Navanagar',
    tehsil_code: 'SRY',
    tehsil_name: 'Suryapet Tehsil',
    village_code: 'VIL-001',
    village_name: 'Aarohan Ward',
  });
});

export default router;
