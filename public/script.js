const API = '/api/students';

const ledgerBody = document.getElementById('ledgerBody');
const emptyState = document.getElementById('emptyState');
const statTotal = document.getElementById('statTotal');
const searchInput = document.getElementById('searchInput');

const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.getElementById('modalTitle');
const studentForm = document.getElementById('studentForm');
const formError = document.getElementById('formError');
const saveBtn = document.getElementById('saveBtn');

const confirmOverlay = document.getElementById('confirmOverlay');
const confirmText = document.getElementById('confirmText');
const toast = document.getElementById('toast');

let pendingDeleteId = null;
let searchTimer = null;

// ---- Rendering ----

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

function renderRows(students) {
  statTotal.textContent = students.length;

  if (!students.length) {
    ledgerBody.innerHTML = '';
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  ledgerBody.innerHTML = students.map(s => `
    <tr data-id="${s.id}">
      <td><span class="roll-badge">${escapeHtml(s.rollNo)}</span></td>
      <td class="name-cell">
        ${escapeHtml(s.name)}
        ${s.dob ? `<small>DOB: ${escapeHtml(s.dob)}</small>` : ''}
      </td>
      <td>${escapeHtml(s.className)}</td>
      <td class="contact-cell">
        ${s.email ? escapeHtml(s.email) + '<br>' : ''}${s.phone ? escapeHtml(s.phone) : ''}
        ${!s.email && !s.phone ? '<span style="opacity:.5">—</span>' : ''}
      </td>
      <td>
        <div class="row-actions">
          <button class="icon-btn" data-action="edit" data-id="${s.id}">Edit</button>
          <button class="icon-btn danger" data-action="delete" data-id="${s.id}">Remove</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ---- Data fetching ----

async function loadStudents(search = '') {
  const url = search ? `${API}?search=${encodeURIComponent(search)}` : API;
  const res = await fetch(url);
  const students = await res.json();
  renderRows(students);
}

function showToast(msg) {
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { toast.hidden = true; }, 2400);
}

// ---- Modal control ----

function openModal(student = null) {
  studentForm.reset();
  formError.hidden = true;
  document.getElementById('studentId').value = student?.id ?? '';
  modalTitle.textContent = student ? 'Edit entry' : 'New entry';
  saveBtn.textContent = student ? 'Save changes' : 'Save entry';

  if (student) {
    document.getElementById('name').value = student.name;
    document.getElementById('rollNo').value = student.rollNo;
    document.getElementById('className').value = student.className;
    document.getElementById('dob').value = student.dob || '';
    document.getElementById('email').value = student.email || '';
    document.getElementById('phone').value = student.phone || '';
    document.getElementById('address').value = student.address || '';
  }

  modalOverlay.hidden = false;
  document.getElementById('name').focus();
}

function closeModal() {
  modalOverlay.hidden = true;
}

document.getElementById('openAddBtn').addEventListener('click', () => openModal());
document.getElementById('emptyAddBtn').addEventListener('click', () => openModal());
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('cancelBtn').addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });

// ---- Form submit (create / update) ----

studentForm.addEventListener('submit', async e => {
  e.preventDefault();
  formError.hidden = true;

  const id = document.getElementById('studentId').value;
  const payload = {
    name: document.getElementById('name').value,
    rollNo: document.getElementById('rollNo').value,
    className: document.getElementById('className').value,
    dob: document.getElementById('dob').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    address: document.getElementById('address').value,
  };

  saveBtn.disabled = true;
  try {
    const res = await fetch(id ? `${API}/${id}` : API, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      formError.textContent = (data.errors && data.errors.join(' ')) || 'Something went wrong.';
      formError.hidden = false;
      return;
    }

    closeModal();
    showToast(id ? 'Entry updated.' : 'New entry added to the register.');
    loadStudents(searchInput.value.trim());
  } catch (err) {
    formError.textContent = 'Could not reach the server. Please try again.';
    formError.hidden = false;
  } finally {
    saveBtn.disabled = false;
  }
});

// ---- Row actions: edit / delete ----

ledgerBody.addEventListener('click', async e => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;

  if (btn.dataset.action === 'edit') {
    const res = await fetch(`${API}/${id}`);
    const student = await res.json();
    openModal(student);
  }

  if (btn.dataset.action === 'delete') {
    const row = btn.closest('tr');
    const name = row.querySelector('.name-cell').childNodes[0].textContent.trim();
    pendingDeleteId = id;
    confirmText.textContent = `“${name}” will be permanently removed from the register.`;
    confirmOverlay.hidden = false;
  }
});

document.getElementById('confirmCancel').addEventListener('click', () => {
  confirmOverlay.hidden = true;
  pendingDeleteId = null;
});

document.getElementById('confirmDelete').addEventListener('click', async () => {
  if (!pendingDeleteId) return;
  await fetch(`${API}/${pendingDeleteId}`, { method: 'DELETE' });
  confirmOverlay.hidden = true;
  pendingDeleteId = null;
  showToast('Entry removed.');
  loadStudents(searchInput.value.trim());
});

// ---- Search ----

searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadStudents(searchInput.value.trim()), 220);
});

// ---- Init ----

loadStudents();
