/**
 * UI Component Helpers: Toast messages, modals, progress bars, and badges
 */

function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconClass = 'fa-info-circle';
  if (type === 'success') iconClass = 'fa-check-circle';
  if (type === 'error') iconClass = 'fa-exclamation-circle';

  toast.innerHTML = `
    <i class="fas ${iconClass}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

function getStatusBadgeHTML(status) {
  let badgeClass = 'badge-pending';
  if (['Approved', 'Client Accepted', 'Verified', 'Completed'].includes(status)) badgeClass = 'badge-approved';
  if (['In Progress', 'Under Review', 'Quotation Sent'].includes(status)) badgeClass = 'badge-progress';
  if (['Rejected', 'Cancelled'].includes(status)) badgeClass = 'badge-rejected';

  return `<span class="badge ${badgeClass}">${status}</span>`;
}

window.showToast = showToast;
window.openModal = openModal;
window.closeModal = closeModal;
window.getStatusBadgeHTML = getStatusBadgeHTML;
