/**
 * PRIYAM SINGH // DEV-VERSE INTERACTION & TELEMETRY CONTROLLER
 */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. AIRLOCK PRELOADER
   ========================================================================== */
function runAirlock() {
  const airlock = document.getElementById('airlock');
  const percentEl = document.getElementById('airlock-percent');
  const barFill = document.getElementById('airlock-bar-fill');
  const logEl = document.getElementById('airlock-log');

  if (!airlock || prefersReducedMotion) {
    document.body.classList.add('is-ready');
    if (airlock) airlock.classList.add('is-done');
    return;
  }

  const logs = [
    'INITIALIZING SPATIAL TELEMETRY...',
    'MOUNTING SPRING & RAILS MODULES...',
    'CALIBRATING DEV-VERSE COORDINATES...',
    'ORBITAL UPLINK READY.'
  ];

  const duration = 1900; // ms — smooth and readable, without feeling slow
  const startTime = performance.now();
  let lastIdx = -1;

  function tick(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    // Gentle ease-in-out so the ramp feels deliberate like entering orbit
    const eased = t < 0.5
      ? 2 * t * t
      : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const progress = Math.round(eased * 100);

    if (percentEl) percentEl.textContent = `${String(progress).padStart(2, '0')}%`;
    if (barFill) barFill.style.width = `${(eased * 100).toFixed(2)}%`;

    const idx = t < 0.32 ? 0 : t < 0.64 ? 1 : t < 0.94 ? 2 : 3;
    if (logEl && idx !== lastIdx) {
      logEl.textContent = logs[idx];
      lastIdx = idx;
    }

    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      // Brief pause at 100% so "ORBITAL UPLINK READY." registers
      setTimeout(() => {
        airlock.classList.add('is-done');
        // Slight stagger before hero text animates in to prevent overlap
        setTimeout(() => {
          document.body.classList.add('is-ready');
        }, 180);
      }, 420);
    }
  }

  requestAnimationFrame(tick);
}

/* ==========================================================================
   2. CUSTOM MAGNETIC RETICLE & MAGNETIC BUTTONS
   ========================================================================== */
function initCursorAndMagnetics() {
  if (prefersReducedMotion || window.matchMedia('(hover: none)').matches) return;

  const reticle = document.getElementById('cursor-reticle');
  const dot = document.getElementById('cursor-dot');
  if (!reticle || !dot) return;

  let mx = -100, my = -100;
  let rx = -100, ry = -100;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = `${mx}px`;
    dot.style.top = `${my}px`;
    reticle.classList.add('is-visible');
    dot.classList.add('is-visible');
  }, { passive: true });

  const loop = () => {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    reticle.style.left = `${rx}px`;
    reticle.style.top = `${ry}px`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  document.querySelectorAll('a, button, [role="button"], input, textarea').forEach((el) => {
    el.addEventListener('mouseenter', () => reticle.classList.add('is-hovering'));
    el.addEventListener('mouseleave', () => reticle.classList.remove('is-hovering'));
  });

  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * 0.22;
      const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
    });
  });
}

/* ==========================================================================
   3. SCROLL REVEALS & SECTOR HUD TELEMETRY
   ========================================================================== */
function initScrollTelemetry() {
  const reveals = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  reveals.forEach((el) => revealObserver.observe(el));

  // Deterministic scroll-spy for HUD & Depth Rail (works for tall sections like #artifacts)
  const sectors = Array.from(document.querySelectorAll('section[data-sector-name]'));
  const readout = document.getElementById('hud-sector-readout');
  const navLinks = document.querySelectorAll('.hud-link');
  const pips = document.querySelectorAll('.depth-pip');

  const updateActiveSector = () => {
    const triggerY = window.innerHeight * 0.35;
    let active = sectors[0];

    for (const sec of sectors) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= triggerY) {
        active = sec;
      }
    }

    if (!active) return;
    const id = active.id;
    const name = active.dataset.sectorName;
    if (readout && name) readout.textContent = name;

    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.sector === id);
    });
    pips.forEach((pip) => {
      pip.classList.toggle('is-active', pip.dataset.pip === id);
    });
  };

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateActiveSector();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
  updateActiveSector();
}

/* ==========================================================================
   4. ARCHITECTURE CODE PHILOSOPHY SWITCHER
   ========================================================================== */
const ARCH_SNIPPETS = {
  concurrency: {
    filename: 'RateLimitInterceptor.java',
    src: './assets/images/snippet-concurrency.svg',
    alt: 'RateLimitInterceptor.java code snippet'
  },
  integrity: {
    filename: 'SettlementMinimizer.java',
    src: './assets/images/snippet-integrity.svg',
    alt: 'SettlementMinimizer.java code snippet'
  },
  craft: {
    filename: 'SettingsController.java',
    src: './assets/images/snippet-craft.svg',
    alt: 'SettingsController.java code snippet'
  }
};

function initArchSwitcher() {
  const tabs = document.querySelectorAll('.arch-tab');
  const fileEl = document.getElementById('arch-filename');
  const codeEl = document.getElementById('arch-code-view');
  if (!tabs.length || !codeEl) return;

  const renderTab = (key) => {
    const data = ARCH_SNIPPETS[key];
    if (!data) return;
    if (fileEl) fileEl.textContent = data.filename;
    codeEl.innerHTML = `<img src="${data.src}" alt="${data.alt}" class="arch-code-img" />`;
  };

  renderTab('concurrency');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      renderTab(tab.dataset.arch);
    });
  });
}

/* ==========================================================================
   5. SYSTEMS CONSTELLATION FILTER
   ========================================================================== */
function initSystemsFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cells = document.querySelectorAll('.system-cell');
  if (!buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      buttons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      cells.forEach((cell) => {
        const match = filter === 'all' || cell.dataset.domain === filter;
        cell.classList.toggle('is-dimmed', !match);
      });
    });
  });
}

/* ==========================================================================
   6. CASE STUDY SLIDE-OVER DRAWER
   ========================================================================== */
const CASE_STUDIES = {
  ratecraft: {
    kicker: 'ARTIFACT 001 // MIDDLEWARE PLATFORM',
    title: 'RateCraft — API Rate Limiter',
    subtitle: 'Java · Spring Boot · PostgreSQL · React',
    problem: 'Public APIs are vulnerable to sudden traffic spikes and abusive client loops that can exhaust downstream business services and database connection pools.',
    architecture: [
      'Designed a Spring Boot middleware interceptor that validates every inbound request against configurable per-client quotas before reaching controllers.',
      'Maintained thread-safe in-memory request counters to guarantee exact quota enforcement under concurrent, high-volume parallel traffic.',
      'Embedded live quota metadata (limit, remaining quota, reset timestamp) directly into HTTP response headers so clients self-regulate without extra polling.',
      'Load-tested under simulated concurrent traffic to verify counter accuracy and zero race conditions.'
    ],
    github: 'https://github.com/priyam4501'
  },
  finguard: {
    kicker: 'ARTIFACT 002 // FINTECH SYSTEM',
    title: 'FinGuard — Group Expense Splitter',
    subtitle: 'Spring Boot · Hibernate · PostgreSQL · React · JWT',
    problem: 'Group expense tracking often devolves into messy O(N²) peer-to-peer reimbursements and slow N+1 database queries as group history scales.',
    architecture: [
      'Engineered a normalized relational schema in PostgreSQL for members, groups, expenses, and splits with strict referential integrity.',
      'Implemented a greedy balance minimization algorithm that computes each member’s net balance and outputs the minimum possible settlement transactions.',
      'Replaced multiple sequential repository calls with optimized SQL join queries for fast expense summary retrieval on larger datasets.',
      'Secured all REST endpoints with stateless JWT authentication and group-level authorization.'
    ],
    github: 'https://github.com/priyam4501'
  },
  twirll: {
    kicker: 'ARTIFACT 003 // PRODUCTION @ TWIRLL',
    title: 'Manage Modifier Module',
    subtitle: 'Ruby on Rails · jQuery · Multi-API Orchestration',
    problem: 'Merchants struggled with a fragmented workflow when creating modifiers and assigning them across nested catalogs, items, and variants.',
    architecture: [
      'Redesigned the end-to-end UX so merchants can independently compose modifiers and modifier options and map them across every hierarchy tier.',
      'Built a centralized selection modal supporting dynamic filtering at catalog, item, and variant levels with batch confirmation.',
      'Synchronized multiple backend API calls behind a unified update-settings pipeline to eliminate partial-state inconsistencies.',
      'Shipped to production, driving higher module adoption and positive merchant feedback.'
    ]
  }
};

function initCaseDrawer() {
  const backdrop = document.getElementById('drawer-backdrop');
  const drawer = document.getElementById('case-drawer');
  const body = document.getElementById('drawer-body');
  const kicker = document.getElementById('drawer-kicker');
  const closeBtn = document.getElementById('drawer-close-btn');

  if (!drawer || !body) return;

  const openDrawer = (key) => {
    const data = CASE_STUDIES[key];
    if (!data) return;

    if (kicker) kicker.textContent = data.kicker;
    body.innerHTML = `
      <h3 id="drawer-title">${data.title}</h3>
      <p class="artifact-subtitle">${data.subtitle}</p>
      <div class="drawer-section-title">01 // Problem Space</div>
      <p style="color:var(--ink-secondary);line-height:1.7;">${data.problem}</p>
      <div class="drawer-section-title">02 // System Architecture &amp; Execution</div>
      <ul class="orbit-bullets">
        ${data.architecture.map((item) => `<li>${item}</li>`).join('')}
      </ul>
      ${data.github ? `<div style="margin-top:2rem;"><a href="${data.github}" target="_blank" rel="noopener noreferrer" class="btn-primary">View on GitHub ↗</a></div>` : ''}
    `;

    backdrop.classList.add('is-open');
    drawer.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const closeDrawer = () => {
    backdrop.classList.remove('is-open');
    drawer.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-open-project]').forEach((el) => {
    el.addEventListener('click', () => openDrawer(el.dataset.openProject));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDrawer(el.dataset.openProject);
      }
    });
  });

  closeBtn?.addEventListener('click', closeDrawer);
  backdrop?.addEventListener('click', closeDrawer);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
  });

  window.openCaseStudy = openDrawer;
}

/* ==========================================================================
   7. COMMAND PALETTE (⌘K / Ctrl+K) & WARP TOGGLE
   ========================================================================== */
function initCommandPalette() {
  const modal = document.getElementById('cmd-modal');
  const input = document.getElementById('cmd-input');
  const list = document.getElementById('cmd-list');
  const trigger = document.getElementById('cmd-trigger');
  const mobileBtn = document.getElementById('mobile-nav-btn');
  const warpBtn = document.getElementById('warp-toggle');

  if (!modal || !input || !list) return;

  const commands = [
    { label: 'Jump to 00 // Origin', hint: '#origin', action: () => document.getElementById('origin')?.scrollIntoView() },
    { label: 'Jump to 01 // Manifesto', hint: '#manifesto', action: () => document.getElementById('manifesto')?.scrollIntoView() },
    { label: 'Jump to 02 // Artifacts', hint: '#artifacts', action: () => document.getElementById('artifacts')?.scrollIntoView() },
    { label: 'Jump to 03 // Systems Matrix', hint: '#systems', action: () => document.getElementById('systems')?.scrollIntoView() },
    { label: 'Jump to 04 // Orbit Log', hint: '#orbit', action: () => document.getElementById('orbit')?.scrollIntoView() },
    { label: 'Jump to 05 // Transmit', hint: '#transmit', action: () => document.getElementById('transmit')?.scrollIntoView() },
    { label: 'Inspect Artifact: RateCraft API Limiter', hint: 'CASE STUDY', action: () => window.openCaseStudy?.('ratecraft') },
    { label: 'Inspect Artifact: FinGuard Expense Splitter', hint: 'CASE STUDY', action: () => window.openCaseStudy?.('finguard') },
    { label: 'Inspect Artifact: Twirll Modifier Module', hint: 'CASE STUDY', action: () => window.openCaseStudy?.('twirll') },
    { label: 'Copy Email (priyamsingh4501@gmail.com)', hint: 'CLIPBOARD', action: () => navigator.clipboard?.writeText('priyamsingh4501@gmail.com') },
    { label: 'Toggle Starfield Warp Boost', hint: 'DEV-VERSE', action: () => warpBtn?.click() }
  ];

  const renderCommands = (query = '') => {
    const q = query.trim().toLowerCase();
    const filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    list.innerHTML = '';
    filtered.forEach((cmd, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cmd-item${idx === 0 ? ' is-selected' : ''}`;
      btn.innerHTML = `<span>${cmd.label}</span><span class="cmd-item-hint">${cmd.hint}</span>`;
      btn.addEventListener('click', () => {
        closeCmd();
        cmd.action();
      });
      list.appendChild(btn);
    });
  };

  const closeBtn = document.getElementById('cmd-close');

  const openCmd = () => {
    modal.classList.add('is-open');
    document.body.classList.add('is-modal-open');
    input.value = '';
    renderCommands();
    const isDesktop = window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(max-width: 768px)').matches;
    if (isDesktop) {
      setTimeout(() => input.focus(), 40);
    }
  };

  const closeCmd = () => {
    modal.classList.remove('is-open');
    document.body.classList.remove('is-modal-open');
  };

  closeBtn?.addEventListener('click', closeCmd);

  trigger?.addEventListener('click', openCmd);
  mobileBtn?.addEventListener('click', openCmd);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeCmd();
  });

  input.addEventListener('input', () => renderCommands(input.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const first = list.querySelector('.cmd-item');
      first?.click();
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      modal.classList.contains('is-open') ? closeCmd() : openCmd();
    } else if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeCmd();
    }
  });

  // Warp Toggle
  warpBtn?.addEventListener('click', () => {
    const active = warpBtn.classList.toggle('is-active');
    warpBtn.setAttribute('aria-pressed', String(active));
    warpBtn.textContent = active ? 'WARP: HYPER' : 'WARP: STD';
    window.devVerseEngine?.setWarpBoost(active);
  });
}

/* ==========================================================================
   8. COPY CHIPS & SUBSPACE TRANSMISSION FORM
   ========================================================================== */
function initTransmissionAndCopy() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        const orig = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => { btn.textContent = orig; }, 1600);
      } catch {
        btn.textContent = val;
      }
    });
  });

  const form = document.getElementById('transmit-form');
  const statusEl = document.getElementById('form-status');
  if (!form || !statusEl) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('sender-name').value.trim();
    const email = document.getElementById('sender-email').value.trim();
    const message = document.getElementById('sender-message').value.trim();

    if (!name || !email || !email.includes('@') || !message) {
      statusEl.className = 'form-status is-error';
      statusEl.textContent = 'ERR // Please provide a valid name, email frequency, and payload.';
      return;
    }

    statusEl.className = 'form-status is-success';
    statusEl.textContent = `ACK // Signal received from ${name}. Opening mail client or reach Priyam directly at priyamsingh4501@gmail.com.`;
    form.reset();
  });
}

/* ==========================================================================
   8. DEV-VERSE MODE SWITCHER (SPACE / DARK / LIGHT)
   ========================================================================== */
const VERSES = ['space', 'dark', 'light'];

const VERSE_ICONS = {
  space: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-25 12 12)"/></svg>`,
  dark:  `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  light: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
};

function initVerseSwitcher() {
  const btn = document.getElementById('verse-toggle');
  const label = document.getElementById('verse-label');
  const icon = document.getElementById('verse-icon');
  const applyVerse = (verse) => {
    const valid = VERSES.includes(verse) ? verse : 'space';
    if (valid === 'space') {
      document.documentElement.removeAttribute('data-verse');
    } else {
      document.documentElement.setAttribute('data-verse', valid);
    }
    if (label) label.textContent = valid.toUpperCase();
    if (icon) icon.innerHTML = VERSE_ICONS[valid];
    if (btn) btn.title = `Mode: ${valid.toUpperCase()} (click to switch)`;
    try { localStorage.setItem('devverse-theme', valid); } catch {}
  };

  let saved = 'space';
  try { saved = localStorage.getItem('devverse-theme') || 'space'; } catch {}
  applyVerse(saved);

  btn?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-verse') || 'space';
    const next = VERSES[(VERSES.indexOf(current) + 1) % VERSES.length];
    applyVerse(next);
  });
}

/* ==========================================================================
   BOOT SEQUENCE
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initVerseSwitcher();
  runAirlock();
  initCursorAndMagnetics();
  initScrollTelemetry();
  initArchSwitcher();
  initSystemsFilter();
  initCaseDrawer();
  initCommandPalette();
  initTransmissionAndCopy();
});
