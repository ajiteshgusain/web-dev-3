import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';

import User from './models/User.js';
import Workspace from './models/Workspace.js';
import WorkspaceMember from './models/WorkspaceMember.js';
import Project from './models/Project.js';
import ProjectMember from './models/ProjectMember.js';
import Task from './models/Task.js';
import Comment from './models/Comment.js';
import Milestone from './models/Milestone.js';
import Activity from './models/Activity.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing demo data so re-running never creates duplicates
    await Promise.all([
      User.deleteMany(),
      Workspace.deleteMany(),
      WorkspaceMember.deleteMany(),
      Project.deleteMany(),
      ProjectMember.deleteMany(),
      Task.deleteMany(),
      Comment.deleteMany(),
      Milestone.deleteMany(),
      Activity.deleteMany(),
    ]);

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password123', salt);

    // 1. Create 3 Demo Users (one per role)
    const [owner, manager, member] = await User.create([
      {
        name: 'Aarav Sharma (Owner)',
        email: 'owner@livflow.com',
        passwordHash,
      },
      {
        name: 'Priya Verma (Manager)',
        email: 'manager@livflow.com',
        passwordHash,
      },
      {
        name: 'Rohan Nair (Member)',
        email: 'member@livflow.com',
        passwordHash,
      },
    ]);

    // 2. Create Workspace & Assign Roles
    const workspace = await Workspace.create({
      name: 'LivFlow Engineering Team',
      ownerId: owner._id,
      inviteCode: 'LIV2026',
    });

    await WorkspaceMember.create([
      { workspaceId: workspace._id, userId: owner._id, role: 'owner' },
      { workspaceId: workspace._id, userId: manager._id, role: 'manager' },
      { workspaceId: workspace._id, userId: member._id, role: 'member' },
    ]);

    // 3. Create Sample Project
    const now = new Date();
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const project = await Project.create({
      workspaceId: workspace._id,
      name: 'Autonomous Campus Rover v2',
      description: 'Full-stack telemetry dashboard and ROS 2 navigation sprint.',
      startDate: now,
      endDate: nextMonth,
      status: 'active',
      createdBy: owner._id,
    });

    await ProjectMember.create([
      { projectId: project._id, userId: owner._id },
      { projectId: project._id, userId: manager._id },
      { projectId: project._id, userId: member._id },
    ]);

    // 4. Create Tasks Across All 4 Kanban Columns (including 1 overdue task)
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    const inThreeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const inSevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const tasks = await Task.create([
      {
        projectId: project._id,
        title: 'Design MongoDB schema & JWT auth middleware',
        description: 'Implement role-based access for Owner, Manager, and Member.',
        assigneeIds: [owner._id],
        priority: 'high',
        status: 'done',
        labels: ['Backend', 'Security'],
        dueDate: twoDaysAgo,
        order: 0,
      },
      {
        projectId: project._id,
        title: 'Calibrate LiDAR obstacle avoidance node',
        description: 'Tune safe stopping distance in Gazebo simulation before field test.',
        assigneeIds: [member._id],
        priority: 'high',
        status: 'in_progress',
        labels: ['Robotics', 'Urgent'],
        dueDate: twoDaysAgo, // Intentionally overdue for dashboard alerts
        order: 0,
      },
      {
        projectId: project._id,
        title: 'Build real-time Kanban Socket.IO sync',
        description: 'Emit task:moved events to project rooms on card drag-and-drop.',
        assigneeIds: [manager._id, member._id],
        priority: 'medium',
        status: 'review',
        labels: ['Full-Stack', 'WebSockets'],
        dueDate: inThreeDays,
        order: 0,
      },
      {
        projectId: project._id,
        title: 'Prepare final viva architecture slides',
        description: 'Include ER diagram, REST API table, and live demo checklist.',
        assigneeIds: [manager._id],
        priority: 'low',
        status: 'todo',
        labels: ['Documentation'],
        dueDate: inSevenDays,
        order: 0,
      },
    ]);

    // 5. Add Sample Comment, Milestones & Activity Logs
    await Comment.create({
      taskId: tasks[1]._id,
      userId: manager._id,
      body: 'Updated the sensor threshold config—please test this build today.',
      attachments: [{ label: 'Config Spec', url: 'https://github.com' }],
    });

    await Milestone.create([
      {
        projectId: project._id,
        title: 'Alpha Backend & Auth Complete',
        dueDate: twoDaysAgo,
        isCompleted: true,
      },
      {
        projectId: project._id,
        title: 'Live Kanban & AI Sprint Demo',
        dueDate: inSevenDays,
        isCompleted: false,
      },
    ]);

    await Activity.create([
      {
        projectId: project._id,
        actorId: owner._id,
        action: `created project "${project.name}"`,
        entityId: project._id,
      },
      {
        projectId: project._id,
        actorId: owner._id,
        action: `moved "${tasks[0].title}" from Review to Done`,
        entityId: tasks[0]._id,
      },
      {
        projectId: project._id,
        actorId: manager._id,
        action: `commented on "${tasks[1].title}"`,
        entityId: tasks[1]._id,
      },
    ]);

    console.log('\nDatabase Seeded Successfully!');
    console.log('-----------------------------------------');
    console.log('Workspace Invite Code : LIV2026');
    console.log('Owner Login   : owner@livflow.com   | password123');
    console.log('Manager Login : manager@livflow.com | password123');
    console.log('Member Login  : member@livflow.com  | password123');
    console.log('-----------------------------------------\n');

    process.exit(0);
  } catch (error) {
    console.error(`Seeding Error: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();