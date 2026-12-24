import api from './api';

export const adminService = {
  async getDashboard() {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  async getUsers(params = {}) {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  async updateUserStatus(userId, status) {
    const response = await api.patch(`/admin/users/${userId}/status`, {
      status,
    });
    return response.data;
  },

  async getListings(params = {}) {
    const response = await api.get('/admin/listings', { params });
    return response.data;
  },

  async removeListing(listingId) {
    const response = await api.patch(`/admin/listings/${listingId}/remove`);
    return response.data;
  },

  async restoreListing(listingId) {
    const response = await api.patch(`/admin/listings/${listingId}/restore`);
    return response.data;
  },

  async getRequests(params = {}) {
    const response = await api.get('/admin/requests', { params });
    return response.data;
  },

  async getReports(params = {}) {
    const response = await api.get('/admin/reports', { params });
    return response.data;
  },

  async reviewReport(reportId, payload) {
    const response = await api.patch(`/admin/reports/${reportId}`, payload);
    return response.data;
  },
};
