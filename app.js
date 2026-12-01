'use strict';

const grid = document.querySelector('#internship-grid');
const searchInput = document.querySelector('#search-input');
const domainFilter = document.querySelector('#domain-filter');
const modeFilter = document.querySelector('#mode-filter');
const filterForm = document.querySelector('#filter-form');
const count = document.querySelector('#results-count');
const emptyState = document.querySelector('#empty-state');
const errorState = document.querySelector('#error-state');
const loadingState = document.querySelector('#loading-state');
const detailsDialog = document.querySelector('#details-dialog');
const applyDialog = document.querySelector('#apply-dialog');
let internships = [];
let loadFailed = false;

const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

async function loadInternships() {
  setState('loading');
  try {
    const response = await fetch('./internships.json');
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    const payload = await response.json();
    if (!payload || !Array.isArray(payload.internships)) throw new Error('Unexpected data format');
    internships = payload.internships;
    loadFailed = false;
    document.querySelector('#total-roles').textContent = String(internships.length).padStart(2, '0');
    render();
  } catch (error) {
    console.error('Internship data could not be loaded:', error.message);
    loadFailed = true;
    setState('error');
  }
}

function setState(state) {
  loadingState.hidden = state !== 'loading';
  errorState.hidden = state !== 'error';
  emptyState.hidden = state !== 'empty';
  grid.hidden = state !== 'results';
}

function getFilteredInternships() {
  const term = searchInput.value.trim().toLowerCase();
  const domain = domainFilter.value;
  const mode = modeFilter.value;
  return internships.filter(item => {
    const searchable = [item.title, item.domain, item.mode, item.location, item.company, item.summary, ...item.skills].join(' ').toLowerCase();
    return (!term || searchable.includes(term)) && (domain === 'all' || item.domain === domain) && (mode === 'all' || item.mode === mode);
  });
}

function cardTemplate(item) {
  const skills = item.skills.slice(0, 3).map(skill => `<span class="skill-chip">${escapeHTML(skill)}</span>`).join('');
  return `<article class="internship-card" aria-labelledby="title-${escapeHTML(item.id)}">
    <div class="card-top"><span class="company-mark mark-${escapeHTML(item.tone)}" aria-hidden="true">${escapeHTML(item.mark)}</span><span class="work-badge">${escapeHTML(item.mode)}</span></div>
    <p class="card-domain">${escapeHTML(item.domain)}</p>
    <h3 id="title-${escapeHTML(item.id)}">${escapeHTML(item.title)}</h3>
    <div class="card-meta"><span><b aria-hidden="true">⌖</b>${escapeHTML(item.location)}</span><span><b aria-hidden="true">✳</b>${escapeHTML(item.company)}</span></div>
    <div class="skill-list" aria-label="Skills: ${item.skills.map(escapeHTML).join(', ')}">${skills}</div>
    <div class="card-bottom"><span class="openings"><strong>${item.openings}</strong> ${item.openings === 1 ? 'opening' : 'openings'}</span><button class="details-button" type="button" data-details="${escapeHTML(item.id)}" aria-label="View details for ${escapeHTML(item.title)}">View details <span aria-hidden="true">↗</span></button></div>
  </article>`;
}

function render() {
  const filtered = getFilteredInternships();
  count.textContent = `Showing ${filtered.length} of ${internships.length} ${internships.length === 1 ? 'opportunity' : 'opportunities'}`;
  if (!filtered.length) { grid.innerHTML = ''; setState('empty'); return; }
  grid.innerHTML = filtered.map(cardTemplate).join('');
  setState('results');
}

function showDetails(id) {
  const item = internships.find(role => role.id === id);
  if (!item) return;
  document.querySelector('#dialog-content').innerHTML = `
    <span class="dialog-kicker">${escapeHTML(item.id)} · ${escapeHTML(item.domain)}</span>
    <h2 id="dialog-title">${escapeHTML(item.title)}</h2>
    <p>${escapeHTML(item.summary)}</p>
    <div class="dialog-meta"><span>⌖ ${escapeHTML(item.location)}</span><span>◷ ${escapeHTML(item.mode)}</span><span>✳ ${item.openings} ${item.openings === 1 ? 'opening' : 'openings'}</span></div>
    <h3 style="font:700 12px Manrope;margin:20px 0 0">A few useful skills</h3>
    <div class="dialog-skills">${item.skills.map(skill => `<span class="skill-chip">${escapeHTML(skill)}</span>`).join('')}</div>
    <button class="button button-dark dialog-apply" type="button" data-apply="${escapeHTML(item.id)}">Apply for this role <span aria-hidden="true">↗</span></button>`;
  detailsDialog.showModal();
}

function openApplication(id) {
  const item = internships.find(role => role.id === id);
  if (!item) return;
  document.querySelector('#apply-role').textContent = item.title;
  document.querySelector('#apply-id').value = item.id;
  document.querySelector('#success-message').hidden = true;
  const submitButton = document.querySelector('.submit-button');
  submitButton.disabled = false;
  submitButton.innerHTML = 'Send application <span aria-hidden="true">↗</span>';
  document.querySelector('#application-form').reset();
  document.querySelector('#apply-id').value = item.id;
  clearErrors();
  detailsDialog.close();
  applyDialog.showModal();
  document.querySelector('#applicant-name').focus();
}

function clearErrors() {
  ['name','email','portfolio'].forEach(field => {
    document.querySelector(`#${field}-error`).textContent = '';
    const input = document.querySelector(`#${field === 'name' ? 'applicant-name' : field === 'email' ? 'applicant-email' : 'portfolio-url'}`);
    input.removeAttribute('aria-invalid');
  });
}

function setFieldError(input, target, message) {
  document.querySelector(target).textContent = message;
  input.setAttribute('aria-invalid', 'true');
}

searchInput.addEventListener('input', render);
domainFilter.addEventListener('change', render);
modeFilter.addEventListener('change', render);
filterForm.addEventListener('reset', () => requestAnimationFrame(render));
document.querySelector('#clear-filters').addEventListener('click', () => { filterForm.reset(); searchInput.value = ''; render(); searchInput.focus(); });
document.querySelector('#retry-button').addEventListener('click', loadInternships);
grid.addEventListener('click', event => {
  const button = event.target.closest('[data-details]');
  if (button) showDetails(button.dataset.details);
});
document.querySelector('#dialog-content').addEventListener('click', event => {
  const button = event.target.closest('[data-apply]');
  if (button) openApplication(button.dataset.apply);
});
document.querySelector('#close-apply').addEventListener('click', () => applyDialog.close());

document.querySelector('#application-form').addEventListener('submit', event => {
  event.preventDefault();
  clearErrors();
  const name = document.querySelector('#applicant-name');
  const email = document.querySelector('#applicant-email');
  const portfolio = document.querySelector('#portfolio-url');
  let valid = true;
  if (name.value.trim().length < 2) { setFieldError(name, '#name-error', 'Please enter a name with at least 2 characters.'); valid = false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { setFieldError(email, '#email-error', 'Enter a valid email address.'); valid = false; }
  if (portfolio.value.trim()) {
    try { const url = new URL(portfolio.value); if (url.protocol !== 'https:') throw new Error('https required'); }
    catch { setFieldError(portfolio, '#portfolio-error', 'Use a valid HTTPS link.'); valid = false; }
  }
  if (!valid) {
    const firstInvalid = document.querySelector('[aria-invalid="true"]');
    firstInvalid?.focus();
    return;
  }
  document.querySelector('#success-message').hidden = false;
  document.querySelector('.submit-button').disabled = true;
  document.querySelector('.submit-button').textContent = 'Application complete ✓';
});

// A familiar keyboard shortcut focuses search; Escape closes native dialogs automatically.
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); searchInput.focus(); }
});

loadInternships();
