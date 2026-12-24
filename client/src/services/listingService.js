import api from './api';

export const LISTING_CATEGORIES = [
  'Wood',
  'Metal',
  'Plastic',
  'Paper and Cardboard',
  'Fabric and Textile',
  'Glass',
  'Electronics',
  'Construction Materials',
  'Other',
];

export const LISTING_CONDITIONS = [
  { value: 'unused-surplus', label: 'Unused Surplus' },
  { value: 'clean-offcuts', label: 'Clean Offcuts' },
  { value: 'gently-used', label: 'Gently Used / Reusable' },
  { value: 'salvaged', label: 'Salvaged / Reclaimed' },
];

export const LISTING_UNITS = [
  'kg',
  'pieces',
  'liters',
  'meters',
  'sheets',
  'rolls',
  'boxes',
  'pallets',
];

export const listingService = {
  async getListings(params = {}) {
    const response = await api.get('/listings', { params });
    return response.data;
  },

  async getMyListings(params = {}) {
    const response = await api.get('/listings/mine', { params });
    return response.data;
  },

  async getListingById(id) {
    const response = await api.get(`/listings/${id}`);
    return response.data;
  },

  async createListing(payload) {
    const response = await api.post('/listings', payload);
    return response.data;
  },

  async updateListing(id, payload) {
    const response = await api.put(`/listings/${id}`, payload);
    return response.data;
  },

  async deleteListing(id) {
    const response = await api.delete(`/listings/${id}`);
    return response.data;
  },
};
