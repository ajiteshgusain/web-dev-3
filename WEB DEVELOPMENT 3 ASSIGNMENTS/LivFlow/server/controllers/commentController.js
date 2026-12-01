import Comment from '../models/Comment.js';
import Task from '../models/Task.js';
import Project from '../models/Project.js';
import WorkspaceMember from '../models/WorkspaceMember.js';
import logActivity from '../utils/logActivity.js';
import { getIO } from '../config/socket.js';

// @desc    Get all comments for a specific task
// @route   GET /api/comments/task/:taskId
// @access  Private (Workspace Members)
export const getTaskComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ taskId: req.task._id })
      .populate('userId', 'name email avatarUrl')
      .sort({ createdAt: 1 });

    res.status(200).json(comments);
  } catch (error) {
    next(error);
  }
};

// @desc    Add a comment (with optional links) to a task
// @route   POST /api/comments/task/:taskId
// @access  Private (Workspace Members)
export const addComment = async (req, res, next) => {
  try {
    const { body, attachments = [] } = req.body;

    if (!body || !body.trim()) {
      return res.status(400).json({ message: 'Comment text cannot be empty' });
    }

    const cleanAttachments = Array.isArray(attachments)
      ? attachments.filter((item) => item && item.url && item.url.trim())
      : [];

    const comment = await Comment.create({
      taskId: req.task._id,
      userId: req.user._id,
      body: body.trim(),
      attachments: cleanAttachments,
    });

    const populatedComment = await comment.populate('userId', 'name email avatarUrl');

    await logActivity({
      projectId: req.task.projectId,
      actorId: req.user._id,
      action: `commented on "${req.task.title}"`,
      entityId: req.task._id,
    });

    try {
      getIO().to(req.task.projectId.toString()).emit('comment:added', {
        taskId: req.task._id,
        comment: populatedComment,
      });
    } catch (_) {}

    res.status(201).json(populatedComment);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a comment (Author, Owner, or Manager)
// @route   DELETE /api/comments/:commentId
// @access  Private
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const task = await Task.findById(comment.taskId);
    const project = task ? await Project.findById(task.projectId) : null;
    if (!project) {
      return res.status(404).json({ message: 'Associated project not found' });
    }

    const membership = await WorkspaceMember.findOne({
      workspaceId: project.workspaceId,
      userId: req.user._id,
    });

    if (!membership) {
      return res.status(403).json({ message: 'Not a member of this workspace' });
    }

    const isAuthor = comment.userId.toString() === req.user._id.toString();
    const isAdminOrManager = ['owner', 'manager'].includes(membership.role);

    if (!isAuthor && !isAdminOrManager) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    await comment.deleteOne();
    res.status(200).json({ message: 'Comment deleted', id: req.params.commentId });
  } catch (error) {
    next(error);
  }
};