/**
 * Employee Dashboard Component
 * Renders employees, supports search and department filtering,
 * and keeps the summary bar (total count + avg performance score) in sync.
 */

/** Score thresholds for badge colour classification */
const SCORE_THRESHOLD_GOOD = 80;
const SCORE_THRESHOLD_OK   = 70;

export class EmployeeDashboard {
  constructor(options = {}) {
    this.options = {
      listId:       'employee-list',
      searchId:     'employee-search',
      departmentId: 'employee-department',
      totalId:      'employee-total',
      avgId:        'employee-avg-score',
      ...options,
    };

    // Demo dataset – replace with a real API call as needed.
    this.employees = [
      { id: 1,  name: 'Ava Johnson',       role: 'Software Engineer',      department: 'Engineering', performanceScore: 82 },
      { id: 2,  name: 'Noah Smith',         role: 'QA Engineer',            department: 'Engineering', performanceScore: 76 },
      { id: 3,  name: 'Mia Garcia',         role: 'Product Manager',        department: 'Product',     performanceScore: 88 },
      { id: 4,  name: 'Liam Brown',         role: 'UX Designer',            department: 'Design',      performanceScore: 73 },
      { id: 5,  name: 'Sophia Lee',         role: 'Data Analyst',           department: 'Data',        performanceScore: 79 },
      { id: 6,  name: 'Ethan Davis',        role: 'DevOps Engineer',        department: 'Engineering', performanceScore: 91 },
      { id: 7,  name: 'Isabella Martinez',  role: 'Recruiter',              department: 'People',      performanceScore: 70 },
      { id: 8,  name: 'Oliver Wilson',      role: 'Account Executive',      department: 'Sales',       performanceScore: 68 },
      { id: 9,  name: 'Amelia Anderson',    role: 'Customer Support',       department: 'Support',     performanceScore: 75 },
      { id: 10, name: 'James Taylor',       role: 'Marketing Specialist',   department: 'Marketing',   performanceScore: 72 },
      { id: 11, name: 'Charlotte Thomas',   role: 'Finance Manager',        department: 'Finance',     performanceScore: 85 },
      { id: 12, name: 'Benjamin White',     role: 'Security Engineer',      department: 'Engineering', performanceScore: 90 },
    ];
  }

  // ─── Public API ─────────────────────────────────────────────────────────────

  init() {
    this.listEl       = document.getElementById(this.options.listId);
    this.searchEl     = document.getElementById(this.options.searchId);
    this.departmentEl = document.getElementById(this.options.departmentId);
    this.totalEl      = document.getElementById(this.options.totalId);
    this.avgEl        = document.getElementById(this.options.avgId);

    // Silently no-op if the section is not present on this page.
    if (!this.listEl || !this.searchEl || !this.departmentEl ||
        !this.totalEl || !this.avgEl) {
      return;
    }

    this._populateDepartments();
    this._bindEvents();
    this._render();
  }

  // ─── Private helpers ────────────────────────────────────────────────────────

  _bindEvents() {
    this.searchEl.addEventListener('input', () => this._render());
    this.departmentEl.addEventListener('change', () => this._render());
  }

  _populateDepartments() {
    const depts = Array.from(
      new Set(this.employees.map(e => e.department))
    ).sort((a, b) => a.localeCompare(b));

    depts.forEach(dept => {
      const opt = document.createElement('option');
      opt.value = dept;
      opt.textContent = dept;
      this.departmentEl.appendChild(opt);
    });
  }

  _getFilters() {
    const search     = (this.searchEl.value || '').trim().toLowerCase();
    const department = this.departmentEl.value || 'all';
    return { search, department };
  }

  _getFilteredEmployees() {
    const { search, department } = this._getFilters();

    return this.employees.filter(emp => {
      const matchesDept = department === 'all' || emp.department === department;
      if (!matchesDept) return false;
      if (!search) return true;

      const haystack = `${emp.name} ${emp.role} ${emp.department}`.toLowerCase();
      return haystack.includes(search);
    });
  }

  /**
   * Compute summary metrics from a filtered employee list.
   * @param {Array} filtered
   * @returns {{ total: number, avgScore: number|null }}
   */
  _computeSummary(filtered) {
    const total = filtered.length;
    if (total === 0) return { total, avgScore: null };

    const validScores = filtered
      .map(e => e.performanceScore)
      .filter(s => Number.isFinite(s));

    if (validScores.length === 0) return { total, avgScore: null };

    const sum = validScores.reduce((acc, s) => acc + s, 0);
    return { total, avgScore: Math.round(sum / validScores.length) };
  }

  _getScoreBadgeClass(score) {
    if (!Number.isFinite(score))           return 'badge--ok';
    if (score >= SCORE_THRESHOLD_GOOD)     return 'badge--good';
    if (score >= SCORE_THRESHOLD_OK)       return 'badge--ok';
    return 'badge--low';
  }

  _renderSummary(summary) {
    this.totalEl.textContent = String(summary.total);
    this.avgEl.textContent   = summary.avgScore === null ? '\u2014' : String(summary.avgScore);
  }

  _renderList(filtered) {
    this.listEl.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className   = 'employees__empty';
      empty.textContent = 'No employees match your filters.';
      this.listEl.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();

    filtered.forEach(emp => {
      const card = document.createElement('article');
      card.className = 'employee-card';

      const name = document.createElement('div');
      name.className   = 'employee-card__name';
      name.textContent = emp.name;

      const meta = document.createElement('div');
      meta.className   = 'employee-card__meta';
      meta.textContent = `${emp.role} \u00b7 ${emp.department}`;

      const row = document.createElement('div');
      row.className = 'employee-card__row';

      const perfLabel = document.createElement('div');
      perfLabel.className        = 'employee-card__meta';
      perfLabel.style.marginBottom = '0';
      perfLabel.textContent      = 'Performance';

      const badge = document.createElement('span');
      badge.className   = `badge ${this._getScoreBadgeClass(emp.performanceScore)}`;
      badge.textContent = Number.isFinite(emp.performanceScore)
        ? String(emp.performanceScore)
        : '\u2014';

      row.appendChild(perfLabel);
      row.appendChild(badge);

      card.appendChild(name);
      card.appendChild(meta);
      card.appendChild(row);

      frag.appendChild(card);
    });

    this.listEl.appendChild(frag);
  }

  /** Main render loop – runs on every filter change */
  _render() {
    const filtered = this._getFilteredEmployees();
    const summary  = this._computeSummary(filtered);

    this._renderSummary(summary);
    this._renderList(filtered);
  }
}
