/**
 * Employee Dashboard Component
 * Provides department filtering, sortable table columns, and real-time summary updates.
 */

/** Score threshold for classifying a high performer */
const HIGH_PERFORMER_THRESHOLD = 80;

export class EmployeeDashboard {
  constructor(options = {}) {
    this.employees = options.employees || this._getDefaultEmployees();

    this.state = {
      department: 'all',
      sortKey: 'name',
      sortDir: 'asc',
    };

    this.elements = {
      departmentFilter: null,
      table: null,
      tableBody: null,
      summary: null,
      sortButtons: [],
    };
  }

  /**
   * Initialize the dashboard if the required DOM nodes exist.
   */
  init() {
    this.elements.departmentFilter = document.getElementById('department-filter');
    this.elements.table = document.getElementById('employee-table');
    this.elements.tableBody = document.getElementById('employee-table-body');
    this.elements.summary = document.getElementById('employee-summary');

    if (
      !this.elements.departmentFilter ||
      !this.elements.table ||
      !this.elements.tableBody ||
      !this.elements.summary
    ) {
      return;
    }

    this.elements.sortButtons = Array.from(
      this.elements.table.querySelectorAll('[data-sort-key]')
    );

    this._populateDepartmentFilter();
    this._bindEvents();
    this._render();
  }

  // ---------------------------------------------------------------------------
  // Event binding
  // ---------------------------------------------------------------------------

  _bindEvents() {
    this.elements.departmentFilter.addEventListener('change', (event) => {
      this.state.department = event.target.value;
      this._render();
    });

    this.elements.sortButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const sortKey = btn.dataset.sortKey;
        if (!sortKey) return;

        if (this.state.sortKey === sortKey) {
          this.state.sortDir = this.state.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          this.state.sortKey = sortKey;
          this.state.sortDir = 'asc';
        }

        this._render();
      });
    });
  }

  // ---------------------------------------------------------------------------
  // Population helpers
  // ---------------------------------------------------------------------------

  _populateDepartmentFilter() {
    const departments = this._getDepartments(this.employees);

    this.elements.departmentFilter.innerHTML = '';

    const allOption = document.createElement('option');
    allOption.value = 'all';
    allOption.textContent = 'All Departments';
    this.elements.departmentFilter.appendChild(allOption);

    departments.forEach((dept) => {
      const option = document.createElement('option');
      option.value = dept;
      option.textContent = dept;
      this.elements.departmentFilter.appendChild(option);
    });

    this.elements.departmentFilter.value = this.state.department;
  }

  // ---------------------------------------------------------------------------
  // Render orchestrator
  // ---------------------------------------------------------------------------

  _render() {
    const filtered = this._getFilteredEmployees();
    const sorted = this._getSortedEmployees(filtered);

    this._renderTable(sorted);
    this._renderSummary(filtered);
    this._renderSortIndicators();
  }

  // ---------------------------------------------------------------------------
  // Data derivation
  // ---------------------------------------------------------------------------

  _getFilteredEmployees() {
    const { department } = this.state;
    if (!department || department === 'all') {
      return this.employees.slice();
    }
    return this.employees.filter((e) => e.department === department);
  }

  _getSortedEmployees(employees) {
    const { sortKey, sortDir } = this.state;
    const dir = sortDir === 'desc' ? -1 : 1;

    const getValue = (employee) => {
      switch (sortKey) {
        case 'name':       return String(employee.name || '');
        case 'department': return String(employee.department || '');
        case 'score':      return Number(employee.score ?? 0);
        default:           return String(employee.name || '');
      }
    };

    return employees.slice().sort((a, b) => {
      const aVal = getValue(a);
      const bVal = getValue(b);

      if (sortKey === 'score') {
        if (aVal === bVal) return String(a.name).localeCompare(String(b.name));
        return (aVal - bVal) * dir;
      }

      const aStr = String(aVal).toLocaleLowerCase();
      const bStr = String(bVal).toLocaleLowerCase();
      const primary = aStr.localeCompare(bStr);
      if (primary !== 0) return primary * dir;

      // Stable tie-breaker: name then score
      const nameTie = String(a.name).toLocaleLowerCase().localeCompare(String(b.name).toLocaleLowerCase());
      if (nameTie !== 0) return nameTie;
      return Number(a.score ?? 0) - Number(b.score ?? 0);
    });
  }

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------

  _renderTable(employees) {
    if (!this.elements.tableBody) return;

    if (!employees.length) {
      this.elements.tableBody.innerHTML = `
        <tr>
          <td colspan="3" class="employee-table__empty">No employees found for the selected department.</td>
        </tr>
      `;
      return;
    }

    this.elements.tableBody.innerHTML = employees
      .map((e) => {
        const safeName = this._escapeHtml(e.name);
        const safeDept = this._escapeHtml(e.department);
        const score = Number(e.score ?? 0);
        const statusClass = this._getStatusClass(score);
        const statusLabel = this._getStatusLabel(score);

        return `
          <tr class="employee-table__row">
            <td class="employee-table__td">${safeName}</td>
            <td class="employee-table__td">
              <span class="dept-badge dept-badge--${this._deptSlug(e.department)}">${safeDept}</span>
            </td>
            <td class="employee-table__td employee-table__score">
              <div class="score-cell">
                <span class="score-value">${score}</span>
                <div class="score-bar" role="progressbar"
                     aria-valuenow="${score}" aria-valuemin="0" aria-valuemax="100">
                  <div class="score-bar__fill score-bar__fill--${statusClass}"
                       style="width: ${score}%"></div>
                </div>
                <span class="status-badge status-badge--${statusClass}">${statusLabel}</span>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  _renderSummary(filteredEmployees) {
    if (!this.elements.summary) return;

    const count = filteredEmployees.length;
    const average = count
      ? filteredEmployees.reduce((sum, e) => sum + Number(e.score ?? 0), 0) / count
      : 0;
    const highPerformers = filteredEmployees.filter(
      (e) => Number(e.score ?? 0) >= HIGH_PERFORMER_THRESHOLD
    ).length;

    // Top department by average score within filtered set
    const deptStats = {};
    filteredEmployees.forEach((e) => {
      if (!deptStats[e.department]) deptStats[e.department] = { sum: 0, count: 0 };
      deptStats[e.department].sum += Number(e.score ?? 0);
      deptStats[e.department].count += 1;
    });

    let topDept = '—';
    let topAvg = -Infinity;
    Object.entries(deptStats).forEach(([dept, stats]) => {
      const avg = stats.sum / stats.count;
      if (avg > topAvg) { topAvg = avg; topDept = dept; }
    });

    this.elements.summary.innerHTML = `
      <div class="employee-summary__item">
        <div class="employee-summary__label">Employees Shown</div>
        <div class="employee-summary__value">${count}</div>
      </div>
      <div class="employee-summary__item">
        <div class="employee-summary__label">Average Score</div>
        <div class="employee-summary__value">${count ? average.toFixed(1) : '—'}</div>
      </div>
      <div class="employee-summary__item">
        <div class="employee-summary__label">Top Department</div>
        <div class="employee-summary__value">${this._escapeHtml(topDept)}</div>
      </div>
      <div class="employee-summary__item">
        <div class="employee-summary__label">High Performers (≥${HIGH_PERFORMER_THRESHOLD})</div>
        <div class="employee-summary__value">${highPerformers}</div>
      </div>
    `;
  }

  _renderSortIndicators() {
    const { sortKey, sortDir } = this.state;

    this.elements.sortButtons.forEach((btn) => {
      const key = btn.dataset.sortKey;
      btn.classList.remove('sorted-asc', 'sorted-desc');
      btn.removeAttribute('aria-sort');

      if (key === sortKey) {
        btn.classList.add(sortDir === 'asc' ? 'sorted-asc' : 'sorted-desc');
        btn.setAttribute('aria-sort', sortDir === 'asc' ? 'ascending' : 'descending');
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Utility helpers
  // ---------------------------------------------------------------------------

  _getDepartments(employees) {
    const unique = new Set();
    employees.forEach((e) => {
      if (e && e.department) unique.add(e.department);
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }

  _getStatusClass(score) {
    if (score >= HIGH_PERFORMER_THRESHOLD) return 'high';
    if (score >= 60) return 'medium';
    return 'low';
  }

  _getStatusLabel(score) {
    if (score >= HIGH_PERFORMER_THRESHOLD) return 'High';
    if (score >= 60) return 'Medium';
    return 'Low';
  }

  _deptSlug(dept) {
    return String(dept || '').toLowerCase().replace(/\s+/g, '-');
  }

  _escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  // ---------------------------------------------------------------------------
  // Default data
  // ---------------------------------------------------------------------------

  _getDefaultEmployees() {
    return [
      { name: 'Alice Johnson',     department: 'Engineering', score: 92 },
      { name: 'Bob Martinez',      department: 'Marketing',   score: 74 },
      { name: 'Carol White',       department: 'Engineering', score: 88 },
      { name: 'David Lee',         department: 'HR',          score: 65 },
      { name: 'Eva Chen',          department: 'Marketing',   score: 81 },
      { name: 'Frank Brown',       department: 'Engineering', score: 55 },
      { name: 'Grace Kim',         department: 'Finance',     score: 90 },
      { name: 'Hank Wilson',       department: 'HR',          score: 70 },
      { name: 'Iris Patel',        department: 'Finance',     score: 85 },
      { name: 'Jack Thompson',     department: 'Engineering', score: 78 },
      { name: 'Karen Davis',       department: 'Marketing',   score: 60 },
      { name: 'Liam Garcia',       department: 'Finance',     score: 95 },
      { name: 'Mia Robinson',      department: 'HR',          score: 83 },
      { name: 'Noah Anderson',     department: 'Engineering', score: 72 },
      { name: 'Olivia Taylor',     department: 'Marketing',   score: 88 },
      { name: 'Charlotte White',   department: 'Engineering', score: 98 },
      { name: 'Henry Harris',      department: 'Sales',       score: 85 },
      { name: 'Evelyn Martin',     department: 'Marketing',   score: 93 },
      { name: 'Amelia Thomas',     department: 'Finance',     score: 95 },
      { name: 'Abigail Lewis',     department: 'HR',          score: 83 },
    ];
  }
}
