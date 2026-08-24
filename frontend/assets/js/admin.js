/**
 * Admin Dashboard & Management Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname.startsWith('/admin/')) {
    Auth.protectPage('admin');
    initAdminSidebarUser();

    if (document.getElementById('admin-dash-stats')) initAdminDashboard();
    if (document.getElementById('admin-clients-table')) initAdminClients();
    if (document.getElementById('admin-structures-table')) initAdminStructures();
    if (document.getElementById('admin-services-table')) initAdminServices();
    if (document.getElementById('admin-requests-table')) initAdminRequests();
    if (document.getElementById('admin-projects-table')) initAdminProjects();
    if (document.getElementById('admin-quotation-builder')) initQuotationBuilder();
    if (document.getElementById('admin-payments-table')) initAdminPayments();
  }
});

function initAdminSidebarUser() {
  const user = Auth.getUser();
  const userBox = document.getElementById('admin-sidebar-user-info');
  if (userBox && user) {
    userBox.innerHTML = `
      <div class="user-avatar" style="background:var(--accent-amber);">${user.full_name.charAt(0)}</div>
      <div>
        <div style="color:#FFF; font-weight:700; font-size:0.9rem;">${user.full_name}</div>
        <small style="color:var(--accent-gold);">SYSTEM ADMINISTRATOR</small>
      </div>
    `;
  }
}

async function initAdminDashboard() {
  try {
    const res = await apiRequest('/admin/dashboard-stats');
    if (res.success && res.stats) {
      const st = res.stats;
      const statsBox = document.getElementById('admin-dash-stats');
      if (statsBox) {
        statsBox.innerHTML = `
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-users"></i></div>
            <div>
              <div class="stat-val">${st.totalClients}</div>
              <div class="stat-lbl">Total Clients</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="color:#10B981; background:rgba(16,185,129,0.15);"><i class="fas fa-coins"></i></div>
            <div>
              <div class="stat-val" style="font-size:1.35rem;">${formatNaira(st.totalRevenue)}</div>
              <div class="stat-lbl">Total Revenue Collected</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="color:var(--accent-amber); background:rgba(230,126,34,0.15);"><i class="fas fa-hammer"></i></div>
            <div>
              <div class="stat-val">${st.activeProjects}</div>
              <div class="stat-lbl">Active Projects</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="color:#EF4444; background:rgba(239,68,68,0.15);"><i class="fas fa-file-invoice"></i></div>
            <div>
              <div class="stat-val">${st.pendingRequests}</div>
              <div class="stat-lbl">Pending Requests</div>
            </div>
          </div>
        `;
      }

      // Render Recent Activity Requests
      const reqTable = document.getElementById('admin-recent-requests');
      if (reqTable && res.recentRequests) {
        reqTable.innerHTML = res.recentRequests.map(r => `
          <tr>
            <td><strong>${r.client_name}</strong></td>
            <td>${r.project_type}</td>
            <td>${r.location}</td>
            <td><strong>${formatNaira(r.budget)}</strong></td>
            <td>${getStatusBadgeHTML(r.status)}</td>
          </tr>
        `).join('');
      }
    }
  } catch (err) {
    console.error('Admin dashboard stats load error', err);
  }
}

async function initAdminClients() {
  const container = document.getElementById('admin-clients-table');
  if (!container) return;

  try {
    const res = await apiRequest('/admin/clients');
    if (res.success && res.clients.length > 0) {
      container.innerHTML = res.clients.map(c => `
        <tr>
          <td>
            <strong>${c.full_name}</strong><br>
            <small style="color:var(--text-muted);">${c.email}</small>
          </td>
          <td>${c.phone || 'N/A'}</td>
          <td>${c.address || 'Nigeria'}</td>
          <td><span class="badge badge-approved">${c.projectCount} Projects</span></td>
          <td><span class="badge ${c.is_active ? 'badge-verified' : 'badge-rejected'}">${c.is_active ? 'Active' : 'Disabled'}</span></td>
          <td>
            <button onclick="toggleClient('${c.id}')" class="btn btn-outline btn-sm">
              ${c.is_active ? 'Disable' : 'Enable'}
            </button>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {}
}

async function toggleClient(clientId) {
  try {
    const res = await apiRequest(`/admin/clients/${clientId}/toggle-status`, 'PUT');
    if (res.success) {
      showToast(res.message, 'success');
      setTimeout(() => window.location.reload(), 800);
    }
  } catch (err) {}
}

async function initAdminStructures() {
  const container = document.getElementById('admin-structures-table');
  const form = document.getElementById('add-structure-form');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(form);

      try {
        const res = await apiRequest('/structures', 'POST', formData, true);
        if (res.success) {
          showToast(res.message, 'success');
          form.reset();
          closeModal('structure-modal');
          setTimeout(() => window.location.reload(), 1000);
        }
      } catch (err) {}
    });
  }

  if (container) {
    try {
      const res = await apiRequest('/structures');
      if (res.success && res.structures.length > 0) {
        container.innerHTML = res.structures.map(st => `
          <tr>
            <td>
              <div style="display:flex; align-items:center; gap:12px;">
                <img src="${st.image_url}" style="width:50px; height:40px; object-fit:cover; border-radius:4px;">
                <strong>${st.name}</strong>
              </div>
            </td>
            <td>${st.structure_type}</td>
            <td><strong class="naira-price" style="font-size:0.95rem;">${formatNaira(st.base_price)}</strong></td>
            <td>${st.bedrooms} Beds / ${st.floors} Flrs</td>
            <td>${st.estimated_duration || '6-10 Mos'}</td>
            <td>
              <button onclick="deleteStructure('${st.id}')" class="btn btn-outline btn-sm" style="border-color:#EF4444; color:#EF4444;">Delete</button>
            </td>
          </tr>
        `).join('');
      }
    } catch (err) {}
  }
}

async function deleteStructure(id) {
  if (!confirm('Are you sure you want to delete this structure package?')) return;
  try {
    const res = await apiRequest(`/structures/${id}`, 'DELETE');
    if (res.success) {
      showToast(res.message, 'success');
      setTimeout(() => window.location.reload(), 800);
    }
  } catch (err) {}
}

async function initAdminServices() {
  const container = document.getElementById('admin-services-table');
  if (!container) return;

  try {
    const res = await apiRequest('/services');
    if (res.success && res.services.length > 0) {
      container.innerHTML = res.services.map(s => `
        <tr>
          <td><strong>${s.name}</strong></td>
          <td>${s.category}</td>
          <td><strong class="naira-price" style="font-size:0.95rem;">${formatNaira(s.starting_price)}</strong></td>
          <td>${s.duration_estimate}</td>
          <td><span class="badge badge-approved">Active</span></td>
        </tr>
      `).join('');
    }
  } catch (err) {}
}

async function initAdminRequests() {
  const container = document.getElementById('admin-requests-table');
  if (!container) return;

  try {
    const res = await apiRequest('/project-requests');
    if (res.success && res.requests.length > 0) {
      container.innerHTML = res.requests.map(r => `
        <tr>
          <td><strong>${r.client_name}</strong></td>
          <td>${r.project_type}</td>
          <td>${r.location}</td>
          <td><strong>${formatNaira(r.budget)}</strong></td>
          <td>${getStatusBadgeHTML(r.status)}</td>
          <td>
            <button onclick="openQuotationModal('${r.id}', '${r.client_id}')" class="btn btn-primary btn-sm">Issue Quote</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {}
}

async function initAdminProjects() {
  const container = document.getElementById('admin-projects-table');
  if (!container) return;

  try {
    const res = await apiRequest('/projects');
    if (res.success && res.projects.length > 0) {
      container.innerHTML = res.projects.map(p => `
        <tr>
          <td><strong>${p.title}</strong><br><small>${p.client_name}</small></td>
          <td>${p.location}</td>
          <td><strong class="naira-price" style="font-size:0.95rem;">${formatNaira(p.budget)}</strong></td>
          <td style="width:160px;">
            <div style="font-size:0.8rem; font-weight:700;">${p.progress_percentage}%</div>
            <div class="progress-container"><div class="progress-bar-fill" style="width:${p.progress_percentage}%"></div></div>
          </td>
          <td>${getStatusBadgeHTML(p.status)}</td>
          <td>
            <button onclick="updateProjectProgressPrompt('${p.id}', ${p.progress_percentage})" class="btn btn-outline btn-sm">Update %</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {}
}

async function updateProjectProgressPrompt(projectId, currentPct) {
  const newPct = prompt('Enter updated construction progress percentage (0 - 100):', currentPct);
  if (newPct === null) return;
  const num = Number(newPct);
  if (isNaN(num) || num < 0 || num > 100) {
    alert('Please enter a valid percentage between 0 and 100.');
    return;
  }

  try {
    const res = await apiRequest(`/projects/${projectId}/progress`, 'PUT', { progress_percentage: num });
    if (res.success) {
      showToast(res.message, 'success');
      setTimeout(() => window.location.reload(), 800);
    }
  } catch (err) {}
}

function initQuotationBuilder() {
  const form = document.getElementById('admin-quotation-builder-form');
  if (!form) return;

  // Auto-calculate Totals in ₦
  const calcInputs = ['mat_cost', 'lab_cost', 'arch_cost', 'eng_cost', 'disc_cost'];
  calcInputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', calculateQuotationTotal);
  });

  function calculateQuotationTotal() {
    const mat = Number(document.getElementById('mat_cost').value) || 0;
    const lab = Number(document.getElementById('lab_cost').value) || 0;
    const arch = Number(document.getElementById('arch_cost').value) || 0;
    const eng = Number(document.getElementById('eng_cost').value) || 0;
    const disc = Number(document.getElementById('disc_cost').value) || 0;

    const subtotal = mat + lab + arch + eng - disc;
    const vat = subtotal * 0.075; // 7.5% Nigerian VAT
    const grandTotal = Math.max(0, subtotal + vat);

    document.getElementById('quote-subtotal-disp').innerText = formatNaira(subtotal);
    document.getElementById('quote-vat-disp').innerText = formatNaira(vat);
    document.getElementById('quote-total-disp').innerText = formatNaira(grandTotal);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      request_id: form.request_id.value,
      client_id: form.client_id.value,
      description: form.description.value,
      materials_cost: Number(form.materials_cost.value),
      labour_cost: Number(form.labour_cost.value),
      architectural_cost: Number(form.architectural_cost.value),
      engineering_cost: Number(form.engineering_cost.value),
      discount: Number(form.discount.value),
      valid_until: form.valid_until.value
    };

    try {
      const res = await apiRequest('/quotations', 'POST', data);
      if (res.success) {
        showToast(res.message, 'success');
        closeModal('quotation-modal');
        setTimeout(() => window.location.reload(), 1000);
      }
    } catch (err) {}
  });
}

function openQuotationModal(requestId, clientId) {
  const modal = document.getElementById('quotation-modal');
  if (modal) {
    document.getElementById('quote_request_id').value = requestId;
    document.getElementById('quote_client_id').value = clientId;
    openModal('quotation-modal');
  }
}

async function initAdminPayments() {
  const container = document.getElementById('admin-payments-table');
  if (!container) return;

  try {
    const res = await apiRequest('/payments');
    if (res.success && res.payments.length > 0) {
      container.innerHTML = res.payments.map(pay => `
        <tr>
          <td><strong>${pay.client_name || 'Client'}</strong></td>
          <td>${pay.project_title || 'Project'}</td>
          <td><strong class="naira-price" style="font-size:0.95rem;">${formatNaira(pay.amount)}</strong></td>
          <td><code style="background:#F1F5F9; padding:2px 6px; border-radius:4px;">${pay.reference}</code></td>
          <td>${getStatusBadgeHTML(pay.status)}</td>
          <td>
            ${pay.status === 'Pending' ? `
              <button onclick="verifyPaymentStatus('${pay.id}', 'Verified')" class="btn btn-primary btn-sm"><i class="fas fa-check"></i> Verify</button>
              <button onclick="verifyPaymentStatus('${pay.id}', 'Rejected')" class="btn btn-outline btn-sm" style="border-color:#EF4444; color:#EF4444;">Reject</button>
            ` : '<span>Actioned</span>'}
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {}
}

async function verifyPaymentStatus(paymentId, status) {
  if (!confirm(`Mark payment status as ${status}?`)) return;
  try {
    const res = await apiRequest(`/payments/${paymentId}/verify`, 'PUT', { status });
    if (res.success) {
      showToast(res.message, 'success');
      setTimeout(() => window.location.reload(), 800);
    }
  } catch (err) {}
}

window.toggleClient = toggleClient;
window.deleteStructure = deleteStructure;
window.openQuotationModal = openQuotationModal;
window.updateProjectProgressPrompt = updateProjectProgressPrompt;
window.verifyPaymentStatus = verifyPaymentStatus;
