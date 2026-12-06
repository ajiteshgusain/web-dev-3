import api from './api';

export const createProject = async (projectData) => {
  const { data } = await api.post('/projects', projectData);
  return data;
};

export const getWorkspaceProjects = async (workspaceId) => {
  const { data } = await api.get(`/projects/workspace/${workspaceId}`);
  return data;
};

export const getProjectById = async (projectId) => {
  const { data } = await api.get(`/projects/${projectId}`);
  return data;
};

export const updateProject = async (projectId, projectData) => {
  const { data } = await api.put(`/projects/${projectId}`, projectData);
  return data;
};

export const toggleArchiveProject = async (projectId) => {
  const { data } = await api.patch(`/projects/${projectId}/archive`);
  return data;
};

export const addProjectMember = async (projectId, userId) => {
  const { data } = await api.post(`/projects/${projectId}/members`, { userId });
  return data;
};

export const generateSprintSummary = async (projectId) => {
  const { data } = await api.post(`/projects/${projectId}/ai-summary`);
  return data;
};