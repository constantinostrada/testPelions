/**
 * Form handling utility
 * Manages form validation, submission, and user feedback
 */
export const formHandler = {
  /**
   * Initialize form handling
   */
  init() {
    const contactForm = document.getElementById('contact-form');
    
    if (contactForm) {
      contactForm.addEventListener('submit', this.handleSubmit.bind(this));
      this.setupValidation(contactForm);
    }
  },

  /**
   * Handle form submission
   * @param {Event} event - Submit event
   */
  async handleSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Validate form data
    const validation = this.validateForm(data);
    
    if (!validation.isValid) {
      this.showValidationErrors(form, validation.errors);
      return;
    }

    // Clear any existing errors
    this.clearValidationErrors(form);
    
    // Show loading state
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    submitButton.textContent = 'Sending...';
    submitButton.disabled = true;

    try {
      // Simulate API call
      await this.submitForm(data);
      
      // Show success message
      this.showSuccessMessage(form);
      
      // Reset form
      form.reset();
      
    } catch (error) {
      console.error('Form submission error:', error);
      this.showErrorMessage(form, 'Failed to send message. Please try again.');
      
    } finally {
      // Reset button state
      submitButton.textContent = originalText;
      submitButton.disabled = false;
    }
  },

  /**
   * Setup real-time form validation
   * @param {HTMLFormElement} form - Form element
   */
  setupValidation(form) {
    const inputs = form.querySelectorAll('input, textarea');
    
    inputs.forEach(input => {
      input.addEventListener('blur', () => {
        this.validateField(input);
      });
      
      input.addEventListener('input', () => {
        // Clear error state on input
        this.clearFieldError(input);
      });
    });
  },

  /**
   * Validate entire form
   * @param {Object} data - Form data
   * @returns {Object} Validation result
   */
  validateForm(data) {
    const errors = {};
    
    // Name validation
    if (!data.name || data.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters long';
    }
    
    // Email validation
    if (!data.email || !this.isValidEmail(data.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    // Message validation
    if (!data.message || data.message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters long';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  },

  /**
   * Validate individual field
   * @param {HTMLInputElement} input - Input element
   */
  validateField(input) {
    const value = input.value.trim();
    const name = input.name;
    let error = null;
    
    switch (name) {
      case 'name':
        if (!value || value.length < 2) {
          error = 'Name must be at least 2 characters long';
        }
        break;
      case 'email':
        if (!value || !this.isValidEmail(value)) {
          error = 'Please enter a valid email address';
        }
        break;
      case 'message':
        if (!value || value.length < 10) {
          error = 'Message must be at least 10 characters long';
        }
        break;
    }
    
    if (error) {
      this.showFieldError(input, error);
    } else {
      this.clearFieldError(input);
    }
  },

  /**
   * Check if email is valid
   * @param {string} email - Email address
   * @returns {boolean} Is valid email
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Show validation errors
   * @param {HTMLFormElement} form - Form element
   * @param {Object} errors - Validation errors
   */
  showValidationErrors(form, errors) {
    Object.keys(errors).forEach(fieldName => {
      const field = form.querySelector(`[name="${fieldName}"]`);
      if (field) {
        this.showFieldError(field, errors[fieldName]);
      }
    });
  },

  /**
   * Show field error
   * @param {HTMLInputElement} field - Input field
   * @param {string} message - Error message
   */
  showFieldError(field, message) {
    const formGroup = field.closest('.form-group');
    if (!formGroup) return;
    
    // Add error class to field
    field.classList.add('form-input--error');
    
    // Remove existing error message
    const existingError = formGroup.querySelector('.form-error');
    if (existingError) {
      existingError.remove();
    }
    
    // Add error message
    const errorElement = document.createElement('div');
    errorElement.className = 'form-error';
    errorElement.textContent = message;
    formGroup.appendChild(errorElement);
  },

  /**
   * Clear field error
   * @param {HTMLInputElement} field - Input field
   */
  clearFieldError(field) {
    const formGroup = field.closest('.form-group');
    if (!formGroup) return;
    
    // Remove error class
    field.classList.remove('form-input--error');
    
    // Remove error message
    const errorElement = formGroup.querySelector('.form-error');
    if (errorElement) {
      errorElement.remove();
    }
  },

  /**
   * Clear all validation errors
   * @param {HTMLFormElement} form - Form element
   */
  clearValidationErrors(form) {
    const errorInputs = form.querySelectorAll('.form-input--error');
    const errorMessages = form.querySelectorAll('.form-error');
    
    errorInputs.forEach(input => input.classList.remove('form-input--error'));
    errorMessages.forEach(message => message.remove());
  },

  /**
   * Show success message
   * @param {HTMLFormElement} form - Form element
   */
  showSuccessMessage(form) {
    const message = document.createElement('div');
    message.className = 'alert alert--success';
    message.innerHTML = `
      <strong>Success!</strong> Your message has been sent successfully. 
      We'll get back to you soon!
    `;
    
    // Style the message
    Object.assign(message.style, {
      padding: '12px 16px',
      backgroundColor: '#d1fae5',
      color: '#065f46',
      border: '1px solid #a7f3d0',
      borderRadius: '6px',
      marginBottom: '20px',
    });
    
    // Insert at the top of the form
    form.insertBefore(message, form.firstChild);
    
    // Remove after 5 seconds
    setTimeout(() => {
      if (message.parentNode) {
        message.remove();
      }
    }, 5000);
  },

  /**
   * Show error message
   * @param {HTMLFormElement} form - Form element
   * @param {string} errorText - Error message
   */
  showErrorMessage(form, errorText) {
    const message = document.createElement('div');
    message.className = 'alert alert--error';
    message.innerHTML = `<strong>Error:</strong> ${errorText}`;
    
    // Style the message
    Object.assign(message.style, {
      padding: '12px 16px',
      backgroundColor: '#fef2f2',
      color: '#991b1b',
      border: '1px solid #fecaca',
      borderRadius: '6px',
      marginBottom: '20px',
    });
    
    // Insert at the top of the form
    form.insertBefore(message, form.firstChild);
    
    // Remove after 5 seconds
    setTimeout(() => {
      if (message.parentNode) {
        message.remove();
      }
    }, 5000);
  },

  /**
   * Submit form data (simulated API call)
   * @param {Object} data - Form data
   * @returns {Promise} Submission promise
   */
  async submitForm(data) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Log form data (in real app, this would be sent to server)
    console.log('Form submitted with data:', data);
    
    // Simulate random success/failure for demo
    if (Math.random() > 0.1) {
      return { success: true, message: 'Message sent successfully!' };
    } else {
      throw new Error('Network error');
    }
  },
};