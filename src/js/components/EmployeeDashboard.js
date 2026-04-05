/**
 * Employee Dashboard
 * Renders an employee list and provides real-time case-insensitive search by name.
 */
export const employeeDashboard = {
  /** @type {Array<{id: string, name: string, title: string, department: string}>} */
  employees: [
    { id: 'e-1001', name: 'Ava Johnson', title: 'Software Engineer', department: 'Engineering' },
    { id: 'e-1002', name: 'Noah Smith', title: 'Product Manager', department: 'Product' },
    { id: 'e-1003', name: 'Sophia Williams', title: 'UX Designer', department: 'Design' },
    { id: 'e-1004', name: 'Liam Brown', title: 'Data Analyst', department: 'Analytics' },
    { id: 'e-1005', name: 'Emma Davis', title: 'Customer Success', department: 'Support' },
    { id: 'e-1006', name: 'Oliver Miller', title: 'QA Engineer', department: 'Engineering' },
  ],

  /**
   * Initialize the employee dashboard: wire DOM references and render initial list.
   */
  init() {
    this.searchInput = document.getElementById('employee-search');
    this.clearButton = document.getElementById('employee-search-clear');
    this.listEl = document.getElementById('employee-list');
    this.emptyStateEl = document.getElementById('employee-empty-state');

    if (!this.searchInput || !this.clearButton || !this.listEl || !this.emptyStateEl) return;

    this.bindEvents();
    this.applyFilter('');
  },

  /**
   * Bind search input, clear button, and keyboard events.
   */
  bindEvents() {
    this.searchInput.addEventListener('input', () => {
      this.applyFilter(this.searchInput.value);
    });

    // Escape clears the search while keeping focus on the input
    this.searchInput.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.searchInput.value) {
        event.preventDefault();
        this.clearSearch();
      }
    });

    this.clearButton.addEventListener('click', () => {
      this.clearSearch();
    });
  },

  /**
   * Reset the search query, re-render the full list, and return focus to the input.
   */
  clearSearch() {
    this.searchInput.value = '';
    this.applyFilter('');
    this.searchInput.focus();
  },

  /**
   * Filter employees by name (case-insensitive) and update the UI.
   * @param {string} rawQuery - Current value of the search input.
   */
  applyFilter(rawQuery) {
    const query = (rawQuery || '').trim().toLowerCase();

    // Show/hide clear button based on whether there is a query
    this.toggleClearButton(query.length > 0);

    const filtered = query
      ? this.employees.filter((employee) =>
          (employee.name || '').toLowerCase().includes(query)
        )
      : [...this.employees];

    this.renderList(filtered);
    this.toggleEmptyState(filtered.length === 0);
  },

  /**
   * Show or hide the clear (×) button.
   * @param {boolean} shouldShow
   */
  toggleClearButton(shouldShow) {
    this.clearButton.classList.toggle('hidden', !shouldShow);
  },

  /**
   * Show the "No results found" state and hide/show the list accordingly.
   * @param {boolean} shouldShow
   */
  toggleEmptyState(shouldShow) {
    this.emptyStateEl.classList.toggle('hidden', !shouldShow);
    this.listEl.classList.toggle('hidden', shouldShow);
  },

  /**
   * Re-render the employee list using a DocumentFragment for efficiency.
   * Uses textContent (not innerHTML) to prevent XSS.
   * @param {Array<{id: string, name: string, title: string, department: string}>} employees
   */
  renderList(employees) {
    this.listEl.innerHTML = '';

    const fragment = document.createDocumentFragment();

    employees.forEach((employee) => {
      const li = document.createElement('li');
      li.className = 'employee-card';
      li.dataset.employeeId = employee.id;

      const nameEl = document.createElement('div');
      nameEl.className = 'employee-card__name';
      nameEl.textContent = employee.name;

      const metaEl = document.createElement('div');
      metaEl.className = 'employee-card__meta';
      metaEl.textContent = `${employee.title} · ${employee.department}`;

      li.appendChild(nameEl);
      li.appendChild(metaEl);
      fragment.appendChild(li);
    });

    this.listEl.appendChild(fragment);
  },
};
