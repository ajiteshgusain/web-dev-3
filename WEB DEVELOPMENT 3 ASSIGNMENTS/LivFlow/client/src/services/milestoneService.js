import api from './api';

export const getProjectMilestones = async (projectId) => {
  const { data } = await api.get(`/milestones/project/${projectId}`);
  return data;
};

export const createMilestone = async (milestoneData) => {
  const { data } = await api.post('/milestones', milestoneData);
  return data;
};

export const toggleMilestoneComplete = async (milestoneId) => {
  const { data } = await api.patch(`/milestones/${milestoneId}/toggle`);
  return data;
};

export const deleteMilestone = async (milestoneId) => {
  const { data } = await api.delete(`/milestones/${milestoneId}`);
  return data;
};