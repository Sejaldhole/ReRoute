import api from './api';

export const activityService = {
  async getMyActivity() {
    const response = await api.get('/activity/mine');
    return response.data;
  },
};
