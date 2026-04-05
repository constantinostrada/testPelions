/**
 * Employee Performance Dashboard Component
 *
 * Manages employee data, rendering, and summary calculations.
 * Features:
 * - Add employees with name, department, performance score (0-100)
 * - Display all employees in a table
 * - Summary: total employees, average score, top performer, below-average count
 * - Highlight below-average employees in red
 * - Clear all employees button
 * - localStorage persistence
 */

/** Minimum valid performance score */
const MIN_SCORE = 0;
/** Maximum valid performance score */
const MAX_SCORE = 100;
/** Minimum character length for name / department fields */
const MIN_FIELD_LENGTH = 2;
/** localStorage key for persisted employee data */
const STORAGE_KEY = 'testPelions2.employeeDashboard.employees';

export class EmployeeDashboard {
  constructor(options = {}) {
    this.storageKey = options.storageKey || STORAGE_KEY;
    this.employees = [];

    // DOM refs — populated in init()
    this.form = null;
    this.nameInput = null;
    this.departmentInput = null;
    this.scoreInput = null;
    this.clearButton = null;
    this.tableBody = null;
    this.emptyState = null;
    this.summaryTotal = null;
    this.summaryAverage = null;
    this.summaryTop = null;
    this.summaryBelow = null;
  }

  /** Mount the dashboard. Safe to call even when HTML elements are absent. */
  init() {
    this.form = document.getElementById('employee-form');
    this.nameInput = document.getElementById('employee-name');
    this.departmentInput = document.getElementById('employee-department');
    this.scoreInput = document.getElementById('employee-score');
    this.clearButton = document.getElementById('clear-employees');
    this.tableBody = document.getElementById('employee-table-body');
    this.emptyState = document.getElementById('employee-empty');
    this.summaryTotal = document.getElementById('summary-total');
    this.summaryAverage = document.getElementById('summary-average');
    this.summaryTop = document.getElementById('summary-top');
    this.summaryBelow = document.getElementById('summary-below');

    // Guard: dashboard may not be present on every page
    if (!this.form || !this.tableBody) return;

    this._bindEvents();
    this._load();
    this._render();
  }

  // ─── Private: event binding ───────────────────────────────────────────────

  _bindEvents() {
    this.form.addEventListener('submit', this._handleAddEmployee.bind(this));

    if (this.clearButton) {
      this.clearButton.addEventListener('click', this._handleClearAll.bind(this));
    }

    // Clear field-level errors as the user types
    [this.nameInput, this.departmentInput, this.scoreInput].forEach(input => {
      if (!input) return;
      input.addEventListener('input', () => this._clearFieldError(input));
    });
  }

  // ─── Private: event handlers ──────────────────────────────────────────────

  _handleAddEmployee(event) {
    event.preventDefault();
    this._clearValidationErrors();

    const name = (this.nameInput?.value ?? '').trim();
    const department = (this.departmentInput?.value ?? '').trim();
    const scoreRaw = this.scoreInput?.value ?? '';
    const score = Number(scoreRaw);

    const errors = {};

    if (!name || name.length < MIN_FIELD_LENGTH) {
      errors.name = `Name must be at least ${MIN_FIELD_LENGTH} characters long.`;
    }
    if (!department || department.length < MIN_FIELD_LENGTH) {
      errors.department = `Department must be at least ${MIN_FIELD_LENGTH} characters long.`;
    }
    if (scoreRaw === '' || Number.isNaN(score)) {
      errors.score = `Score must be a number between ${MIN_SCORE} and ${MAX_SCORE}.`;
    } else if (score < MIN_SCORE || score > MAX_SCORE) {
      errors.score = `Score must be between ${MIN_SCORE} and ${MAX_SCORE}.`;
    }

    if (Object.keys(errors).length > 0) {
      this._showValidationErrors(errors);
      return;
    }

    this.employees.push({
      id: this._generateId(),
      name,
      department,
      score: Math.round(score),
      createdAt: Date.now(),
    });

    this._save();
    this._render();

    this.form.reset();
    this.nameInput?.focus();
  }

  _handleClearAll() {
    if (!this.employees.length) return;

    const confirmed = window.confirm(
      `Clear all ${this.employees.length} employee(s)? This cannot be undone.`
    );
    if (!confirmed) return;

    this.employees = [];
    this._save();
    this._render();
    this._clearValidationErrors();
    this.form?.reset();
    this.nameInput?.focus();
  }

  // ─── Private: rendering ───────────────────────────────────────────────────

  _render() {
    this._renderTable();
    this._renderSummary();

    if (this.clearButton) {
      this.clearButton.disabled = this.employees.length === 0;
    }
  }

  _renderTable() {
    if (!this.tableBody) return;

    // Clear existing data rows
    this.tableBody.innerHTML = '';

    // Toggle empty state
    if (this.emptyState) {
      this.emptyState.style.display = this.employees.length === 0 ? 'block' : 'none';
    }

    if (this.employees.length === 0) return;

    const avg = this._getAverageScore();
    const fragment = document.createDocumentFragment();

    this.employees.forEach((employee, index) => {
      const isBelowAvg = avg !== null && employee.score < avg;

      const tr = document.createElement('tr');
      if (isBelowAvg) tr.classList.add('employee-row--below-average');

      // # column
      const numTd = document.createElement('td');
      numTd.textContent = String(index + 1);

      // Name column (safe text)
      const nameTd = document.createElement('td');
      nameTd.textContent = employee.name;

      // Department column (safe text)
      const deptTd = document.createElement('td');
      deptTd.textContent = employee.department;

      // Score column
      const scoreTd = document.createElement('td');
      scoreTd.textContent = String(employee.score);
      scoreTd.classList.add('text-right');

      tr.appendChild(numTd);
      tr.appendChild(nameTd);
      tr.appendChild(deptTd);
      tr.appendChild(scoreTd);
      fragment.appendChild(tr);
    });

    this.tableBody.appendChild(fragment);
  }

  _renderSummary() {
    const total = this.employees.length;
    const avg = this._getAverageScore();
    const top = this._getTopPerformer();
    const belowCount = this._getBelowAverageCount(avg);

    if (this.summaryTotal) {
      this.summaryTotal.textContent = String(total);
    }
    if (this.summaryAverage) {
      this.summaryAverage.textContent = avg === null ? '—' : this._formatAverage(avg);
    }
    if (this.summaryTop) {
      this.summaryTop.textContent = top ? `${top.name} (${top.score})` : '—';
    }
    if (this.summaryBelow) {
      this.summaryBelow.textContent = String(belowCount);
    }
  }

  // ─── Private: calculations ────────────────────────────────────────────────

  _getAverageScore() {
    if (this.employees.length === 0) return null;
    const sum = this.employees.reduce((acc, e) => acc + e.score, 0);
    return sum / this.employees.length;
  }

  _getTopPerformer() {
    if (this.employees.length === 0) return null;
    return this.employees.reduce(
      (best, curr) => (curr.score > best.score ? curr : best),
      this.employees[0]
    );
  }

  _getBelowAverageCount(avg) {
    if (avg === null) return 0;
    return this.employees.filter(e => e.score < avg).length;
  }

  _formatAverage(value) {
    const rounded = Math.round(value * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  }

  // ─── Private: validation helpers ─────────────────────────────────────────

  _showValidationErrors(errors) {
    if (errors.name && this.nameInput) this._showFieldError(this.nameInput, errors.name);
    if (errors.department && this.departmentInput)
      this._showFieldError(this.departmentInput, errors.department);
    if (errors.score && this.scoreInput) this._showFieldError(this.scoreInput, errors.score);
  }

  _clearValidationErrors() {
    [this.nameInput, this.departmentInput, this.scoreInput].forEach(input => {
      if (input) this._clearFieldError(input);
    });
  }

  _showFieldError(field, message) {
    const formGroup = field.closest('.form-group');
    if (!formGroup) return;

    field.classList.add('form-input--error');

    const existing = formGroup.querySelector('.form-error');
    if (existing) existing.remove();

    const errorEl = document.createElement('div');
    errorEl.className = 'form-error';
    errorEl.textContent = message;
    formGroup.appendChild(errorEl);
  }

  _clearFieldError(field) {
    const formGroup = field.closest('.form-group');
    if (!formGroup) return;
    field.classList.remove('form-input--error');
    const errorEl = formGroup.querySelector('.form-error');
    if (errorEl) errorEl.remove();
  }

  // ─── Private: persistence ────────────────────────────────────────────────

  _load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) { this.employees = []; return; }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) { this.employees = []; return; }

      this.employees = parsed
        .filter(e => e && typeof e === 'object')
        .map(e => ({
          id: String(e.id || this._generateId()),
          name: String(e.name || ''),
          department: String(e.department || ''),
          score: Number(e.score),
          createdAt: Number(e.createdAt || Date.now()),
        }))
        .filter(e => e.name.trim() && e.department.trim() && !Number.isNaN(e.score))
        .map(e => ({
          ...e,
          score: Math.max(MIN_SCORE, Math.min(MAX_SCORE, Math.round(e.score))),
        }));
    } catch (err) {
      console.warn('[EmployeeDashboard] Failed to load from localStorage:', err);
      this.employees = [];
    }
  }

  _save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.employees));
    } catch (err) {
      console.warn('[EmployeeDashboard] Failed to save to localStorage:', err);
    }
  }

  // ─── Private: utilities ──────────────────────────────────────────────────

  _generateId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `emp_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  }
}
