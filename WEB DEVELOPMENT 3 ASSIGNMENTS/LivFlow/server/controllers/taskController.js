import Task from '../models/Task.js';
import Comment from '../models/Comment.js';
import Project from '../models/Project.js';
import logActivity from '../utils/logActivity.js';
import { getIO } from '../config/socket.js';

const STATUS_LABELS = {
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'Review',
  done: 'Done',
};

// @desc    Get all tasks in a project (supports filtering by status, priority, assignee, search)
// @route   GET /api/tasks/project/:projectId
// @access  Private (All Workspace Members)
export const getProjectTasks = async (req, res, next) => {
  try {
    const { status, priority, assignee, search } = req.query;
    const filter = { projectId: req.project._id };

    if (status && status !== 'all') filter.status = status;
    if (priority && priority !== 'all') filter.priority = priority;
    if (assignee && assignee !== 'all') filter.assigneeIds = assignee;
    if (search && search.trim()) {
      filter.title = { $regex: search.trim(), $options: 'i' };
    }

    const tasks = await Task.find(filter)
      .populate('assigneeIds', 'name email avatarUrl')
      .sort({ order: 1, createdAt: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

// @desc    Get tasks assigned to logged-in user across active workspace projects
// @route   GET /api/tasks/my-tasks/:workspaceId
// @access  Private (All Workspace Members)
export const getMyWorkspaceTasks = async (req, res, next) => {
  try {
    const activeProjects = await Project.find({
      workspaceId: req.workspaceId,
      status: 'active',
    }).select('_id name');

    const projectIds = activeProjects.map((p) => p._id);

    const tasks = await Task.find({
      projectId: { $in: projectIds },
      assigneeIds: req.user._id,
    })
      .populate('projectId', 'name')
      .populate('assigneeIds', 'name avatarUrl')
      .sort({ dueDate: 1, priority: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task on the Kanban board
// @route   POST /api/tasks
// @access  Private (Owner or Manager)
export const createTask = async (req, res, next) => {
  try {
    const {
      projectId,
      title,
      description,
      assigneeIds = [],
      priority = 'medium',
      status = 'todo',
      labels = [],
      dueDate,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    const columnCount = await Task.countDocuments({ projectId, status });

    const task = await Task.create({
      projectId,
      title: title.trim(),
      description: description ? description.trim() : '',
      assigneeIds,
      priority,
      status,
      labels,
      dueDate: dueDate || null,
      order: columnCount,
    });

    const populatedTask = await task.populate('assigneeIds', 'name email avatarUrl');

    await logActivity({
      projectId,
      actorId: req.user._id,
      action: `created task "${task.title}" in ${STATUS_LABELS[status] || status}`,
      entityId: task._id,
    });

    // Broadcast live to teammates viewing this project
    try {
      getIO().to(projectId.toString()).emit('task:created', populatedTask);
    } catch (_) {}

    res.status(201).json(populatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Update task fields (Members can update status; Owners/Managers can edit all fields)
// @route   PUT /api/tasks/:taskId
// @access  Private (Owner, Manager, or Member)
export const updateTask = async (req, res, next) => {
  try {
    const task = req.task;
    const isAdminOrManager = ['owner', 'manager'].includes(req.workspaceRole);

    if (isAdminOrManager) {
      const { title, description, assigneeIds, priority, status, labels, dueDate } = req.body;
      if (title !== undefined && title.trim()) task.title = title.trim();
      if (description !== undefined) task.description = description.trim();
      if (assigneeIds !== undefined) task.assigneeIds = assigneeIds;
      if (priority !== undefined) task.priority = priority;
      if (status !== undefined) task.status = status;
      if (labels !== undefined) task.labels = labels;
      if (dueDate !== undefined) task.dueDate = dueDate;
    } else {
      // Team members can update task status
      if (req.body.status !== undefined) {
        task.status = req.body.status;
      } else {
        return res.status(403).json({
          message: 'Members can only update task status or add comments',
        });
      }
    }

    await task.save();
    const populatedTask = await task.populate('assigneeIds', 'name email avatarUrl');

    await logActivity({
      projectId: task.projectId,
      actorId: req.user._id,
      action: `updated task "${task.title}"`,
      entityId: task._id,
    });

    try {
      getIO().to(task.projectId.toString()).emit('task:updated', populatedTask);
    } catch (_) {}

    res.status(200).json(populatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Move task card across Kanban columns or reorder within a column
// @route   PATCH /api/tasks/:taskId/move
// @access  Private (Owner, Manager, Member)
export const moveTask = async (req, res, next) => {
  try {
    const { status, order } = req.body;
    const task = req.task;
    const previousStatus = task.status;

    if (!['todo', 'in_progress', 'review', 'done'].includes(status)) {
      return res.status(400).json({ message: 'Invalid Kanban column status' });
    }

    task.status = status;
    if (typeof order === 'number') {
      task.order = order;
    }

    await task.save();
    const populatedTask = await task.populate('assigneeIds', 'name email avatarUrl');

    if (previousStatus !== status) {
      await logActivity({
        projectId: task.projectId,
        actorId: req.user._id,
        action: `moved "${task.title}" from ${STATUS_LABELS[previousStatus]} to ${STATUS_LABELS[status]}`,
        entityId: task._id,
      });
    }

    try {
      getIO().to(task.projectId.toString()).emit('task:moved', populatedTask);
    } catch (_) {}

    res.status(200).json(populatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task and its comments
// @route   DELETE /api/tasks/:taskId
// @access  Private (Owner or Manager)
export const deleteTask = async (req, res, next) => {
  try {
    const task = req.task;
    const projectId = task.projectId;
    const taskTitle = task.title;
    const taskId = task._id;

    await Comment.deleteMany({ taskId });
    await task.deleteOne();

    await logActivity({
      projectId,
      actorId: req.user._id,
      action: `deleted task "${taskTitle}"`,
      entityId: taskId,
    });

    try {
      getIO().to(projectId.toString()).emit('task:deleted', { taskId });
    } catch (_) {}

    res.status(200).json({ message: 'Task deleted', id: taskId });
  } catch (error) {
    next(error);
  }
};