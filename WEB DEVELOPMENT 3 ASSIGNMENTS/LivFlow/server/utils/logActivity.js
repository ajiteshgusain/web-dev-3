import Activity from '../models/Activity.js';

const logActivity = async ({ projectId, actorId, action, entityId = null }) => {
  try {
    await Activity.create({
      projectId,
      actorId,
      action,
      entityId,
    });
  } catch (error) {
    console.error('Activity Log Error:', error.message);
  }
};

export default logActivity;