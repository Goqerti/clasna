async function loadFeatured(){
  const res = await fetch('/api/tours');
  const tours = await res.json();
  const container = document.getElementById('featured');
  container.innerHTML = '';
  (tours.slice(0,3)).forEach(t=>{
    const col = document.createElement('div'); col.className='col-md-4';
    col.innerHTML = `
      <div class="card card-tour p-0 shadow-soft position-relative">
        <img src="${t.image}" class="w-100 rounded" alt="${t.title}">
        <div class="p-3">
          <h5 class="mb-1">${t.title}</h5><p class="small text-muted mb-2">${t.location} • ${t.duration}</p>
          <p class="text-muted small">${t.short}</p>
          <div class="d-flex justify-content-between align-items-center mt-3">
            <a href="/tour.html?id=${t.id}" class="btn btn-sm btn-primary">View</a>
            <div class="badge-price">$${t.price}</div>
          </div>
        </div>
      </div>`;
    container.appendChild(col);
  });
}
document.addEventListener('DOMContentLoaded', loadFeatured);
