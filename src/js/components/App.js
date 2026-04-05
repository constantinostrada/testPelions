/**
 * Main Application Class
 * Handles the overall application state and component initialization
 */
export class App {
  constructor() {
    this.components = new Map();
    this.state = {
      isLoaded: false,
      theme: 'light',
      selectedEmployeeId: null,
    };
    this.employees = [
      {
        id: 'emp-1',
        name: 'Ava Patel',
        role: 'Senior Product Designer',
        department: 'Design',
        summary: 'Leads customer-centric design initiatives across the platform.',
        reviews: [
          {
            id: 'rev-1',
            rating: 4,
            feedback: 'Ava consistently delivered thoughtful designs and partnered effectively with engineering on launch quality.',
            goals: 'Mentor two junior designers and formalize the accessibility review checklist for new features.',
            status: 'approved',
            submittedAt: '2024-05-12T10:00:00.000Z',
          },
        ],
      },
      {
        id: 'emp-2',
        name: 'Marcus Lee',
        role: 'Engineering Manager',
        department: 'Engineering',
        summary: 'Coordinates delivery planning and supports team growth across backend services.',
        reviews: [
          {
            id: 'rev-2',
            rating: 5,
            feedback: 'Marcus drove strong execution this cycle and improved cross-team planning during a complex migration.',
            goals: 'Build a quarterly hiring plan and delegate more roadmap ownership to senior engineers.',
            status: 'pending',
            submittedAt: new Date().toISOString(),
          },
        ],
      },
      {
        id: 'emp-3',
        name: 'Sofia Ramirez',
        role: 'Customer Success Lead',
        department: 'Customer Success',
        summary: 'Owns enterprise account health and escalations while coaching the support team.',
        reviews: [],
      },
    ];
  }

  /**
   * Initialize the application
   */
  init() {
    this.bindEvents();
    this.initializeComponents();
    this.setState({ isLoaded: true });

    console.log('App initialized with state:', this.state);
  }

  /**
   * Bind global event listeners
   */
  bindEvents() {
    // Handle CTA button click
    const ctaButton = document.getElementById('cta-button');
    if (ctaButton) {
      ctaButton.addEventListener('click', this.handleCtaClick.bind(this));
    }

    // Handle window resize
    window.addEventListener('resize', this.handleResize.bind(this));

    // Handle scroll events
    window.addEventListener('scroll', this.handleScroll.bind(this));
  }

  /**
   * Initialize application components
   */
  initializeComponents() {
    // Initialize navigation highlighting
    this.initNavigationHighlight();

    // Initialize feature cards animation
    this.initFeatureCardsAnimation();

    // Initialize employee review workflow
    this.initEmployeeDashboard();
  }

  /**
   * Handle CTA button click
   */
  handleCtaClick(event) {
    event.preventDefault();

    // Smooth scroll to features section
    const featuresSection = document.getElementById('about');
    if (featuresSection) {
      featuresSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }

    // Show success message
    this.showNotification('Welcome! Explore our features below.', 'success');
  }

  /**
   * Handle window resize
   */
  handleResize() {
    // Debounce resize events
    clearTimeout(this.resizeTimeout);
    this.resizeTimeout = setTimeout(() => {
      console.log('Window resized to:', window.innerWidth, 'x', window.innerHeight);
    }, 250);
  }

  /**
   * Handle scroll events
   */
  handleScroll() {
    // Throttle scroll events
    if (!this.scrollTicking) {
      requestAnimationFrame(() => {
        this.updateNavigationHighlight();
        this.scrollTicking = false;
      });
      this.scrollTicking = true;
    }
  }

  /**
   * Initialize navigation highlight functionality
   */
  initNavigationHighlight() {
    this.sections = document.querySelectorAll('section[id]');
    this.navLinks = document.querySelectorAll('.nav__link[href^="#"]');
  }

  /**
   * Update navigation highlight based on scroll position
   */
  updateNavigationHighlight() {
    if (!this.sections || !this.navLinks) return;

    const scrollPos = window.scrollY + 100;

    this.sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        // Remove active class from all nav links
        this.navLinks.forEach(link => link.classList.remove('active'));

        // Add active class to current nav link
        const activeLink = document.querySelector(`.nav__link[href="#${sectionId}"]`);
        if (activeLink) {
          activeLink.classList.add('active');
        }
      }
    });
  }

  /**
   * Initialize feature cards animation
   */
  initFeatureCardsAnimation() {
    const featureCards = document.querySelectorAll('.feature-card');

    // Add intersection observer for animations
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.style.animationDelay = `${entry.target.dataset.index * 150}ms`;
            entry.target.classList.add('animate-fade-in');
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    featureCards.forEach((card, index) => {
      card.dataset.index = index;
      observer.observe(card);
    });
  }

  /**
   * Initialize employee dashboard
   */
  initEmployeeDashboard() {
    this.employeeGrid = document.getElementById('employee-grid');
    this.reviewHistoryList = document.getElementById('review-history-list');
    this.reviewHistoryEmployee = document.getElementById('review-history-employee');
    this.reviewModal = document.getElementById('review-modal');
    this.reviewForm = document.getElementById('review-form');
    this.reviewModalSubtitle = document.getElementById('review-modal-subtitle');
    this.reviewEmployeeIdInput = document.getElementById('review-employee-id');
    this.reviewRatingInput = document.getElementById('review-rating-input');
    this.reviewSuccess = document.getElementById('review-form-success');
    this.starButtons = Array.from(document.querySelectorAll('.star-rating__star'));

    if (!this.employeeGrid || !this.reviewForm) {
      return;
    }

    this.renderEmployeeCards();
    this.attachDashboardEvents();

    if (this.employees.length > 0) {
      this.selectEmployee(this.employees[0].id);
    }
  }

  /**
   * Attach dashboard events
   */
  attachDashboardEvents() {
    this.employeeGrid.addEventListener('click', event => {
      const writeReviewButton = event.target.closest('[data-action="write-review"]');
      const historyButton = event.target.closest('[data-action="view-history"]');
      const employeeCard = event.target.closest('.employee-card');

      if (writeReviewButton) {
        this.openReviewModal(writeReviewButton.dataset.employeeId);
        return;
      }

      if (historyButton) {
        this.selectEmployee(historyButton.dataset.employeeId);
        return;
      }

      if (employeeCard && !event.target.closest('button')) {
        this.selectEmployee(employeeCard.dataset.employeeId);
      }
    });

    this.reviewForm.addEventListener('submit', this.handleReviewSubmit.bind(this));

    this.starButtons.forEach(button => {
      button.addEventListener('click', () => {
        this.setRating(Number(button.dataset.ratingValue));
      });
    });

    const closeButtons = document.querySelectorAll('[data-close-review-modal], #review-modal-close');
    closeButtons.forEach(button => {
      button.addEventListener('click', () => this.closeReviewModal());
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && this.reviewModal && !this.reviewModal.classList.contains('hidden')) {
        this.closeReviewModal();
      }
    });

    const feedbackField = this.reviewForm.querySelector('[name="feedback"]');
    const goalsField = this.reviewForm.querySelector('[name="goals"]');
    const statusField = this.reviewForm.querySelector('[name="status"]');

    [feedbackField, goalsField, statusField].forEach(field => {
      field.addEventListener('input', () => this.clearReviewFieldError(field));
      field.addEventListener('change', () => this.clearReviewFieldError(field));
    });
  }

  /**
   * Render employee cards
   */
  renderEmployeeCards() {
    this.employeeGrid.innerHTML = this.employees
      .map(employee => {
        const badge = this.getReviewBadge(employee);

        return `
          <article class="employee-card" data-employee-id="${employee.id}">
            <div class="employee-card__header">
              <div>
                <h3 class="employee-card__name">${employee.name}</h3>
                <p class="employee-card__role">${employee.role}</p>
                <p class="employee-card__meta">${employee.department}</p>
              </div>
              ${badge ? `<span class="review-badge review-badge--${badge.type}">${badge.label}</span>` : ''}
            </div>
            <p class="employee-card__summary">${employee.summary}</p>
            <div class="employee-card__actions">
              <button type="button" class="btn btn--primary btn--small employee-card__button" data-action="write-review" data-employee-id="${employee.id}">Write Review</button>
              <button type="button" class="btn btn--secondary btn--small employee-card__button" data-action="view-history" data-employee-id="${employee.id}">View History</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  /**
   * Get review badge for employee card
   */
  getReviewBadge(employee) {
    if (!employee.reviews.length) {
      return null;
    }

    const latestReview = employee.reviews[0];
    if (latestReview.status === 'pending') {
      return {
        type: 'pending',
        label: 'Pending review',
      };
    }

    const submittedAt = new Date(latestReview.submittedAt).getTime();
    const daysSinceReview = (Date.now() - submittedAt) / (1000 * 60 * 60 * 24);

    if (daysSinceReview <= 30) {
      return {
        type: 'recent',
        label: 'Recent review',
      };
    }

    return null;
  }

  /**
   * Select employee and render review history
   */
  selectEmployee(employeeId) {
    const employee = this.employees.find(item => item.id === employeeId);
    if (!employee) return;

    this.setState({ selectedEmployeeId: employeeId });
    this.renderReviewHistory(employee);
  }

  /**
   * Render review history list
   */
  renderReviewHistory(employee) {
    this.reviewHistoryEmployee.textContent = `${employee.name} • ${employee.role}`;

    if (!employee.reviews.length) {
      this.reviewHistoryList.innerHTML = '<div class="review-history__empty">No performance reviews submitted yet.</div>';
      return;
    }

    this.reviewHistoryList.innerHTML = employee.reviews
      .map(review => {
        const submittedDate = new Date(review.submittedAt).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });

        return `
          <article class="review-entry">
            <div class="review-entry__top">
              <div>
                <div class="review-entry__rating" aria-label="${review.rating} out of 5 stars">${this.renderStars(review.rating)}</div>
                <div class="review-entry__meta">Submitted ${submittedDate}</div>
              </div>
              <span class="review-entry__status review-entry__status--${review.status}">${review.status === 'pending' ? 'Pending approval' : 'Approved'}</span>
            </div>
            <p>
              <span class="review-entry__label">Feedback</span>
              ${review.feedback}
            </p>
            <p class="mb-0">
              <span class="review-entry__label">Goals for next period</span>
              ${review.goals}
            </p>
          </article>
        `;
      })
      .join('');
  }

  /**
   * Render rating stars
   */
  renderStars(rating) {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  }

  /**
   * Open review modal
   */
  openReviewModal(employeeId) {
    const employee = this.employees.find(item => item.id === employeeId);
    if (!employee || !this.reviewModal) return;

    this.reviewForm.reset();
    this.clearReviewValidationErrors();
    this.reviewSuccess.classList.add('hidden');
    this.reviewEmployeeIdInput.value = employeeId;
    this.reviewModalSubtitle.textContent = `Create a performance review for ${employee.name}, ${employee.role}.`;
    this.setRating(0);

    this.reviewModal.classList.remove('hidden');
    this.reviewModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('body--modal-open');

    const feedbackField = this.reviewForm.querySelector('[name="feedback"]');
    if (feedbackField) {
      feedbackField.focus();
    }
  }

  /**
   * Close review modal
   */
  closeReviewModal() {
    if (!this.reviewModal) return;

    this.reviewModal.classList.add('hidden');
    this.reviewModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('body--modal-open');
  }

  /**
   * Set star rating value
   */
  setRating(rating) {
    this.reviewRatingInput.value = rating ? String(rating) : '';

    this.starButtons.forEach(button => {
      const buttonRating = Number(button.dataset.ratingValue);
      const isActive = rating >= buttonRating;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-checked', isActive ? 'true' : 'false');
    });

    if (rating) {
      this.clearReviewFieldError(this.reviewRatingInput);
    }
  }

  /**
   * Handle review submit
   */
  handleReviewSubmit(event) {
    event.preventDefault();

    const formData = new FormData(this.reviewForm);
    const data = Object.fromEntries(formData.entries());
    const validation = this.validateReviewForm(data);

    if (!validation.isValid) {
      this.showReviewValidationErrors(validation.errors);
      return;
    }

    this.clearReviewValidationErrors();

    const employee = this.employees.find(item => item.id === data.employeeId);
    if (!employee) {
      return;
    }

    const newReview = {
      id: `rev-${Date.now()}`,
      rating: Number(data.rating),
      feedback: data.feedback.trim(),
      goals: data.goals.trim(),
      status: data.status,
      submittedAt: new Date().toISOString(),
    };

    employee.reviews.unshift(newReview);
    this.renderEmployeeCards();
    this.selectEmployee(employee.id);
    this.reviewSuccess.classList.remove('hidden');
    this.showNotification(`Review submitted for ${employee.name}.`, 'success');

    setTimeout(() => {
      this.closeReviewModal();
    }, 1200);
  }

  /**
   * Validate review form
   */
  validateReviewForm(data) {
    const errors = {};

    if (!data.rating || Number(data.rating) < 1 || Number(data.rating) > 5) {
      errors.rating = 'Please select an overall rating.';
    }

    if (!data.feedback || data.feedback.trim().length < 10) {
      errors.feedback = 'Feedback is required and must be at least 10 characters.';
    }

    if (!data.goals || data.goals.trim().length < 10) {
      errors.goals = 'Goals are required and must be at least 10 characters.';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Show review validation errors
   */
  showReviewValidationErrors(errors) {
    Object.entries(errors).forEach(([fieldName, message]) => {
      const field = this.reviewForm.querySelector(`[name="${fieldName}"]`);
      if (!field) return;

      this.showReviewFieldError(field, message);
    });
  }

  /**
   * Show review field error
   */
  showReviewFieldError(field, message) {
    const formGroup = field.closest('.form-group');
    if (!formGroup) return;

    field.classList.add(field.tagName === 'TEXTAREA' ? 'form-textarea--error' : 'form-input--error');

    const existingError = formGroup.querySelector('.form-error');
    if (existingError) {
      existingError.remove();
    }

    const errorElement = document.createElement('div');
    errorElement.className = 'form-error';
    errorElement.textContent = message;
    formGroup.appendChild(errorElement);
  }

  /**
   * Clear review field error
   */
  clearReviewFieldError(field) {
    if (!field) return;

    const formGroup = field.closest('.form-group');
    if (!formGroup) return;

    field.classList.remove('form-input--error', 'form-textarea--error');

    const errorElement = formGroup.querySelector('.form-error');
    if (errorElement) {
      errorElement.remove();
    }
  }

  /**
   * Clear all review form validation errors
   */
  clearReviewValidationErrors() {
    const errorFields = this.reviewForm.querySelectorAll('.form-input--error, .form-textarea--error');
    const errorMessages = this.reviewForm.querySelectorAll('.form-error');

    errorFields.forEach(field => {
      field.classList.remove('form-input--error', 'form-textarea--error');
    });

    errorMessages.forEach(message => message.remove());
  }

  /**
   * Show notification message
   */
  showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    notification.textContent = message;

    // Add styles
    Object.assign(notification.style, {
      position: 'fixed',
      top: '20px',
      right: '20px',
      padding: '12px 20px',
      borderRadius: '6px',
      color: 'white',
      fontWeight: '500',
      zIndex: '9999',
      transform: 'translateX(100%)',
      transition: 'transform 0.3s ease-in-out',
      backgroundColor: type === 'success' ? '#10b981' : '#3b82f6',
    });

    // Add to DOM
    document.body.appendChild(notification);

    // Animate in
    requestAnimationFrame(() => {
      notification.style.transform = 'translateX(0)';
    });

    // Remove after delay
    setTimeout(() => {
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 3000);
  }

  /**
   * Set application state
   */
  setState(newState) {
    this.state = { ...this.state, ...newState };
  }

  /**
   * Get application state
   */
  getState() {
    return { ...this.state };
  }
}
