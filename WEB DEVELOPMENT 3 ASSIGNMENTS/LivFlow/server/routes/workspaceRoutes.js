import express from 'express';
import {
  createWorkspace,
  getMyWorkspaces,
  joinWorkspace,
  getWorkspaceMembers,
  updateMemberRole,
  removeWorkspaceMember,
} from '../controllers/workspaceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireWorkspaceRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', createWorkspace);
router.get('/', getMyWorkspaces);
router.post('/join', joinWorkspace);

router.get(
  '/:workspaceId/members',
  requireWorkspaceRole(['owner', 'manager', 'member'], 'workspace'),
  getWorkspaceMembers
);

router.patch(
  '/:workspaceId/members/:memberId/role',
  requireWorkspaceRole(['owner'], 'workspace'),
  updateMemberRole
);

router.delete(
  '/:workspaceId/members/:memberId',
  requireWorkspaceRole(['owner'], 'workspace'),
  removeWorkspaceMember
);

export default router;