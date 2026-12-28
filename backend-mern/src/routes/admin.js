import express from 'express';
import crypto from 'crypto';
import AuditLog from '../models/AuditLog.js';
import Parcel from '../models/Parcel.js';
import { getNextSequence } from '../models/Counter.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { createAuditLog } from '../utils/audit.js';
import { getRoadAlignedGeometry, getRoadAlignedMultiPolygon } from '../utils/geometryUtils.js';

const router = express.Router();

router.get('/audit-logs', requireAdmin, async (req, res, next) => {
  try {
    const limit = Math.min(500, Math.max(1, parseInt(req.query.limit ?? '100', 10) || 100));
    const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(limit).lean();
    res.json(logs);
  } catch (err) {
    next(err);
  }
});

router.post('/parcels', requireAdmin, async (req, res, next) => {
  try {
    const p = req.body || {};
    const cleanUlpin = String(p.ulpin || '').trim().toUpperCase();

    const existing = await Parcel.findOne({ ulpin: cleanUlpin }).lean();
    if (existing) {
      return res.status(400).json({
        detail: `ULPIN ${p.ulpin} is already registered in the system.`,
      });
    }

    const lon = p.centroid_lon ?? 77.5946;
    const lat = p.centroid_lat ?? 12.9716;
    const id = await getNextSequence('parcels');
    const parcelIdVal = `PARCEL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const newParcel = await Parcel.create({
      id,
      ulpin: cleanUlpin,
      parcel_id: parcelIdVal,
      survey_plot_number: p.survey_plot_number,
      state: p.state,
      district: p.district,
      tehsil: p.tehsil,
      village_ward: p.village_ward,
      jurisdiction_code: p.jurisdiction_code,
      area_sq_m: p.area_sq_m,
      land_use: p.land_use,
      centroid_lon: lon,
      centroid_lat: lat,
      geometry: getRoadAlignedMultiPolygon(cleanUlpin),
      owner_reference: p.owner_reference,
      linked_citizen_reference: p.linked_citizen_reference,
      ror_status: p.ror_status,
      registration_status: p.registration_status,
      encumbrance_status: p.encumbrance_status,
      property_tax_status: p.property_tax_status,
      property_tax_due_amount: p.property_tax_due_amount ?? 0.0,
      building_permission_status: p.building_permission_status,
      noc_status: p.noc_status,
      citizen_workflow_status: 'Clear',
      admin_workflow_status: 'Clear',
      assigned_officer_reference: req.user.officer_reference || 'ADMIN_DEMO_01',
      verification_status: p.verification_status,
      synthetic_data_notice: 'Synthetic hackathon demo data. Registered via Admin Portal.',
      record_integrity_token: `SHA256:${crypto.randomBytes(6).toString('hex')}`,
    });

    await createAuditLog({
      actorReference: req.user.officer_reference || req.user.username,
      actorRole: req.user.role,
      action: 'PARCEL_REGISTERED',
      targetType: 'PARCEL',
      targetId: cleanUlpin,
      jurisdiction: p.jurisdiction_code,
      outcome: 'SUCCESS',
      newValueSummary: `Registered ${p.ulpin} for owner ${p.owner_reference}`,
    });

    res.json(newParcel.toObject());
  } catch (err) {
    next(err);
  }
});

router.get('/universal-parcels', requireAuth, async (req, res, next) => {
  try {
    const parcels = await Parcel.find().lean();
    const output = parcels.map((p) => ({
      id: p.id,
      ulpin: p.ulpin,
      parcel_id: p.parcel_id,
      survey_plot_number: p.survey_plot_number,
      state: p.state,
      district: p.district,
      tehsil: p.tehsil,
      village_ward: p.village_ward,
      jurisdiction_code: p.jurisdiction_code,
      area_sq_m: p.area_sq_m,
      land_use: p.land_use,
      centroid_lon: p.centroid_lon,
      centroid_lat: p.centroid_lat,
      owner_reference: p.owner_reference,
      linked_citizen_reference: p.linked_citizen_reference,
      ror_status: p.ror_status,
      registration_status: p.registration_status,
      encumbrance_status: p.encumbrance_status,
      property_tax_status: p.property_tax_status,
      property_tax_due_amount: p.property_tax_due_amount,
      building_permission_status: p.building_permission_status,
      noc_status: p.noc_status,
      verification_status: p.verification_status,
      geometry: getRoadAlignedGeometry(p.ulpin),
    }));
    res.json(output);
  } catch (err) {
    next(err);
  }
});

export default router;
