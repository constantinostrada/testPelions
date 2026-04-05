/**
 * Employee Dashboard Component
 * Renders employee cards and manages the performance review workflow
 */

const STORAGE_KEY = 'performance_reviews';
const RECENT_REVIEW_DAYS = 90; // A review within 90 days is considered "recent"

// Sample employee data
const EMPLOYEES = [
  {
    id: 'emp-001',
    name: 'Alice Johnson',
    role: 'Senior Frontend Developer',
    department: 'Engineering',
    avatar: 'AJ',
    joinDate: '2021-03-15',
  },
  {
    id: 'emp-002',
    name: 'Bob Martinez',
    role: 'Product Manager',
    department: 'Product',
    avatar: 'BM',
    joinDate: '2020-07-01',
  },
  {
    id: 'emp-003',
    name: 'Carol Lee',
    role: 'UX Designer',
    department: 'Design',
    avatar: 'CL',
    joinDate: '2022-01-10',
  },
  {
    id: 'emp-004',
    name: 'David Kim',
    role: 'Backend Engineer',
    department: 'Engineering',
    avatar: 'DK',
    joinDate: '2021-09-20',
  },
  {
    id: 'emp-005',
    name: 'Eva Patel',
    role: 'Data Analyst',
    department: 'Analytics',
    avatar: 'EP',
    joinDate: '2023-02-14',
  },
  {
    id: 'emp-006',
    name: 'Frank Wong',
    role: 'DevOps Engineer',
    department: 'Infrastructure',
    avatar: 'FW',
    joinDate: '2020-11-05',
  },
];

export class EmployeeDashboard {
  constructor() {
    this.employees = EMPLOYEES;
    this.currentEmployeeId = null;
    this.selectedRating = 0;

    // DOM element references (set in init)
    this.employeeGrid = null;
    this.reviewModalOverlay = null;
    this.reviewModal = null;
    this.historyModalOverlay = null;
    this.reviewForm = null;
    this.starButtons = null;
    this.ratingInput = null;
    this.feedbackInput = null;
    this.goalsInput = null;
  }

  /**
   * Initialize the dashboard
   */
  init() {
    this.employeeGrid = document.getElementById('employee-grid');
    if (!this.employeeGrid) return;

    this.reviewModalOverlay = document.getElementById('review-modal-overlay');
    this.reviewModal = document.getElementById('review-modal');
    this.historyModalOverlay = document.getElementById('history-modal-overlay');
    this.reviewForm = document.getElementById('review-form');
    this.starButtons = document.querySelectorAll('.star');
    this.ratingInput = document.getElementById('rating-value');
    this.feedbackInput = document.getElementById('review-feedback');
    this.goalsInput = document.getElementById('review-goals');

    this.renderEmployeeCards();
    this.bindModalEvents();
  }

  // ─── Storage ──────────────────────────────────────────────────────────────

  /**
   * Load all reviews from localStorage
   * @returns {Object} Reviews keyed by employeeId
   */
  loadReviews() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  /**
   * Save all reviews to localStorage
   * @param {Object} reviews
   */
  saveReviews(reviews) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch (e) {
      console.error('Failed to save reviews:', e);
    }
  }

  /**
   * Get reviews for a specific employee
   * @param {string} employeeId
   * @returns {Array}
   */
  getEmployeeReviews(employeeId) {
    const reviews = this.loadReviews();
    return reviews[employeeId] || [];
  }

  /**
   * Save a new review for an employee
   * @param {string} employeeId
   * @param {Object} reviewData
   */
  saveReview(employeeId, reviewData) {
    const reviews = this.loadReviews();
    if (!reviews[employeeId]) reviews[employeeId] = [];
    reviews[employeeId].unshift({
      ...reviewData,
      id: `review-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      status: 'pending', // pending | approved
    });
    this.saveReviews(reviews);
  }

  // ─── Badge Logic ──────────────────────────────────────────────────────────

  /**
   * Determine badge info for an employee based on their review history.
   * @param {string} employeeId
   * @returns {{ show: boolean, label: string, type: string }}
   */
  getBadgeInfo(employeeId) {
    const reviews = this.getEmployeeReviews(employeeId);
    if (reviews.length === 0) return { show: false };

    const latest = reviews[0];
    const daysSince = (Date.now() - new Date(latest.submittedAt).getTime()) / (1000 * 60 * 60 * 24);

    if (latest.status === 'pending') {
      return { show: true, label: 'Pending Approval', type: 'warning' };
    }
    if (daysSince <= RECENT_REVIEW_DAYS) {
      return { show: true, label: 'Recently Reviewed', type: 'success' };
    }
    return { show: false };
  }

  // ─── Rendering ────────────────────────────────────────────────────────────

  /**
   * Render all employee cards into the grid
   */
  renderEmployeeCards() {
    this.employeeGrid.innerHTML = this.employees
      .map(emp => this.buildEmployeeCardHTML(emp))
      .join('');

    // Bind card-level events
    this.employees.forEach(emp => {
      const writeBtn = document.getElementById(`write-review-${emp.id}`);
      const historyBtn = document.getElementById(`view-history-${emp.id}`);

      if (writeBtn) writeBtn.addEventListener('click', () => this.openReviewModal(emp.id));
      if (historyBtn) historyBtn.addEventListener('click', () => this.openHistoryModal(emp.id));
    });
  }

  /**
   * Build HTML string for a single employee card
   * @param {Object} employee
   * @returns {string}
   */
  buildEmployeeCardHTML(employee) {
    const badge = this.getBadgeInfo(employee.id);
    const reviews = this.getEmployeeReviews(employee.id);
    const reviewCount = reviews.length;
    const latestRating = reviews[0] ? reviews[0].rating : null;

    const badgeHTML = badge.show
      ? `<span class="employee-badge employee-badge--${badge.type}">${badge.label}</span>`
      : '';

    const ratingHTML = latestRating
      ? `<div class="employee-card__rating">${this.buildStarDisplay(latestRating)} <span class="rating-label">${latestRating}/5</span></div>`
      : `<div class="employee-card__rating rating-label--muted">No reviews yet</div>`;

    return `
      <div class="employee-card" id="card-${employee.id}">
        <div class="employee-card__header">
          <div class="employee-avatar">${employee.avatar}</div>
          <div class="employee-card__info">
            <h3 class="employee-card__name">${employee.name}</h3>
            <p class="employee-card__role">${employee.role}</p>
            <p class="employee-card__dept">${employee.department}</p>
          </div>
          ${badgeHTML}
        </div>
        <div class="employee-card__stats">
          ${ratingHTML}
          <span class="review-count">${reviewCount} review${reviewCount !== 1 ? 's' : ''}</span>
        </div>
        <div class="employee-card__actions">
          <button
            class="btn btn--primary btn--small"
            id="write-review-${employee.id}"
            aria-label="Write review for ${employee.name}"
          >&#9998; Write Review</button>
          <button
            class="btn btn--secondary btn--small"
            id="view-history-${employee.id}"
            aria-label="View performance history for ${employee.name}"
            ${reviewCount === 0 ? 'disabled' : ''}
          >&#128196; History (${reviewCount})</button>
        </div>
      </div>
    `;
  }

  /**
   * Build star display HTML (read-only)
   * @param {number} rating
   * @returns {string}
   */
  buildStarDisplay(rating) {
    return Array.from({ length: 5 }, (_, i) =>
      `<span class="star-display ${i < rating ? 'star-display--filled' : ''}">&#9733;</span>`
    ).join('');
  }

  /**
   * Refresh a single employee card in the DOM
   * @param {string} employeeId
   */
  refreshEmployeeCard(employeeId) {
    const card = document.getElementById(`card-${employeeId}`);
    const employee = this.employees.find(e => e.id === employeeId);
    if (!card || !employee) return;

    const newCardHTML = this.buildEmployeeCardHTML(employee);
    const temp = document.createElement('div');
    temp.innerHTML = newCardHTML;
    const newCard = temp.firstElementChild;
    card.replaceWith(newCard);

    // Re-bind events for this card
    const writeBtn = document.getElementById(`write-review-${employee.id}`);
    const historyBtn = document.getElementById(`view-history-${employee.id}`);
    if (writeBtn) writeBtn.addEventListener('click', () => this.openReviewModal(employee.id));
    if (historyBtn) historyBtn.addEventListener('click', () => this.openHistoryModal(employee.id));
  }

  // ─── Review Modal ─────────────────────────────────────────────────────────

  /**
   * Open the review modal for an employee
   * @param {string} employeeId
   */
  openReviewModal(employeeId) {
    this.currentEmployeeId = employeeId;
    const employee = this.employees.find(e => e.id === employeeId);
    if (!employee) return;

    // Reset form
    this.resetReviewForm();

    // Set employee info
    document.getElementById('modal-employee-name').textContent = `Reviewing: ${employee.name} — ${employee.role}`;
    document.getElementById('review-employee-id').value = employeeId;

    // Show form body, hide confirm body
    document.getElementById('modal-form-body').classList.remove('hidden');
    document.getElementById('modal-confirm-body').classList.add('hidden');

    // Open modal
    this.reviewModalOverlay.setAttribute('aria-hidden', 'false');
    this.reviewModalOverlay.classList.add('modal-overlay--active');
    document.body.classList.add('modal-open');

    // Focus first interactive element
    setTimeout(() => {
      const firstStar = this.reviewModal.querySelector('.star');
      if (firstStar) firstStar.focus();
    }, 50);
  }

  /**
   * Close the review modal
   */
  closeReviewModal() {
    this.reviewModalOverlay.setAttribute('aria-hidden', 'true');
    this.reviewModalOverlay.classList.remove('modal-overlay--active');
    document.body.classList.remove('modal-open');
    this.currentEmployeeId = null;
    this.resetReviewForm();
  }

  /**
   * Reset the review form to its initial state
   */
  resetReviewForm() {
    if (this.reviewForm) this.reviewForm.reset();
    this.selectedRating = 0;
    this.updateStarUI(0);
    if (this.ratingInput) this.ratingInput.value = '';
    this.clearReviewErrors();
  }

  // ─── History Modal ────────────────────────────────────────────────────────

  /**
   * Open the performance history modal for an employee
   * @param {string} employeeId
   */
  openHistoryModal(employeeId) {
    const employee = this.employees.find(e => e.id === employeeId);
    if (!employee) return;

    document.getElementById('history-modal-title').textContent = `Performance History — ${employee.name}`;
    document.getElementById('history-modal-body').innerHTML = this.buildHistoryHTML(employeeId);

    this.historyModalOverlay.setAttribute('aria-hidden', 'false');
    this.historyModalOverlay.classList.add('modal-overlay--active');
    document.body.classList.add('modal-open');
  }

  /**
   * Close the history modal
   */
  closeHistoryModal() {
    this.historyModalOverlay.setAttribute('aria-hidden', 'true');
    this.historyModalOverlay.classList.remove('modal-overlay--active');
    document.body.classList.remove('modal-open');
  }

  /**
   * Build HTML for performance history list
   * @param {string} employeeId
   * @returns {string}
   */
  buildHistoryHTML(employeeId) {
    const reviews = this.getEmployeeReviews(employeeId);
    if (reviews.length === 0) {
      return '<p class="history-empty">No reviews found for this employee.</p>';
    }

    return `<ul class="review-history-list">${reviews.map(r => this.buildReviewHistoryItemHTML(r)).join('')}</ul>`;
  }

  /**
   * Build HTML for a single review history item
   * @param {Object} review
   * @returns {string}
   */
  buildReviewHistoryItemHTML(review) {
    const date = new Date(review.submittedAt).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
    const statusClass = review.status === 'pending' ? 'status--pending' : 'status--approved';
    const statusLabel = review.status === 'pending' ? 'Pending Approval' : 'Approved';

    return `
      <li class="review-history-item">
        <div class="review-history-item__header">
          <div>
            <span class="review-date">${date}</span>
            <span class="review-status ${statusClass}">${statusLabel}</span>
          </div>
          <div class="review-history-stars">${this.buildStarDisplay(review.rating)} <strong>${review.rating}/5</strong></div>
        </div>
        <div class="review-history-item__body">
          <div class="review-section">
            <h4 class="review-section-title">Qualitative Feedback</h4>
            <p class="review-section-content">${this.escapeHTML(review.feedback)}</p>
          </div>
          <div class="review-section">
            <h4 class="review-section-title">Goals for Next Period</h4>
            <p class="review-section-content">${this.escapeHTML(review.goals)}</p>
          </div>
        </div>
      </li>
    `;
  }

  // ─── Star Rating ──────────────────────────────────────────────────────────

  /**
   * Update star button visual states
   * @param {number} rating - 0–5
   */
  updateStarUI(rating) {
    this.starButtons.forEach(btn => {
      const val = parseInt(btn.dataset.value, 10);
      btn.classList.toggle('star--filled', val <= rating);
      btn.setAttribute('aria-pressed', val <= rating ? 'true' : 'false');
    });
  }

  /**
   * Bind star rating hover and click events
   */
  bindStarEvents() {
    this.starButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const val = parseInt(btn.dataset.value, 10);
        this.selectedRating = val;
        this.ratingInput.value = val;
        this.updateStarUI(val);
        this.clearFieldError('rating-error');
      });

      btn.addEventListener('mouseenter', () => {
        this.updateStarUI(parseInt(btn.dataset.value, 10));
      });

      btn.addEventListener('mouseleave', () => {
        this.updateStarUI(this.selectedRating);
      });

      // Keyboard support
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          btn.click();
        }
      });
    });
  }

  // ─── Form Validation ──────────────────────────────────────────────────────

  /**
   * Validate review form fields
   * @returns {boolean}
   */
  validateReviewForm() {
    let isValid = true;

    // Rating
    if (!this.selectedRating || this.selectedRating < 1 || this.selectedRating > 5) {
      this.showFieldError('rating-error');
      isValid = false;
    } else {
      this.clearFieldError('rating-error');
    }

    // Feedback
    const feedback = this.feedbackInput.value.trim();
    if (feedback.length < 20) {
      this.showFieldError('feedback-error');
      this.feedbackInput.classList.add('form-textarea--error');
      isValid = false;
    } else {
      this.clearFieldError('feedback-error');
      this.feedbackInput.classList.remove('form-textarea--error');
    }

    // Goals
    const goals = this.goalsInput.value.trim();
    if (goals.length < 10) {
      this.showFieldError('goals-error');
      this.goalsInput.classList.add('form-textarea--error');
      isValid = false;
    } else {
      this.clearFieldError('goals-error');
      this.goalsInput.classList.remove('form-textarea--error');
    }

    return isValid;
  }

  /**
   * Show a field error element
   * @param {string} errorId
   */
  showFieldError(errorId) {
    const el = document.getElementById(errorId);
    if (el) el.classList.remove('hidden');
  }

  /**
   * Hide a field error element
   * @param {string} errorId
   */
  clearFieldError(errorId) {
    const el = document.getElementById(errorId);
    if (el) el.classList.add('hidden');
  }

  /**
   * Clear all review form errors
   */
  clearReviewErrors() {
    ['rating-error', 'feedback-error', 'goals-error'].forEach(id => this.clearFieldError(id));
    if (this.feedbackInput) this.feedbackInput.classList.remove('form-textarea--error');
    if (this.goalsInput) this.goalsInput.classList.remove('form-textarea--error');
  }

  // ─── Form Submission ──────────────────────────────────────────────────────

  /**
   * Handle review form submission
   * @param {Event} e
   */
  handleReviewSubmit(e) {
    e.preventDefault();

    if (!this.validateReviewForm()) return;

    const reviewData = {
      rating: this.selectedRating,
      feedback: this.feedbackInput.value.trim(),
      goals: this.goalsInput.value.trim(),
    };

    const employeeId = this.currentEmployeeId;

    // Simulate brief loading state
    const submitBtn = document.getElementById('submit-review');
    submitBtn.textContent = 'Saving...';
    submitBtn.disabled = true;

    setTimeout(() => {
      this.saveReview(employeeId, reviewData);

      // Show confirmation state
      document.getElementById('modal-form-body').classList.add('hidden');
      document.getElementById('modal-confirm-body').classList.remove('hidden');

      // Refresh the employee card with badge/rating update
      this.refreshEmployeeCard(employeeId);

      submitBtn.textContent = 'Submit Review';
      submitBtn.disabled = false;
    }, 800);
  }

  // ─── Event Binding ────────────────────────────────────────────────────────

  /**
   * Bind all modal-level events
   */
  bindModalEvents() {
    // Star rating
    this.bindStarEvents();

    // Review form submit
    if (this.reviewForm) {
      this.reviewForm.addEventListener('submit', this.handleReviewSubmit.bind(this));
    }

    // Real-time validation clear on input
    if (this.feedbackInput) {
      this.feedbackInput.addEventListener('input', () => {
        if (this.feedbackInput.value.trim().length >= 20) {
          this.clearFieldError('feedback-error');
          this.feedbackInput.classList.remove('form-textarea--error');
        }
      });
    }
    if (this.goalsInput) {
      this.goalsInput.addEventListener('input', () => {
        if (this.goalsInput.value.trim().length >= 10) {
          this.clearFieldError('goals-error');
          this.goalsInput.classList.remove('form-textarea--error');
        }
      });
    }

    // Close review modal
    const modalClose = document.getElementById('modal-close');
    const cancelReview = document.getElementById('cancel-review');
    const confirmClose = document.getElementById('confirm-close');

    if (modalClose) modalClose.addEventListener('click', () => this.closeReviewModal());
    if (cancelReview) cancelReview.addEventListener('click', () => this.closeReviewModal());
    if (confirmClose) confirmClose.addEventListener('click', () => this.closeReviewModal());

    // Close on overlay click
    if (this.reviewModalOverlay) {
      this.reviewModalOverlay.addEventListener('click', (e) => {
        if (e.target === this.reviewModalOverlay) this.closeReviewModal();
      });
    }

    // History modal close
    const historyClose = document.getElementById('history-modal-close');
    if (historyClose) historyClose.addEventListener('click', () => this.closeHistoryModal());
    if (this.historyModalOverlay) {
      this.historyModalOverlay.addEventListener('click', (e) => {
        if (e.target === this.historyModalOverlay) this.closeHistoryModal();
      });
    }

    // Escape key closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.reviewModalOverlay && this.reviewModalOverlay.classList.contains('modal-overlay--active')) {
          this.closeReviewModal();
        }
        if (this.historyModalOverlay && this.historyModalOverlay.classList.contains('modal-overlay--active')) {
          this.closeHistoryModal();
        }
      }
    });
  }

  // ─── Utilities ────────────────────────────────────────────────────────────

  /**
   * Escape HTML special characters to prevent XSS
   * @param {string} str
   * @returns {string}
   */
  escapeHTML(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }
}
