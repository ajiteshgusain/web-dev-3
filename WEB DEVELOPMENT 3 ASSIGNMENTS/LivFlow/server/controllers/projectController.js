import Project from '../models/Project.js';
import ProjectMember from '../models/ProjectMember.js';
import WorkspaceMember from '../models/WorkspaceMember.js';
import Task from '../models/Task.js';
import Activity from '../models/Activity.js';
import logActivity from '../utils/logActivity.js';

// @desc    Create a new project inside a workspace
// @route   POST /api/projects
// @access  Private (Owner or Manager)
export const createProject = async (req, res, next) => {
  try {
    const { workspaceId, name, description, startDate, endDate, memberIds = [] } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Project name is required' });
    }

    const project = await Project.create({
      workspaceId,
      name: name.trim(),
      description: description ? description.trim() : '',
      startDate: startDate || null,
      endDate: endDate || null,
      createdBy: req.user._id,
    });

    // Ensure creator and any selected workspace members are added to ProjectMember
    const uniqueUserIds = [...new Set([req.user._id.toString(), ...memberIds])];
    await ProjectMember.insertMany(
      uniqueUserIds.map((userId) => ({
        projectId: project._id,
        userId,
      })),
      { ordered: false }
    ).catch(() => {});

    await logActivity({
      projectId: project._id,
      actorId: req.user._id,
      action: `created project "${project.name}"`,
      entityId: project._id,
    });

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all projects in a workspace with task progress counts
// @route   GET /api/projects/workspace/:workspaceId
// @access  Private (All Workspace Members)
export const getWorkspaceProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ workspaceId: req.workspaceId })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    // Attach task counts & completion percentage for dashboard progress bars
    const projectsWithStats = await Promise.all(
      projects.map(async (project) => {
        const tasks = await Task.find({ projectId: project._id }).select('status dueDate');
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter((t) => t.status === 'done').length;
        const overdueTasks = tasks.filter(
          (t) => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < new Date()
        ).length;
        const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        return {
          ...project.toObject(),
          stats: { totalTasks, completedTasks, overdueTasks, progress },
        };
      })
    );

    res.status(200).json(projectsWithStats);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single project details, members, and recent activity feed
// @route   GET /api/projects/:projectId
// @access  Private (All Workspace Members)
export const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.project._id).populate('createdBy', 'name email');

    const members = await ProjectMember.find({ projectId: project._id }).populate(
      'userId',
      'name email avatarUrl'
    );

    const activities = await Activity.find({ projectId: project._id })
      .populate('actorId', 'name avatarUrl')
      .sort({ timestamp: -1 })
      .limit(20);

    res.status(200).json({
      project,
      members,
      activities,
      currentUserRole: req.workspaceRole,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update project details
// @route   PUT /api/projects/:projectId
// @access  Private (Owner or Manager)
export const updateProject = async (req, res, next) => {
  try {
    const { name, description, startDate, endDate, status } = req.body;
    const project = req.project;

    if (name !== undefined && name.trim()) project.name = name.trim();
    if (description !== undefined) project.description = description.trim();
    if (startDate !== undefined) project.startDate = startDate;
    if (endDate !== undefined) project.endDate = endDate;
    if (status && ['active', 'archived'].includes(status)) project.status = status;

    const updatedProject = await project.save();

    await logActivity({
      projectId: project._id,
      actorId: req.user._id,
      action: `updated project details`,
      entityId: project._id,
    });

    res.status(200).json(updatedProject);
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle archive/active status of a project
// @route   PATCH /api/projects/:projectId/archive
// @access  Private (Owner or Manager)
export const toggleArchiveProject = async (req, res, next) => {
  try {
    const project = req.project;
    project.status = project.status === 'active' ? 'archived' : 'active';
    await project.save();

    await logActivity({
      projectId: project._id,
      actorId: req.user._id,
      action: `${project.status === 'archived' ? 'archived' : 'restored'} project "${project.name}"`,
      entityId: project._id,
    });

    res.status(200).json(project);
  } catch (error) {
    next(error);
  }
};

// @desc    Add a workspace member to a project
// @route   POST /api/projects/:projectId/members
// @access  Private (Owner or Manager)
export const addProjectMember = async (req, res, next) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const isWorkspaceMember = await WorkspaceMember.findOne({
      workspaceId: req.workspaceId,
      userId,
    });
    if (!isWorkspaceMember) {
      return res.status(400).json({ message: 'User must belong to this workspace first' });
    }

    const existing = await ProjectMember.findOne({
      projectId: req.project._id,
      userId,
    });
    if (existing) {
      return res.status(400).json({ message: 'User is already assigned to this project' });
    }

    const member = await ProjectMember.create({
      projectId: req.project._id,
      userId,
    });

    const populated = await member.populate('userId', 'name email avatarUrl');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};