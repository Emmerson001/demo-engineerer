/**
 * Main Public Site Logic: Navbar, Dynamic Structure Loader, Contact Form Handler
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  loadFeaturedStructures();
  loadHomepageServices();
  initContactForm();
});

function initNavbar() {
  const toggler = document.querySelector('.mobile-toggler');
  const menu = document.querySelector('.nav-menu');

  if (toggler && menu) {
    toggler.addEventListener('click', () => {
      menu.classList.toggle('active');
    });
  }

  // Update Auth State in Navbar
  const navActions = document.querySelector('.nav-actions');
  if (navActions && window.Auth) {
    if (Auth.isLoggedIn()) {
      const user = Auth.getUser();
      const dashUrl = user.role === 'admin' ? '/admin/dashboard.html' : '/client/dashboard.html';
      navActions.innerHTML = `
        <a href="${dashUrl}" class="btn btn-primary btn-sm">
          <i class="fas fa-columns"></i> Dashboard
        </a>
        <button onclick="Auth.logout()" class="btn btn-outline btn-sm">Logout</button>
      `;
    } else {
      navActions.innerHTML = `
        <a href="/login.html" class="btn btn-outline btn-sm">Login</a>
        <a href="/register.html" class="btn btn-primary btn-sm">Register</a>
      `;
    }
  }
}

async function loadFeaturedStructures() {
  const container = document.getElementById('featured-structures-grid');
  if (!container) return;

  try {
    const res = await apiRequest('/structures');
    if (res.success && res.structures.length > 0) {
      const featured = res.structures.slice(0, 3);
      container.innerHTML = featured.map(st => `
        <div class="card">
          <div class="card-img-wrap">
            <img src="${st.image_url}" alt="${st.name}">
            <span class="card-badge">${st.structure_type}</span>
          </div>
          <div class="card-body">
            <h3 class="card-title">${st.name}</h3>
            <p class="card-text">${st.description.substring(0, 95)}...</p>
            <div class="card-meta">
              <div>
                <small style="color:var(--text-muted); font-size:0.75rem; display:block;">STARTING FROM</small>
                <span class="naira-price">${formatNaira(st.base_price)}</span>
              </div>
              <a href="/structure-details.html?id=${st.id}" class="btn btn-outline btn-sm">View Details</a>
            </div>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error('Failed to load featured structures', err);
  }
}

async function loadHomepageServices() {
  const container = document.getElementById('homepage-services-grid');
  if (!container) return;

  try {
    const res = await apiRequest('/services');
    if (res.success && res.services.length > 0) {
      container.innerHTML = res.services.slice(0, 6).map(srv => `
        <div class="card">
          <div class="card-img-wrap" style="height: 180px;">
            <img src="${srv.image_url}" alt="${srv.name}">
          </div>
          <div class="card-body">
            <h3 class="card-title" style="font-size:1.1rem;">${srv.name}</h3>
            <p class="card-text" style="font-size:0.85rem;">${srv.description}</p>
            <div class="card-meta">
              <span class="naira-price" style="font-size:1.1rem;">${formatNaira(srv.starting_price)}</span>
              <a href="/client/requests.html?service_id=${srv.id}" class="btn btn-primary btn-sm">Request</a>
            </div>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error('Failed to load services', err);
  }
}

function initContactForm() {
  const form = document.getElementById('public-contact-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      name: form.name.value,
      email: form.email.value,
      phone: form.phone ? form.phone.value : '',
      subject: form.subject ? form.subject.value : 'General Inquiry',
      message: form.message.value
    };

    try {
      const res = await apiRequest('/admin/contact', 'POST', data);
      if (res.success) {
        showToast(res.message, 'success');
        form.reset();
      }
    } catch (err) {
      // Toast handled in apiRequest
    }
  });
}
