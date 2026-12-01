import express from 'express';
import {
  getProjectMilestones,
  createMilestone,
  toggleMilestoneComplete,
  deleteMilestone,
} from '../controllers/milestoneController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireWorkspaceRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.get(
  '/project/:projectId',
  requireWorkspaceRole(['owner', 'manager', 'member'], 'project'),
  getProjectMilestones
);

router.post(
  '/',
  requireWorkspaceRole(['owner', 'manager'], 'project'),
  createMilestone
);

router.patch('/:milestoneId/toggle', toggleMilestoneComplete);
router.delete('/:milestoneId', deleteMilestone);

export default router;