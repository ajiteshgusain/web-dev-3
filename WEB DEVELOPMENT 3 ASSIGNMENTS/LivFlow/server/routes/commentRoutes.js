import express from 'express';
import {
  getTaskComments,
  addComment,
  deleteComment,
} from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireWorkspaceRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.get(
  '/task/:taskId',
  requireWorkspaceRole(['owner', 'manager', 'member'], 'task'),
  getTaskComments
);

router.post(
  '/task/:taskId',
  requireWorkspaceRole(['owner', 'manager', 'member'], 'task'),
  addComment
);

router.delete('/:commentId', deleteComment);

export default router;