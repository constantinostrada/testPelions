import { storage } from '../utils/storage.js';

const STORAGE_KEY = 'performanceReviews.v1';

function uid() {
  // Good enough for demo/local-only
  return `r-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Review shape:
 * {
 *   id, employeeId, rating, feedback, goals,
 *   status: 'pending_manager_approval'|'approved',
 *   createdAt, updatedAt, approvedAt?
 * }
 */
export const performanceReviewStore = {
  getAll() {
    return storage.getJSON(STORAGE_KEY, []);
  },

  saveAll(reviews) {
    storage.setJSON(STORAGE_KEY, Array.isArray(reviews) ? reviews : []);
  },

  getReviewsByEmployeeId(employeeId) {
    const all = this.getAll();
    return all.filter((r) => r.employeeId === employeeId);
  },

  addReview({ employeeId, rating, feedback, goals, status = 'pending_manager_approval' }) {
    const now = new Date().toISOString();
    const review = {
      id: uid(),
      employeeId,
      rating,
      feedback,
      goals,
      status,
      createdAt: now,
      updatedAt: now,
    };

    const all = this.getAll();
    all.push(review);
    this.saveAll(all);
    return review;
  },

  approveReview(reviewId) {
    const all = this.getAll();
    const idx = all.findIndex((r) => r.id === reviewId);
    if (idx === -1) return null;

    const now = new Date().toISOString();
    const updated = {
      ...all[idx],
      status: 'approved',
      updatedAt: now,
      approvedAt: now,
    };

    all[idx] = updated;
    this.saveAll(all);
    return updated;
  },
};
