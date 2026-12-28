import express from 'express';
import Parcel from '../models/Parcel.js';
import { requireAuth } from '../middleware/auth.js';
import { createAuditLog } from '../utils/audit.js';
import { getRoadAlignedGeometry } from '../utils/geometryUtils.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const skip = Math.max(0, parseInt(req.query.skip ?? '0', 10) || 0);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit ?? '50', 10) || 50));

    let filter = {};
    if (req.user.role === 'Citizen') {
      filter = { linked_citizen_reference: req.user.citizen_reference };
    } else if (req.user.role === 'System Admin') {
      filter = {};
    } else if (req.user.jurisdiction_code) {
      filter = { jurisdiction_code: req.user.jurisdiction_code };
    } else {
      return res.json([]);
    }

    const parcels = await Parcel.find(filter).skip(skip).limit(limit).lean();
    res.json(parcels);
  } catch (err) {
    next(err);
  }
});

router.get('/geometry/all', requireAuth, async (req, res, next) => {
  try {
    const parcels = await Parcel.find({}, { ulpin: 1, centroid_lon: 1, centroid_lat: 1 }).lean();
    const seen = new Set();
    const features = [];

    for (const row of parcels) {
      const geometry = getRoadAlignedGeometry(row.ulpin);
      const key = JSON.stringify(geometry.coordinates);
      if (!seen.has(key)) {
        seen.add(key);
        features.push({
          type: 'Feature',
          id: row.ulpin,
          properties: { ulpin: row.ulpin },
          geometry,
        });
      }
    }

    res.json({ type: 'FeatureCollection', features });
  } catch (err) {
    next(err);
  }
});

router.get('/:ulpin/geometry', requireAuth, async (req, res, next) => {
  try {
    const geometry = getRoadAlignedGeometry(req.params.ulpin);
    res.json(geometry);
  } catch (err) {
    next(err);
  }
});

router.get('/:ulpin', requireAuth, async (req, res, next) => {
  try {
    const { ulpin } = req.params;
    const parcel = await Parcel.findOne({ ulpin }).lean();
    if (!parcel) {
      return res.status(404).json({ detail: 'Parcel not found' });
    }

    if (req.user.role === 'Citizen') {
      if (parcel.linked_citizen_reference !== req.user.citizen_reference) {
        return res.status(403).json({ detail: 'Forbidden' });
      }
    } else if (req.user.role !== 'System Admin') {
      if (parcel.jurisdiction_code !== req.user.jurisdiction_code) {
        return res.status(403).json({ detail: 'Forbidden' });
      }
    }

    if (['Revenue Officer', 'Surveyor', 'Registrar', 'Municipality Officer'].includes(req.user.role)) {
      await createAuditLog({
        actorReference: req.user.officer_reference || req.user.username,
        actorRole: req.user.role,
        action: 'PARCEL_VIEWED',
        targetType: 'PARCEL',
        targetId: ulpin,
        jurisdiction: req.user.jurisdiction_code,
      });
    }

    res.json(parcel);
  } catch (err) {
    next(err);
  }
});

export default router;
