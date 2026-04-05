// Import CSS for webpack
import '../css/main.css';

// Import modules
import { App } from './components/App.js';
import { EmployeeManager } from './components/EmployeeManager.js';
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

  // Initialize smooth scrolling for navigation links
  smoothScroll.init();

  // Initialize form handling
  formHandler.init();

  // Initialize employee performance manager
  const employeeManager = new EmployeeManager();
  employeeManager.init();

  console.log('testPelions2 application initialized successfully!');
});
