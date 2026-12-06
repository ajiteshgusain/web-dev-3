import api from './api';

export const getProjectTasks = async (projectId, filters = {}) => {
  const { data } = await api.get(`/tasks/project/${projectId}`, {
    params: filters,
  });
  return data;
};

export const getMyWorkspaceTasks = async (workspaceId) => {
  const { data } = await api.get(`/tasks/my-tasks/${workspaceId}`);
  return data;
};

export const createTask = async (taskData) => {
  const { data } = await api.post('/tasks', taskData);
  return data;
};

export const updateTask = async (taskId, taskData) => {
  const { data } = await api.put(`/tasks/${taskId}`, taskData);
  return data;
};

export const moveTask = async (taskId, moveData) => {
  const { data } = await api.patch(`/tasks/${taskId}/move`, moveData);
  return data;
};

export const deleteTask = async (taskId) => {
  const { data } = await api.delete(`/tasks/${taskId}`);
  return data;
};

// Task Comments & Attachments
export const getTaskComments = async (taskId) => {
  const { data } = await api.get(`/comments/task/${taskId}`);
  return data;
};

export const addTaskComment = async (taskId, commentData) => {
  const { data } = await api.post(`/comments/task/${taskId}`, commentData);
  return data;
};

export const deleteTaskComment = async (commentId) => {
  const { data } = await api.delete(`/comments/${commentId}`);
  return data;
};