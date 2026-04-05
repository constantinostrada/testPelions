// Import CSS for webpack
import '../css/main.css';

// Import modules
import { App } from './components/App.js';
import { EmployeeDashboard } from './components/EmployeeDashboard.js';
import { smoothScroll } from './utils/smoothScroll.js';
import { formHandler } from './utils/formHandler.js';

/**
 * Main application entry point
 * Initialize all components and event listeners when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', () => {
  console.log('testPelions2 application starting...');

  // Initialize the main application
  const app = new App();
  app.init();

  // Initialize employee dashboard
  const dashboard = new EmployeeDashboard();
  dashboard.init();

  // Initialize smooth scrolling for navigation links
  smoothScroll.init();

  // Initialize form handling
  formHandler.init();

  console.log('testPelions2 application initialized successfully!');
});
