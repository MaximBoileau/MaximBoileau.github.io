function switchTab(id, btn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.project-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('panel-' + id).classList.add('active');
  document.querySelectorAll('.doc-viewer').forEach(d => d.classList.remove('open'));
}

function toggleDoc(id) {
  const el = document.getElementById(id);
  el.classList.toggle('open');
  if (el.classList.contains('open')) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function downloadDoc(project) {
  const paths = { adds: 'docs/adds.pdf', glpi: 'docs/glpi.pdf' };
  if (paths[project]) window.open(paths[project]);
}

function openLightbox(img) {
  document.getElementById('lightbox-img').src = img.src;
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

const obs = new IntersectionObserver(
  e => e.forEach(el => { if (el.isIntersecting) el.target.classList.add('visible'); }),
  { threshold: .1 }
);
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
