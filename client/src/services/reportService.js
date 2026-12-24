import api from './api';

export const reportService = {
  async createReport({ targetType, targetId, reason, description }) {
    const response = await api.post('/reports', {
      targetType,
      targetId,
      reason,
      description,
    });
    return response.data;
  },

  async getMyReports() {
    const response = await api.get('/reports/mine');
    return response.data;
  },
};
