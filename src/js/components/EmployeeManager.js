/**
 * EmployeeManager
 * Manages employee performance data, localStorage persistence,
 * and rendering of the employee table and history chart.
 */

// Named constants for score thresholds (avoids magic numbers)
const SCORE_HIGH_THRESHOLD = 80;
const SCORE_MID_THRESHOLD = 50;
const SCORE_MIN = 0;
const SCORE_MAX = 100;
const MIN_NAME_LENGTH = 2;

export class EmployeeManager {
  constructor() {
    this.STORAGE_KEY = 'employeePerformanceHistory';
    this.activeHistoryEmployee = null;

    // DOM references (set in init)
    this.form = null;
    this.tbody = null;
    this.emptyRow = null;
    this.historyPanel = null;
    this.historyPanelTitle = null;
    this.historyPanelClose = null;
    this.historyChart = null;
    this.historyLegend = null;
  }

  /**
   * Initialize the EmployeeManager
   */
  init() {
    this.form = document.getElementById('employee-form');
    this.tbody = document.getElementById('employee-tbody');
    this.emptyRow = document.getElementById('employee-empty-row');
    this.historyPanel = document.getElementById('history-panel');
    this.historyPanelTitle = document.getElementById('history-panel-title');
    this.historyPanelClose = document.getElementById('history-panel-close');
    this.historyChart = document.getElementById('history-chart');
    this.historyLegend = document.getElementById('history-legend');

    if (!this.form || !this.tbody) return;

    // Set today's date as default
    const dateInput = document.getElementById('emp-date');
    if (dateInput && !dateInput.value) {
      dateInput.value = new Date().toISOString().split('T')[0];
    }

    this.form.addEventListener('submit', this.handleFormSubmit.bind(this));
    this.historyPanelClose.addEventListener('click', this.closeHistoryPanel.bind(this));

    this.renderTable();
  }

  // ---------------------------------------------------------------------------
  // Storage helpers
  // ---------------------------------------------------------------------------

  /**
   * Load all employee history from localStorage.
   * Data shape: { [normalizedName]: { name: string, entries: [{score, date}] } }
   * @returns {Object}
   */
  loadHistory() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      console.error('EmployeeManager: failed to load history', e);
      return {};
    }
  }

  /**
   * Save history object to localStorage.
   * @param {Object} history
   */
  saveHistory(history) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
    } catch (e) {
      console.error('EmployeeManager: failed to save history', e);
    }
  }

  /**
   * Normalize an employee name for use as a storage key.
   * @param {string} name
   * @returns {string}
   */
  normalizeName(name) {
    return name.trim().toLowerCase();
  }

  // ---------------------------------------------------------------------------
  // Form handling
  // ---------------------------------------------------------------------------

  /**
   * Handle the add-employee form submission.
   * @param {Event} event
   */
  handleFormSubmit(event) {
    event.preventDefault();

    const nameInput = document.getElementById('emp-name');
    const scoreInput = document.getElementById('emp-score');
    const dateInput = document.getElementById('emp-date');

    const name = nameInput.value.trim();
    const score = parseInt(scoreInput.value, 10);
    const date = dateInput.value;

    // Basic validation
    if (!name || name.length < MIN_NAME_LENGTH) {
      this.showFormError(`Employee name must be at least ${MIN_NAME_LENGTH} characters.`);
      return;
    }
    if (isNaN(score) || score < SCORE_MIN || score > SCORE_MAX) {
      this.showFormError(`Score must be a number between ${SCORE_MIN} and ${SCORE_MAX}.`);
      return;
    }
    if (!date) {
      this.showFormError('Please select a date.');
      return;
    }

    this.clearFormError();
    this.addEntry(name, score, date);
    this.form.reset();

    // Restore today's date after reset
    dateInput.value = new Date().toISOString().split('T')[0];
  }

  /**
   * Add a score entry for an employee, persisting to localStorage.
   * @param {string} name
   * @param {number} score
   * @param {string} date  ISO date string (YYYY-MM-DD)
   */
  addEntry(name, score, date) {
    const history = this.loadHistory();
    const key = this.normalizeName(name);

    if (!history[key]) {
      history[key] = { name, entries: [] };
    }

    history[key].entries.push({ score, date });
    this.saveHistory(history);
    this.renderTable();

    // If the history panel is open for this employee, refresh the chart
    if (this.activeHistoryEmployee === key) {
      this.showHistoryPanel(key);
    }
  }

  // ---------------------------------------------------------------------------
  // Table rendering
  // ---------------------------------------------------------------------------

  /**
   * Re-render the employee table rows from localStorage.
   */
  renderTable() {
    const history = this.loadHistory();
    const keys = Object.keys(history);

    // Remove all existing data rows (keep the empty-state row)
    const existingRows = this.tbody.querySelectorAll('tr[data-emp-key]');
    existingRows.forEach(row => row.remove());

    if (keys.length === 0) {
      this.emptyRow.hidden = false;
      return;
    }

    this.emptyRow.hidden = true;

    keys.forEach(key => {
      const employee = history[key];
      const latestEntry = employee.entries[employee.entries.length - 1];
      const row = this.createTableRow(key, employee.name, latestEntry, employee.entries.length);
      this.tbody.appendChild(row);
    });
  }

  /**
   * Create a <tr> element for an employee.
   * @param {string} key  Normalized name key
   * @param {string} name Display name
   * @param {{score: number, date: string}} latestEntry
   * @param {number} entryCount
   * @returns {HTMLTableRowElement}
   */
  createTableRow(key, name, latestEntry, entryCount) {
    const row = document.createElement('tr');
    row.setAttribute('data-emp-key', key);
    row.className = 'employee-table__row';

    const scoreClass = this.getScoreClass(latestEntry.score);

    row.innerHTML = `
      <td class="employee-table__cell employee-table__cell--name">${this.escapeHtml(name)}</td>
      <td class="employee-table__cell">
        <span class="score-badge score-badge--${scoreClass}">${latestEntry.score}</span>
      </td>
      <td class="employee-table__cell">${this.formatDate(latestEntry.date)}</td>
      <td class="employee-table__cell">${entryCount}</td>
      <td class="employee-table__cell employee-table__cell--actions">
        <button class="btn btn--secondary btn--small view-history-btn" data-emp-key="${key}" aria-label="View history for ${this.escapeHtml(name)}">
          View History
        </button>
        <button class="btn btn--small btn--danger remove-emp-btn" data-emp-key="${key}" aria-label="Remove ${this.escapeHtml(name)}">
          Remove
        </button>
      </td>
    `;

    // Bind row action buttons
    row.querySelector('.view-history-btn').addEventListener('click', () => {
      this.showHistoryPanel(key);
    });
    row.querySelector('.remove-emp-btn').addEventListener('click', () => {
      this.removeEmployee(key);
    });

    return row;
  }

  /**
   * Remove an employee from storage and re-render.
   * @param {string} key
   */
  removeEmployee(key) {
    const history = this.loadHistory();
    delete history[key];
    this.saveHistory(history);

    if (this.activeHistoryEmployee === key) {
      this.closeHistoryPanel();
    }

    this.renderTable();
  }

  // ---------------------------------------------------------------------------
  // History panel & chart
  // ---------------------------------------------------------------------------

  /**
   * Open the history panel and render the chart for the given employee key.
   * @param {string} key
   */
  showHistoryPanel(key) {
    const history = this.loadHistory();
    const employee = history[key];
    if (!employee) return;

    this.activeHistoryEmployee = key;
    this.historyPanelTitle.textContent = `Score History — ${employee.name}`;
    this.historyPanel.hidden = false;

    this.renderChart(employee.entries);
    this.renderLegend(employee.entries);

    // Scroll the panel into view
    this.historyPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /**
   * Close and hide the history panel.
   */
  closeHistoryPanel() {
    this.activeHistoryEmployee = null;
    this.historyPanel.hidden = true;
    // Clear the SVG
    while (this.historyChart.firstChild) {
      this.historyChart.removeChild(this.historyChart.firstChild);
    }
    this.historyLegend.innerHTML = '';
  }

  /**
   * Render an SVG bar chart for the given entries.
   * @param {Array<{score: number, date: string}>} entries
   */
  renderChart(entries) {
    const svg = this.historyChart;

    // Clear previous content
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    const W = 600;
    const H = 260;
    const paddingTop = 20;
    const paddingBottom = 50;
    const paddingLeft = 50;
    const paddingRight = 20;

    const chartW = W - paddingLeft - paddingRight;
    const chartH = H - paddingTop - paddingBottom;

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', H);

    const n = entries.length;
    const barGap = 8;
    const barWidth = Math.max(20, Math.min(60, (chartW - barGap * (n + 1)) / n));
    const totalBarsWidth = barWidth * n + barGap * (n + 1);
    const startX = paddingLeft + Math.max(0, (chartW - totalBarsWidth) / 2) + barGap;

    // Draw Y-axis grid lines and labels (0, 25, 50, 75, 100)
    const yTicks = [0, 25, 50, 75, 100];
    yTicks.forEach(tick => {
      const y = paddingTop + chartH - (tick / SCORE_MAX) * chartH;

      // Grid line
      const line = this.svgEl('line', {
        x1: paddingLeft,
        y1: y,
        x2: paddingLeft + chartW,
        y2: y,
        stroke: tick === 0 ? '#1f2937' : '#e5e7eb',
        'stroke-width': tick === 0 ? 2 : 1,
        'stroke-dasharray': tick === 0 ? '' : '4,3',
      });
      svg.appendChild(line);

      // Y label
      const label = this.svgEl('text', {
        x: paddingLeft - 8,
        y: y + 4,
        'text-anchor': 'end',
        'font-size': '11',
        fill: '#6b7280',
      });
      label.textContent = tick;
      svg.appendChild(label);
    });

    // Draw bars
    entries.forEach((entry, i) => {
      const barH = Math.max(2, (entry.score / SCORE_MAX) * chartH);
      const x = startX + i * (barWidth + barGap);
      const y = paddingTop + chartH - barH;
      const fillColor = this.getBarColor(entry.score);

      // Bar rect
      const rect = this.svgEl('rect', {
        x,
        y,
        width: barWidth,
        height: barH,
        fill: fillColor,
        rx: 3,
        ry: 3,
      });
      svg.appendChild(rect);

      // Score label on top of bar
      const scoreLabel = this.svgEl('text', {
        x: x + barWidth / 2,
        y: y - 4,
        'text-anchor': 'middle',
        'font-size': '11',
        'font-weight': '600',
        fill: '#1f2937',
      });
      scoreLabel.textContent = entry.score;
      svg.appendChild(scoreLabel);

      // Date label below bar
      const dateLabel = this.svgEl('text', {
        x: x + barWidth / 2,
        y: paddingTop + chartH + 16,
        'text-anchor': 'middle',
        'font-size': '10',
        fill: '#6b7280',
        transform: `rotate(-30, ${x + barWidth / 2}, ${paddingTop + chartH + 16})`,
      });
      dateLabel.textContent = this.formatDateShort(entry.date);
      svg.appendChild(dateLabel);
    });

    // Y-axis line
    const yAxis = this.svgEl('line', {
      x1: paddingLeft,
      y1: paddingTop,
      x2: paddingLeft,
      y2: paddingTop + chartH,
      stroke: '#1f2937',
      'stroke-width': 2,
    });
    svg.appendChild(yAxis);

    // Y-axis label
    const yAxisLabel = this.svgEl('text', {
      x: 12,
      y: paddingTop + chartH / 2,
      'text-anchor': 'middle',
      'font-size': '11',
      fill: '#6b7280',
      transform: `rotate(-90, 12, ${paddingTop + chartH / 2})`,
    });
    yAxisLabel.textContent = 'Score';
    svg.appendChild(yAxisLabel);
  }

  /**
   * Render a text legend below the chart.
   * @param {Array<{score: number, date: string}>} entries
   */
  renderLegend(entries) {
    this.historyLegend.innerHTML = '';

    if (entries.length === 0) return;

    const avg = (entries.reduce((s, e) => s + e.score, 0) / entries.length).toFixed(1);
    const max = Math.max(...entries.map(e => e.score));
    const min = Math.min(...entries.map(e => e.score));

    this.historyLegend.innerHTML = `
      <span class="legend-item"><strong>Entries:</strong> ${entries.length}</span>
      <span class="legend-item"><strong>Avg:</strong> ${avg}</span>
      <span class="legend-item"><strong>Best:</strong> ${max}</span>
      <span class="legend-item"><strong>Lowest:</strong> ${min}</span>
    `;
  }

  // ---------------------------------------------------------------------------
  // SVG helper
  // ---------------------------------------------------------------------------

  /**
   * Create an SVG element with the given attributes.
   * @param {string} tag
   * @param {Object} attrs
   * @returns {SVGElement}
   */
  svgEl(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  }

  // ---------------------------------------------------------------------------
  // Utility helpers
  // ---------------------------------------------------------------------------

  /**
   * Return a CSS modifier class name based on the score value.
   * @param {number} score
   * @returns {string}
   */
  getScoreClass(score) {
    if (score >= SCORE_HIGH_THRESHOLD) return 'success';
    if (score >= SCORE_MID_THRESHOLD) return 'warning';
    return 'danger';
  }

  /**
   * Return a fill color for the bar based on score.
   * @param {number} score
   * @returns {string}
   */
  getBarColor(score) {
    if (score >= SCORE_HIGH_THRESHOLD) return '#10b981';
    if (score >= SCORE_MID_THRESHOLD) return '#f59e0b';
    return '#ef4444';
  }

  /**
   * Format an ISO date string (YYYY-MM-DD) to a human-readable format.
   * @param {string} isoDate
   * @returns {string}
   */
  formatDate(isoDate) {
    if (!isoDate) return '—';
    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
  }

  /**
   * Format an ISO date string to a short label (MM/DD).
   * @param {string} isoDate
   * @returns {string}
   */
  formatDateShort(isoDate) {
    if (!isoDate) return '';
    const [, month, day] = isoDate.split('-');
    return `${month}/${day}`;
  }

  /**
   * Escape HTML special characters to prevent XSS.
   * @param {string} str
   * @returns {string}
   */
  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /**
   * Show a form-level error message.
   * @param {string} message
   */
  showFormError(message) {
    this.clearFormError();
    const err = document.createElement('div');
    err.id = 'employee-form-error';
    err.className = 'form-error employee-form__error';
    err.textContent = message;
    this.form.insertBefore(err, this.form.querySelector('button[type="submit"]'));
  }

  /**
   * Remove any existing form-level error message.
   */
  clearFormError() {
    const existing = document.getElementById('employee-form-error');
    if (existing) existing.remove();
  }
}
