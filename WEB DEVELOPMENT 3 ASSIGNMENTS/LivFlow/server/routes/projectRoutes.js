import express from 'express';
import {
  createProject,
  getWorkspaceProjects,
  getProjectById,
  updateProject,
  toggleArchiveProject,
  addProjectMember,
} from '../controllers/projectController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireWorkspaceRole } from '../middleware/roleMiddleware.js';
import { generateSprintSummary } from '../controllers/aiController.js';



const router = express.Router();

router.use(protect);

router.post(
  '/',
  requireWorkspaceRole(['owner', 'manager'], 'workspace'),
  createProject
);

router.get(
  '/workspace/:workspaceId',
  requireWorkspaceRole(['owner', 'manager', 'member'], 'workspace'),
  getWorkspaceProjects
);

router.get(
  '/:projectId',
  requireWorkspaceRole(['owner', 'manager', 'member'], 'project'),
  getProjectById
);

router.put(
  '/:projectId',
  requireWorkspaceRole(['owner', 'manager'], 'project'),
  updateProject
);

router.patch(
  '/:projectId/archive',
  requireWorkspaceRole(['owner', 'manager'], 'project'),
  toggleArchiveProject
);

router.post(
  '/:projectId/members',
  requireWorkspaceRole(['owner', 'manager'], 'project'),
  addProjectMember
);

router.post(
  '/:projectId/ai-summary',
  requireWorkspaceRole(['owner', 'manager', 'member'], 'project'),
  generateSprintSummary
);


export default router;