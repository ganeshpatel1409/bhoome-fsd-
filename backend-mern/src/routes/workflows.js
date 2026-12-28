import express from 'express';
import WorkflowCase from '../models/WorkflowCase.js';
import Parcel from '../models/Parcel.js';
import { getNextSequence } from '../models/Counter.js';
import { requireCitizen, requireOfficer } from '../middleware/auth.js';
import { createAuditLog } from '../utils/audit.js';

const router = express.Router();

router.post('/correction-requests', requireCitizen, async (req, res, next) => {
  try {
    let { ulpin, case_type, description, proposed_data, assigned_role } = req.body || {};

    if (!ulpin) {
      const parcel = await Parcel.findOne({
        linked_citizen_reference: req.user.citizen_reference,
      }).lean();
      if (!parcel) {
        return res.status(400).json({ detail: 'Citizen has no linked parcels' });
      }
      ulpin = parcel.ulpin;
    }

    const id = await getNextSequence('workflow_cases');
    const created = await WorkflowCase.create({
      id,
      ulpin,
      case_type,
      description: description || null,
      proposed_data: proposed_data || null,
      assigned_role: assigned_role || 'Revenue Officer',
      initiator_reference: req.user.citizen_reference || req.user.username,
      jurisdiction_code: req.user.jurisdiction_code || 'PP/NVN/SRY/AAROHAN',
      status: 'PENDING',
    });

    await createAuditLog({
      actorReference: req.user.citizen_reference || req.user.username,
      actorRole: req.user.role,
      action: 'WORKFLOW_CREATED',
      targetType: 'WORKFLOW',
      targetId: String(created.id),
      jurisdiction: created.jurisdiction_code,
    });

    res.json(created.toObject());
  } catch (err) {
    next(err);
  }
});

router.get('/review-queue', requireOfficer, async (req, res, next) => {
  try {
    const role = req.user.role;
    let filter = { status: 'PENDING' };

    if (role === 'System Admin') {
      // all pending
    } else if (role === 'Registrar' || role === 'Sub-Registrar') {
      filter.assigned_role = { $in: ['Registrar', 'Sub-Registrar'] };
    } else {
      filter.assigned_role = role;
    }

    const cases = await WorkflowCase.find(filter).lean();
    res.json(cases);
  } catch (err) {
    next(err);
  }
});

router.post('/:workflowId/approve', requireOfficer, async (req, res, next) => {
  try {
    const workflowId = parseInt(req.params.workflowId, 10);
    const workflow = await WorkflowCase.findOne({ id: workflowId });
    if (!workflow) {
      return res.status(404).json({ detail: 'Workflow not found' });
    }

    if (workflow.initiator_reference === req.user.officer_reference) {
      return res.status(403).json({ detail: 'Cannot approve your own initiated workflow' });
    }

    workflow.status = 'APPROVED';
    workflow.reviewer_reference = req.user.officer_reference || req.user.username;
    await workflow.save();

    await createAuditLog({
      actorReference: req.user.officer_reference || req.user.username,
      actorRole: req.user.role,
      action: 'WORKFLOW_APPROVED',
      targetType: 'WORKFLOW',
      targetId: String(workflow.id),
      jurisdiction: req.user.jurisdiction_code,
    });

    res.json(workflow.toObject());
  } catch (err) {
    next(err);
  }
});

router.post('/:workflowId/reject', requireOfficer, async (req, res, next) => {
  try {
    const workflowId = parseInt(req.params.workflowId, 10);
    const workflow = await WorkflowCase.findOne({ id: workflowId });
    if (!workflow) {
      return res.status(404).json({ detail: 'Workflow not found' });
    }

    workflow.status = 'REJECTED';
    workflow.reviewer_reference = req.user.officer_reference || req.user.username;
    await workflow.save();

    await createAuditLog({
      actorReference: req.user.officer_reference || req.user.username,
      actorRole: req.user.role,
      action: 'WORKFLOW_REJECTED',
      targetType: 'WORKFLOW',
      targetId: String(workflow.id),
      jurisdiction: req.user.jurisdiction_code,
    });

    res.json(workflow.toObject());
  } catch (err) {
    next(err);
  }
});

export default router;
