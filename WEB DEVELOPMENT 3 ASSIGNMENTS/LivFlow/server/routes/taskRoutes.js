import express from 'express';
import {
  getProjectTasks,
  getMyWorkspaceTasks,
  createTask,
  updateTask,
  moveTask,
  deleteTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireWorkspaceRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.get(
  '/project/:projectId',
  requireWorkspaceRole(['owner', 'manager', 'member'], 'project'),
  getProjectTasks
);

router.get(
  '/my-tasks/:workspaceId',
  requireWorkspaceRole(['owner', 'manager', 'member'], 'workspace'),
  getMyWorkspaceTasks
);

router.post(
  '/',
  requireWorkspaceRole(['owner', 'manager'], 'project'),
  createTask
);

router.put(
  '/:taskId',
  requireWorkspaceRole(['owner', 'manager', 'member'], 'task'),
  updateTask
);

router.patch(
  '/:taskId/move',
  requireWorkspaceRole(['owner', 'manager', 'member'], 'task'),
  moveTask
);

router.delete(
  '/:taskId',
  requireWorkspaceRole(['owner', 'manager'], 'task'),
  deleteTask
);

export default router;