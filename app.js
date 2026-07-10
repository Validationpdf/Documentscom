/* ===== CANVAS BACKGROUND ===== */
function initBackground() {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let W = window.innerWidth, H = window.innerHeight;
  canvas.width = W; canvas.height = H;

  const mouse = { x: W / 2, y: H / 2, active: false };
  let tick = 0;

  /* --- Particles --- */
  const PCOUNT = 110;
  const particles = [];

  class Particle {
    constructor(init) {
      this.reset(init);
    }
    reset(init) {
      this.x = Math.random() * W;
      this.y = init ? Math.random() * H : H + 8;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = -(Math.random() * 0.55 + 0.15);
      this.r = Math.random() * 2.8 + 0.8;
      this.baseAlpha = Math.random() * 0.7 + 0.25;
      this.alpha = this.baseAlpha;
      this.pulse = Math.random() * Math.PI * 2;
      this.pulseSpeed = Math.random() * 0.03 + 0.01;
      const roll = Math.random();
      if (roll < 0.55)      this.rgb = '78,205,196';
      else if (roll < 0.8)  this.rgb = '100,180,255';
      else                  this.rgb = '160,230,220';
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.pulse += this.pulseSpeed;
      this.alpha = this.baseAlpha * (0.75 + 0.25 * Math.sin(this.pulse));

      // brighten near mouse
      const dx = this.x - mouse.x, dy = this.y - mouse.y;
      const md = Math.sqrt(dx * dx + dy * dy);
      if (md < 140) this.alpha = Math.min(1, this.alpha + 0.5 * (1 - md / 140));

      if (this.y < -8 || this.x < -8 || this.x > W + 8) this.reset(false);
    }
    draw() {
      // glow halo
      ctx.save();
      ctx.shadowBlur = 10;
      ctx.shadowColor = `rgba(${this.rgb},0.8)`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.rgb},${this.alpha})`;
      ctx.fill();
      ctx.restore();
    }
  }
  for (let i = 0; i < PCOUNT; i++) particles.push(new Particle(true));

  /* --- Connection lines --- */
  function drawLines() {
    ctx.save();
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 130) {
          const alpha = 0.22 * (1 - d / 130);
          const lg = ctx.createLinearGradient(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
          lg.addColorStop(0, `rgba(78,205,196,${alpha})`);
          lg.addColorStop(1, `rgba(100,180,255,${alpha * 0.6})`);
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = lg;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  /* --- Nebula / ambient orbs --- */
  const orbs = [
    { x: W * 0.15, y: H * 0.25, r: 320, vx: 0.12, vy: 0.08, rgb: '26,51,89',   a: 0.55 },
    { x: W * 0.78, y: H * 0.60, r: 280, vx:-0.10, vy:-0.07, rgb: '78,205,196', a: 0.18 },
    { x: W * 0.50, y: H * 0.85, r: 350, vx: 0.07, vy:-0.12, rgb: '13,31,66',   a: 0.50 },
    { x: W * 0.85, y: H * 0.15, r: 240, vx:-0.09, vy: 0.10, rgb: '0,90,100',   a: 0.22 },
  ];

  function drawOrbs() {
    orbs.forEach(o => {
      const rg = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      rg.addColorStop(0,   `rgba(${o.rgb},${o.a})`);
      rg.addColorStop(0.5, `rgba(${o.rgb},${o.a * 0.4})`);
      rg.addColorStop(1,   `rgba(${o.rgb},0)`);
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);

      o.x += o.vx; o.y += o.vy;
      if (o.x < -o.r || o.x > W + o.r) o.vx *= -1;
      if (o.y < -o.r || o.y > H + o.r) o.vy *= -1;
    });
  }

  /* --- Hex grid overlay --- */
  function drawHexGrid() {
    const size = 52;
    const cols = Math.ceil(W / (size * 1.732)) + 2;
    const rows = Math.ceil(H / (size * 1.5)) + 2;
    ctx.save();
    ctx.strokeStyle = 'rgba(78,205,196,0.055)';
    ctx.lineWidth = 0.8;
    for (let row = -1; row < rows; row++) {
      for (let col = -1; col < cols; col++) {
        const cx = col * size * 1.732 + (row % 2 === 0 ? 0 : size * 0.866);
        const cy = row * size * 1.5;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 180) * (60 * i - 30);
          i === 0 ? ctx.moveTo(cx + size * Math.cos(a), cy + size * Math.sin(a))
                  : ctx.lineTo(cx + size * Math.cos(a), cy + size * Math.sin(a));
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* --- Floating geometric shapes --- */
  const shapes = Array.from({ length: 6 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    sz: Math.random() * 80 + 30,
    vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
    rot: 0, rotV: (Math.random() - 0.5) * 0.003,
    alpha: Math.random() * 0.1 + 0.04,
    sides: [3, 4, 6][Math.floor(Math.random() * 3)],
    pulse: Math.random() * Math.PI * 2,
  }));

  function drawShapes() {
    shapes.forEach(s => {
      s.pulse += 0.012;
      const a = s.alpha * (0.6 + 0.4 * Math.sin(s.pulse));
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.shadowBlur = 18;
      ctx.shadowColor = `rgba(78,205,196,${a * 1.5})`;
      ctx.beginPath();
      for (let i = 0; i < s.sides; i++) {
        const ang = (i / s.sides) * Math.PI * 2 - Math.PI / 2;
        i === 0 ? ctx.moveTo(Math.cos(ang) * s.sz, Math.sin(ang) * s.sz)
                : ctx.lineTo(Math.cos(ang) * s.sz, Math.sin(ang) * s.sz);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(78,205,196,${a})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      s.x += s.vx; s.y += s.vy; s.rot += s.rotV;
      if (s.x < -120) s.x = W + 120; if (s.x > W + 120) s.x = -120;
      if (s.y < -120) s.y = H + 120; if (s.y > H + 120) s.y = -120;
    });
  }

  /* --- Pulse rings (random expanding circles) --- */
  const pulseRings = [];
  function spawnPulse() {
    if (pulseRings.length < 5 && Math.random() < 0.008) {
      pulseRings.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0,
        maxR: Math.random() * 120 + 60,
        alpha: 0.5,
      });
    }
  }
  function drawPulseRings() {
    for (let i = pulseRings.length - 1; i >= 0; i--) {
      const p = pulseRings[i];
      ctx.save();
      ctx.shadowBlur = 12;
      ctx.shadowColor = `rgba(78,205,196,${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(78,205,196,${p.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      p.r += 1.5;
      p.alpha *= 0.975;
      if (p.r >= p.maxR || p.alpha < 0.02) pulseRings.splice(i, 1);
    }
  }

  /* --- Mouse spotlight --- */
  function drawMouseGlow() {
    const mg = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 200);
    mg.addColorStop(0,   'rgba(78,205,196,0.07)');
    mg.addColorStop(0.5, 'rgba(26,51,89,0.04)');
    mg.addColorStop(1,   'rgba(4,9,26,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, W, H);
  }

  /* --- Shooting stars --- */
  const stars = [];
  function spawnStar() {
    if (stars.length < 3 && Math.random() < 0.003) {
      const x = Math.random() * W;
      stars.push({ x, y: -10, vx: Math.random() * 3 + 1, vy: Math.random() * 3 + 2, life: 1 });
    }
  }
  function drawStars() {
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      const tailLen = 60;
      ctx.save();
      ctx.shadowBlur = 8;
      ctx.shadowColor = `rgba(200,240,255,${s.life})`;
      const lg = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * tailLen / s.vy, s.y - tailLen);
      lg.addColorStop(0,   `rgba(200,240,255,${s.life})`);
      lg.addColorStop(1,   'rgba(200,240,255,0)');
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - (s.vx / s.vy) * tailLen, s.y - tailLen);
      ctx.strokeStyle = lg;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      s.x += s.vx; s.y += s.vy;
      s.life -= 0.018;
      if (s.life <= 0 || s.y > H + 20) stars.splice(i, 1);
    }
  }

  /* --- Main loop --- */
  function animate() {
    tick++;
    ctx.clearRect(0, 0, W, H);

    // Base background
    ctx.fillStyle = '#04091a';
    ctx.fillRect(0, 0, W, H);

    // Subtle top-to-bottom gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0,   'rgba(5,12,30,0.6)');
    bg.addColorStop(0.5, 'rgba(4,9,22,0.3)');
    bg.addColorStop(1,   'rgba(2,6,18,0.7)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Nebula orbs (deep color depth)
    drawOrbs();

    // Hex grid
    drawHexGrid();

    // Floating shapes with glow
    drawShapes();

    // Particle connections
    drawLines();

    // Glowing particles
    particles.forEach(p => { p.update(); p.draw(); });

    // Pulse rings
    spawnPulse();
    drawPulseRings();

    // Shooting stars
    spawnStar();
    drawStars();

    // Mouse glow
    drawMouseGlow();

    // Edge vignette
    const vg = ctx.createRadialGradient(W/2, H/2, H * 0.3, W/2, H/2, H * 0.85);
    vg.addColorStop(0, 'rgba(4,9,26,0)');
    vg.addColorStop(1, 'rgba(2,5,16,0.65)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    requestAnimationFrame(animate);
  }
  animate();

  window.addEventListener('resize', () => {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W; canvas.height = H;
    orbs[0].x = W * 0.15; orbs[1].x = W * 0.78;
  });
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });
}

/* ===== NAVIGATION ===== */
function initNav() {
  const hamburger = document.getElementById('hamburger');
  const navLinksEl = document.getElementById('nav-links');

  function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById('page-' + pageId);
    if (target) target.classList.add('active');
    document.querySelectorAll('[data-page]').forEach(l => {
      l.classList.toggle('active', l.dataset.page === pageId && !l.classList.contains('nav-verify-btn'));
    });
    navLinksEl.classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(triggerFadeIns, 120);
  }

  document.addEventListener('click', e => {
    const link = e.target.closest('[data-page]');
    if (link && link.dataset.page) { e.preventDefault(); showPage(link.dataset.page); }
  });

  document.getElementById('hero-verify-btn')?.addEventListener('click', () => {
    document.getElementById('verify-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  hamburger?.addEventListener('click', () => navLinksEl.classList.toggle('open'));
  window.addEventListener('scroll', triggerFadeIns);
  showPage('home');
}

function triggerFadeIns() {
  document.querySelectorAll('.fade-in:not(.visible)').forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight - 50) el.classList.add('visible');
  });
}

/* ===== TABS ===== */
function initTabs() {
  const tabCode = document.getElementById('tab-code');
  const tabScan = document.getElementById('tab-scan');
  const panelCode = document.getElementById('panel-code');
  const panelScan = document.getElementById('panel-scan');

  tabCode?.addEventListener('click', () => {
    tabCode.classList.add('active'); tabScan.classList.remove('active');
    panelCode.style.display = ''; panelScan.style.display = 'none';
  });
  tabScan?.addEventListener('click', () => {
    tabScan.classList.add('active'); tabCode.classList.remove('active');
    panelScan.style.display = ''; panelCode.style.display = 'none';
  });

  document.querySelectorAll('.hint-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const input = document.getElementById('cert-search');
      if (input) { input.value = chip.dataset.code; input.focus(); }
    });
  });
}

/* ===== SEARCH ===== */
function initSearch() {
  const input = document.getElementById('cert-search');
  const searchBtn = document.getElementById('search-btn');
  const resultSection = document.getElementById('result-section');
  const resultContent = document.getElementById('result-content');

  function doSearch() {
    const q = input.value.trim();
    if (!q) { showToast('Please enter a certificate number', 'error'); return; }

    const orig = searchBtn.textContent;
    searchBtn.textContent = '...';
    searchBtn.disabled = true;

    setTimeout(() => {
      const cert = findCertificate(q);
      searchBtn.textContent = orig;
      searchBtn.disabled = false;
      resultSection.classList.add('show');

      if (cert) {
        resultContent.innerHTML = buildCertCard(cert);
        attachCertActions(cert);
      } else {
        resultContent.innerHTML = buildNotFound(q);
      }
      setTimeout(() => resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }, 750);
  }

  searchBtn?.addEventListener('click', doSearch);
  input?.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
}

function buildCertCard(cert) {
  const isValid = cert.status === 'valid';
  const isExpired = cert.status === 'expired';
  const statusClass = isValid ? 'valid' : isExpired ? 'expired' : 'invalid';
  const statusIcon = isValid ? '✅' : isExpired ? '⚠️' : '❌';
  const statusText = isValid ? 'Certificate is Valid' : isExpired ? 'Certificate Expired' : 'Invalid Certificate';
  const statusSub = isValid
    ? 'This certificate has been verified by Coresafe'
    : isExpired
      ? 'The validity period of this certificate has ended'
      : 'This certificate was not found in the Coresafe database';

  const detailsHTML = cert.courseDetails
    ? `<div class="cert-details-full"><label>Course / Equipment Details</label><pre>${cert.courseDetails}</pre></div>`
    : '';

  return `
  <div class="result-card">
    <div class="result-header ${statusClass}">
      <span class="result-status-icon">${statusIcon}</span>
      <div class="result-header-text">
        <h3>${statusText}</h3>
        <p>${statusSub}</p>
      </div>
      <span class="result-id-badge">${cert.id}</span>
    </div>
    <div class="result-body">
      <div class="cert-title">
        <img src="logo.jpg" alt="Coresafe" class="cert-title-logo">
        <div class="cert-title-text">
          <div class="co-name">Coresafe For Engineering Services, Training &amp; Development</div>
          <h2>Certificate of Training</h2>
        </div>
      </div>
      <div class="cert-holder">
        <div class="holder-avatar">👤</div>
        <div class="holder-info">
          <div class="name">${cert.holderName}</div>
          <div class="employer">${cert.employer}</div>
        </div>
        <span class="holder-badge">${cert.category}</span>
      </div>
      <div class="cert-details-grid">
        <div class="detail-item"><label>Certificate No.</label><span>${cert.id}</span></div>
        <div class="detail-item"><label>Category</label><span>${cert.category}</span></div>
        <div class="detail-item"><label>Completion Date</label><span>${cert.completionDate}</span></div>
        <div class="detail-item"><label>Expiration Date</label><span>${cert.expiryDate}</span></div>
        <div class="detail-item"><label>Instructor</label><span>${cert.instructor}</span></div>
        <div class="detail-item"><label>Employer / Company</label><span>${cert.employer}</span></div>
      </div>
      ${detailsHTML}
      <div class="cert-details-full" style="border-left-color:#4ecdc4">
        <label>Course Title</label>
        <pre style="font-size:1rem;font-weight:800;color:#0d1f42">${cert.courseTitle}</pre>
      </div>
      <div class="result-actions">
        <button class="btn-download" id="btn-download-pdf">⬇️ Download Certificate PDF</button>
        <button class="btn-close-result" id="close-result-inner">Close</button>
      </div>
    </div>
  </div>`;
}

function buildNotFound(q) {
  return `
  <div class="not-found-card">
    <div class="nf-icon">🔍</div>
    <h3>Certificate Not Found</h3>
    <p>No certificate found matching <strong>"${q}"</strong>.<br>Please check the certificate number and try again.</p>
  </div>`;
}

function attachCertActions(cert) {
  document.getElementById('btn-download-pdf')?.addEventListener('click', () => generatePDF(cert));
  document.getElementById('close-result-inner')?.addEventListener('click', () => {
    document.getElementById('result-section').classList.remove('show');
  });
}

/* ===== PDF — matches example certificate style ===== */
function generatePDF(cert) {
  showToast('Preparing PDF...', 'success');
  const { jsPDF } = window.jspdf;
  if (!jsPDF) { showToast('PDF library not loaded', 'error'); return; }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210, H = 297;

  // Background — light gradient
  doc.setFillColor(245, 245, 245);
  doc.rect(0, 0, W, H, 'F');

  // Outer border — gold
  doc.setDrawColor(201, 162, 39);
  doc.setLineWidth(2.5);
  doc.rect(8, 8, W - 16, H - 16, 'S');

  // Inner border — dark navy
  doc.setDrawColor(26, 51, 89);
  doc.setLineWidth(0.6);
  doc.rect(12, 12, W - 24, H - 24, 'S');

  // Top accent bar
  doc.setFillColor(26, 51, 89);
  doc.rect(12, 12, W - 24, 4, 'F');

  // Corner ornaments (simple squares)
  doc.setFillColor(201, 162, 39);
  [[8,8],[W-16,8],[8,H-16],[W-16,H-16]].forEach(([x,y]) => {
    doc.rect(x, y, 8, 8, 'F');
  });

  // Company name at top
  doc.setTextColor(26, 51, 89);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('CORESAFE', W / 2, 32, { align: 'center' });
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 100, 120);
  doc.text('For Engineering Services, Training & Development', W / 2, 38, { align: 'center' });

  // Certificate of Training heading
  doc.setTextColor(26, 51, 89);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('CERTIFICATE OF TRAINING', W / 2, 60, { align: 'center' });

  // Decorative line under heading
  doc.setDrawColor(201, 162, 39);
  doc.setLineWidth(1);
  doc.line(30, 64, W - 30, 64);
  doc.setLineWidth(0.4);
  doc.line(45, 66.5, W - 45, 66.5);

  // "This certificate is presented to:"
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text('This certificate is presented to:', W / 2, 82, { align: 'center' });

  // Holder name
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 51, 89);
  doc.text(cert.holderName, W / 2, 95, { align: 'center' });
  doc.setDrawColor(26, 51, 89);
  doc.setLineWidth(0.6);
  doc.line(40, 98, W - 40, 98);

  // Employer
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text(cert.employer, W / 2, 106, { align: 'center' });

  // "Has Successfully completed a"
  doc.setFontSize(11);
  doc.text('Has Successfully completed a', W / 2, 122, { align: 'center' });

  // Course Title
  doc.setFontSize(17);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 51, 89);
  doc.text(cert.courseTitle, W / 2, 136, { align: 'center' });
  doc.setLineWidth(0.6);
  doc.line(25, 139, W - 25, 139);

  // Course details
  if (cert.courseDetails) {
    const lines = cert.courseDetails.split('\n');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    lines.forEach((line, i) => {
      doc.text(line.trim(), W / 2, 148 + i * 6, { align: 'center' });
    });
  }

  // Dates row
  const dateY = 178;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 51, 89);
  doc.text(cert.completionDate, 60, dateY, { align: 'center' });
  doc.text(cert.expiryDate, W - 60, dateY, { align: 'center' });
  doc.setLineWidth(0.5);
  doc.setDrawColor(100, 100, 100);
  doc.line(30, dateY + 2, 88, dateY + 2);
  doc.line(W - 88, dateY + 2, W - 30, dateY + 2);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text('Completion date', 60, dateY + 7, { align: 'center' });
  doc.text('Expiration date', W - 60, dateY + 7, { align: 'center' });

  // Certificate number
  const certNoY = 200;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 51, 89);
  doc.text(cert.id, 55, certNoY, { align: 'center' });
  doc.setLineWidth(0.5);
  doc.setDrawColor(100, 100, 100);
  doc.line(25, certNoY + 2, 84, certNoY + 2);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text('Certificate No.', 55, certNoY + 7, { align: 'center' });

  // Instructor
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 51, 89);
  doc.text(cert.instructor, W - 55, certNoY, { align: 'center' });
  doc.setLineWidth(0.5);
  doc.setDrawColor(100, 100, 100);
  doc.line(W - 84, certNoY + 2, W - 25, certNoY + 2);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text('Instructor Name', W - 55, certNoY + 7, { align: 'center' });

  // Official seal circle
  doc.setDrawColor(26, 51, 89);
  doc.setLineWidth(1.2);
  doc.circle(W - 52, 215, 18, 'S');
  doc.setDrawColor(78, 205, 196);
  doc.setLineWidth(0.5);
  doc.circle(W - 52, 215, 15, 'S');
  doc.setFontSize(5.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 51, 89);
  doc.text('TRAINING DEPARTMENT', W - 52, 212, { align: 'center' });
  doc.text('CORESAFE', W - 52, 218, { align: 'center' });
  doc.text('VERIFIED', W - 52, 224, { align: 'center' });

  // Bottom separator
  doc.setDrawColor(201, 162, 39);
  doc.setLineWidth(0.5);
  doc.line(20, 240, W - 20, 240);

  // Footer line
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('www.coresafe.com', 30, 248);
  doc.text('info@coresafe.com', W / 2, 248, { align: 'center' });
  doc.text('Verify at: coresafe.com/verify', W - 30, 248, { align: 'right' });

  // Accreditation logos placeholder row
  doc.setFontSize(6.5);
  doc.setTextColor(130, 130, 130);
  doc.text('IADC Member  |  LEEA Full Member  |  ISO 9001  |  DROPS  |  ASTM', W / 2, 256, { align: 'center' });

  doc.save(`Coresafe_Certificate_${cert.id}.pdf`);
  showToast('Certificate PDF downloaded successfully', 'success');
}

/* ===== SCANNER ===== */
function initScanner() {
  const modal = document.getElementById('scanner-modal');
  const modalClose = document.getElementById('modal-close');
  let html5QrCode = null;

  document.getElementById('scan-btn')?.addEventListener('click', () => {
    modal.classList.add('open');
    startScanner();
  });

  function closeModal() { stopScanner(); modal.classList.remove('open'); }
  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  function startScanner() {
    const container = document.getElementById('scanner-container');
    container.innerHTML = '<div id="reader"></div>';
    if (!window.Html5Qrcode) {
      container.innerHTML = '<p style="color:#aaa;padding:28px;text-align:center;font-size:0.83rem">Scanner library unavailable.<br>Please use manual input.</p>';
      return;
    }
    html5QrCode = new Html5Qrcode('reader');
    html5QrCode.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 240, height: 240 } },
      decoded => {
        document.getElementById('cert-search').value = decoded;
        closeModal();
        document.getElementById('tab-code').click();
        document.getElementById('search-btn').click();
      },
      () => {}
    ).catch(() => {
      container.innerHTML = '<p style="color:#aaa;padding:28px;text-align:center;font-size:0.83rem">Camera access denied.<br>Please enable camera permissions.</p>';
    });
  }

  function stopScanner() {
    if (html5QrCode) { html5QrCode.stop().catch(() => {}); html5QrCode = null; }
  }
}

/* ===== CONTACT FORM ===== */
function initContactForm() {
  document.getElementById('contact-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const btn = e.target.querySelector('.submit-btn');
    const orig = btn.textContent;
    btn.textContent = '...'; btn.disabled = true;
    setTimeout(() => {
      btn.textContent = orig; btn.disabled = false;
      e.target.reset();
      showToast('Your message has been sent. We will get back to you shortly.', 'success');
    }, 1400);
  });
}

/* ===== TOAST ===== */
function showToast(msg, type = '') {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = msg;
  el.className = 'toast show ' + type;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.className = 'toast'; }, 3200);
}

/* ===== COUNTERS ===== */
function animateCounters() {
  document.querySelectorAll('.count-up').forEach(el => {
    const target = parseInt(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    let n = 0;
    const step = Math.ceil(target / 55);
    const timer = setInterval(() => {
      n = Math.min(n + step, target);
      el.textContent = n.toLocaleString() + suffix;
      if (n >= target) clearInterval(timer);
    }, 20);
  });
}

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
  initBackground();
  initNav();
  initTabs();
  initSearch();
  initScanner();
  initContactForm();
  setTimeout(animateCounters, 700);
});
