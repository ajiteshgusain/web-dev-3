import WorkspaceMember from '../models/WorkspaceMember.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';

export const requireWorkspaceRole = (
  allowedRoles = ['owner', 'manager', 'member'],
  source = 'workspace'
) => {
  return async (req, res, next) => {
    try {
      let workspaceId = null;

      if (source === 'workspace') {
        workspaceId = req.params.workspaceId || req.params.id || req.body.workspaceId;
      } else if (source === 'project') {
        const projectId = req.params.projectId || req.params.id || req.body.projectId;
        const project = await Project.findById(projectId);
        if (!project) {
          return res.status(404).json({ message: 'Project not found' });
        }
        workspaceId = project.workspaceId;
        req.project = project;
      } else if (source === 'task') {
        const taskId = req.params.taskId || req.params.id;
        const task = await Task.findById(taskId);
        if (!task) {
          return res.status(404).json({ message: 'Task not found' });
        }
        const project = await Project.findById(task.projectId);
        if (!project) {
          return res.status(404).json({ message: 'Project not found' });
        }
        workspaceId = project.workspaceId;
        req.task = task;
        req.project = project;
      }

      if (!workspaceId) {
        return res.status(400).json({ message: 'Workspace context is required' });
      }

      const membership = await WorkspaceMember.findOne({
        workspaceId,
        userId: req.user._id,
      });

      if (!membership) {
        return res.status(403).json({ message: 'Access denied: Not a member of this workspace' });
      }

      if (!allowedRoles.includes(membership.role)) {
        return res.status(403).json({
          message: `Access denied: Requires ${allowedRoles.join(' or ')} role`,
        });
      }

      req.workspaceId = workspaceId;
      req.workspaceRole = membership.role;
      next();
    } catch (error) {
      next(error);
    }
  };
};