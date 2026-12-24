import api from './api';

export const REQUEST_STATUS_META = {
  pending: { label: 'Pending', variant: 'amber' },
  accepted: { label: 'Accepted', variant: 'sky' },
  rejected: { label: 'Rejected', variant: 'neutral' },
  cancelled: { label: 'Cancelled', variant: 'neutral' },
  completed: { label: 'Completed', variant: 'emerald' },
};

export const requestService = {
  async createRequest({ listingId, requestedQuantity, message }) {
    const response = await api.post('/requests', {
      listingId,
      requestedQuantity,
      message,
    });
    return response.data;
  },

  async getSentRequests(status = 'all') {
    const params = status && status !== 'all' ? { status } : {};
    const response = await api.get('/requests/sent', { params });
    return response.data;
  },

  async getReceivedRequests(status = 'all') {
    const params = status && status !== 'all' ? { status } : {};
    const response = await api.get('/requests/received', { params });
    return response.data;
  },

  async getRequestById(id) {
    const response = await api.get(`/requests/${id}`);
    return response.data;
  },

  async acceptRequest(id) {
    const response = await api.patch(`/requests/${id}/accept`);
    return response.data;
  },

  async rejectRequest(id) {
    const response = await api.patch(`/requests/${id}/reject`);
    return response.data;
  },

  async cancelRequest(id) {
    const response = await api.patch(`/requests/${id}/cancel`);
    return response.data;
  },

  async completeRequest(id) {
    const response = await api.patch(`/requests/${id}/complete`);
    return response.data;
  },
};
