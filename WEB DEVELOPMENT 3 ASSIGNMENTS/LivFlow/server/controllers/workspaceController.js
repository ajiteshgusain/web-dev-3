import Workspace from '../models/Workspace.js';
import WorkspaceMember from '../models/WorkspaceMember.js';

// @desc    Create a new workspace (creator becomes Owner)
// @route   POST /api/workspaces
// @access  Private
export const createWorkspace = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Workspace name is required' });
    }

    const workspace = await Workspace.create({
      name: name.trim(),
      ownerId: req.user._id,
    });

    const membership = await WorkspaceMember.create({
      workspaceId: workspace._id,
      userId: req.user._id,
      role: 'owner',
    });

    res.status(201).json({
      workspace,
      role: membership.role,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all workspaces for the logged-in user
// @route   GET /api/workspaces
// @access  Private
export const getMyWorkspaces = async (req, res, next) => {
  try {
    const memberships = await WorkspaceMember.find({ userId: req.user._id })
      .populate('workspaceId', 'name inviteCode ownerId createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json(memberships);
  } catch (error) {
    next(error);
  }
};

// @desc    Join an existing workspace using an invite code
// @route   POST /api/workspaces/join
// @access  Private
export const joinWorkspace = async (req, res, next) => {
  try {
    const { inviteCode } = req.body;

    if (!inviteCode || !inviteCode.trim()) {
      return res.status(400).json({ message: 'Please enter a valid invite code' });
    }

    const workspace = await Workspace.findOne({
      inviteCode: inviteCode.trim().toUpperCase(),
    });

    if (!workspace) {
      return res.status(404).json({ message: 'Invalid invite code: Workspace not found' });
    }

    const existingMember = await WorkspaceMember.findOne({
      workspaceId: workspace._id,
      userId: req.user._id,
    });

    if (existingMember) {
      return res.status(400).json({ message: 'You are already a member of this workspace' });
    }

    const membership = await WorkspaceMember.create({
      workspaceId: workspace._id,
      userId: req.user._id,
      role: 'member',
    });

    res.status(201).json({
      workspace,
      role: membership.role,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all members of a workspace
// @route   GET /api/workspaces/:workspaceId/members
// @access  Private (Workspace Members)
export const getWorkspaceMembers = async (req, res, next) => {
  try {
    const members = await WorkspaceMember.find({ workspaceId: req.workspaceId })
      .populate('userId', 'name email avatarUrl')
      .sort({ createdAt: 1 });

    res.status(200).json(members);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a workspace member's role (manager or member)
// @route   PATCH /api/workspaces/:workspaceId/members/:memberId/role
// @access  Private (Owner only)
export const updateMemberRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!['manager', 'member'].includes(role)) {
      return res.status(400).json({ message: 'Role must be either manager or member' });
    }

    const member = await WorkspaceMember.findOne({
      _id: req.params.memberId,
      workspaceId: req.workspaceId,
    });

    if (!member) {
      return res.status(404).json({ message: 'Workspace member not found' });
    }

    if (member.role === 'owner') {
      return res.status(400).json({ message: 'Cannot change the role of the workspace owner' });
    }

    member.role = role;
    await member.save();

    const populatedMember = await member.populate('userId', 'name email avatarUrl');
    res.status(200).json(populatedMember);
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a member from the workspace
// @route   DELETE /api/workspaces/:workspaceId/members/:memberId
// @access  Private (Owner only)
export const removeWorkspaceMember = async (req, res, next) => {
  try {
    const member = await WorkspaceMember.findOne({
      _id: req.params.memberId,
      workspaceId: req.workspaceId,
    });

    if (!member) {
      return res.status(404).json({ message: 'Workspace member not found' });
    }

    if (member.role === 'owner') {
      return res.status(400).json({ message: 'Cannot remove the workspace owner' });
    }

    await member.deleteOne();
    res.status(200).json({ message: 'Member removed from workspace', id: req.params.memberId });
  } catch (error) {
    next(error);
  }
};