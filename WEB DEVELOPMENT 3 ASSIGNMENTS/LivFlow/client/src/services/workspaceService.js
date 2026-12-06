import api from './api';

export const createWorkspace = async (workspaceData) => {
  const { data } = await api.post('/workspaces', workspaceData);
  return data;
};

export const getMyWorkspaces = async () => {
  const { data } = await api.get('/workspaces');
  return data;
};

export const joinWorkspace = async (inviteCode) => {
  const { data } = await api.post('/workspaces/join', { inviteCode });
  return data;
};

export const getWorkspaceMembers = async (workspaceId) => {
  const { data } = await api.get(`/workspaces/${workspaceId}/members`);
  return data;
};

export const updateMemberRole = async (workspaceId, memberId, role) => {
  const { data } = await api.patch(`/workspaces/${workspaceId}/members/${memberId}/role`, {
    role,
  });
  return data;
};

export const removeWorkspaceMember = async (workspaceId, memberId) => {
  const { data } = await api.delete(`/workspaces/${workspaceId}/members/${memberId}`);
  return data;
};