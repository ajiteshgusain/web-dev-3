import Milestone from '../models/Milestone.js';
import Project from '../models/Project.js';
import WorkspaceMember from '../models/WorkspaceMember.js';
import logActivity from '../utils/logActivity.js';

const authorizeMilestoneManager = async (milestoneId, userId) => {
  const milestone = await Milestone.findById(milestoneId);
  if (!milestone) return { error: 'Milestone not found', status: 404 };

  const project = await Project.findById(milestone.projectId);
  if (!project) return { error: 'Project not found', status: 404 };

  const membership = await WorkspaceMember.findOne({
    workspaceId: project.workspaceId,
    userId,
  });

  if (!membership || !['owner', 'manager'].includes(membership.role)) {
    return { error: 'Access denied: Requires owner or manager role', status: 403 };
  }

  return { milestone, project };
};

export const getProjectMilestones = async (req, res, next) => {
  try {
    const milestones = await Milestone.find({ projectId: req.project._id }).sort({
      dueDate: 1,
    });
    res.status(200).json(milestones);
  } catch (error) {
    next(error);
  }
};

export const createMilestone = async (req, res, next) => {
  try {
    const { projectId, title, dueDate } = req.body;

    if (!title || !title.trim() || !dueDate) {
      return res.status(400).json({ message: 'Milestone title and due date are required' });
    }

    const milestone = await Milestone.create({
      projectId,
      title: title.trim(),
      dueDate,
    });

    await logActivity({
      projectId,
      actorId: req.user._id,
      action: `added milestone "${milestone.title}"`,
      entityId: milestone._id,
    });

    res.status(201).json(milestone);
  } catch (error) {
    next(error);
  }
};

export const toggleMilestoneComplete = async (req, res, next) => {
  try {
    const check = await authorizeMilestoneManager(req.params.milestoneId, req.user._id);
    if (check.error) {
      return res.status(check.status).json({ message: check.error });
    }

    const { milestone } = check;
    milestone.isCompleted = !milestone.isCompleted;
    await milestone.save();

    await logActivity({
      projectId: milestone.projectId,
      actorId: req.user._id,
      action: `marked milestone "${milestone.title}" as ${
        milestone.isCompleted ? 'completed' : 'incomplete'
      }`,
      entityId: milestone._id,
    });

    res.status(200).json(milestone);
  } catch (error) {
    next(error);
  }
};

export const deleteMilestone = async (req, res, next) => {
  try {
    const check = await authorizeMilestoneManager(req.params.milestoneId, req.user._id);
    if (check.error) {
      return res.status(check.status).json({ message: check.error });
    }

    await check.milestone.deleteOne();
    res.status(200).json({ message: 'Milestone deleted', id: req.params.milestoneId });
  } catch (error) {
    next(error);
  }
};