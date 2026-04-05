/**
 * Smooth scroll utility for navigation links
 */
export const smoothScroll = {
  /**
   * Initialize smooth scroll functionality
   */
  init() {
    const navLinks = document.querySelectorAll('.nav__link[href^="#"]');
    
    navLinks.forEach(link => {
      link.addEventListener('click', this.handleClick.bind(this));
    });
  },

  /**
   * Handle navigation link click
   * @param {Event} event - Click event
   */
  handleClick(event) {
    event.preventDefault();
    
    const href = event.currentTarget.getAttribute('href');
    const targetId = href.substring(1);
    const targetElement = document.getElementById(targetId);
    
    if (targetElement) {
      this.scrollToElement(targetElement);
    }
  },

  /**
   * Scroll to a specific element with smooth animation
   * @param {HTMLElement} element - Target element
   * @param {Object} options - Scroll options
   */
  scrollToElement(element, options = {}) {
    const defaultOptions = {
      behavior: 'smooth',
      block: 'start',
      inline: 'nearest',
    };

    const scrollOptions = { ...defaultOptions, ...options };
    
    // Calculate offset for fixed header
    const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
    const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = elementPosition - headerHeight - 20;

    window.scrollTo({
      top: offsetPosition,
      behavior: scrollOptions.behavior,
    });
  },

  /**
   * Scroll to top of page
   */
  scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  },
};