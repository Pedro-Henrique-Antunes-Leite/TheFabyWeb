/* ══════════════════════════════════════════════════════════
   THE FABY — SCRIPT PRINCIPAL
   Partículas · Música · Configurações · Navegação · Reveal
   ══════════════════════════════════════════════════════════ */

'use strict';

/* ── ESTADO GLOBAL ─────────────────────────────────────── */
const state = {
  particles: true,
  glow: true,
  parallax: true,
  theme: 'arcane',
  count: 120,
  speed: 3,
};

/* ════════════════════════════════════════════════════════
   1. SISTEMA DE PARTÍCULAS
   ════════════════════════════════════════════════════════ */
const canvas  = document.getElementById('particleCanvas');
const ctx     = canvas.getContext('2d');
let   particles = [];
let   animFrame;
let   mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

/* paletas por tema */
const PALETTES = {
  arcane:   ['#7b2fff','#3a9bdc','#9b59e6','#7ecef4','#b44fff','#5555ff'],
  fire:     ['#ff6a1a','#d42a0f','#ff9900','#ff4400','#cc2200','#ff7733'],
  twilight: ['#d4a84b','#f0d080','#c08030','#e09040','#a06020','#ffcc66'],
};

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}

class Particle {
  constructor() { this.reset(true); }

  reset(initial = false) {
    this.x  = Math.random() * canvas.width;
    this.y  = initial ? Math.random() * canvas.height : canvas.height + 10;
    this.size = Math.random() * 2.5 + 0.5;
    this.baseSize = this.size;

    const speed = state.speed * 0.4;
    this.vx = (Math.random() - 0.5) * speed;
    this.vy = -(Math.random() * speed + 0.3);

    const palette = PALETTES[state.theme] || PALETTES.arcane;
    this.color = palette[Math.floor(Math.random() * palette.length)];
    this.alpha = Math.random() * 0.7 + 0.3;
    this.life  = 0;
    this.maxLife = Math.random() * 180 + 100;

    /* para tema fogo: alguns sobem mais rápido */
    if (state.theme === 'fire' && Math.random() < 0.3) {
      this.vy *= 2.5;
      this.size *= 1.6;
    }

    /* para tema arcano: relâmpago ocasional */
    this.lightning = state.theme === 'arcane' && Math.random() < 0.08;
    this.shimmer   = Math.random() * Math.PI * 2;
  }

  update() {
    this.life++;
    this.shimmer += 0.05;

    /* leve atração ao mouse (paralaxe) */
    if (state.parallax) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 160) {
        this.vx += (dx / dist) * 0.03;
        this.vy += (dy / dist) * 0.03;
      }
    }

    this.x += this.vx;
    this.y += this.vy;

    /* fade in/out */
    const progress = this.life / this.maxLife;
    if (progress < 0.15)      this.alpha = progress / 0.15 * 0.8;
    else if (progress > 0.75) this.alpha = (1 - progress) / 0.25 * 0.8;

    /* oscilação de tamanho */
    this.size = this.baseSize + Math.sin(this.shimmer) * 0.4;

    /* reiniciar quando sair da tela ou morrer */
    if (this.life >= this.maxLife ||
        this.x < -20 || this.x > canvas.width + 20 ||
        this.y < -20) {
      this.reset();
    }
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;

    if (state.glow) {
      ctx.shadowColor = this.color;
      ctx.shadowBlur  = this.lightning ? 18 : 10;
    }

    if (this.lightning) {
      /* relâmpago: linha curta */
      ctx.strokeStyle = this.color;
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(
        this.x + (Math.random() - 0.5) * 20,
        this.y - Math.random() * 30
      );
      ctx.stroke();
    } else {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

/* conexões entre partículas próximas */
function drawConnections() {
  if (!state.glow) return;
  const maxDist = 90;
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i];
      const b = particles[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < maxDist) {
        ctx.save();
        ctx.globalAlpha = (1 - dist / maxDist) * 0.12;
        ctx.strokeStyle = a.color;
        ctx.lineWidth   = 0.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

function buildParticles() {
  particles = Array.from({ length: state.count }, () => new Particle());
}

function animate() {
  if (!state.particles) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    animFrame = requestAnimationFrame(animate);
    return;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawConnections();
  particles.forEach(p => { p.update(); p.draw(); });
  animFrame = requestAnimationFrame(animate);
}

function initParticles() {
  resizeCanvas();
  buildParticles();
  cancelAnimationFrame(animFrame);
  animate();
}

window.addEventListener('resize', () => { resizeCanvas(); });

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
}, { passive: true });

window.addEventListener('touchmove', (e) => {
  mouse.x = e.touches[0].clientX;
  mouse.y = e.touches[0].clientY;
}, { passive: true });

/* ════════════════════════════════════════════════════════
   2. NAVEGAÇÃO
   ════════════════════════════════════════════════════════ */
(function initNav() {
  const nav        = document.getElementById('mainNav');
  const hamburger  = document.getElementById('navHamburger');
  const navLinks   = document.getElementById('navLinks');
  const links      = navLinks.querySelectorAll('.nav-link');

  /* scroll → escurecer nav */
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  /* hamburger */
  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  /* fechar menu ao clicar num link */
  links.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
      document.body.style.overflow = '';
    });
  });

  /* fechar menu ao clicar fora */
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && navLinks.classList.contains('open')) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
      document.body.style.overflow = '';
    }
  });
})();

/* ════════════════════════════════════════════════════════
   3. CONFIGURAÇÕES VISUAIS
   ════════════════════════════════════════════════════════ */
(function initSettings() {
  const toggle    = document.getElementById('settingsToggle');
  const content   = document.getElementById('settingsContent');

  const toggleParticles   = document.getElementById('toggleParticles');
  const toggleGlow        = document.getElementById('toggleGlow');
  const toggleParallax    = document.getElementById('toggleParallax');
  const intensitySlider   = document.getElementById('particleIntensity');
  const speedSlider       = document.getElementById('particleSpeed');
  const themeBtns         = document.querySelectorAll('.theme-btn');

  toggle.addEventListener('click', () => {
    const open = content.classList.toggle('open');
    toggle.classList.toggle('active', open);
    toggle.setAttribute('aria-expanded', open);
  });

  toggleParticles.addEventListener('change', () => {
    state.particles = toggleParticles.checked;
  });

  toggleGlow.addEventListener('change', () => {
    state.glow = toggleGlow.checked;
  });

  toggleParallax.addEventListener('change', () => {
    state.parallax = toggleParallax.checked;
  });

  intensitySlider.addEventListener('input', () => {
    state.count = parseInt(intensitySlider.value);
    buildParticles();
  });

  speedSlider.addEventListener('input', () => {
    state.speed = parseFloat(speedSlider.value);
    /* atualiza velocidade das partículas existentes */
    particles.forEach(p => {
      const sp = state.speed * 0.4;
      p.vx = (Math.random() - 0.5) * sp;
      p.vy = -(Math.random() * sp + 0.3);
    });
  });

  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      themeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.theme = btn.dataset.theme;
      document.body.setAttribute('data-theme', state.theme === 'arcane' ? '' : state.theme);
      /* regenerar cores das partículas */
      particles.forEach(p => {
        const palette = PALETTES[state.theme] || PALETTES.arcane;
        p.color = palette[Math.floor(Math.random() * palette.length)];
      });
    });
  });
})();

/* ════════════════════════════════════════════════════════
   4. PLAYER DE MÚSICA
   ════════════════════════════════════════════════════════ */
(function initMusicPlayer() {
  const musicToggle  = document.getElementById('musicToggle');
  const musicContent = document.getElementById('musicContent');
  const musicIcon    = document.getElementById('musicIcon');
  const audio        = document.getElementById('bgMusic');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const progressBar  = document.getElementById('musicProgress');
  const volumeBar    = document.getElementById('musicVolume');
  const musicStatus  = document.getElementById('musicStatus');
  const musicTitle   = document.getElementById('musicTitle');
  const uploadInput  = document.getElementById('musicUpload');

  let isPlaying = false;

  /* abrir/fechar painel */
  musicToggle.addEventListener('click', () => {
    musicContent.classList.toggle('open');
  });

  /* play / pause */
  function togglePlay() {
    if (isPlaying) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().catch(() => {
        musicStatus.textContent = 'Carregue um arquivo ♪';
      });
    }
  }

  function setPlaying(val) {
    isPlaying = val;
    playPauseBtn.textContent = val ? '⏸' : '▶';
    musicIcon.textContent    = val ? '♬' : '♪';
    musicStatus.textContent  = val ? 'Tocando' : 'Pausado';
    musicToggle.classList.toggle('playing', val);
  }

  playPauseBtn.addEventListener('click', togglePlay);

  audio.addEventListener('play',  () => setPlaying(true));
  audio.addEventListener('pause', () => setPlaying(false));
  audio.addEventListener('ended', () => setPlaying(false));

  /* progresso */
  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    progressBar.value = (audio.currentTime / audio.duration) * 100;
  });

  progressBar.addEventListener('input', () => {
    if (!audio.duration) return;
    audio.currentTime = (progressBar.value / 100) * audio.duration;
  });

  /* volume */
  audio.volume = 0.5;
  volumeBar.addEventListener('input', () => {
    audio.volume = parseFloat(volumeBar.value);
  });

  /* upload de arquivo local */
  uploadInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    audio.src = url;
    musicTitle.textContent = file.name.replace(/\.[^/.]+$/, '');
    audio.load();
    audio.play().then(() => setPlaying(true)).catch(() => {});
  });

  /* teclado: espaço para play/pause */
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
      e.preventDefault();
      togglePlay();
    }
  });
})();

/* ════════════════════════════════════════════════════════
   5. REVEAL ON SCROLL (Intersection Observer)
   ════════════════════════════════════════════════════════ */
(function initReveal() {
  const elements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, parseInt(delay));
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
})();

/* ════════════════════════════════════════════════════════
   6. MODAL DE NOTIFICAÇÃO
   ════════════════════════════════════════════════════════ */
(function initNotifyModal() {
  const notifyBtn      = document.getElementById('notifyBtn');
  const modal          = document.getElementById('notifyModal');
  const backdrop       = document.getElementById('notifyBackdrop');
  const closeBtn       = document.getElementById('notifyModalClose');
  const form           = document.getElementById('notifyForm');

  function open()  { modal.classList.add('open'); backdrop.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function close() { modal.classList.remove('open'); backdrop.classList.remove('open'); document.body.style.overflow = ''; }

  notifyBtn?.addEventListener('click',   open);
  closeBtn?.addEventListener('click',   close);
  backdrop?.addEventListener('click',   close);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('notifyEmail').value;
    if (!email) return;
    form.innerHTML = `<p style="color:var(--blue-light);font-size:1rem;padding:8px 0;">✦ Registrado! Vamos te avisar em <strong>${email}</strong>.</p>`;
    setTimeout(close, 2800);
  });
})();

/* ════════════════════════════════════════════════════════
   7. ACTIVE NAV LINK (scroll spy)
   ════════════════════════════════════════════════════════ */
(function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        active?.classList.add('active');
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

/* ════════════════════════════════════════════════════════
   8. DOWNLOAD BUTTON (placeholder)
   ════════════════════════════════════════════════════════ */
document.getElementById('demoDownloadBtn')?.addEventListener('click', (e) => {
  e.preventDefault();
  /* Substitua a URL abaixo pelo link real do download da demo */
  const demoUrl = '';
  if (demoUrl) {
    window.location.href = demoUrl;
  } else {
    const btn = e.currentTarget;
    const original = btn.innerHTML;
    btn.innerHTML = '<span class="btn-icon">⏳</span> Em breve...';
    btn.style.opacity = '0.7';
    setTimeout(() => {
      btn.innerHTML = original;
      btn.style.opacity = '';
    }, 2500);
  }
});

/* ════════════════════════════════════════════════════════
   9. INICIALIZAÇÃO
   ════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
});

/* fallback: se DOMContentLoaded já disparou */
if (document.readyState !== 'loading') {
  initParticles();
}
