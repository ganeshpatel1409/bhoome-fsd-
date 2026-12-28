import express from 'express';
import DataCorrectionApplication from '../models/DataCorrectionApplication.js';
import Parcel from '../models/Parcel.js';
import { getNextSequence } from '../models/Counter.js';
import { requireCitizen, requireOfficer } from '../middleware/auth.js';
import { createAuditLog } from '../utils/audit.js';
import {
  TAX_DATA,
  ROR_DATA,
  REGISTRATION_DATA,
  PLANNING_DATA,
  LOCATION_DATA,
  PARCEL_DATA,
} from '../utils/csvLoader.js';

const router = express.Router();

export const PANEL_ROLE_MAP = {
  municipal_tax: 'Municipality Officer',
  ror: 'Revenue Officer',
  registration: 'Registrar',
  planning: 'System Admin',
  location: 'Revenue Officer',
  parcel: 'Surveyor',
};

export function isRoleOwnerOfPanel(userRole, sourcePanel) {
  const expected = PANEL_ROLE_MAP[sourcePanel];
  if (!expected) return false;
  if (userRole === expected) return true;
  if (expected === 'Registrar' && ['Registrar', 'Sub-Registrar'].includes(userRole)) {
    return true;
  }
  return false;
}

router.post('/submit', requireCitizen, async (req, res, next) => {
  try {
    const { ulpin, source_panel, proposed_values, current_values, assigned_role } = req.body || {};
    if (!assigned_role) {
      return res.status(400).json({ detail: 'Target official (assigned_role) is required.' });
    }

    const id = await getNextSequence('data_correction_applications');
    const app = await DataCorrectionApplication.create({
      id,
      ulpin,
      citizen_id: req.user.citizen_reference || req.user.username,
      source_panel,
      proposed_values: typeof proposed_values === 'string' ? proposed_values : JSON.stringify(proposed_values || {}),
      current_values: typeof current_values === 'string' ? current_values : JSON.stringify(current_values || {}),
      assigned_role,
      status: 'pending',
    });

    await createAuditLog({
      actorReference: req.user.citizen_reference || req.user.username,
      actorRole: req.user.role,
      action: 'APPLICATION_SUBMITTED',
      targetType: 'APPLICATION',
      targetId: String(app.id),
      newValueSummary: `Panel: ${source_panel}, Assigned: ${assigned_role}`,
    });

    res.json(app.toObject());
  } catch (err) {
    next(err);
  }
});

router.get('/my-applications', requireCitizen, async (req, res, next) => {
  try {
    const citizenRef = req.user.citizen_reference || req.user.username;
    const apps = await DataCorrectionApplication.find({ citizen_id: citizenRef }).lean();
    res.json(apps);
  } catch (err) {
    next(err);
  }
});

router.get('/parcel/:ulpin', async (req, res, next) => {
  try {
    const apps = await DataCorrectionApplication.find({ ulpin: req.params.ulpin }).lean();
    res.json(apps);
  } catch (err) {
    next(err);
  }
});

router.get('/review-queue', requireOfficer, async (req, res, next) => {
  try {
    const role = req.user.role;
    const filter = { status: 'pending' };

    if (role === 'System Admin') {
      // all pending
    } else if (role === 'Registrar' || role === 'Sub-Registrar') {
      filter.assigned_role = { $in: ['Registrar', 'Sub-Registrar'] };
    } else {
      filter.assigned_role = role;
    }

    const apps = await DataCorrectionApplication.find(filter).lean();
    res.json(apps);
  } catch (err) {
    next(err);
  }
});

router.get('/reviewed', requireOfficer, async (req, res, next) => {
  try {
    const officerRef = req.user.officer_reference || req.user.username;
    const statusFilter = req.query.status_filter;
    const filter = { status: { $ne: 'pending' } };

    if (req.user.role !== 'System Admin') {
      filter.reviewed_by = officerRef;
    }
    if (statusFilter && statusFilter !== 'all') {
      filter.status = statusFilter;
    }

    const apps = await DataCorrectionApplication.find(filter).sort({ reviewed_at: -1 }).lean();
    res.json(apps);
  } catch (err) {
    next(err);
  }
});

router.get('/stats', requireOfficer, async (req, res, next) => {
  try {
    const officerRef = req.user.officer_reference || req.user.username;
    const filter = { status: { $ne: 'pending' } };
    if (req.user.role !== 'System Admin') {
      filter.reviewed_by = officerRef;
    }

    const apps = await DataCorrectionApplication.find(filter).lean();
    const total = apps.length;
    const approved = apps.filter((a) => a.status === 'approved').length;
    const rejected = apps.filter((a) => a.status === 'rejected').length;
    const approval_rate = total > 0 ? Math.round((approved / total) * 1000) / 10 : 0.0;

    res.json({ total_processed: total, approved, rejected, approval_rate });
  } catch (err) {
    next(err);
  }
});

router.post('/:appId/approve', requireOfficer, async (req, res, next) => {
  try {
    const appId = parseInt(req.params.appId, 10);
    const app = await DataCorrectionApplication.findOne({ id: appId });
    if (!app) {
      return res.status(404).json({ detail: 'Application not found' });
    }
    if (app.status !== 'pending') {
      return res.status(400).json({ detail: `Application is already ${app.status}` });
    }

    if (!isRoleOwnerOfPanel(req.user.role, app.source_panel)) {
      const owningRole = PANEL_ROLE_MAP[app.source_panel] || 'Owning Department';
      return res.status(403).json({
        detail: `Forbidden: Only ${owningRole} can approve corrections for panel '${app.source_panel}'. Current role: ${req.user.role}`,
      });
    }

    const proposed = JSON.parse(app.proposed_values || '{}');
    const ulpin = app.ulpin;

    if (app.source_panel === 'municipal_tax') {
      if (TAX_DATA[ulpin]) {
        Object.assign(TAX_DATA[ulpin], proposed);
        const t = TAX_DATA[ulpin];
        t.total_due_inr =
          Number(t.property_tax_inr || 0) +
          Number(t.land_tax_inr || 0) +
          Number(t.water_tax_inr || 0) +
          Number(t.sanitation_cess_inr || 0) +
          Number(t.development_cess_inr || 0) +
          Number(t.outstanding_arrears_inr || 0);
      }
      const parcel = await Parcel.findOne({ ulpin });
      if (parcel && TAX_DATA[ulpin]?.total_due_inr !== undefined) {
        parcel.property_tax_due_amount = TAX_DATA[ulpin].total_due_inr;
        await parcel.save();
      }
    } else if (app.source_panel === 'ror' && ROR_DATA[ulpin]) {
      Object.assign(ROR_DATA[ulpin], proposed);
    } else if (app.source_panel === 'registration' && REGISTRATION_DATA[ulpin]) {
      Object.assign(REGISTRATION_DATA[ulpin], proposed);
    } else if (app.source_panel === 'planning' && PLANNING_DATA[ulpin]) {
      Object.assign(PLANNING_DATA[ulpin], proposed);
    } else if (app.source_panel === 'location' && LOCATION_DATA[ulpin]) {
      Object.assign(LOCATION_DATA[ulpin], proposed);
    } else if (app.source_panel === 'parcel' && PARCEL_DATA[ulpin]) {
      Object.assign(PARCEL_DATA[ulpin], proposed);
    }

    app.status = 'approved';
    app.reviewed_by = req.user.officer_reference || req.user.username;
    app.reviewed_at = new Date();
    await app.save();

    await createAuditLog({
      actorReference: req.user.officer_reference || req.user.username,
      actorRole: req.user.role,
      action: 'APPLICATION_APPROVED',
      targetType: 'APPLICATION',
      targetId: String(app.id),
      oldValueSummary: app.current_values,
      newValueSummary: app.proposed_values,
    });

    res.json(app.toObject());
  } catch (err) {
    next(err);
  }
});

router.post('/:appId/reject', requireOfficer, async (req, res, next) => {
  try {
    const { review_notes } = req.body || {};
    if (!review_notes || !String(review_notes).trim()) {
      return res.status(400).json({ detail: 'Review notes explaining rejection reason are required.' });
    }

    const appId = parseInt(req.params.appId, 10);
    const app = await DataCorrectionApplication.findOne({ id: appId });
    if (!app) {
      return res.status(404).json({ detail: 'Application not found' });
    }
    if (app.status !== 'pending') {
      return res.status(400).json({ detail: `Application is already ${app.status}` });
    }

    if (!isRoleOwnerOfPanel(req.user.role, app.source_panel)) {
      const owningRole = PANEL_ROLE_MAP[app.source_panel] || 'Owning Department';
      return res.status(403).json({
        detail: `Forbidden: Only ${owningRole} can reject corrections for panel '${app.source_panel}'. Current role: ${req.user.role}`,
      });
    }

    app.status = 'rejected';
    app.review_notes = String(review_notes).trim();
    app.reviewed_by = req.user.officer_reference || req.user.username;
    app.reviewed_at = new Date();
    await app.save();

    await createAuditLog({
      actorReference: req.user.officer_reference || req.user.username,
      actorRole: req.user.role,
      action: 'APPLICATION_REJECTED',
      targetType: 'APPLICATION',
      targetId: String(app.id),
      newValueSummary: `Notes: ${app.review_notes}`,
    });

    res.json(app.toObject());
  } catch (err) {
    next(err);
  }
});

router.post('/:appId/reassign', requireOfficer, async (req, res, next) => {
  try {
    const { new_assigned_role } = req.body || {};
    const appId = parseInt(req.params.appId, 10);
    const app = await DataCorrectionApplication.findOne({ id: appId });
    if (!app) {
      return res.status(404).json({ detail: 'Application not found' });
    }

    const oldRole = app.assigned_role;
    app.assigned_role = new_assigned_role;
    await app.save();

    await createAuditLog({
      actorReference: req.user.officer_reference || req.user.username,
      actorRole: req.user.role,
      action: 'APPLICATION_REASSIGNED',
      targetType: 'APPLICATION',
      targetId: String(app.id),
      oldValueSummary: `Assigned Role: ${oldRole}`,
      newValueSummary: `Assigned Role: ${new_assigned_role}`,
    });

    res.json(app.toObject());
  } catch (err) {
    next(err);
  }
});

export default router;
