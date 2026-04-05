/**
 * Main Application Class
 * Handles the overall application state and component initialization
 */
import { EmployeeDashboard } from './EmployeeDashboard.js';

export class App {
  constructor() {
    this.components = new Map();
    this.state = {
      isLoaded: false,
      theme: 'light',
    };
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

    // Initialize employee performance dashboard
    const employeeDashboard = new EmployeeDashboard();
    employeeDashboard.init();
    this.components.set('employeeDashboard', employeeDashboard);
  }

  /**
   * Handle CTA button click
   */
  handleCtaClick(event) {
    event.preventDefault();

    // Smooth scroll to dashboard section
    const dashboardSection = document.getElementById('performance');
    if (dashboardSection) {
      dashboardSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
      return;
    }

    // Fallback
    const featuresSection = document.getElementById('about');
    if (featuresSection) {
      featuresSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }

  /**
   * Handle window resize
   */
  handleResize() {
    clearTimeout(this.resizeTimeout);
    this.resizeTimeout = setTimeout(() => {
      console.log('Window resized to:', window.innerWidth, 'x', window.innerHeight);
    }, 250);
  }

  /**
   * Handle scroll events
   */
  handleScroll() {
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
        this.navLinks.forEach(link => link.classList.remove('active'));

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
    if (!featureCards.length) return;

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
   * Show notification message
   */
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    notification.textContent = message;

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

    document.body.appendChild(notification);

    requestAnimationFrame(() => {
      notification.style.transform = 'translateX(0)';
    });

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
