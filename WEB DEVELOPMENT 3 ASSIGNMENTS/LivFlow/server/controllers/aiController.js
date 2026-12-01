import { GoogleGenAI } from '@google/genai';
import Task from '../models/Task.js';
import Activity from '../models/Activity.js';

// @desc    Generate AI Sprint Summary from project tasks & recent activity logs
// @route   POST /api/projects/:projectId/ai-summary
// @access  Private (All Workspace Members)
export const generateSprintSummary = async (req, res, next) => {
  try {
    const project = req.project;
    const tasks = await Task.find({ projectId: project._id }).populate('assigneeIds', 'name');
    const activities = await Activity.find({ projectId: project._id })
      .populate('actorId', 'name')
      .sort({ timestamp: -1 })
      .limit(15);

    const now = new Date();
    const doneTasks = tasks.filter((t) => t.status === 'done');
    const inProgressTasks = tasks.filter((t) => t.status === 'in_progress' || t.status === 'review');
    const overdueTasks = tasks.filter(
      (t) => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < now
    );

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      const fallbackSummary = [
        `### Sprint Snapshot: ${project.name}`,
        `- **Completed (${doneTasks.length}/${tasks.length}):** ${
          doneTasks.map((t) => t.title).join(', ') || 'None yet'
        }`,
        `- **Active Work (${inProgressTasks.length}):** ${
          inProgressTasks.map((t) => t.title).join(', ') || 'No tasks currently in progress'
        }`,
        `- **Overdue Alerts (${overdueTasks.length}):** ${
          overdueTasks.map((t) => t.title).join(', ') || 'All tasks are on schedule'
        }`,
      ].join('\n');

      return res.status(200).json({ summary: fallbackSummary, source: 'local-fallback' });
    }

    const ai = new GoogleGenAI({ apiKey });

    const taskDigest = tasks
      .map(
        (t) =>
          `- [${t.status.toUpperCase()}] "${t.title}" (Priority: ${t.priority}, Assignees: ${
            t.assigneeIds.map((u) => u.name).join(', ') || 'Unassigned'
          }, Due: ${t.dueDate ? new Date(t.dueDate).toDateString() : 'No due date'})`
      )
      .join('\n');

    const activityDigest = activities
      .map((a) => `- ${a.actorId?.name || 'Member'} ${a.action}`)
      .join('\n');

    const prompt = `You are a concise Agile Project Assistant for "${project.name}".
Analyze the current Kanban tasks and recent activity logs below, and write a clean, structured sprint status report with 3 short sections:
1. **Completed Highlights**
2. **In-Progress Focus**
3. **Blockers & Overdue Risks** (suggest 1 quick next action)

Tasks:
${taskDigest || 'No tasks created yet.'}

Recent Activity:
${activityDigest || 'No recent activity.'}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    res.status(200).json({
      summary: response.text,
      source: 'gemini-ai',
    });
  } catch (error) {
    next(error);
  }
};