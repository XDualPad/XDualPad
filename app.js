/**
 * XDualPad — Configuración de descargas e interactividad de la página estática.
 *
 * Para actualizar los enlaces de descarga, solo modifica DOWNLOAD_CONFIG abajo.
 */
const DOWNLOAD_CONFIG = {
  windows: {
    version: '1.0.0',
    size: '24 MB',
    format: 'Instalador (.exe)',
    // Coloca tu instalador en downloads/XDualPad-Setup-Windows.exe
    // o reemplaza por una URL directa (por ejemplo, GitHub Releases).
    url: 'downloads/XDualPad-Setup-Windows.exe',
    fileName: 'XDualPad-Setup-Windows.exe'
  },
  android: {
    available: false,
    version: 'Próximamente',
    url: ''
  }
};

document.addEventListener('DOMContentLoaded', () => {
  applyDownloadConfig();
  initNavigation();
  initTelemetryStage();
  initModeShowcase();
  initDownloadHandler();

  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});

/* ==========================================================================
   1. Configuración de descargas
   ========================================================================== */
function applyDownloadConfig() {
  const win = DOWNLOAD_CONFIG.windows;
  const heroVer = document.getElementById('hero-win-version');
  const dlVer = document.getElementById('dl-win-version');
  const dlFormat = document.getElementById('dl-win-format');
  const dlSize = document.getElementById('dl-win-size');
  const winBtn = document.getElementById('win-download-btn');

  if (heroVer) heroVer.textContent = `v${win.version} · x64`;
  if (dlVer) dlVer.textContent = win.version;
  if (dlFormat) dlFormat.textContent = win.format;
  if (dlSize) dlSize.textContent = win.size;

  if (winBtn) {
    winBtn.setAttribute('href', win.url);
    winBtn.setAttribute('download', win.fileName);
  }
}

/* ==========================================================================
   2. Navegación y menú móvil
   ========================================================================== */
function initNavigation() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      menuBtn.setAttribute('aria-expanded', String(!isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.hidden = true;
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Resalta la pestaña activa al hacer scroll (línea azul sobria)
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.dataset.section === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
}

/* ==========================================================================
   3. Escenario interactivo de telemetría (Sticks, Gatillos, Tabs y Gamepad API)
   ========================================================================== */
function initTelemetryStage() {
  const stage = document.getElementById('telemetry-stage');
  if (!stage) return;

  const state = {
    ls: { x: 0, y: 0 },
    rs: { x: 0, y: 0 },
    lt: 0,
    rt: 0,
    demoActive: false,
    rumbleTimer: null
  };

  // Elementos DOM
  const els = {
    ltFill: document.getElementById('lt-fill'),
    ltPct: document.getElementById('lt-pct'),
    ltRaw: document.getElementById('lt-raw'),
    rtFill: document.getElementById('rt-fill'),
    rtPct: document.getElementById('rt-pct'),
    rtRaw: document.getElementById('rt-raw'),
    lsDot: document.getElementById('stick-left-dot'),
    lsXPct: document.getElementById('ls-x-pct'),
    lsXRaw: document.getElementById('ls-x-raw'),
    lsYPct: document.getElementById('ls-y-pct'),
    lsYRaw: document.getElementById('ls-y-raw'),
    rsDot: document.getElementById('stick-right-dot'),
    rsXPct: document.getElementById('rs-x-pct'),
    rsXRaw: document.getElementById('rs-x-raw'),
    rsYPct: document.getElementById('rs-y-pct'),
    rsYRaw: document.getElementById('rs-y-raw'),
    infoLabel: document.getElementById('info-pill-label'),
    infoText: document.getElementById('info-pill-text'),
    demoBtn: document.getElementById('btn-demo-toggle'),
    resetBtn: document.getElementById('btn-reset-telemetry')
  };

  const TAB_INFO = {
    overview: {
      focus: 'overview',
      label: 'Vista general',
      text: 'Arrastra los sticks o gatillos para probar la respuesta en tiempo real'
    },
    sticks: {
      focus: 'sticks',
      label: 'Sticks analógicos',
      text: 'Resolución de 16 bits (-32768 a 32767) con deadzone configurable'
    },
    triggers: {
      focus: 'triggers',
      label: 'Gatillos LT / RT',
      text: 'Recorrido analógico de 0 a 255 niveles con curva de presión suave'
    },
    buttons: {
      focus: 'buttons',
      label: 'Mapeo digital',
      text: 'Botones A, B, X, Y, LB, RB y D-Pad con respuesta XInput estándar'
    },
    motors: {
      focus: 'motors',
      label: 'Motores de vibración',
      text: 'Retroalimentación háptica sincronizada con eventos de Windows'
    },
    polling: {
      focus: 'polling',
      label: 'Polling Rate',
      text: 'Latencia típica < 2 ms en red local estable o conexión por USB'
    },
    device: {
      focus: 'device',
      label: 'Device Info',
      text: 'Dispositivo virtual: Xbox 360 Controller for Windows (XInput 1.4)'
    }
  };

  function renderTelemetry() {
    // Gatillos (0..1 -> 0..100% / 0..255)
    const ltPct = Math.round(state.lt * 100);
    const rtPct = Math.round(state.rt * 100);
    els.ltFill.style.width = `${ltPct}%`;
    els.ltPct.textContent = `${ltPct}%`;
    els.ltRaw.textContent = String(Math.round(state.lt * 255));

    els.rtFill.style.width = `${rtPct}%`;
    els.rtPct.textContent = `${rtPct}%`;
    els.rtRaw.textContent = String(Math.round(state.rt * 255));

    // Sticks (-1..1) -> radio visual 41px dentro del anillo de 108px
    const maxOffset = 41;
    updateStickDOM(state.ls, els.lsDot, els.lsXPct, els.lsXRaw, els.lsYPct, els.lsYRaw, maxOffset);
    updateStickDOM(state.rs, els.rsDot, els.rsXPct, els.rsXRaw, els.rsYPct, els.rsYRaw, maxOffset);
  }

  function updateStickDOM(stick, dot, xPctEl, xRawEl, yPctEl, yRawEl, maxOffset) {
    const px = stick.x * maxOffset;
    const py = stick.y * maxOffset;
    dot.style.transform = `translate(calc(-50% + ${px.toFixed(1)}px), calc(-50% + ${py.toFixed(1)}px))`;

    const xPct = Math.round(stick.x * 100);
    const yPct = Math.round(-stick.y * 100); // Y positivo hacia arriba como en XInput
    const xRaw = Math.round(stick.x * 32767);
    const yRaw = Math.round(-stick.y * 32767);

    xPctEl.textContent = `${xPct}%`;
    xRawEl.textContent = String(xRaw);
    yPctEl.textContent = `${yPct}%`;
    yRawEl.textContent = String(yRaw);
  }

  // Pestañas del escenario
  stage.querySelectorAll('.stage-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      stage.querySelectorAll('.stage-tab').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      const key = tab.dataset.tab;
      const meta = TAB_INFO[key] || TAB_INFO.overview;
      stage.dataset.focus = meta.focus;
      els.infoLabel.textContent = meta.label;
      els.infoText.textContent = meta.text;

      // Breve demostración visual al pulsar "Motors"
      if (key === 'motors') {
        stage.classList.add('is-rumbling');
        clearTimeout(state.rumbleTimer);
        state.rumbleTimer = setTimeout(() => stage.classList.remove('is-rumbling'), 520);
      } else {
        stage.classList.remove('is-rumbling');
      }
    });
  });

  // Arrastrar retículas de sticks
  bindStickDrag(document.getElementById('stick-left'), 'ls');
  bindStickDrag(document.getElementById('stick-right'), 'rs');

  function bindStickDrag(el, key) {
    if (!el) return;
    let dragging = false;

    const updateFromPointer = (clientX, clientY) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const radius = rect.width * 0.39;
      let dx = (clientX - cx) / radius;
      let dy = (clientY - cy) / radius;
      const mag = Math.hypot(dx, dy);
      if (mag > 1) {
        dx /= mag;
        dy /= mag;
      }
      state[key].x = dx;
      state[key].y = dy;
      renderTelemetry();
    };

    el.addEventListener('pointerdown', (e) => {
      dragging = true;
      stopDemo();
      el.setPointerCapture(e.pointerId);
      updateFromPointer(e.clientX, e.clientY);
    });

    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateFromPointer(e.clientX, e.clientY);
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      state[key].x = 0;
      state[key].y = 0;
      renderTelemetry();
    };

    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
  }

  // Arrastrar barras de gatillos LT / RT
  stage.querySelectorAll('.trigger-meter').forEach((meter) => {
    const key = meter.dataset.trigger;
    const track = meter.querySelector('.trigger-track');
    if (!track) return;
    let dragging = false;

    const updateTrigger = (clientX) => {
      const rect = track.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      state[key] = ratio;
      track.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
      renderTelemetry();
    };

    track.addEventListener('pointerdown', (e) => {
      dragging = true;
      stopDemo();
      track.setPointerCapture(e.pointerId);
      updateTrigger(e.clientX);
    });

    track.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateTrigger(e.clientX);
    });

    const endTrigger = () => {
      dragging = false;
    };

    track.addEventListener('pointerup', endTrigger);
    track.addEventListener('pointercancel', endTrigger);
  });

  // Simulación suave en vivo (botón D / Simular movimiento)
  let demoFrame = null;
  let demoStart = 0;

  function runDemoFrame(ts) {
    if (!state.demoActive) return;
    if (!demoStart) demoStart = ts;
    const t = (ts - demoStart) / 1000;

    state.ls.x = Math.cos(t * 1.65) * 0.78;
    state.ls.y = Math.sin(t * 1.65) * 0.78;
    state.rs.x = Math.sin(t * 1.15) * 0.65;
    state.rs.y = Math.cos(t * 2.1) * 0.42;
    state.lt = (Math.sin(t * 1.8) + 1) * 0.46;
    state.rt = (Math.cos(t * 1.4) + 1) * 0.46;

    renderTelemetry();
    demoFrame = requestAnimationFrame(runDemoFrame);
  }

  function startDemo() {
    state.demoActive = true;
    demoStart = 0;
    els.demoBtn.setAttribute('aria-pressed', 'true');
    demoFrame = requestAnimationFrame(runDemoFrame);
  }

  function stopDemo() {
    if (!state.demoActive) return;
    state.demoActive = false;
    els.demoBtn.setAttribute('aria-pressed', 'false');
    if (demoFrame) cancelAnimationFrame(demoFrame);
  }

  function resetTelemetry() {
    stopDemo();
    state.ls.x = 0;
    state.ls.y = 0;
    state.rs.x = 0;
    state.rs.y = 0;
    state.lt = 0;
    state.rt = 0;
    renderTelemetry();
  }

  els.demoBtn?.addEventListener('click', () => {
    if (state.demoActive) {
      resetTelemetry();
    } else {
      startDemo();
    }
  });

  els.resetBtn?.addEventListener('click', resetTelemetry);

  // Atajos discretos de teclado (D = demo, R = reset)
  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'd' || e.key === 'D') {
      if (state.demoActive) resetTelemetry();
      else startDemo();
    } else if (e.key === 'r' || e.key === 'R') {
      resetTelemetry();
    }
  });

  // Soporte real para mandos conectados mediante Web Gamepad API
  let gamepadPollId = null;
  window.addEventListener('gamepadconnected', () => {
    stopDemo();
    const slotLabel = document.getElementById('controller-slot-label');
    if (slotLabel) slotLabel.textContent = 'Gamepad detectado';
    if (!gamepadPollId) pollGamepads();
  });

  function pollGamepads() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      const deadzone = 0.06;
      const clean = (v) => (Math.abs(v) < deadzone ? 0 : v);
      state.ls.x = clean(pad.axes[0] || 0);
      state.ls.y = clean(pad.axes[1] || 0);
      state.rs.x = clean(pad.axes[2] || 0);
      state.rs.y = clean(pad.axes[3] || 0);
      state.lt = pad.buttons[6]?.value || 0;
      state.rt = pad.buttons[7]?.value || 0;
      renderTelemetry();
      gamepadPollId = requestAnimationFrame(pollGamepads);
    } else {
      gamepadPollId = null;
    }
  }

  renderTelemetry();
}

/* ==========================================================================
   3.5 Galería interactiva de modos reales de XDualPad
   ========================================================================== */
function initModeShowcase() {
  const img = document.getElementById('mode-screenshot');
  const tagEl = document.getElementById('mode-caption-tag');
  const titleEl = document.getElementById('mode-caption-title');
  const descEl = document.getElementById('mode-caption-desc');
  const listEl = document.getElementById('mode-highlights');
  if (!img || !tagEl || !titleEl || !descEl || !listEl) return;

  const MODES = {
    standard: {
      src: 'assets/mode-standard.jpg?v=2',
      alt: 'Interfaz de XDualPad en Modo Estándar con doble stick LS y RS',
      tag: 'Modo 01 · Estándar',
      title: 'Control clásico con doble stick analógico',
      desc: 'Distribución completa con ZONA LS y ZONA RS de acabado texturizado, gatillos analógicos LT/RT con lectura porcentual, botones dedicados L3/R3, L3 AUTO y barra superior unificada.',
      highlights: ['ZONA LS + ZONA RS', 'L3 AUTO + L3 / R3', 'Gatillos LT / RT 0–100 %', 'Mando 1 – 4']
    },
    shooter: {
      src: 'assets/mode-shooter.jpg?v=2',
      alt: 'Interfaz de XDualPad en Modo Shooter FPS con panel CÁMARA RS y botón FIRE',
      tag: 'Modo 02 · Shooter / FPS',
      title: 'Panel táctil CÁMARA RS y botón dedicado FIRE',
      desc: 'Diseñado para juegos de disparos: reemplaza el stick derecho por una amplia superficie táctil CÁMARA RS, suma un botón FIRE con retícula y mantiene acceso directo a RB, RT, L3, R3 y L3 AUTO.',
      highlights: ['Panel CÁMARA RS', 'Botón FIRE dedicado', 'L3 AUTO (Sprint)', 'Gatillos LT / RT']
    },
    racing: {
      src: 'assets/mode-racing.jpg?v=2',
      alt: 'Interfaz de XDualPad en Modo Carreras con pedales progresivos LT FRENAR y RT ACELERAR',
      tag: 'Modo 03 · Carreras',
      title: 'Pedales progresivos de freno y aceleración',
      desc: 'Optimizado para conducción: pedales verticales LT (FRENAR) y RT (ACELERAR) con indicador de presión 0–100 %, dirección mediante stick LS o giroscopio integrado y cambios rápidos LB/RB.',
      highlights: ['Pedal LT FRENAR (0–100 %)', 'Pedal RT ACELERAR (0–100 %)', 'Dirección por giroscopio', 'Cambios LB / RB']
    }
  };

  const triggers = document.querySelectorAll('.mode-tab, .mode-thumb');

  function selectMode(modeKey) {
    const data = MODES[modeKey];
    if (!data) return;

    triggers.forEach((el) => {
      const active = el.dataset.mode === modeKey;
      el.classList.toggle('is-active', active);
      if (el.getAttribute('role') === 'tab') {
        el.setAttribute('aria-selected', String(active));
      }
    });

    img.classList.add('is-switching');
    setTimeout(() => {
      img.src = data.src;
      img.alt = data.alt;
      tagEl.textContent = data.tag;
      titleEl.textContent = data.title;
      descEl.textContent = data.desc;
      listEl.innerHTML = data.highlights.map((item) => `<li>${item}</li>`).join('');
      img.classList.remove('is-switching');
    }, 110);
  }

  triggers.forEach((el) => {
    el.addEventListener('click', () => selectMode(el.dataset.mode));
  });
}

/* ==========================================================================
   4. Manejador limpio del botón de descarga para Windows
   ========================================================================== */
function initDownloadHandler() {
  const winBtn = document.getElementById('win-download-btn');
  const modal = document.getElementById('download-modal');
  const closeBtn = document.getElementById('modal-close');
  const okBtn = document.getElementById('modal-ok');

  if (!winBtn || !modal) return;

  const closeModal = () => {
    modal.hidden = true;
  };

  closeBtn?.addEventListener('click', closeModal);
  okBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  // Verifica si el instalador local existe antes de iniciar descarga; si es URL externa, descarga directo
  winBtn.addEventListener('click', async (e) => {
    const url = DOWNLOAD_CONFIG.windows.url;
    if (!url || /^https?:\/\//i.test(url)) {
      return; // Permite descarga directa en enlaces externos
    }

    // Para rutas locales servidas por HTTP, comprobamos si el .exe ya fue colocado
    if (window.location.protocol.startsWith('http')) {
      e.preventDefault();
      try {
        const res = await fetch(url, { method: 'HEAD' });
        if (res.ok) {
          const a = document.createElement('a');
          a.href = url;
          a.download = DOWNLOAD_CONFIG.windows.fileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
          return;
        }
      } catch (_) {
        // Continúa mostrando aviso instructivo
      }
      modal.hidden = false;
    }
  });
}
