function switchTab(id) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.project-panel').forEach(p => p.classList.remove('active'));
  event.currentTarget.classList.add('active');
  document.getElementById('panel-' + id).classList.add('active');
  document.querySelectorAll('.doc-viewer').forEach(d => d.classList.remove('open'));
}

function toggleDoc(id) {
  const el = document.getElementById(id);
  el.classList.toggle('open');
  if (el.classList.contains('open')) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function downloadDoc(project) {
  alert('💡 Pour activer le téléchargement, remplace cette fonction par un lien vers ton fichier PDF hébergé sur GitHub.\n\nEx : window.open("docs/' + project + '.pdf")');
}

function loadScreenshot(input, slotId) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const slot = document.getElementById(slotId);
    let img = slot.querySelector('img');
    if (!img) { img = document.createElement('img'); slot.appendChild(img); }
    img.src = e.target.result;
    slot.classList.add('slot-has-img');
  };
  reader.readAsDataURL(file);
}

const obs = new IntersectionObserver(
  e => e.forEach(el => { if (el.isIntersecting) el.target.classList.add('visible'); }),
  { threshold: .1 }
);
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
