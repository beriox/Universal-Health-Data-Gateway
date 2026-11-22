const SHEET_ID = '1_pQjLsQpNsI-mig92mTAZvsg8Rgu8Iz4jXHstZF97Zg';
const sampleProfile = {
  name: 'Giulia Rossi',
  birthDate: '1984-06-12',
  bloodType: '0 positivo',
  allergies: ['Penicillina'],
  therapies: ['Nessuna terapia continuativa dichiarata'],
  interventions: ['Appendicectomia · 2012'],
  contacts: [
    { name: 'Luca Rossi', relationship: 'Marito', phone: '' },
    { name: 'Anna Bianchi', relationship: 'Amica fidata', phone: '' },
  ],
};

let profile = structuredClone(sampleProfile);
let selectedFiles = [];
let toastTimer;
const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4400);
}

function formatDate(value) {
  if (!value) return 'Non indicata';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(parsed);
}

function asItems(value) {
  if (value == null || value === '') return [];
  const values = Array.isArray(value) ? value : [value];
  return values.map((entry) => {
    if (typeof entry === 'string' || typeof entry === 'number') return String(entry);
    if (entry && typeof entry === 'object') return entry.name || entry.label || entry.description || entry.value || JSON.stringify(entry);
    return '';
  }).filter(Boolean);
}

function initials(name) {
  return String(name || 'Visita Chiara').trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}

function renderList(selector, values, className = '') {
  const items = asItems(values);
  const container = $(selector);
  if (!items.length) {
    container.innerHTML = '<li class="empty-item">Nessuna informazione inserita</li>';
    return;
  }
  if (className === 'tag') {
    container.innerHTML = items.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join('');
  } else {
    container.innerHTML = items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  }
}

function renderContacts(contacts = []) {
  const list = $('#contacts-list');
  const entries = Array.isArray(contacts) ? contacts : [];
  $('#contact-count').textContent = `${entries.length} ${entries.length === 1 ? 'persona' : 'persone'}`;
  if (!entries.length) {
    list.innerHTML = '<div class="empty-files">Nessun contatto inserito. Puoi aggiungere una persona fidata.</div>';
    return;
  }
  list.innerHTML = entries.map((contact) => {
    const name = contact.name || contact.fullName || 'Contatto';
    const phone = String(contact.phone || contact.telephone || contact.mobile || '').trim();
    const tel = phone.replace(/[^\d+]/g, '');
    const callable = tel.length >= 7;
    return `<div class="contact-item"><span class="contact-avatar">${escapeHtml(initials(name))}</span><div class="contact-data"><strong>${escapeHtml(name)}</strong><span>${escapeHtml(contact.relationship || contact.relation || 'Contatto fidato')}${phone ? ` · ${escapeHtml(phone)}` : ''}</span></div>${callable ? `<a class="call-button" href="tel:${escapeHtml(tel)}" aria-label="Chiama ${escapeHtml(name)}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5 6 2l1.2 3-1.4 1.1a9 9 0 0 0 4.1 4.1L11 8.8l3 1.2-.5 2c-.2.8-1 1.3-1.8 1.2A11 11 0 0 1 2.8 4.3C2.7 3.5 3.2 2.7 4 2.5Z"/></svg>Chiama</a>` : '<button class="call-button disabled" type="button" disabled title="Aggiungi un numero per attivare la chiamata">Numero non inserito</button>'}</div>`;
  }).join('');
}

function renderProfile() {
  $('#patient-name').textContent = profile.name || profile.fullName || 'Nome non indicato';
  $('#person-avatar').textContent = initials(profile.name || profile.fullName);
  $('#patient-birthdate').textContent = formatDate(profile.birthDate || profile.dateOfBirth || profile.birth_date);
  $('#patient-blood').textContent = profile.bloodType || profile.blood_group || profile.bloodGroup || 'Non indicato';
  $('#patient-id').textContent = profile.updatedAt ? `Aggiornata il ${formatDate(profile.updatedAt)}` : 'Scheda dimostrativa';
  renderList('#allergies-list', profile.allergies || profile.allergiesKnown || profile.allergy, 'tag');
  renderList('#therapies-list', profile.therapies || profile.medications || profile.currentTherapies);
  renderList('#interventions-list', profile.interventions || profile.surgeries || profile.medicalHistory);
  renderContacts(profile.contacts || profile.emergencyContacts || profile.trustedContacts || []);
}

function normalizeProfile(raw) {
  const root = raw.profile || raw.patient || raw.person || raw;
  const first = (...keys) => keys.map((key) => root[key] ?? raw[key]).find((value) => value !== undefined && value !== null);
  const contacts = first('contacts', 'emergencyContacts', 'emergency_contacts', 'trustedContacts', 'caregivers') || [];
  return {
    name: first('name', 'fullName', 'full_name', 'patientName', 'patient_name') || [root.givenName, root.familyName].filter(Boolean).join(' '),
    birthDate: first('birthDate', 'birth_date', 'dateOfBirth', 'date_of_birth', 'dob'),
    bloodType: first('bloodType', 'blood_type', 'bloodGroup', 'blood_group'),
    allergies: first('allergies', 'allergy', 'allergiesKnown', 'allergies_known'),
    therapies: first('therapies', 'medications', 'currentTherapies', 'current_therapies', 'current_medications'),
    interventions: first('interventions', 'surgeries', 'medicalHistory', 'medical_history', 'procedures'),
    contacts: Array.isArray(contacts) ? contacts.map((contact) => typeof contact === 'string' ? { name: contact, relationship: 'Contatto fidato' } : ({
      name: contact.name || contact.fullName || contact.full_name || contact.displayName,
      relationship: contact.relationship || contact.relation || contact.role,
      phone: contact.phone || contact.telephone || contact.mobile || contact.phoneNumber,
    })) : [],
    updatedAt: first('updatedAt', 'updated_at', 'lastUpdated'),
  };
}

function getFilePresentation(file) {
  const type = file.type || '';
  const extension = file.name.split('.').pop().toLowerCase();
  if (type === 'application/pdf' || extension === 'pdf') return ['PDF', 'pdf', 'Documento PDF'];
  if (type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(extension)) return ['IMG', 'image', 'Immagine o scansione'];
  if (extension === 'json' || type === 'application/json') return ['JSON', 'json', 'Profilo sanitario'];
  if (['doc', 'docx', 'odt', 'rtf'].includes(extension)) return ['DOC', 'doc', 'Documento di testo'];
  if (['xls', 'xlsx', 'csv'].includes(extension)) return ['XLS', 'doc', 'Foglio di calcolo'];
  return [extension ? extension.slice(0, 4).toUpperCase() : 'FILE', '', 'Documento'];
}

function formatFileSize(size) {
  if (!size) return 'dimensione non disponibile';
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function renderFiles() {
  const list = $('#files-list');
  const banner = $('#drive-banner');
  const count = $('#file-count');
  const clearButton = $('#clear-files');
  count.innerHTML = `<i></i>${selectedFiles.length ? `${selectedFiles.length} ${selectedFiles.length === 1 ? 'file scelto' : 'file scelti'}` : 'Nessun file scelto'}`;
  clearButton.hidden = !selectedFiles.length;
  banner.hidden = Boolean(selectedFiles.length);
  if (!selectedFiles.length) {
    list.replaceChildren();
    return;
  }
  list.innerHTML = selectedFiles.map(({ file }, index) => {
    const [label, typeClass, description] = getFilePresentation(file);
    const parent = file.webkitRelativePath ? `${file.webkitRelativePath.split('/').slice(0, -1).join('/')} · ` : '';
    return `<div class="file-row"><span class="file-type-icon ${typeClass}">${escapeHtml(label)}</span><div class="file-meta"><strong>${escapeHtml(file.name)}</strong><span>${escapeHtml(parent)}${description} · ${formatFileSize(file.size)}</span></div><button class="file-open" type="button" data-file-index="${index}">${file.type.startsWith('image/') || file.type === 'application/pdf' ? 'Anteprima ↗' : 'Apri / scarica ↗'}</button></div>`;
  }).join('');
}

function clearSelectedFiles() {
  selectedFiles.forEach(({ url }) => URL.revokeObjectURL(url));
  selectedFiles = [];
  renderFiles();
  profile = structuredClone(sampleProfile);
  renderProfile();
  $('#updated-label').textContent = 'Dati dimostrativi';
  $('.demo-chip').innerHTML = '<span></span>DATI DI ESEMPIO';
  $('#export-status').textContent = 'Il file Excel si apre dal Google Sheet dimostrativo.';
}

async function addFiles(fileList) {
  const incoming = [...fileList];
  if (!incoming.length) return;
  const known = new Set(selectedFiles.map(({ file }) => `${file.name}:${file.size}:${file.lastModified}`));
  for (const file of incoming) {
    const key = `${file.name}:${file.size}:${file.lastModified}`;
    if (known.has(key)) continue;
    const url = URL.createObjectURL(file);
    selectedFiles.push({ file, url });
    known.add(key);
  }
  renderFiles();
  const profileFile = incoming.find((file) => file.name.toLowerCase().endsWith('.json'));
  if (profileFile) {
    try {
      profile = normalizeProfile(JSON.parse(await profileFile.text()));
      renderProfile();
      $('#updated-label').textContent = `Profilo letto da ${profileFile.name}`;
      $('.demo-chip').innerHTML = '<span></span>FILE SCELTO LOCALMENTE';
      showToast('Scheda compilata dal JSON selezionato. Resta in memoria solo finché la pagina è aperta.');
    } catch {
      showToast(`Il file ${profileFile.name} non contiene un JSON valido.`);
    }
  } else {
    showToast(`${incoming.length} ${incoming.length === 1 ? 'documento aggiunto' : 'documenti aggiunti'} solo a questa sessione.`);
  }
}

function openFile(index) {
  const entry = selectedFiles[index];
  if (!entry) return;
  const { file, url } = entry;
  if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
    $('#preview-title').textContent = file.name;
    $('#preview-frame').src = url;
    $('#preview-dialog').showModal();
    return;
  }
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.target = '_blank';
  link.rel = 'noopener';
  link.click();
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadExcel() {
  const exportUrl = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(SHEET_ID)}/export?format=xlsx`;
  window.open(exportUrl, '_blank', 'noopener,noreferrer');
  $('#export-status').textContent = 'Aperto l’export Google Sheet: se richiesto, accedi all’account Google che può vedere il file.';
}

function downloadCsv() {
  const rows = [
    ['Sezione', 'Informazione'],
    ['Nome e cognome', profile.name || profile.fullName || ''],
    ['Data di nascita', profile.birthDate || profile.dateOfBirth || ''],
    ['Gruppo sanguigno', profile.bloodType || profile.blood_group || ''],
    ['Allergie note', asItems(profile.allergies || profile.allergiesKnown).join('; ')],
    ['Terapie attuali', asItems(profile.therapies || profile.medications).join('; ')],
    ['Interventi rilevanti', asItems(profile.interventions || profile.surgeries).join('; ')],
    ...((profile.contacts || []).map((contact) => [`Contatto · ${contact.relationship || contact.relation || 'fidato'}`, `${contact.name || ''} ${contact.phone || ''}`.trim()])),
  ];
  const csv = '\ufeff' + rows.map((row) => row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'Visita-Chiara-scheda-rapida.csv');
}

function saveContact(event) {
  event.preventDefault();
  const name = $('#contact-name').value.trim();
  const relationship = $('#contact-relation').value.trim();
  const phone = $('#contact-phone').value.trim();
  if (!profile.contacts) profile.contacts = [];
  profile.contacts.push({ name, relationship, phone });
  renderContacts(profile.contacts);
  $('#contact-dialog').close();
  $('#contact-form').reset();
  showToast(phone ? 'Contatto aggiunto solo a questa sessione. Il pulsante Chiama è attivo.' : 'Contatto aggiunto solo a questa sessione. Aggiungi un numero per abilitare la chiamata.');
}

function handleFilePickerChange(event) {
  const files = [...event.target.files];
  event.target.value = '';
  void addFiles(files);
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !['https:', 'http:'].includes(location.protocol)) return;
  navigator.serviceWorker.register('./service-worker.js').catch(() => {
    // La demo resta utilizzabile anche quando il browser non consente l'installazione offline.
  });
}

function init() {
  renderProfile();
  renderFiles();
  $('#choose-files').addEventListener('click', () => $('#file-input').click());
  $('#choose-folder').addEventListener('click', () => $('#folder-input').click());
  $('#choose-photo').addEventListener('click', () => $('#photo-input').click());
  $('#file-input').addEventListener('change', handleFilePickerChange);
  $('#folder-input').addEventListener('change', handleFilePickerChange);
  $('#photo-input').addEventListener('change', handleFilePickerChange);
  $('#clear-files').addEventListener('click', clearSelectedFiles);
  $('#files-list').addEventListener('click', (event) => {
    const button = event.target.closest('[data-file-index]');
    if (button) openFile(Number(button.dataset.fileIndex));
  });
  $('#close-preview').addEventListener('click', () => $('#preview-dialog').close());
  $('#preview-dialog').addEventListener('close', () => { $('#preview-frame').src = 'about:blank'; });
  $('#download-excel').addEventListener('click', downloadExcel);
  $('#download-excel-top').addEventListener('click', downloadExcel);
  $('#download-csv').addEventListener('click', downloadCsv);
  $('#add-contact').addEventListener('click', () => $('#contact-dialog').showModal());
  $('#contact-form').addEventListener('submit', saveContact);
  $('#edit-profile').addEventListener('click', () => showToast('Per caricare dati sanitari nella scheda, scegli un file JSON tra i documenti.'));
  const links = [...document.querySelectorAll('.nav-link')];
  links.forEach((link) => link.addEventListener('click', () => links.forEach((item) => item.classList.toggle('active', item === link))));
  registerServiceWorker();
}

document.addEventListener('DOMContentLoaded', init);
