/**
 * Structures Catalog & Details Logic
 * Supports filtering by Category, Bedrooms, Floors, and Price Range in ₦.
 */

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('structures-catalog-grid')) {
    initStructuresCatalog();
  }

  if (document.getElementById('structure-detail-view')) {
    initStructureDetailView();
  }
});

async function initStructuresCatalog() {
  const container = document.getElementById('structures-catalog-grid');
  const categoryFilter = document.getElementById('filter-category');
  const bedroomFilter = document.getElementById('filter-bedrooms');
  const floorFilter = document.getElementById('filter-floors');
  const priceFilter = document.getElementById('filter-price');
  const searchInput = document.getElementById('filter-search');

  async function fetchAndRender() {
    container.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding: 40px;"><i class="fas fa-spinner fa-spin fa-2x"></i><p>Loading construction packages...</p></div>';

    let queryParams = [];
    if (categoryFilter && categoryFilter.value !== 'All') queryParams.push(`category=${encodeURIComponent(categoryFilter.value)}`);
    if (bedroomFilter && bedroomFilter.value !== 'Any') queryParams.push(`bedrooms=${encodeURIComponent(bedroomFilter.value)}`);
    if (floorFilter && floorFilter.value !== 'Any') queryParams.push(`floors=${encodeURIComponent(floorFilter.value)}`);
    if (priceFilter && priceFilter.value) queryParams.push(`max_price=${encodeURIComponent(priceFilter.value)}`);
    if (searchInput && searchInput.value) queryParams.push(`search=${encodeURIComponent(searchInput.value)}`);

    const queryString = queryParams.length > 0 ? '?' + queryParams.join('&') : '';

    try {
      const res = await apiRequest(`/structures${queryString}`);
      if (res.success && res.structures.length > 0) {
        container.innerHTML = res.structures.map(st => `
          <div class="card">
            <div class="card-img-wrap">
              <img src="${st.image_url}" alt="${st.name}">
              <span class="card-badge">${st.structure_type}</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">${st.name}</h3>
              <p class="card-text">${st.description.substring(0, 100)}...</p>
              
              <div style="display:flex; gap:12px; margin-bottom: 16px; font-size: 0.85rem; color: var(--text-muted);">
                ${st.bedrooms > 0 ? `<span><i class="fas fa-bed"></i> ${st.bedrooms} Beds</span>` : ''}
                ${st.bathrooms > 0 ? `<span><i class="fas fa-bath"></i> ${st.bathrooms} Baths</span>` : ''}
                ${st.floors > 0 ? `<span><i class="fas fa-layer-group"></i> ${st.floors} Floors</span>` : ''}
                <span><i class="fas fa-ruler-combined"></i> ${st.estimated_area || 'Standard'}</span>
              </div>

              <div class="card-meta">
                <div>
                  <small style="color:var(--text-muted); font-size:0.75rem; display:block;">STARTING FROM</small>
                  <span class="naira-price">${formatNaira(st.base_price)}</span>
                </div>
                <a href="/structure-details.html?id=${st.id}" class="btn btn-primary btn-sm">View Package</a>
              </div>
            </div>
          </div>
        `).join('');
      } else {
        container.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:60px 20px;">
          <i class="fas fa-search fa-3x" style="color:var(--text-muted); margin-bottom:16px;"></i>
          <h3>No Construction Structures Found</h3>
          <p style="color:var(--text-muted);">Try adjusting your filter criteria or search keywords.</p>
        </div>`;
      }
    } catch (err) {
      container.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:40px; color:red;">Failed to load structure catalog.</div>`;
    }
  }

  // Attach filter event listeners
  [categoryFilter, bedroomFilter, floorFilter, priceFilter].forEach(el => {
    if (el) el.addEventListener('change', fetchAndRender);
  });

  if (searchInput) {
    let timeout = null;
    searchInput.addEventListener('keyup', () => {
      clearTimeout(timeout);
      timeout = setTimeout(fetchAndRender, 400);
    });
  }

  fetchAndRender();
}

async function initStructureDetailView() {
  const container = document.getElementById('structure-detail-view');
  const urlParams = new URLSearchParams(window.location.search);
  const structureId = urlParams.get('id');

  if (!structureId) {
    window.location.href = '/structures.html';
    return;
  }

  try {
    const res = await apiRequest(`/structures/${structureId}`);
    if (res.success && res.structure) {
      const st = res.structure;
      
      container.innerHTML = `
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:40px; align-items:start;">
          <div>
            <div style="border-radius:var(--radius-md); overflow:hidden; border:1px solid var(--border-color); margin-bottom:16px;">
              <img id="main-detail-img" src="${st.image_url}" alt="${st.name}" style="width:100%; height:400px; object-fit:cover;">
            </div>
            ${st.gallery && st.gallery.length > 0 ? `
              <div style="display:flex; gap:12px; overflow-x:auto;">
                ${st.gallery.map(imgUrl => `
                  <img src="${imgUrl}" onclick="document.getElementById('main-detail-img').src='${imgUrl}'" style="width:80px; height:60px; object-fit:cover; border-radius:6px; cursor:pointer; border:2px solid var(--border-color);">
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div>
            <span class="badge badge-approved" style="margin-bottom:12px;">${st.structure_type}</span>
            <h1 style="font-size:2.4rem; margin-bottom:12px;">${st.name}</h1>
            <p style="color:var(--text-muted); font-size:1.05rem; margin-bottom:24px;">${st.description}</p>

            <div style="background:var(--bg-white); padding:24px; border-radius:var(--radius-md); border:1px solid var(--border-color); margin-bottom:24px;">
              <span style="font-size:0.85rem; color:var(--text-muted); display:block; font-weight:600;">ESTIMATED STARTING PRICE</span>
              <div class="naira-price" style="font-size:2.2rem; color:var(--primary-dark); margin:4px 0 8px;">${formatNaira(st.base_price)}</div>
              <small style="color:var(--accent-amber); font-weight:600;">* Note: Prices depend on exact project site location, material choices, and custom engineering specs.</small>
            </div>

            <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:16px; margin-bottom:24px;">
              <div style="background:var(--bg-white); padding:16px; border-radius:var(--radius-sm); border:1px solid var(--border-color);">
                <small style="color:var(--text-muted);">Est. Building Duration</small>
                <div style="font-weight:700; font-size:1.1rem; color:var(--text-dark);">${st.estimated_duration || '6-10 Months'}</div>
              </div>
              <div style="background:var(--bg-white); padding:16px; border-radius:var(--radius-sm); border:1px solid var(--border-color);">
                <small style="color:var(--text-muted);">Floor Area</small>
                <div style="font-weight:700; font-size:1.1rem; color:var(--text-dark);">${st.estimated_area || 'Standard Plot'}</div>
              </div>
              ${st.bedrooms > 0 ? `
              <div style="background:var(--bg-white); padding:16px; border-radius:var(--radius-sm); border:1px solid var(--border-color);">
                <small style="color:var(--text-muted);">Bedrooms</small>
                <div style="font-weight:700; font-size:1.1rem; color:var(--text-dark);">${st.bedrooms} Ensuite</div>
              </div>` : ''}
              ${st.floors > 0 ? `
              <div style="background:var(--bg-white); padding:16px; border-radius:var(--radius-sm); border:1px solid var(--border-color);">
                <small style="color:var(--text-muted);">Floors</small>
                <div style="font-weight:700; font-size:1.1rem; color:var(--text-dark);">${st.floors} Storey</div>
              </div>` : ''}
            </div>

            <a href="/client/requests.html?structure_id=${st.id}" class="btn btn-primary btn-lg" style="width:100%; font-size:1.1rem; padding:16px;">
              <i class="fas fa-hammer"></i> Request This Project
            </a>
          </div>
        </div>
      `;
    }
  } catch (err) {
    container.innerHTML = '<p style="color:red;">Failed to load structure details.</p>';
  }
}
