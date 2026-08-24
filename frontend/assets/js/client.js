/**
 * Client Portal JavaScript logic: Dashboard, Request Wizard, Projects, Quotations, Payments & Chat
 */

document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname.startsWith('/client/')) {
    Auth.protectPage('client');
    initClientSidebarUser();
    
    if (document.getElementById('client-dash-stats')) initClientDashboard();
    if (document.getElementById('client-request-form')) initRequestWizard();
    if (document.getElementById('client-projects-list')) initClientProjects();
    if (document.getElementById('client-quotations-list')) initClientQuotations();
    if (document.getElementById('client-payments-list')) initClientPayments();
    if (document.getElementById('client-chat-messages')) initClientChat();
  }
});

function initClientSidebarUser() {
  const user = Auth.getUser();
  const userBox = document.getElementById('sidebar-user-info');
  if (userBox && user) {
    userBox.innerHTML = `
      <div class="user-avatar">${user.full_name.charAt(0)}</div>
      <div>
        <div style="color:#FFF; font-weight:700; font-size:0.9rem;">${user.full_name}</div>
        <small style="color:#94A3B8;">${user.email}</small>
      </div>
    `;
  }
}

async function initClientDashboard() {
  try {
    const [reqRes, projRes, quotRes, payRes] = await Promise.all([
      apiRequest('/project-requests'),
      apiRequest('/projects'),
      apiRequest('/quotations'),
      apiRequest('/payments')
    ]);

    const activeProj = projRes.projects.filter(p => p.status === 'In Progress' || p.status === 'Approved').length;
    const pendingReq = reqRes.requests.filter(r => r.status === 'Pending' || r.status === 'Under Review').length;
    const approvedProj = projRes.projects.filter(p => p.status === 'Approved' || p.status === 'Completed').length;
    
    // Balance calculation
    const totalBudget = projRes.projects.reduce((sum, p) => sum + Number(p.budget), 0);
    const verifiedPaid = payRes.payments.filter(p => p.status === 'Verified').reduce((sum, p) => sum + Number(p.amount), 0);
    const outstanding = Math.max(0, totalBudget - verifiedPaid);

    const statsContainer = document.getElementById('client-dash-stats');
    if (statsContainer) {
      statsContainer.innerHTML = `
        <div class="stat-card">
          <div class="stat-icon"><i class="fas fa-hard-hat"></i></div>
          <div>
            <div class="stat-val">${activeProj}</div>
            <div class="stat-lbl">Active Projects</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="color:var(--accent-amber); background:rgba(230,126,34,0.15);"><i class="fas fa-file-signature"></i></div>
          <div>
            <div class="stat-val">${pendingReq}</div>
            <div class="stat-lbl">Pending Requests</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="color:#10B981; background:rgba(16,185,129,0.15);"><i class="fas fa-check-circle"></i></div>
          <div>
            <div class="stat-val">${approvedProj}</div>
            <div class="stat-lbl">Approved Projects</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="color:#EF4444; background:rgba(239,68,68,0.15);"><i class="fas fa-wallet"></i></div>
          <div>
            <div class="stat-val" style="font-size:1.4rem;">${formatNaira(outstanding)}</div>
            <div class="stat-lbl">Outstanding Balance</div>
          </div>
        </div>
      `;
    }

    // Render Recent Projects in Dashboard
    const recentProjTable = document.getElementById('client-recent-projects-table');
    if (recentProjTable && projRes.projects) {
      recentProjTable.innerHTML = projRes.projects.slice(0, 3).map(p => `
        <tr>
          <td><strong>${p.title}</strong><br><small style="color:var(--text-muted);">${p.location}</small></td>
          <td>${getStatusBadgeHTML(p.status)}</td>
          <td style="width:180px;">
            <div style="font-size:0.8rem; font-weight:700; margin-bottom:4px;">${p.progress_percentage}% Completed</div>
            <div class="progress-container"><div class="progress-bar-fill" style="width:${p.progress_percentage}%"></div></div>
          </td>
          <td><strong>${formatNaira(p.budget)}</strong></td>
          <td><a href="/client/project-details.html?id=${p.id}" class="btn btn-outline btn-sm">View Details</a></td>
        </tr>
      `).join('');
    }
  } catch (err) {
    console.error('Client dashboard load error', err);
  }
}

function initRequestWizard() {
  const form = document.getElementById('client-request-form');
  if (!form) return;

  const urlParams = new URLSearchParams(window.location.search);
  const preSelectedStructure = urlParams.get('structure_id');
  const preSelectedService = urlParams.get('service_id');

  if (preSelectedStructure) form.structure_id.value = preSelectedStructure;
  if (preSelectedService) form.service_id.value = preSelectedService;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(form);

    try {
      const res = await apiRequest('/project-requests', 'POST', formData, true);
      if (res.success) {
        showToast(res.message, 'success');
        setTimeout(() => window.location.href = '/client/requests.html', 1200);
      }
    } catch (err) {
      // Handled in apiRequest
    }
  });
}

async function initClientProjects() {
  const container = document.getElementById('client-projects-list');
  if (!container) return;

  try {
    const res = await apiRequest('/projects');
    if (res.success && res.projects.length > 0) {
      container.innerHTML = res.projects.map(p => `
        <div class="card" style="margin-bottom:24px; padding:24px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
            <div>
              <h3 style="font-size:1.3rem;">${p.title}</h3>
              <p style="color:var(--text-muted); font-size:0.9rem;"><i class="fas fa-map-marker-alt"></i> ${p.location}</p>
            </div>
            <div>${getStatusBadgeHTML(p.status)}</div>
          </div>

          <div style="margin-bottom:20px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-weight:700;">
              <span>Overall Construction Progress</span>
              <span>${p.progress_percentage}%</span>
            </div>
            <div class="progress-container" style="height:14px;"><div class="progress-bar-fill" style="width:${p.progress_percentage}%"></div></div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-color); padding-top:16px;">
            <div>
              <small style="color:var(--text-muted); display:block;">Contract Budget</small>
              <span class="naira-price" style="font-size:1.2rem;">${formatNaira(p.budget)}</span>
            </div>
            <a href="/client/project-details.html?id=${p.id}" class="btn btn-primary btn-sm">Track Milestones</a>
          </div>
        </div>
      `).join('');
    } else {
      container.innerHTML = '<div style="text-align:center; padding:40px;">No active construction projects assigned yet.</div>';
    }
  } catch (err) {
    container.innerHTML = '<p style="color:red;">Failed to load projects.</p>';
  }
}

async function initClientQuotations() {
  const container = document.getElementById('client-quotations-list');
  if (!container) return;

  try {
    const res = await apiRequest('/quotations');
    if (res.success && res.quotations.length > 0) {
      container.innerHTML = res.quotations.map(q => `
        <div class="card" style="margin-bottom:24px; padding:24px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
            <div>
              <span style="font-weight:800; color:var(--accent-gold);">${q.quote_number}</span>
              <h3 style="font-size:1.2rem; margin-top:4px;">${q.description}</h3>
            </div>
            <div>${getStatusBadgeHTML(q.status)}</div>
          </div>

          <div style="background:#F8FAFC; padding:16px; border-radius:8px; margin-bottom:20px; display:grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap:12px;">
            <div><small style="color:var(--text-muted);">Materials</small><div><strong>${formatNaira(q.materials_cost)}</strong></div></div>
            <div><small style="color:var(--text-muted);">Labour</small><div><strong>${formatNaira(q.labour_cost)}</strong></div></div>
            <div><small style="color:var(--text-muted);">Architectural/Eng.</small><div><strong>${formatNaira(q.architectural_cost + q.engineering_cost)}</strong></div></div>
            <div><small style="color:var(--text-muted);">VAT (7.5%)</small><div><strong>7.5% Included</strong></div></div>
            <div><small style="color:var(--text-muted);">Total Cost</small><div class="naira-price" style="font-size:1.1rem; color:var(--primary-dark);">${formatNaira(q.total_amount)}</div></div>
          </div>

          ${q.status === 'Sent' ? `
            <div style="display:flex; gap:12px; justify-content:flex-end;">
              <button onclick="respondQuote('${q.id}', 'Reject')" class="btn btn-outline btn-sm" style="border-color:#EF4444; color:#EF4444;">Reject</button>
              <button onclick="respondQuote('${q.id}', 'Accept')" class="btn btn-primary btn-sm"><i class="fas fa-check"></i> Accept & Approve Quotation</button>
            </div>
          ` : ''}
        </div>
      `).join('');
    } else {
      container.innerHTML = '<div style="text-align:center; padding:40px;">No quotations issued yet.</div>';
    }
  } catch (err) {
    container.innerHTML = '<p style="color:red;">Failed to load quotations.</p>';
  }
}

async function respondQuote(quoteId, action) {
  if (!confirm(`Are you sure you want to ${action.toLowerCase()} this quotation?`)) return;

  try {
    const res = await apiRequest(`/quotations/${quoteId}/respond`, 'PUT', { action });
    if (res.success) {
      showToast(res.message, 'success');
      setTimeout(() => window.location.reload(), 1000);
    }
  } catch (err) {
    // Handled
  }
}

async function initClientPayments() {
  const container = document.getElementById('client-payments-table');
  const form = document.getElementById('submit-payment-form');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = {
        project_id: form.project_id.value,
        amount: Number(form.amount.value),
        payment_method: form.payment_method.value,
        reference: form.reference.value,
        notes: form.notes ? form.notes.value : ''
      };

      try {
        const res = await apiRequest('/payments', 'POST', data);
        if (res.success) {
          showToast(res.message, 'success');
          form.reset();
          closeModal('payment-modal');
          setTimeout(() => window.location.reload(), 1000);
        }
      } catch (err) {}
    });
  }

  if (container) {
    try {
      const res = await apiRequest('/payments');
      if (res.success && res.payments.length > 0) {
        container.innerHTML = res.payments.map(pay => `
          <tr>
            <td><strong>${pay.payment_id_code}</strong></td>
            <td>${pay.project_title || 'Project'}</td>
            <td><strong class="naira-price" style="font-size:0.95rem;">${formatNaira(pay.amount)}</strong></td>
            <td><code style="background:#F1F5F9; padding:2px 6px; border-radius:4px;">${pay.reference}</code></td>
            <td>${getStatusBadgeHTML(pay.status)}</td>
            <td>${new Date(pay.payment_date).toLocaleDateString('en-NG')}</td>
          </tr>
        `).join('');
      } else {
        container.innerHTML = '<tr><td colspan="6" style="text-align:center;">No payment records found.</td></tr>';
      }
    } catch (err) {}
  }
}

async function initClientChat() {
  const chatBox = document.getElementById('client-chat-messages');
  const form = document.getElementById('client-chat-form');

  if (!chatBox) return;

  async function loadMessages() {
    try {
      const res = await apiRequest('/messages');
      if (res.success) {
        const user = Auth.getUser();
        chatBox.innerHTML = res.messages.map(m => `
          <div class="msg-bubble ${m.sender_id === user.id ? 'msg-outgoing' : 'msg-incoming'}">
            <small style="font-size:0.7rem; opacity:0.8; display:block;">${m.sender_name || 'Admin'}</small>
            <div>${m.message}</div>
          </div>
        `).join('');
        chatBox.scrollTop = chatBox.scrollHeight;
      }
    } catch (err) {}
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = form.message_text.value.trim();
      if (!msg) return;

      try {
        const res = await apiRequest('/messages', 'POST', { message: msg });
        if (res.success) {
          form.message_text.value = '';
          loadMessages();
        }
      } catch (err) {}
    });
  }

  loadMessages();
}

window.respondQuote = respondQuote;
