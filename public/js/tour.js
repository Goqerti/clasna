async function loadTour(){
  const params = new URLSearchParams(location.search); const id = params.get('id'); const c=document.getElementById('content');
  if(!id){ c.innerHTML='<p class="text-danger">No tour specified.</p>'; return; }
  const res = await fetch('/api/tours/'+id); if(!res.ok){ c.innerHTML='<p class="text-danger">Not found.</p>'; return; }
  const t = await res.json();
  c.innerHTML = `
    <div class="row g-4">
      <div class="col-md-8">
        <div class="shadow-soft rounded overflow-hidden">
          <img src="${t.image}" class="img-fluid w-100" style="max-height:480px; object-fit:cover">
          <div class="p-4">
            <h1>${t.title}</h1><p class="text-muted">${t.location} • ${t.duration} • <strong>$${t.price}</strong></p>
            <p>${t.details}</p>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card p-3 shadow-soft">
          <h5>Book this tour</h5><p class="small text-muted">${t.short}</p>
          <a class="btn btn-primary" href="/contact.html">Contact to book</a>
        </div>
      </div>
    </div>`;
}
document.addEventListener('DOMContentLoaded', loadTour);
