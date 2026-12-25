/* ==========================================================================
   朝陽科技大學秘書處 — 原生 JavaScript 互動模組
   整合 Motion Library 動態行為（皆完整尊重 prefers-reduced-motion 與頁首取消動畫開關）：
   - kj-117: Shrinking Sticky Header
   - kj-211: Back to Top Reading Progress Ring
   - db-tab-pill: Two-Spring Sliding Tab Indicator
   - db-pagination-dots: Two-Edge Spring Pill & Strip Carousel（首頁橫幅）
   - 站內即時搜尋（搭配 Bootstrap 5 Modal）
   - 全站「取消動畫」快速切換鈕（持久化於 localStorage）
   ========================================================================== */

(() => {
  /* ------------------------------------------------------------------------
     0. Global Motion Preference Controller (Default ON + Header/Sidebar Toggles)
     ------------------------------------------------------------------------ */
  const MOTION_STORAGE_KEY = 'cyut-reduce-motion';
  const motionToggleBtns = [...document.querySelectorAll('.motion-toggle-btn')];

  const getStoredMotionPref = () => {
    try {
      return localStorage.getItem(MOTION_STORAGE_KEY);
    } catch {
      return null;
    }
  };

  // Default animations ON unless the user explicitly toggled animations off ('1')
  let motionReduced = getStoredMotionPref() === '1';

  const isMotionReduced = () => motionReduced;

  const syncMotionToggleUI = () => {
    document.documentElement.classList.toggle('reduce-motion', motionReduced);
    document.documentElement.classList.toggle('motion-enabled', !motionReduced);
    if (motionToggleBtns.length === 0) return;
    const isEn = window.CYUT_I18N && window.CYUT_I18N.getLang() === 'en';
    motionToggleBtns.forEach((btn) => {
      btn.classList.toggle('is-motion-off', motionReduced);
      btn.setAttribute('aria-pressed', motionReduced ? 'true' : 'false');
      if (motionReduced) {
        btn.setAttribute('title', isEn ? 'Animations disabled (click to enable)' : '已取消動畫（點擊恢復）');
        btn.setAttribute('aria-label', isEn ? 'Animations disabled, click to enable animations' : '已取消動畫，點擊恢復網站動畫');
      } else {
        btn.setAttribute('title', isEn ? 'Disable animations' : '取消動畫');
        btn.setAttribute('aria-label', isEn ? 'Disable website animations' : '取消網站動畫');
      }
      const labelEl = btn.querySelector('.motion-toggle-label');
      if (labelEl) {
        labelEl.textContent = motionReduced
          ? (isEn ? 'Motion: Off' : '動畫：關')
          : (isEn ? 'Motion: On' : '動畫：開');
      }
    });
  };

  const setMotionReduced = (reduced, persist = true) => {
    motionReduced = !!reduced;
    if (persist) {
      try {
        localStorage.setItem(MOTION_STORAGE_KEY, motionReduced ? '1' : '0');
      } catch {
        // ignore storage errors
      }
    }
    syncMotionToggleUI();
    window.dispatchEvent(new CustomEvent('cyut:motionchange', { detail: { reduced: motionReduced } }));
  };

  syncMotionToggleUI();

  motionToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setMotionReduced(!motionReduced, true);
    });
  });

  window.addEventListener('cyut:langchange', syncMotionToggleUI);

  /* ------------------------------------------------------------------------
     0b. Language Switcher Sliding Pill (db-tab-pill Two-Spring Physics)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.lang-switch-group').forEach((group) => {
    let pill = group.querySelector('.lang-switch-pill');
    if (!pill) {
      pill = document.createElement('span');
      pill.className = 'lang-switch-pill';
      pill.setAttribute('aria-hidden', 'true');
      group.insertBefore(pill, group.firstChild);
    }
    const btns = [...group.querySelectorAll('.lang-switch-btn')];
    if (btns.length === 0) return;

    const LA = { x: 0, v: 0, t: 0, k: 400, c: 30 };
    const LB = { x: 0, v: 0, t: 0, k: 400, c: 30 };
    let curIdx = Math.max(0, btns.findIndex((b) => b.classList.contains('is-active')));
    let initialized = false;
    let langRaf = null;
    let langLast = performance.now();

    const tuneLang = (s, k, c) => {
      s.k = k;
      s.c = isMotionReduced() ? 2 * Math.sqrt(k) : c;
    };

    const stepLang = (s, dt) => {
      const a = -s.k * (s.x - s.t) - s.c * s.v;
      s.v += a * dt;
      s.x += s.v * dt;
    };

    const renderLangPill = () => {
      pill.style.transform = `translate3d(${LA.x.toFixed(2)}px, 0, 0)`;
      pill.style.width = `${Math.max(0, LB.x - LA.x).toFixed(2)}px`;
    };

    const tickLang = (now) => {
      const dt = Math.min((now - langLast) / 1000, 1 / 30);
      langLast = now;

      if (isMotionReduced()) {
        LA.x = LA.t; LA.v = 0;
        LB.x = LB.t; LB.v = 0;
        renderLangPill();
        langRaf = null;
        return;
      }

      const sub = 4;
      for (let i = 0; i < sub; i++) {
        stepLang(LA, dt / sub);
        stepLang(LB, dt / sub);
      }
      renderLangPill();

      const settled =
        Math.abs(LA.x - LA.t) < 0.15 && Math.abs(LA.v) < 0.5 &&
        Math.abs(LB.x - LB.t) < 0.15 && Math.abs(LB.v) < 0.5;

      if (!settled) {
        langRaf = window.requestAnimationFrame(tickLang);
      } else {
        LA.x = LA.t; LA.v = 0;
        LB.x = LB.t; LB.v = 0;
        renderLangPill();
        langRaf = null;
      }
    };

    const syncLangPill = (animate = false) => {
      const nextIdx = Math.max(0, btns.findIndex((b) => b.classList.contains('is-active')));
      const activeBtn = btns[nextIdx] || btns[0];
      if (!activeBtn || activeBtn.offsetWidth <= 0) return;

      const targetA = activeBtn.offsetLeft;
      const targetB = targetA + activeBtn.offsetWidth;
      const dir = nextIdx >= curIdx ? 1 : -1;
      curIdx = nextIdx;

      group.classList.add('has-pill');

      LA.t = targetA;
      LB.t = targetB;

      if (!animate || !initialized || isMotionReduced() || (Math.abs(LA.x - targetA) < 0.5 && Math.abs(LB.x - targetB) < 0.5)) {
        if (langRaf) {
          window.cancelAnimationFrame(langRaf);
          langRaf = null;
        }
        LA.x = targetA; LA.v = 0;
        LB.x = targetB; LB.v = 0;
        initialized = true;
        renderLangPill();
        return;
      }

      if (dir > 0) {
        tuneLang(LB, 620, 40);
        tuneLang(LA, 170, 19);
      } else {
        tuneLang(LA, 620, 40);
        tuneLang(LB, 170, 19);
      }

      langLast = performance.now();
      if (!langRaf) {
        langRaf = window.requestAnimationFrame(tickLang);
      }
    };

    window.addEventListener('cyut:langchange', () => syncLangPill(true));
    window.addEventListener('resize', () => syncLangPill(false));
    const drawerHost = group.closest('.offcanvas');
    if (drawerHost) {
      drawerHost.addEventListener('show.bs.offcanvas', () => {
        window.requestAnimationFrame(() => syncLangPill(false));
      });
      drawerHost.addEventListener('shown.bs.offcanvas', () => syncLangPill(false));
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => syncLangPill(false));
    }
    syncLangPill(false);
  });

  /* ------------------------------------------------------------------------
     0c. Top Viewport Blue Loading Progress Bar (PJAX + Full Navigation)
     ------------------------------------------------------------------------ */
  const TopProgress = (() => {
    let bar = document.getElementById('topProgressBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'top-progress-bar';
      bar.id = 'topProgressBar';
      bar.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(bar, document.body.firstChild);
    }

    const NAV_PROG_KEY = 'cyut-top-progress';
    let state = 'idle'; // 'idle' | 'trickling' | 'completing' | 'fading'
    let value = 0;
    let opacity = 0;
    let rafId = null;
    let lastTs = 0;
    let phaseStart = 0;
    let phaseStartVal = 0;

    const paint = () => {
      bar.style.transform = `scaleX(${Math.max(0, Math.min(1, value)).toFixed(4)})`;
      bar.style.opacity = Math.max(0, Math.min(1, opacity)).toFixed(3);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      if (state === 'trickling') {
        // Asymptotic trickle toward 0.86 so bar always feels alive during network fetch
        value += (0.86 - value) * (1 - Math.exp(-3.4 * dt));
        opacity = 1;
        paint();
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (state === 'completing') {
        const dur = isMotionReduced() ? 60 : 210;
        const t = Math.min(1, (now - phaseStart) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        value = phaseStartVal + (1 - phaseStartVal) * eased;
        opacity = 1;
        paint();
        if (t < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          state = 'fading';
          phaseStart = now;
          rafId = window.requestAnimationFrame(tick);
        }
        return;
      }

      if (state === 'fading') {
        const hold = isMotionReduced() ? 20 : 85;
        const fadeDur = isMotionReduced() ? 80 : 240;
        const elapsed = now - phaseStart;
        if (elapsed < hold) {
          opacity = 1;
          paint();
          rafId = window.requestAnimationFrame(tick);
        } else {
          const ft = Math.min(1, (elapsed - hold) / fadeDur);
          opacity = 1 - ft;
          paint();
          if (ft < 1) {
            rafId = window.requestAnimationFrame(tick);
          } else {
            state = 'idle';
            value = 0;
            opacity = 0;
            paint();
            rafId = null;
          }
        }
        return;
      }

      rafId = null;
    };

    const start = (initial = 0.14) => {
      const wasTrickling = state === 'trickling';
      stopLoop();
      state = 'trickling';
      value = wasTrickling ? Math.max(initial, Math.min(value, 0.72)) : initial;
      opacity = 1;
      paint();
      lastTs = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const done = () => {
      stopLoop();
      if (state === 'idle' && value <= 0) {
        value = 0.28;
      }
      state = 'completing';
      phaseStartVal = Math.max(value, 0.24);
      phaseStart = performance.now();
      lastTs = phaseStart;
      opacity = 1;
      paint();
      rafId = window.requestAnimationFrame(tick);
    };

    // Show blue progress completion on initial load or handoff from previous full-page click
    let fromNav = false;
    try {
      const raw = sessionStorage.getItem(NAV_PROG_KEY);
      if (raw) {
        sessionStorage.removeItem(NAV_PROG_KEY);
        if (Date.now() - Number(raw) < 6000) fromNav = true;
      }
    } catch {
      fromNav = false;
    }

    value = fromNav ? 0.56 : 0.22;
    opacity = 1;
    paint();
    window.requestAnimationFrame(() => {
      done();
    });

    // Trigger blue progress bar on any non-intercepted full-page internal navigation
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const a = e.target && e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download') || a.getAttribute('data-bs-toggle') === 'dropdown') return;
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;
      try {
        const u = new URL(a.href, window.location.href);
        if (u.origin !== window.location.origin) return;
        if (u.pathname === window.location.pathname && u.search === window.location.search) return;
        sessionStorage.setItem(NAV_PROG_KEY, String(Date.now()));
      } catch {
        // ignore URL/storage errors
      }
      start(0.18);
    });

    window.addEventListener('pageshow', (e) => {
      if (e.persisted) {
        stopLoop();
        state = 'idle';
        value = 0;
        opacity = 0;
        paint();
      }
    });

    return { start, done };
  })();

  /* ------------------------------------------------------------------------
     1 & 2. Unified rAF-Throttled Scroll Handler (kj-117 Header + kj-211 Ring)
     ------------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  const bttBtn = document.getElementById('backToTopBtn');
  const arc = bttBtn ? bttBtn.querySelector('.progress-arc') : null;
  const radius = arc ? (parseFloat(arc.getAttribute('r')) || 26) : 26;
  const circumference = 2 * Math.PI * radius;

  if (arc) {
    arc.style.strokeDasharray = `${circumference}`;
    arc.style.strokeDashoffset = `${circumference}`;
  }

  let scrollTicking = false;
  const syncScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    if (header) {
      // Hysteresis band (48px shrink / 12px expand) prevents sticky header height-change oscillation
      if (scrollTop > 48) header.classList.add('is-shrunk');
      else if (scrollTop < 12) header.classList.remove('is-shrunk');
    }
    if (bttBtn) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      bttBtn.classList.toggle('is-visible', scrollTop > 260);
      if (arc) {
        arc.style.strokeDashoffset = `${circumference * (1 - progress)}`;
      }
    }
    scrollTicking = false;
  };

  const requestScrollSync = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(syncScrollUI);
    }
  };

  if (header || bttBtn) {
    window.addEventListener('scroll', requestScrollSync, { passive: true });
    window.addEventListener('resize', requestScrollSync, { passive: true });
    syncScrollUI();
  }

  let bttScrollRaf = null;
  const cancelBttScroll = () => {
    if (bttScrollRaf) {
      window.cancelAnimationFrame(bttScrollRaf);
      bttScrollRaf = null;
    }
  };
  const smoothScrollWindowToTop = () => {
    cancelBttScroll();
    const startY = window.scrollY || document.documentElement.scrollTop;
    if (startY <= 0) return;
    if (isMotionReduced()) {
      window.scrollTo(0, 0);
      return;
    }
    const duration = Math.min(620, Math.max(360, startY * 0.24));
    const startTs = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      window.scrollTo(0, Math.round(startY * (1 - eased)));
      if (t < 1) {
        bttScrollRaf = window.requestAnimationFrame(step);
      } else {
        bttScrollRaf = null;
      }
    };
    bttScrollRaf = window.requestAnimationFrame(step);
  };
  window.addEventListener('wheel', cancelBttScroll, { passive: true });
  window.addEventListener('touchstart', cancelBttScroll, { passive: true });

  if (bttBtn) {
    bttBtn.addEventListener('click', smoothScrollWindowToTop);
  }

  /* ------------------------------------------------------------------------
     2b. Restrained Scroll Reveal via IntersectionObserver (reveal once)
     ------------------------------------------------------------------------ */
  const revealNodes = [...document.querySelectorAll('[data-reveal]')];
  if (revealNodes.length > 0 && !isMotionReduced() && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal-ready');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.06,
      rootMargin: '0px 0px -24px 0px'
    });

    revealNodes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add('is-revealed');
      } else {
        revealObserver.observe(el);
      }
    });

    window.addEventListener('cyut:motionchange', (e) => {
      if (e.detail && e.detail.reduced) {
        revealNodes.forEach((el) => el.classList.add('is-revealed'));
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. db-tab-pill: Two-Spring Sliding Pill Indicator for Tab Switchers
     ------------------------------------------------------------------------ */
  const initSpringTabs = (root = document) => {
    root.querySelectorAll('[data-spring-tabs]').forEach((container) => {
      if (container.dataset.springTabsInit === '1') return;
      const pill = container.querySelector('.spring-tab-pill');
      const tabs = [...container.querySelectorAll('[role="tab"]')];
      const panelGroup = container.getAttribute('data-spring-tabs');
      const panels = panelGroup
        ? [...document.querySelectorAll(`[data-tab-panel="${panelGroup}"]`)]
        : [];

      if (!pill || tabs.length === 0) return;
      container.dataset.springTabsInit = '1';

      const A = { x: 0, v: 0, t: 0, k: 400, c: 30 };
      const B = { x: 0, v: 0, t: 0, k: 400, c: 30 };
      let cur = Math.max(0, tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'));
      let rafId = null;
      let lastTime = performance.now();

      const tune = (s, k, c) => {
        s.k = k;
        s.c = isMotionReduced() ? 2 * Math.sqrt(k) : c;
      };

      const step = (s, dt) => {
        const a = -s.k * (s.x - s.t) - s.c * s.v;
        s.v += a * dt;
        s.x += s.v * dt;
      };

      const renderPill = () => {
        pill.style.transform = `translateX(${A.x.toFixed(2)}px)`;
        pill.style.width = `${Math.max(0, B.x - A.x).toFixed(2)}px`;
      };

      const tick = (now) => {
        const dt = Math.min((now - lastTime) / 1000, 1 / 30);
        lastTime = now;
        const sub = 4;
        for (let i = 0; i < sub; i++) {
          step(A, dt / sub);
          step(B, dt / sub);
        }
        renderPill();
        const settled =
          Math.abs(A.x - A.t) < 0.15 && Math.abs(A.v) < 0.5 &&
          Math.abs(B.x - B.t) < 0.15 && Math.abs(B.v) < 0.5;
        if (!settled) {
          rafId = requestAnimationFrame(tick);
        } else {
          A.x = A.t; B.x = B.t; A.v = 0; B.v = 0;
          renderPill();
          rafId = null;
        }
      };

      const selectTab = (index, snap = false) => {
        const dir = index > cur ? 1 : -1;
        cur = index;
        tabs.forEach((btn, i) => {
          const active = i === index;
          btn.setAttribute('aria-selected', active ? 'true' : 'false');
          btn.setAttribute('tabindex', active ? '0' : '-1');
        });
        const targetId = tabs[index].getAttribute('data-target-pane');
        panels.forEach((p) => {
          const show = p.id === targetId;
          p.hidden = !show;
          p.classList.toggle('d-none', !show);
        });

        const el = tabs[index];
        A.t = el.offsetLeft;
        B.t = el.offsetLeft + el.offsetWidth;

        if (snap || isMotionReduced()) {
          A.x = A.t; B.x = B.t; A.v = 0; B.v = 0;
          renderPill();
        } else {
          if (dir > 0) {
            tune(B, 620, 40);
            tune(A, 170, 19);
          } else {
            tune(A, 620, 40);
            tune(B, 170, 19);
          }
          lastTime = performance.now();
          if (!rafId) rafId = requestAnimationFrame(tick);
        }
      };

      tabs.forEach((btn, i) => {
        btn.addEventListener('click', () => selectTab(i, false));
        btn.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            const next = (i + 1) % tabs.length;
            selectTab(next, false);
            tabs[next].focus();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            const prev = (i - 1 + tabs.length) % tabs.length;
            selectTab(prev, false);
            tabs[prev].focus();
          }
        });
      });

      window.addEventListener('resize', () => {
        if (document.body.contains(container)) selectTab(cur, true);
      });
      window.addEventListener('cyut:langchange', () => {
        window.requestAnimationFrame(() => {
          if (document.body.contains(container)) selectTab(cur, true);
        });
      });
      container._selectTab = (idx, snap = false) => selectTab(idx, snap);
      container._getTabCount = () => tabs.length;
      container._getCurTab = () => cur;
      selectTab(cur, true);
    });
  };

  initSpringTabs(document);

  /* ------------------------------------------------------------------------
     3b. Top Navbar Stretchy Two-Edge Spring Underline (Active Page + Cross-Page Only)
     ------------------------------------------------------------------------ */
  const makeSpring = (x, k = 400, c = 30) => ({ x, v: 0, t: x, k, c });
  const tuneSpring = (s, k, c) => {
    s.k = k;
    s.c = isMotionReduced() ? 2 * Math.sqrt(k) : c;
  };
  const stepSpring = (s, dt) => {
    const a = -s.k * (s.x - s.t) - s.c * s.v;
    s.v += a * dt;
    s.x += s.v * dt;
  };
  const clampNum = (v, a, b) => Math.max(a, Math.min(b, v));

  const navWrap = document.getElementById('siteNavWrap');
  const navUnderline = document.getElementById('siteNavUnderline');

  if (navWrap && navUnderline) {
    const NAV_STORE_KEY = 'cyut-nav-underline-prev';
    const navLinks = [...navWrap.querySelectorAll('.site-nav > .nav-item > .nav-link')];
    const activeLink = navLinks.find((el) => el.classList.contains('active')) || null;

    const NL = makeSpring(0, 400, 30);
    const NR = makeSpring(0, 400, 30);
    let navBaseWidth = 1;
    let navRafId = null;
    let navLast = performance.now();

    const measureNavLink = (el) => {
      if (!el || navWrap.offsetParent === null) return null;
      const wr = navWrap.getBoundingClientRect();
      const lr = el.getBoundingClientRect();
      if (lr.width <= 0) return null;
      const inset = 12;
      const left = Math.max(0, lr.left - wr.left + inset);
      const right = Math.max(left + 12, lr.right - wr.left - inset);
      return { left, right };
    };

    // Pure GPU transform (translate3d + scaleX) — zero layout reflow per frame
    const renderNavLine = () => {
      const w = Math.max(1, NR.x - NL.x);
      const sx = w / navBaseWidth;
      navUnderline.style.transform = `translate3d(${NL.x.toFixed(2)}px, 0, 0) scaleX(${sx.toFixed(4)})`;
    };

    const setNavBaseWidth = (w) => {
      navBaseWidth = Math.max(1, w);
      navUnderline.style.width = `${navBaseWidth.toFixed(2)}px`;
    };

    const navTick = (now) => {
      const dt = Math.min((now - navLast) / 1000, 1 / 30);
      navLast = now;

      if (isMotionReduced()) {
        NL.x = NL.t; NL.v = 0;
        NR.x = NR.t; NR.v = 0;
        renderNavLine();
        navRafId = null;
        return;
      }

      const sub = 4;
      for (let i = 0; i < sub; i++) {
        stepSpring(NL, dt / sub);
        stepSpring(NR, dt / sub);
      }
      renderNavLine();

      const settled =
        Math.abs(NL.x - NL.t) < 0.15 && Math.abs(NL.v) < 0.5 &&
        Math.abs(NR.x - NR.t) < 0.15 && Math.abs(NR.v) < 0.5;
      if (!settled) {
        navRafId = window.requestAnimationFrame(navTick);
      } else {
        NL.x = NL.t; NL.v = 0;
        NR.x = NR.t; NR.v = 0;
        renderNavLine();
        navRafId = null;
      }
    };

    const snapNavToActive = () => {
      if (!activeLink) {
        navUnderline.classList.remove('is-visible');
        return;
      }
      const m = measureNavLink(activeLink);
      if (!m) return;
      setNavBaseWidth(m.right - m.left);
      NL.x = NL.t = m.left; NL.v = 0;
      NR.x = NR.t = m.right; NR.v = 0;
      navUnderline.classList.add('is-visible');
      renderNavLine();
    };

    const saveActiveNavOrigin = () => {
      if (!activeLink) return;
      const m = measureNavLink(activeLink);
      if (!m) return;
      try {
        sessionStorage.setItem(NAV_STORE_KEY, JSON.stringify({
          navId: activeLink.getAttribute('data-nav-id') || '',
          left: m.left,
          right: m.right,
          ts: Date.now()
        }));
      } catch {
        // ignore storage errors
      }
    };

    // Initialize underline on active category; animate cross-page stretch after initial paint settles
    const initNavLine = () => {
      if (!activeLink) {
        navUnderline.classList.remove('is-visible');
        return;
      }
      let prev = null;
      try {
        const raw = sessionStorage.getItem(NAV_STORE_KEY);
        if (raw) {
          sessionStorage.removeItem(NAV_STORE_KEY);
          const parsed = JSON.parse(raw);
          if (parsed && Date.now() - parsed.ts < 4000) prev = parsed;
        }
      } catch {
        prev = null;
      }

      const activeId = activeLink.getAttribute('data-nav-id') || '';
      const targetRect = measureNavLink(activeLink);
      if (!targetRect) return;

      if (prev && !isMotionReduced() && prev.navId && prev.navId !== activeId) {
        const prevEl = navLinks.find((l) => l.getAttribute('data-nav-id') === prev.navId);
        const startRect = prevEl ? measureNavLink(prevEl) : { left: prev.left, right: prev.right };
        if (startRect) {
          setNavBaseWidth(targetRect.right - targetRect.left);
          NL.x = startRect.left; NL.v = 0; NL.t = targetRect.left;
          NR.x = startRect.right; NR.v = 0; NR.t = targetRect.right;
          navUnderline.classList.add('is-visible');
          renderNavLine();

          const dir = ((targetRect.left + targetRect.right) >= (startRect.left + startRect.right)) ? 1 : -1;
          if (dir > 0) {
            tuneSpring(NR, 620, 34);
            tuneSpring(NL, 140, 16);
          } else {
            tuneSpring(NL, 620, 34);
            tuneSpring(NR, 140, 16);
          }

          // Wait for first paint to finish before starting rAF spring so frame 1 is silky smooth
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              navLast = performance.now();
              navRafId = window.requestAnimationFrame(navTick);
            });
          });
          return;
        }
      }
      snapNavToActive();
    };

    // Save current page's active nav position before navigating anywhere internally
    document.addEventListener('click', (e) => {
      const a = e.target && e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.getAttribute('data-bs-toggle') === 'dropdown') return;
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:')) return;
      saveActiveNavOrigin();
    });

    window.addEventListener('resize', snapNavToActive);
    window.addEventListener('cyut:langchange', () => {
      window.requestAnimationFrame(snapNavToActive);
    });

    initNavLine();
  }

  /* ------------------------------------------------------------------------
     3c. Left Sidebar Persistent Black Pill (db-sidebar-collapse spring: k=380, c=28)
         + Zero-Flicker In-Place PJAX Switch & Tactile Click Press Scale
     ------------------------------------------------------------------------ */
  const sidebarWrap = document.querySelector('.docs-sidebar-sticky .sidebar-nav-wrap');
  const sidebarPill = sidebarWrap ? sidebarWrap.querySelector('.sidebar-active-pill') : null;

  if (sidebarWrap && sidebarPill) {
    const sbGroup = sidebarWrap.getAttribute('data-sidebar-group') || '';
    const sbLinks = [...sidebarWrap.querySelectorAll('.sidebar-nav-link')];
    const mobileSidebarLinks = [...document.querySelectorAll('.mobile-section-accordion .sidebar-nav-link')];
    const currentRoot = document.body.getAttribute('data-root') || '';
    const canPjax = window.location.protocol === 'http:' || window.location.protocol === 'https:';

    // Exact spring parameters from references/demos/db-sidebar-collapse.html: S(0, 380, 28)
    const SB_Y = makeSpring(0, 380, 28);
    const SB_H = makeSpring(0, 380, 28);
    let sbActive = sbLinks.find((el) => el.classList.contains('active')) || null;
    let pillInitialized = false;
    let sbRafId = null;
    let sbLastTime = performance.now();
    let activeController = null;

    const normalizePath = (href) => {
      try {
        const u = new URL(href, window.location.href);
        return u.pathname;
      } catch {
        return href;
      }
    };

    const isSameSectionInternalLink = (a) => {
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return false;
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:')) return false;
      try {
        const u = new URL(a.href, window.location.href);
        if (u.origin !== window.location.origin) return false;
        if (/\.(pdf|doc|docx|odt|xls|xlsx|zip)$/i.test(u.pathname)) return false;
        return true;
      } catch {
        return false;
      }
    };

    // Layout-based offsetTop / offsetHeight (matches db-sidebar-collapse; unaffected by :active scale)
    const measureLink = (el) => {
      if (!el || sidebarWrap.offsetParent === null) return null;
      const h = el.offsetHeight;
      if (h <= 0) return null;
      let top = 0;
      let node = el;
      while (node && node !== sidebarWrap) {
        top += node.offsetTop;
        node = node.offsetParent;
      }
      return { top, height: h };
    };

    const paintPill = () => {
      sidebarPill.style.transform = `translate3d(0, ${SB_Y.x.toFixed(2)}px, 0)`;
      sidebarPill.style.height = `${Math.max(0, SB_H.x).toFixed(2)}px`;
    };

    const sbTick = (now) => {
      const dt = Math.min((now - sbLastTime) / 1000, 1 / 30);
      sbLastTime = now;

      if (isMotionReduced()) {
        SB_Y.x = SB_Y.t; SB_Y.v = 0;
        SB_H.x = SB_H.t; SB_H.v = 0;
        paintPill();
        sbRafId = null;
        return;
      }

      const sub = 4;
      for (let k = 0; k < sub; k++) {
        stepSpring(SB_Y, dt / sub);
        stepSpring(SB_H, dt / sub);
      }
      paintPill();

      const settled =
        Math.abs(SB_Y.x - SB_Y.t) < 0.08 && Math.abs(SB_Y.v) < 0.35 &&
        Math.abs(SB_H.x - SB_H.t) < 0.08 && Math.abs(SB_H.v) < 0.35;

      if (!settled) {
        sbRafId = window.requestAnimationFrame(sbTick);
      } else {
        SB_Y.x = SB_Y.t; SB_Y.v = 0;
        SB_H.x = SB_H.t; SB_H.v = 0;
        paintPill();
        sbRafId = null;
      }
    };

    const movePillTo = (targetEl, animate = true) => {
      if (!targetEl) return;
      const m = measureLink(targetEl);
      if (!m) return;

      SB_Y.t = m.top;
      SB_H.t = m.height;
      tuneSpring(SB_Y, 380, 28);
      tuneSpring(SB_H, 380, 28);

      if (!animate || !pillInitialized || isMotionReduced()) {
        if (sbRafId) {
          window.cancelAnimationFrame(sbRafId);
          sbRafId = null;
        }
        SB_Y.x = SB_Y.t; SB_Y.v = 0;
        SB_H.x = SB_H.t; SB_H.v = 0;
        pillInitialized = true;
        paintPill();
        sidebarWrap.classList.add('has-pill');
        return;
      }

      sidebarWrap.classList.add('has-pill');
      sbLastTime = performance.now();
      if (!sbRafId) {
        sbRafId = window.requestAnimationFrame(sbTick);
      }
    };

    const setActiveLinkByPath = (pathname, animate = true) => {
      const targetDesktop = sbLinks.find((l) => isSameSectionInternalLink(l) && normalizePath(l.href) === pathname) || null;
      if (targetDesktop) {
        sbLinks.forEach((l) => {
          const isAct = l === targetDesktop;
          l.classList.toggle('active', isAct);
          if (isAct) l.setAttribute('aria-current', 'page');
          else l.removeAttribute('aria-current');
        });
        sbActive = targetDesktop;
        movePillTo(targetDesktop, animate);
      }

      mobileSidebarLinks.forEach((l) => {
        const isAct = isSameSectionInternalLink(l) && normalizePath(l.href) === pathname;
        l.classList.toggle('active', isAct);
        if (isAct) l.setAttribute('aria-current', 'page');
        else l.removeAttribute('aria-current');
      });

      // Keep desktop navbar dropdown & mobile drawer active highlights in sync
      document.querySelectorAll('.site-nav .dropdown-item, .mobile-sublinks a, .mobile-nav-primary').forEach((item) => {
        if (!item.getAttribute('href') || item.target === '_blank') return;
        const match = normalizePath(item.href) === pathname;
        item.classList.toggle('active', match);
        if (match) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
      });
    };

    const pjaxNavigate = async (targetUrl, { push = true, animatePill = true } = {}) => {
      const targetPath = normalizePath(targetUrl);
      const currentPath = normalizePath(window.location.href);
      if (targetPath === currentPath) {
        if (window.scrollY > 40) {
          window.scrollTo({ top: 0, behavior: isMotionReduced() ? 'auto' : 'smooth' });
        }
        return;
      }

      // Immediately glide the persistent sidebar pill & start top blue progress bar
      setActiveLinkByPath(targetPath, animatePill);
      TopProgress.start(0.16);

      if (activeController) activeController.abort();
      activeController = new AbortController();
      const controller = activeController;

      try {
        const res = await fetch(targetUrl, { signal: controller.signal, credentials: 'same-origin' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const htmlText = await res.text();
        if (controller.signal.aborted) return;

        const doc = new DOMParser().parseFromString(htmlText, 'text/html');
        const nextRoot = doc.body ? (doc.body.getAttribute('data-root') || '') : '';
        const nextSidebarWrap = doc.querySelector('.docs-sidebar-sticky .sidebar-nav-wrap');
        const nextGroup = nextSidebarWrap ? (nextSidebarWrap.getAttribute('data-sidebar-group') || '') : '';

        const curHeaderBand = document.querySelector('#main-content .page-header-band');
        const nextHeaderBand = doc.querySelector('#main-content .page-header-band');
        const curMainCol = document.querySelector('#main-content .col-12.col-lg-9');
        const nextMainCol = doc.querySelector('#main-content .col-12.col-lg-9');

        // Fall back to standard navigation if page crosses into a different section/depth
        if (nextRoot !== currentRoot || nextGroup !== sbGroup || !curHeaderBand || !nextHeaderBand || !curMainCol || !nextMainCol) {
          window.location.href = targetUrl;
          return;
        }

        curHeaderBand.innerHTML = nextHeaderBand.innerHTML;
        curMainCol.innerHTML = nextMainCol.innerHTML;

        // Reveal any [data-reveal] blocks immediately & initialize dynamic widgets (e.g. spring tabs)
        curMainCol.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-revealed'));
        initSpringTabs(curMainCol);

        // Gentle opacity settle on swapped right column (never touches left sidebar!)
        if (!isMotionReduced()) {
          curMainCol.classList.remove('pjax-content-enter');
          void curMainCol.offsetWidth;
          curMainCol.classList.add('pjax-content-enter');
        }

        const newTitle = doc.title || document.title;
        document.title = newTitle;
        const curSourceLink = document.querySelector('.brand-source-link');
        const nextSourceLink = doc.querySelector('.brand-source-link');
        if (curSourceLink && nextSourceLink && nextSourceLink.getAttribute('href')) {
          curSourceLink.setAttribute('href', nextSourceLink.getAttribute('href'));
        }
        if (window.CYUT_I18N) {
          if (typeof window.CYUT_I18N.setOriginalTitle === 'function') {
            window.CYUT_I18N.setOriginalTitle(newTitle);
          }
          if (window.CYUT_I18N.getLang() === 'en' && typeof window.CYUT_I18N.reapply === 'function') {
            window.CYUT_I18N.reapply();
          }
        }

        if (push) {
          window.history.pushState({ sidebarPjax: true, url: targetUrl }, '', targetUrl);
        }

        // Collapse mobile section accordion if open
        const mobileCollapse = document.getElementById('mobileSectionCollapse');
        if (mobileCollapse && mobileCollapse.classList.contains('show') && window.bootstrap) {
          const inst = window.bootstrap.Collapse.getInstance(mobileCollapse);
          if (inst) inst.hide();
        }

        if (window.scrollY > 120) {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        requestScrollSync();
        TopProgress.done();
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        console.warn('[sidebar-pjax] falling back to full navigation:', err);
        window.location.href = targetUrl;
      }
    };

    // Tactile click press scale + zero-flicker PJAX bind on desktop & mobile sidebar links
    const bindSidebarLinks = (links) => {
      links.forEach((link) => {
        link.addEventListener('pointerdown', () => {
          if (!isMotionReduced()) link.classList.add('is-pressing');
        });
        const clearPress = () => link.classList.remove('is-pressing');
        link.addEventListener('pointerup', clearPress);
        link.addEventListener('pointerleave', clearPress);
        link.addEventListener('pointercancel', clearPress);

        link.addEventListener('click', (e) => {
          if (!canPjax || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          if (!isSameSectionInternalLink(link)) return;
          e.preventDefault();
          pjaxNavigate(link.href, { push: true, animatePill: true });
        });
      });
    };

    bindSidebarLinks(sbLinks);
    bindSidebarLinks(mobileSidebarLinks);

    // Same-page hash anchor links (e.g. motion.html category directory): glide pill on click & scroll
    const anchorLinks = sbLinks.filter((l) => (l.getAttribute('href') || '').startsWith('#'));
    if (anchorLinks.length > 0) {
      const setActiveAnchor = (hash, animate = true) => {
        const targetDesktop = anchorLinks.find((l) => l.getAttribute('href') === hash) || null;
        if (targetDesktop && targetDesktop !== sbActive) {
          anchorLinks.forEach((l) => {
            const isAct = l === targetDesktop;
            l.classList.toggle('active', isAct);
            if (isAct) l.setAttribute('aria-current', 'page');
            else l.removeAttribute('aria-current');
          });
          sbActive = targetDesktop;
          movePillTo(targetDesktop, animate);
        }
        mobileSidebarLinks.forEach((l) => {
          const isAct = l.getAttribute('href') === hash;
          l.classList.toggle('active', isAct);
          if (isAct) l.setAttribute('aria-current', 'page');
          else l.removeAttribute('aria-current');
        });
      };

      const bindAnchorClicks = (links) => {
        links.forEach((link) => {
          const hash = link.getAttribute('href') || '';
          if (!hash.startsWith('#')) return;
          link.addEventListener('click', (e) => {
            const targetSection = document.querySelector(hash);
            if (!targetSection) return;
            e.preventDefault();
            setActiveAnchor(hash, true);
            targetSection.scrollIntoView({ behavior: isMotionReduced() ? 'auto' : 'smooth', block: 'start' });
            if (window.history && window.history.replaceState) {
              window.history.replaceState(null, '', hash);
            }
            const mobileCollapse = document.getElementById('mobileSectionCollapse');
            if (mobileCollapse && mobileCollapse.classList.contains('show') && window.bootstrap) {
              const inst = window.bootstrap.Collapse.getInstance(mobileCollapse);
              if (inst) inst.hide();
            }
          });
        });
      };

      bindAnchorClicks(anchorLinks);
      bindAnchorClicks(mobileSidebarLinks);

      const anchorSections = anchorLinks
        .map((l) => ({ hash: l.getAttribute('href'), el: document.querySelector(l.getAttribute('href')) }))
        .filter((item) => item.el);

      let anchorScrollRaf = false;
      const syncAnchorOnScroll = () => {
        anchorScrollRaf = false;
        if (anchorSections.length === 0) return;
        const offset = 150;
        let currentHash = anchorSections[0].hash;
        for (const item of anchorSections) {
          const rect = item.el.getBoundingClientRect();
          if (rect.top <= offset) {
            currentHash = item.hash;
          }
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
          currentHash = anchorSections[anchorSections.length - 1].hash;
        }
        setActiveAnchor(currentHash, true);
      };

      window.addEventListener('scroll', () => {
        if (!anchorScrollRaf) {
          anchorScrollRaf = true;
          window.requestAnimationFrame(syncAnchorOnScroll);
        }
      }, { passive: true });
    }

    // Also allow header dropdown items & in-page buttons pointing to a sibling in the same sidebar group to glide seamlessly
    const siblingPaths = new Set(sbLinks.filter(isSameSectionInternalLink).map((l) => normalizePath(l.href)));
    document.addEventListener('click', (e) => {
      if (!canPjax || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const a = e.target && e.target.closest('.site-nav .dropdown-item[href], #main-content .col-12.col-lg-9 a[href]');
      if (!a || !isSameSectionInternalLink(a)) return;
      if (!siblingPaths.has(normalizePath(a.href))) return;
      e.preventDefault();
      // Close open Bootstrap dropdown cleanly
      const ddToggle = a.closest('.dropdown')?.querySelector('[data-bs-toggle="dropdown"]');
      if (ddToggle && window.bootstrap) {
        const dd = window.bootstrap.Dropdown.getInstance(ddToggle);
        if (dd) dd.hide();
      }
      pjaxNavigate(a.href, { push: true, animatePill: true });
    });

    // Browser Back / Forward support
    window.addEventListener('popstate', () => {
      const targetPath = normalizePath(window.location.href);
      if (siblingPaths.has(targetPath)) {
        pjaxNavigate(window.location.href, { push: false, animatePill: true });
      } else {
        window.location.reload();
      }
    });

    // Keep persistent pill pixel-locked across viewport resizes, font load & language switches
    const resyncPill = () => {
      if (sbActive) movePillTo(sbActive, false);
    };
    window.addEventListener('resize', resyncPill);
    window.addEventListener('cyut:langchange', () => window.requestAnimationFrame(resyncPill));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(resyncPill);
    }

    // Synchronous initial snap: zero flash, zero handoff
    if (sbActive) movePillTo(sbActive, false);
  }

  /* ------------------------------------------------------------------------
     4. Homepage Pagination Dots Spring Carousel (db-pagination-dots physics)
        + Direct In-Place Spring Zoom (lifts & enlarges the real carousel itself)
     ------------------------------------------------------------------------ */
  const heroPagerSlot = document.getElementById('heroPagerSlot');
  const heroZoomBackdrop = document.getElementById('heroZoomBackdrop');
  const heroPager = document.getElementById('heroPager');
  const heroPagerView = document.getElementById('heroPagerView');
  const heroStrip = document.getElementById('heroPagerStrip');
  const heroDotsWrap = document.getElementById('heroPagerDots');
  const heroActPill = document.getElementById('heroPagerAct');

  if (heroPager && heroPagerView && heroStrip && heroDotsWrap && heroActPill) {
    const inspectBtn = document.getElementById('heroInspectBtn');
    const inspectLabel = inspectBtn ? inspectBtn.querySelector('.hero-inspect-label') : null;
    const dotsRow = heroPager.querySelector('.hero-pager-dots-row');
    const slides = [...heroStrip.querySelectorAll('.hero-pager-slide')];
    const btns = [...heroDotsWrap.querySelectorAll('.hero-pager-dot')];
    const total = slides.length;

    // Pre-decode all display-sized banner images eagerly to eliminate slide hitching
    slides.forEach((sl) => {
      const img = sl.querySelector('img');
      if (img && typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });

    const AUTOPLAY_SEC = 5.5;
    const USER_PAUSE_SEC = 10;

    // Weighted glide tuned for full-width panoramic banner + stretchy two-edge pill
    const P = makeSpring(0, 120, 20);
    const A = makeSpring(0, 400, 30);
    const B = makeSpring(0, 400, 30);

    // Direct in-place spring zoom state ('closed' | 'open' | 'closing')
    let zoomState = 'closed';
    const Z = makeSpring(0, 260, 26);
    const O = makeSpring(0, 320, 34);
    let flipDx = 0;
    let flipDy = 0;
    let flipStartScale = 0.85;
    let origGap = 16;
    let zoomedGap = 24;
    let zoomedViewH = 0;
    let zoomedCenterY = 0;
    let zoomedDotsTop = 0;
    let capturedOrigViewRect = null;
    let capturedOrigDotsRect = null;
    let zoomRafId = null;
    let zoomLast = performance.now();

    let cur = 0;
    let clock = 0;
    let userUntil = 0;
    let autoTimer = AUTOPLAY_SEC;
    let ready = false;
    let isHovered = false;
    let isSwiping = false;
    let dragActive = false;
    let dragPointerId = null;
    let dragLocked = null; // null | 'x' | 'y'
    let dragStartX = 0;
    let dragStartY = 0;
    let dragLastX = 0;
    let dragStartTime = 0;
    let dragViewW = 1;
    let lastTime = performance.now();

    const syncDotsAria = (idx) => {
      btns.forEach((b, k) => {
        b.setAttribute('aria-selected', k === idx ? 'true' : 'false');
        b.setAttribute('tabindex', k === idx ? '0' : '-1');
      });
    };

    const syncInspectBtnLabel = () => {
      if (!inspectBtn || !inspectLabel) return;
      const isEn = window.CYUT_I18N && window.CYUT_I18N.getLang() === 'en';
      const zoomed = zoomState === 'open';
      inspectBtn.setAttribute('aria-expanded', zoomed ? 'true' : 'false');
      inspectBtn.setAttribute('aria-label', zoomed
        ? (isEn ? 'Collapse banner view' : '收起放大橫幅')
        : (isEn ? 'Expand banner view' : '放大檢視此橫幅'));
      inspectLabel.textContent = zoomed
        ? (isEn ? 'Collapse' : '收起')
        : (isEn ? 'Inspect' : '檢視');
    };

    // Percentage offset ensures zero 1-frame jump when #heroPagerView switches width between normal & zoomed
    const renderPager = (settled = false) => {
      const pct = settled ? -(cur * 100) : -(P.x * 100);
      heroStrip.style.transform = `translate3d(${pct.toFixed(4)}%, 0, 0)`;
      heroActPill.style.transform = `translate3d(${A.x.toFixed(2)}px, 0, 0)`;
      heroActPill.style.width = `${Math.max(8, B.x - A.x).toFixed(2)}px`;
    };

    const go = (i, snap = false) => {
      const targetIdx = ((i % total) + total) % total;
      const dir = targetIdx >= cur ? 1 : -1;
      cur = targetIdx;
      syncDotsAria(cur);

      P.t = cur;
      const b = btns[cur];
      if (b) {
        const w = 20;
        const center = b.offsetLeft + b.offsetWidth / 2;
        A.t = center - w / 2;
        B.t = center + w / 2;
      }

      if (snap || isMotionReduced()) {
        P.x = P.t; P.v = 0;
        A.x = A.t; A.v = 0;
        B.x = B.t; B.v = 0;
        renderPager(true);
      } else {
        tuneSpring(P, 120, 20);
        if (dir > 0) {
          tuneSpring(B, 460, 32);
          tuneSpring(A, 130, 17);
        } else {
          tuneSpring(A, 460, 32);
          tuneSpring(B, 130, 17);
        }
      }
    };

    const userGo = (i) => {
      userUntil = clock + USER_PAUSE_SEC;
      autoTimer = AUTOPLAY_SEC;
      go(i, false);
    };

    const computeZoomMetrics = (useSlotFallback = false) => {
      const prevTransform = heroPagerView.style.transform;
      const prevDotsTransform = dotsRow ? dotsRow.style.transform : '';
      heroPagerView.style.transform = 'none';
      if (dotsRow) dotsRow.style.transform = 'none';
      const zoomedRect = heroPagerView.getBoundingClientRect();
      const dotsRect = dotsRow ? dotsRow.getBoundingClientRect() : null;
      heroPagerView.style.transform = prevTransform;
      if (dotsRow) dotsRow.style.transform = prevDotsTransform;

      if (zoomedRect.width <= 0) return;

      let origW, origH, origCenterX, origCenterY, origBottom, origDTop;
      if (!useSlotFallback && capturedOrigViewRect && capturedOrigViewRect.width > 0) {
        origW = capturedOrigViewRect.width;
        origH = capturedOrigViewRect.height;
        origCenterX = capturedOrigViewRect.left + origW / 2;
        origCenterY = capturedOrigViewRect.top + origH / 2;
        origBottom = capturedOrigViewRect.bottom;
        origDTop = capturedOrigDotsRect ? capturedOrigDotsRect.top : origBottom + 16;
      } else if (heroPagerSlot) {
        const sr = heroPagerSlot.getBoundingClientRect();
        origW = sr.width;
        const liveAspect = zoomedRect.width > 0 ? zoomedRect.height / zoomedRect.width : (2330 / 6460);
        origH = sr.width * liveAspect;
        origCenterX = sr.left + origW / 2;
        origCenterY = sr.top + origH / 2;
        origBottom = sr.top + origH;
        origDTop = origBottom + 16;
      } else {
        return;
      }

      zoomedCenterY = zoomedRect.top + zoomedRect.height / 2;
      zoomedViewH = zoomedRect.height;
      zoomedDotsTop = dotsRect ? dotsRect.top : zoomedRect.bottom + 24;
      origGap = origDTop - origBottom;
      zoomedGap = zoomedDotsTop - zoomedRect.bottom;

      const zoomCenterX = zoomedRect.left + zoomedRect.width / 2;
      flipDx = origCenterX - zoomCenterX;
      flipDy = origCenterY - zoomedCenterY;
      flipStartScale = clampNum(origW / zoomedRect.width, 0.25, 1.5);
      heroPager.style.setProperty('--orig-view-w', `${origW.toFixed(2)}px`);
    };

    const renderZoomFrame = () => {
      const p = Z.x;
      const o = clampNum(O.x, 0, 1);
      const tx = flipDx * (1 - p);
      const ty = flipDy * (1 - p);
      const sc = Math.max(0.2, flipStartScale + (1 - flipStartScale) * p);
      const invScale = 1 / sc;

      heroPagerView.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
      heroPager.style.setProperty('--zoom-inv-scale', invScale.toFixed(4));

      // Promptly fade backdrop blur/dimming and image outer shadow in sync with collapse (zero lingering haze)
      const visualO = zoomState === 'closing' ? clampNum((o - 0.04) / 0.96, 0, 1) : o;
      heroPager.style.setProperty('--zoom-shadow-o', visualO.toFixed(3));
      if (heroZoomBackdrop) {
        heroZoomBackdrop.style.opacity = visualO.toFixed(3);
        heroZoomBackdrop.style.setProperty('--backdrop-o', visualO.toFixed(3));
        if (zoomState === 'closing' && visualO <= 0.005) {
          heroZoomBackdrop.classList.remove('is-active');
        }
      }

      // Continuous caption & soft bottom-left vignette visibility (counter-scaled in place: zero shift/jump)
      const captionVis = zoomState === 'closing'
        ? clampNum(1 - visualO * 1.25, 0, 1)
        : clampNum(1 - visualO * 1.85, 0, 1);
      heroPager.style.setProperty('--caption-vis', captionVis.toFixed(3));

      // Anchor dots row smoothly below live transformed bottom edge on BOTH X & Y axes (zero horizontal lag on 2-col layouts)
      if (dotsRow && zoomedViewH > 0) {
        const liveBottom = zoomedCenterY + ty + (zoomedViewH * sc) / 2;
        const gap = origGap + (zoomedGap - origGap) * o;
        const dotsDy = (liveBottom + gap) - zoomedDotsTop;
        dotsRow.style.transform = `translate3d(${tx.toFixed(2)}px, ${dotsDy.toFixed(2)}px, 0)`;
      }
    };

    const finalizeZoomClose = () => {
      zoomState = 'closed';
      if (zoomRafId) {
        window.cancelAnimationFrame(zoomRafId);
        zoomRafId = null;
      }
      Z.x = Z.t = Z.v = 0;
      O.x = O.t = O.v = 0;

      heroPager.classList.remove('is-zoomed', 'is-zoom-open', 'is-btn-near');
      heroPager.style.removeProperty('--caption-vis');
      heroPager.style.removeProperty('--zoom-shadow-o');
      heroPager.style.removeProperty('--zoom-inv-scale');
      heroPager.style.removeProperty('--orig-view-w');
      heroPagerView.style.transform = '';
      if (dotsRow) dotsRow.style.transform = '';
      if (heroPagerSlot) heroPagerSlot.style.height = '';
      if (heroZoomBackdrop) {
        heroZoomBackdrop.style.opacity = '0';
        heroZoomBackdrop.style.removeProperty('--backdrop-o');
        heroZoomBackdrop.classList.remove('is-active', 'is-interactive');
      }

      capturedOrigViewRect = null;
      capturedOrigDotsRect = null;
      syncInspectBtnLabel();
      if (inspectBtn) inspectBtn.focus({ preventScroll: true });
    };

    const zoomLoop = (now) => {
      const dt = Math.min((now - zoomLast) / 1000, 1 / 30);
      zoomLast = now;

      if (isMotionReduced()) {
        if (zoomState === 'open') {
          Z.x = Z.t = 1; Z.v = 0;
          O.x = O.t = 1; O.v = 0;
          heroPagerView.style.transform = 'none';
          if (dotsRow) dotsRow.style.transform = '';
          heroPager.style.setProperty('--caption-vis', '0');
          heroPager.style.setProperty('--zoom-shadow-o', '1');
          heroPager.style.setProperty('--zoom-inv-scale', '1');
          if (heroZoomBackdrop) {
            heroZoomBackdrop.style.opacity = '1';
            heroZoomBackdrop.style.setProperty('--backdrop-o', '1');
          }
          zoomRafId = null;
        } else {
          finalizeZoomClose();
        }
        return;
      }

      const sub = 4;
      for (let k = 0; k < sub; k++) {
        stepSpring(Z, dt / sub);
        stepSpring(O, dt / sub);
      }
      renderZoomFrame();

      const zSettled = Math.abs(Z.x - Z.t) < 0.0015 && Math.abs(Z.v) < 0.012;
      const oSettled = Math.abs(O.x - O.t) < 0.003 && Math.abs(O.v) < 0.015;

      if (zoomState === 'closing' && zSettled && oSettled) {
        finalizeZoomClose();
        return;
      }

      if (zoomState === 'open' && zSettled && oSettled) {
        Z.x = 1; Z.v = 0;
        O.x = 1; O.v = 0;
        heroPagerView.style.transform = 'none';
        if (dotsRow) dotsRow.style.transform = '';
        heroPager.style.setProperty('--caption-vis', '0');
        heroPager.style.setProperty('--zoom-shadow-o', '1');
        heroPager.style.setProperty('--zoom-inv-scale', '1');
        if (heroZoomBackdrop) {
          heroZoomBackdrop.style.opacity = '1';
          heroZoomBackdrop.style.setProperty('--backdrop-o', '1');
        }
        zoomRafId = null;
        return;
      }

      zoomRafId = window.requestAnimationFrame(zoomLoop);
    };

    const startZoomLoop = () => {
      zoomLast = performance.now();
      if (!zoomRafId) zoomRafId = window.requestAnimationFrame(zoomLoop);
    };

    const openHeroZoom = () => {
      if (zoomState === 'open') return;
      const wasClosed = zoomState === 'closed';

      if (wasClosed) {
        // Measure exact on-page boxes BEFORE lifting carousel (and never toggle html overflow so page never shakes!)
        capturedOrigViewRect = heroPagerView.getBoundingClientRect();
        capturedOrigDotsRect = dotsRow ? dotsRow.getBoundingClientRect() : null;
        if (heroPagerSlot) heroPagerSlot.style.height = `${heroPagerSlot.offsetHeight}px`;

        if (heroZoomBackdrop) heroZoomBackdrop.classList.add('is-active', 'is-interactive');
        heroPager.classList.remove('is-btn-near');
        heroPager.classList.add('is-zoomed', 'is-zoom-open');

        computeZoomMetrics(false);

        Z.x = 0; Z.v = 0;
        O.x = 0; O.v = 0;
      } else {
        heroPager.classList.add('is-zoom-open');
        if (heroZoomBackdrop) heroZoomBackdrop.classList.add('is-active', 'is-interactive');
      }

      zoomState = 'open';
      syncInspectBtnLabel();

      if (isMotionReduced()) {
        Z.x = Z.t = 1; Z.v = 0;
        O.x = O.t = 1; O.v = 0;
        heroPagerView.style.transform = 'none';
        if (dotsRow) dotsRow.style.transform = '';
        heroPager.style.setProperty('--caption-vis', '0');
        heroPager.style.setProperty('--zoom-shadow-o', '1');
        heroPager.style.setProperty('--zoom-inv-scale', '1');
        if (heroZoomBackdrop) {
          heroZoomBackdrop.style.opacity = '1';
          heroZoomBackdrop.style.setProperty('--backdrop-o', '1');
        }
      } else {
        // Smooth, well-damped tactile spring bloom (gentle settle, zero multi-cycle wobble)
        tuneSpring(Z, 260, 26);
        tuneSpring(O, 340, 36);
        Z.t = 1;
        O.t = 1;
        renderZoomFrame();
        startZoomLoop();
      }
    };

    const closeHeroZoom = () => {
      if (zoomState !== 'open') return;
      zoomState = 'closing';
      // Remove .is-zoom-open IMMEDIATELY so dots & active pill transition back to original dark ink in sync with backdrop fade
      heroPager.classList.remove('is-zoom-open', 'is-btn-near');
      syncInspectBtnLabel();
      if (heroZoomBackdrop) heroZoomBackdrop.classList.remove('is-interactive');

      if (isMotionReduced()) {
        finalizeZoomClose();
        return;
      }

      computeZoomMetrics(!capturedOrigViewRect);
      // Fast, critically damped backdrop & shadow fade-out so dark vignette disappears promptly on collapse
      tuneSpring(Z, 340, 34);
      tuneSpring(O, 680, 52);
      Z.t = 0;
      O.t = 0;
      renderZoomFrame();
      startZoomLoop();
    };

    // Block background scroll cleanly while zoomed WITHOUT mutating html overflow/scrollbar (zero page shake!)
    document.addEventListener('wheel', (e) => {
      if (zoomState !== 'closed') e.preventDefault();
    }, { passive: false });

    document.addEventListener('touchmove', (e) => {
      if (zoomState !== 'closed') e.preventDefault();
    }, { passive: false });

    btns.forEach((b, i) => {
      b.addEventListener('click', () => userGo(i));
      b.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const next = (cur + 1) % total;
          userGo(next);
          btns[next].focus();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prev = (cur - 1 + total) % total;
          userGo(prev);
          btns[prev].focus();
        }
      });
    });

    if (inspectBtn) {
      inspectBtn.addEventListener('click', () => {
        if (zoomState === 'open') {
          closeHeroZoom();
        } else {
          openHeroZoom();
        }
      });
    }

    // Reveal collapse button only when pointer approaches bottom-right corner while zoomed
    heroPagerView.addEventListener('pointermove', (e) => {
      if (zoomState !== 'open') return;
      const r = heroPagerView.getBoundingClientRect();
      const nearRight = (r.right - e.clientX) <= 190;
      const nearBottom = (r.bottom - e.clientY) <= 120;
      heroPager.classList.toggle('is-btn-near', nearRight && nearBottom);
    });

    heroPagerView.addEventListener('pointerleave', () => {
      if (zoomState === 'open') heroPager.classList.remove('is-btn-near');
    });

    // Touch & pointer horizontal swipe gesture to switch carousel slides
    const resetSwipeState = () => {
      dragActive = false;
      isSwiping = false;
      dragLocked = null;
      dragPointerId = null;
      heroPagerView.classList.remove('is-dragging');
    };

    heroPagerView.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target && e.target.closest('#heroInspectBtn')) return;
      if (zoomState === 'closing') return;
      dragActive = true;
      isSwiping = true;
      dragPointerId = e.pointerId;
      dragLocked = null;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragLastX = e.clientX;
      dragStartTime = performance.now();
      dragViewW = Math.max(1, heroPagerView.getBoundingClientRect().width);
    });

    heroPagerView.addEventListener('pointermove', (e) => {
      if (!dragActive || e.pointerId !== dragPointerId) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      dragLastX = e.clientX;

      if (dragLocked === null) {
        if (Math.hypot(dx, dy) < 8) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.1) {
          dragLocked = 'x';
          heroPagerView.classList.add('is-dragging');
          try {
            heroPagerView.setPointerCapture(e.pointerId);
          } catch {
            // ignore capture errors
          }
        } else {
          dragLocked = 'y';
          resetSwipeState();
          return;
        }
      }

      if (dragLocked === 'x') {
        let deltaSlides = -dx / dragViewW;
        if ((cur === 0 && deltaSlides < 0) || (cur === total - 1 && deltaSlides > 0)) {
          deltaSlides *= 0.35;
        }
        if (!isMotionReduced()) {
          P.x = cur + deltaSlides;
          P.t = P.x;
          P.v = 0;
          renderPager(false);
        }
      }
    });

    const finishSwipe = (e, cancelled = false) => {
      if (!dragActive || (e && e.pointerId !== dragPointerId)) return;
      const wasHorizontal = dragLocked === 'x';
      const endX = e && typeof e.clientX === 'number' ? e.clientX : dragLastX;
      const dx = endX - dragStartX;
      const elapsed = Math.max(16, performance.now() - dragStartTime);
      const velocity = dx / elapsed; // px/ms

      if (e && heroPagerView.hasPointerCapture && heroPagerView.hasPointerCapture(e.pointerId)) {
        try {
          heroPagerView.releasePointerCapture(e.pointerId);
        } catch {
          // ignore release errors
        }
      }

      resetSwipeState();

      if (!wasHorizontal) return;

      const threshold = Math.min(72, dragViewW * 0.14);
      if (!cancelled && (dx < -threshold || (dx < -22 && velocity < -0.32))) {
        userGo((cur + 1) % total);
      } else if (!cancelled && (dx > threshold || (dx > 22 && velocity > 0.32))) {
        userGo((cur - 1 + total) % total);
      } else {
        go(cur, false);
      }
    };

    heroPagerView.addEventListener('pointerup', (e) => finishSwipe(e, false));
    heroPagerView.addEventListener('pointercancel', (e) => finishSwipe(e, true));

    // Prevent browser horizontal scroll/navigation rubber-band while actively swiping carousel on touchscreens
    heroPagerView.addEventListener('touchmove', (e) => {
      if (dragLocked === 'x') e.preventDefault();
    }, { passive: false });

    if (heroZoomBackdrop) {
      heroZoomBackdrop.addEventListener('click', closeHeroZoom);
    }

    document.addEventListener('keydown', (e) => {
      if (zoomState === 'closed') return;
      if (e.key === 'Escape' && zoomState === 'open') {
        e.preventDefault();
        closeHeroZoom();
      } else if (e.key === 'ArrowRight' && zoomState === 'open') {
        e.preventDefault();
        userGo((cur + 1) % total);
      } else if (e.key === 'ArrowLeft' && zoomState === 'open') {
        e.preventDefault();
        userGo((cur - 1 + total) % total);
      } else if ([' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
      }
    });

    heroPager.addEventListener('mouseenter', () => { isHovered = true; });
    heroPager.addEventListener('mouseleave', () => { isHovered = false; });

    window.addEventListener('resize', () => {
      if (ready) go(cur, true);
      if (zoomState !== 'closed') {
        capturedOrigViewRect = null;
        capturedOrigDotsRect = null;
        computeZoomMetrics(true);
      }
    });

    window.addEventListener('cyut:langchange', syncInspectBtnLabel);

    window.addEventListener('cyut:motionchange', () => {
      if (isMotionReduced()) {
        go(cur, true);
        if (zoomState === 'open') {
          Z.x = Z.t = 1; Z.v = 0;
          O.x = O.t = 1; O.v = 0;
          heroPagerView.style.transform = 'none';
          if (dotsRow) dotsRow.style.transform = '';
          heroPager.style.setProperty('--caption-vis', '0');
          heroPager.style.setProperty('--zoom-shadow-o', '1');
          heroPager.style.setProperty('--zoom-inv-scale', '1');
          if (heroZoomBackdrop) {
            heroZoomBackdrop.style.opacity = '1';
            heroZoomBackdrop.style.setProperty('--backdrop-o', '1');
          }
        } else if (zoomState === 'closing') {
          finalizeZoomClose();
        }
      } else {
        autoTimer = AUTOPLAY_SEC;
      }
    });

    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;

      if (!ready && btns[0] && btns[0].offsetWidth > 0) {
        go(0, true);
        ready = true;
      }

      if (ready) {
        clock += dt;

        // Keep auto-switching slides even when visual animations are disabled (snaps cleanly without spring glide)
        if (!isHovered && !isSwiping && zoomState === 'closed' && !document.querySelector('.modal.show')) {
          if (clock >= userUntil) {
            autoTimer -= dt;
            if (autoTimer <= 0) {
              autoTimer = AUTOPLAY_SEC;
              go((cur + 1) % total, false);
            }
          }
        }

        if (!isMotionReduced() && dragLocked !== 'x') {
          const isSettled =
            Math.abs(P.x - P.t) < 0.0004 && Math.abs(P.v) < 0.001 &&
            Math.abs(A.x - A.t) < 0.08 && Math.abs(A.v) < 0.4 &&
            Math.abs(B.x - B.t) < 0.08 && Math.abs(B.v) < 0.4;

          if (!isSettled) {
            const sub = 4;
            for (let k = 0; k < sub; k++) {
              stepSpring(P, dt / sub);
              stepSpring(A, dt / sub);
              stepSpring(B, dt / sub);
            }
            renderPager(false);
          } else if (P.x !== P.t || A.x !== A.t || B.x !== B.t) {
            P.x = P.t; P.v = 0;
            A.x = A.t; A.v = 0;
            B.x = B.t; B.v = 0;
            renderPager(true);
          }
        }
      }

      window.requestAnimationFrame(loop);
    };

    syncDotsAria(0);
    window.requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------------
     5. Site-Wide Live Search (Modal + Footer Search Form)
     ------------------------------------------------------------------------ */
  const searchModalEl = document.getElementById('siteSearchModal');
  const searchInput = document.getElementById('siteSearchInput');
  const searchResults = document.getElementById('siteSearchResults');
  const searchCount = document.getElementById('siteSearchCount');
  const rootPrefix = document.body.getAttribute('data-root') || '';

  const renderSearchResults = (query) => {
    if (!searchResults || !Array.isArray(window.CYUT_SEARCH_INDEX)) return;
    const q = (query || '').trim().toLowerCase();
    const isEn = window.CYUT_I18N && window.CYUT_I18N.getLang() === 'en';
    const tr = (s) => (window.CYUT_I18N ? window.CYUT_I18N.translate(s) : s);
    const items = q
      ? window.CYUT_SEARCH_INDEX.filter((item) => {
          const hay = `${item.title} ${tr(item.title)} ${item.section} ${tr(item.section)} ${item.keywords || ''}`.toLowerCase();
          return q.split(/\s+/).every(tok => hay.includes(tok));
        })
      : window.CYUT_SEARCH_INDEX.slice(0, 12);

    if (searchCount) {
      searchCount.textContent = q
        ? (isEn ? `Found ${items.length} results for "${query.trim()}"` : `找到 ${items.length} 筆符合「${query.trim()}」的結果`)
        : (isEn ? `${window.CYUT_SEARCH_INDEX.length} indexed items (type keywords to filter)` : `全站共收錄 ${window.CYUT_SEARCH_INDEX.length} 個公開項目（輸入關鍵字即時篩選）`);
    }

    if (items.length === 0) {
      const safeQ = query.trim().replace(/[<>&"]/g, '');
      const suggestions = isEn
        ? ['Regulations', 'Seal', 'Gender Equity', 'Document Format', 'Meetings', 'Secretary General']
        : ['法規', '用印', '性平', '文書格式', '會議', '廖經芳'];
      const chipsHtml = suggestions
        .map((kw) => `<button type="button" class="search-chip-btn" data-search-suggest="${kw}">${kw}</button>`)
        .join('');
      searchResults.innerHTML = `
        <li class="search-empty-state">
          <div class="search-empty-title">${isEn ? `No results for "${safeQ}"` : `查無符合「${safeQ}」的站內項目`}</div>
          <div class="search-empty-hint">${isEn ? 'Try one of these common topics instead:' : '可點擊下方常用關鍵字快速篩選：'}</div>
          <div class="search-suggest-chips">${chipsHtml}</div>
        </li>`;
      return;
    }

    searchResults.innerHTML = items.slice(0, 28).map((item) => {
      const href = item.external ? item.url : `${rootPrefix}${item.url}`;
      const targetAttr = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
      const badge = item.badge
        ? `<span class="format-chip ${item.badge === 'PDF' ? 'format-chip-pdf' : ''}">${item.badge}</span>`
        : '';
      return `
        <li class="editorial-list-item">
          <a class="editorial-row-link" href="${href}"${targetAttr}>
            <div class="editorial-row-main">
              <div class="editorial-row-title">${tr(item.title)}</div>
              <div class="editorial-row-meta">
                <span>${tr(item.section)}</span>
                ${badge}
              </div>
            </div>
            <span class="editorial-row-arrow" aria-hidden="true">→</span>
          </a>
        </li>
      `;
    }).join('');
  };

  if (searchModalEl && searchInput) {
    searchModalEl.addEventListener('shown.bs.modal', () => {
      searchInput.focus();
      renderSearchResults(searchInput.value);
    });
    searchInput.addEventListener('input', () => renderSearchResults(searchInput.value));
    if (searchResults) {
      searchResults.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-search-suggest]');
        if (!chip) return;
        searchInput.value = chip.getAttribute('data-search-suggest') || '';
        renderSearchResults(searchInput.value);
        searchInput.focus();
      });
    }
  }

  // Lock root scroll & prevent layout jitter when any Bootstrap modal opens/closes
  const clearModalPaddingJitter = (modalEl) => {
    document.body.style.paddingRight = '';
    if (modalEl) modalEl.style.paddingRight = '';
  };

  document.addEventListener('show.bs.modal', (e) => {
    document.documentElement.classList.add('modal-scroll-lock');
    window.requestAnimationFrame(() => clearModalPaddingJitter(e.target));
  });

  document.addEventListener('shown.bs.modal', (e) => {
    clearModalPaddingJitter(e.target);
  });

  document.addEventListener('hidden.bs.modal', () => {
    if (!document.querySelector('.modal.show')) {
      document.documentElement.classList.remove('modal-scroll-lock');
    }
    clearModalPaddingJitter();
  });

  // Prevent wheel & touch scroll from leaking to background anywhere while modal is open
  const canScrollWithinModal = (target, deltaY) => {
    const scrollable = target && target.closest('.search-result-list');
    if (!scrollable) return false;
    const { scrollTop, scrollHeight, clientHeight } = scrollable;
    if (scrollHeight <= clientHeight) return false;
    if (deltaY < 0 && scrollTop <= 0) return false;
    if (deltaY > 0 && scrollTop + clientHeight >= scrollHeight - 1) return false;
    return true;
  };

  document.addEventListener('wheel', (e) => {
    if (!document.documentElement.classList.contains('modal-scroll-lock')) return;
    if (!canScrollWithinModal(e.target, e.deltaY)) {
      e.preventDefault();
    }
  }, { passive: false });

  let modalTouchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    if (!document.documentElement.classList.contains('modal-scroll-lock')) return;
    if (e.touches.length === 1) modalTouchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (!document.documentElement.classList.contains('modal-scroll-lock')) return;
    if (e.touches.length !== 1) return;
    const deltaY = modalTouchStartY - e.touches[0].clientY;
    if (!canScrollWithinModal(e.target, deltaY)) {
      e.preventDefault();
    }
  }, { passive: false });

  /* ------------------------------------------------------------------------
     6. Mobile Offcanvas Sidebar Collapsible Groups (Clean Accordion Hierarchy)
     ------------------------------------------------------------------------ */
  const mobileDrawer = document.getElementById('mobileNavDrawer');
  if (mobileDrawer) {
    const mobileGroups = [...mobileDrawer.querySelectorAll('.mobile-nav-group')];
    const toggleRecords = [];

    const syncToggleAria = (rec) => {
      const expanded = rec.group.classList.contains('is-expanded');
      const isEn = window.CYUT_I18N && window.CYUT_I18N.getLang() === 'en';
      const labelText = (rec.primary.textContent || '').trim();
      rec.toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      rec.toggle.setAttribute('aria-label', isEn
        ? `${expanded ? 'Collapse' : 'Expand'} ${labelText} submenu`
        : `${expanded ? '收合' : '展開'}「${labelText}」子選單`);
    };

    const setGroupExpanded = (rec, expanded) => {
      rec.group.classList.toggle('is-expanded', expanded);
      syncToggleAria(rec);
    };

    mobileGroups.forEach((group, idx) => {
      const primary = group.querySelector(':scope > .mobile-nav-primary');
      const sublinks = group.querySelector(':scope > .mobile-sublinks');
      if (!primary || !sublinks) return;

      const head = document.createElement('div');
      head.className = 'mobile-nav-head';
      group.insertBefore(head, primary);
      head.appendChild(primary);

      const subId = `mobileSubNavGroup${idx + 1}`;
      const collapseWrap = document.createElement('div');
      collapseWrap.className = 'mobile-sublinks-collapse';
      collapseWrap.id = subId;

      const collapseInner = document.createElement('div');
      collapseInner.className = 'mobile-sublinks-inner';
      collapseInner.appendChild(sublinks);
      collapseWrap.appendChild(collapseInner);
      group.appendChild(collapseWrap);

      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'mobile-nav-toggle';
      toggle.setAttribute('aria-controls', subId);
      toggle.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      head.appendChild(toggle);

      const rec = { group, primary, toggle };
      toggleRecords.push(rec);

      const hasActive = !!group.querySelector('.mobile-nav-primary.active, .mobile-sublinks a.active');
      setGroupExpanded(rec, hasActive);

      toggle.addEventListener('click', () => {
        const nextState = !group.classList.contains('is-expanded');
        if (nextState) {
          toggleRecords.forEach((other) => {
            if (other !== rec) setGroupExpanded(other, false);
          });
        }
        setGroupExpanded(rec, nextState);
      });
    });

    mobileDrawer.addEventListener('show.bs.offcanvas', () => {
      document.documentElement.classList.add('drawer-scroll-lock');
      document.body.classList.add('drawer-scroll-lock');
      const activeRec = toggleRecords.find((rec) =>
        rec.group.querySelector('.mobile-nav-primary.active, .mobile-sublinks a.active')
      );
      if (activeRec) {
        toggleRecords.forEach((rec) => setGroupExpanded(rec, rec === activeRec));
      }
    });

    mobileDrawer.addEventListener('hidden.bs.offcanvas', () => {
      document.documentElement.classList.remove('drawer-scroll-lock');
      document.body.classList.remove('drawer-scroll-lock');
    });

    // Prevent wheel/touch scroll bleed to the page behind when the drawer is open
    const blockBgScroll = (e) => {
      if (!mobileDrawer.classList.contains('show')) return;
      const bodyEl = mobileDrawer.querySelector('.offcanvas-body');
      if (!bodyEl || !bodyEl.contains(e.target)) {
        e.preventDefault();
        return;
      }
      if (bodyEl.scrollHeight <= bodyEl.clientHeight) {
        e.preventDefault();
      }
    };
    document.addEventListener('wheel', blockBgScroll, { passive: false });
    document.addEventListener('touchmove', blockBgScroll, { passive: false });

    window.addEventListener('cyut:langchange', () => {
      toggleRecords.forEach(syncToggleAria);
    });
  }

  /* ------------------------------------------------------------------------
     7. Integrated Featured Links — Swipe Deck (cyclic spring stack + 5s peek
        hint + expandable fan-out grid + mobile hero-style pagination dots)
     Matches db-swipe-deck.html spring physics:
       drag: 900/50, return: 280/16, depth: 260/22, fly: 70/17, threshold: 110px
     ------------------------------------------------------------------------ */
  const initFeaturedSwipeDeck = () => {
    const deck = document.getElementById('featuredLinksDeck');
    if (!deck || deck.dataset.deckBound === '1') return;
    deck.dataset.deckBound = '1';

    const section = document.getElementById('featuredLinksSection') || deck.closest('.featured-links-integrated');
    const cardEls = [...deck.querySelectorAll('.swipe-deck-card')];
    if (cardEls.length < 2) return;

    const prevBtn = document.getElementById('featuredDeckPrev');
    const nextBtn = document.getElementById('featuredDeckNext');
    const counterEl = document.getElementById('featuredDeckCounter');
    const expandBtns = section ? [...section.querySelectorAll('.swipe-deck-expand-btn')] : [];
    const dotsWrap = document.getElementById('featuredDeckDots');
    const dotAct = document.getElementById('featuredDeckDotAct');
    const dotBtns = dotsWrap ? [...dotsWrap.querySelectorAll('.hero-pager-dot')] : [];

    const S = (x, k = 400, c = 30) => ({ x, v: 0, t: x, k, c });
    const tune = (s, k, c) => {
      s.k = k;
      s.c = isMotionReduced() ? 2 * Math.sqrt(k) : c;
    };
    const stepSpring = (s, dt) => {
      const a = -s.k * (s.x - s.t) - s.c * s.v;
      s.v += a * dt;
      s.x += s.v * dt;
    };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    const T = {
      drag: [900, 50],
      back: [280, 16],
      depth: [260, 22],
      fly: [70, 17],
      th: 110
    };

    const cards = cardEls.map((el, i) => ({
      el,
      idx: i,
      x: S(0, ...T.drag),
      y: S(0, ...T.drag),
      d: S(i, ...T.depth),
      grabSign: 1,
      flying: false
    }));

    const isMotionGalleryDeck = !!deck.closest('[data-motion-card="swipe-deck"]');
    let order = [...cards];
    let isExpanded = false;
    let isTransitioning = false;
    let isInView = false;
    let hintTimeout = null;
    let hintReturnTimeout = null;
    let lastTs = performance.now();
    let deckRafId = null;
    const timers = [];

    const syncDeckHeight = () => {
      if (isExpanded) {
        deck.style.height = '';
        return;
      }
      // Measure natural height of each card so long English titles never clip or squeeze
      let maxH = 124;
      cards.forEach((c) => {
        const prevH = c.el.style.height;
        const prevBottom = c.el.style.bottom;
        c.el.style.bottom = 'auto';
        c.el.style.height = 'auto';
        maxH = Math.max(maxH, Math.ceil(c.el.offsetHeight));
        c.el.style.height = prevH;
        c.el.style.bottom = prevBottom;
      });
      deck.style.height = `${maxH}px`;
    };

    const after = (sec, fn) => {
      timers.push({ t: sec, fn });
    };

    const clearHintTimers = () => {
      if (hintTimeout) {
        window.clearTimeout(hintTimeout);
        hintTimeout = null;
      }
      if (hintReturnTimeout) {
        window.clearTimeout(hintReturnTimeout);
        hintReturnTimeout = null;
      }
    };

    const schedulePeekHint = (delayMs = 5000) => {
      clearHintTimers();
      if (isMotionGalleryDeck || isExpanded || !isInView || isMotionReduced()) return;
      hintTimeout = window.setTimeout(() => {
        hintTimeout = null;
        if (isExpanded || !isInView || isMotionReduced() || drag) {
          schedulePeekHint(5000);
          return;
        }
        const top = order[0];
        if (!top || top.flying) {
          schedulePeekHint(5000);
          return;
        }
        tune(top.x, 220, 20);
        top.x.t = -48;
        wakeDeck();
        hintReturnTimeout = window.setTimeout(() => {
          hintReturnTimeout = null;
          if (!drag && !top.flying && !isExpanded) {
            tune(top.x, ...T.back);
            top.x.t = 0;
            wakeDeck();
          }
          schedulePeekHint(5000);
        }, 360);
      }, delayMs);
    };

    const syncDots = () => {
      if (!dotBtns.length) return;
      const activeIdx = order[0] ? order[0].idx : 0;
      dotBtns.forEach((btn, i) => {
        const active = i === activeIdx;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (dotAct && dotBtns[activeIdx]) {
        const target = dotBtns[activeIdx];
        const x = target.offsetLeft + target.offsetWidth / 2 - dotAct.offsetWidth / 2;
        dotAct.style.transition = isMotionReduced()
          ? 'none'
          : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';
        dotAct.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      }
    };

    const updateCounter = () => {
      if (counterEl) {
        const top = order[0];
        const num = String((top ? top.idx : 0) + 1).padStart(2, '0');
        const total = String(cards.length).padStart(2, '0');
        counterEl.textContent = `${num} / ${total}`;
      }
      syncDots();
    };

    const syncExpandLabel = () => {
      if (!expandBtns.length) return;
      const isEn = window.CYUT_I18N && window.CYUT_I18N.getLang() === 'en';
      const labelText = isExpanded
        ? (isEn ? 'Collapse Deck' : '收合堆疊')
        : (isEn ? 'Show All' : '全部顯示');
      expandBtns.forEach((btn) => {
        btn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
        const label = btn.querySelector('.swipe-deck-expand-label');
        if (label) label.textContent = labelText;
      });
    };

    const markInteracted = () => {
      clearHintTimers();
      if (!isExpanded && isInView && !isMotionReduced()) {
        schedulePeekHint(5000);
      }
    };

    const render = () => {
      if (isExpanded || isTransitioning) return;
      const top = order[0];
      const p = top && !top.flying ? clamp(Math.abs(top.x.x) / (T.th * 1.6), 0, 1) : 0;
      cards.forEach((c) => {
        const isTop = c === top;
        c.el.classList.toggle('is-top', isTop);
        const depth = Math.max(0, c.d.x - (isTop || c.flying ? 0 : p));
        const s = 1 - Math.min(depth, 3) * 0.055;
        const y = Math.min(depth, 3) * 14;
        const rot = c.x.x * 0.065 * c.grabSign;
        c.el.style.transform = `translate3d(${c.x.x.toFixed(2)}px, ${(c.y.x + y).toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(4)})`;
        c.el.style.opacity = String(clamp(3.6 - depth, 0, 1).toFixed(3));
        c.el.style.filter = depth > 0.01 ? `brightness(${(1 - Math.min(depth, 3) * 0.1).toFixed(3)})` : '';
        c.el.style.zIndex = String(c.flying ? 50 : 40 - Math.round(c.d.t));
      });
    };

    const isDeckSettled = () => {
      if (drag || timers.length > 0 || isExpanded || isTransitioning) return false;
      return cards.every((c, idx) => {
        const expectedD = order.indexOf(c);
        return (
          !c.flying &&
          Math.abs(c.x.x - c.x.t) < 0.08 && Math.abs(c.x.v) < 0.4 &&
          Math.abs(c.y.x - c.y.t) < 0.08 && Math.abs(c.y.v) < 0.4 &&
          Math.abs(c.d.x - expectedD) < 0.004 && Math.abs(c.d.v) < 0.02
        );
      });
    };

    const tick = (now) => {
      deckRafId = null;
      if (!document.body.contains(deck)) return;
      const dt = Math.min((now - lastTs) / 1000, 1 / 30);
      lastTs = now;

      for (let i = timers.length - 1; i >= 0; i -= 1) {
        if ((timers[i].t -= dt) <= 0) {
          const item = timers.splice(i, 1)[0];
          item.fn();
        }
      }

      if (!isExpanded && !isTransitioning) {
        const sub = 4;
        for (let k = 0; k < sub; k += 1) {
          order.forEach((c, i) => { c.d.t = i; });
          cards.forEach((c) => {
            stepSpring(c.x, dt / sub);
            stepSpring(c.y, dt / sub);
            stepSpring(c.d, dt / sub);
          });
        }
        if (isDeckSettled()) {
          order.forEach((c, i) => {
            c.x.x = c.x.t; c.x.v = 0;
            c.y.x = c.y.t; c.y.v = 0;
            c.d.x = i; c.d.t = i; c.d.v = 0;
          });
          render();
          return;
        }
        render();
      }
      if (!isExpanded) {
        deckRafId = window.requestAnimationFrame(tick);
      }
    };

    const wakeDeck = () => {
      if (isExpanded || deckRafId) return;
      lastTs = performance.now();
      deckRafId = window.requestAnimationFrame(tick);
    };

    const goToIndex = (targetIdx) => {
      if (isExpanded) return;
      const pos = order.findIndex((c) => c.idx === targetIdx);
      if (pos <= 0) return;
      markInteracted();
      order = [...order.slice(pos), ...order.slice(0, pos)];
      if (isMotionReduced()) {
        order.forEach((item, i) => {
          item.d.x = item.d.t = i;
          item.d.v = 0;
          item.x.x = item.x.t = item.x.v = 0;
          item.y.x = item.y.t = item.y.v = 0;
        });
      } else {
        order.forEach((item, i) => {
          item.flying = false;
          tune(item.x, ...T.back);
          tune(item.y, ...T.back);
          item.x.t = 0;
          item.y.t = 0;
          if (i === 0) {
            item.x.x = 64;
            item.d.x = 0.2;
          }
          item.d.t = i;
        });
      }
      updateCounter();
      wakeDeck();
    };

    const fling = (dir, vx = 0, vy = 0) => {
      if (isExpanded) return;
      const c = order[0];
      if (!c || c.flying) return;
      markInteracted();

      if (isMotionReduced()) {
        order = [...order.slice(1), c];
        order.forEach((item, i) => {
          item.d.x = item.d.t = i;
          item.d.v = 0;
          item.x.x = item.x.t = item.x.v = 0;
          item.y.x = item.y.t = item.y.v = 0;
        });
        updateCounter();
        render();
        return;
      }

      const p = clamp(Math.abs(c.x.x) / (T.th * 1.6), 0, 1);
      order.forEach((o) => {
        if (o !== c) o.d.x = Math.max(0, o.d.x - p);
      });
      c.flying = true;
      tune(c.x, ...T.fly);
      tune(c.y, ...T.fly);
      c.x.v = dir * Math.max(Math.abs(vx), 1500);
      c.x.t = dir * Math.max(window.innerWidth / 2 + 320, Math.abs(c.x.x) + 420);
      c.y.t = c.y.x + clamp(vy * 0.2, -120, 120);

      order = [...order.slice(1), c];
      updateCounter();

      after(0.42, () => {
        c.flying = false;
        tune(c.x, ...T.drag);
        tune(c.y, ...T.drag);
        c.x.x = c.x.t = c.x.v = 0;
        c.y.x = c.y.t = c.y.v = 0;
        c.d.x = order.length + 0.5;
        wakeDeck();
      });
      wakeDeck();
    };

    const showPrev = () => {
      if (isExpanded) return;
      const last = order[order.length - 1];
      if (!last || last.flying) return;
      markInteracted();
      order = [last, ...order.slice(0, -1)];
      if (isMotionReduced()) {
        order.forEach((item, i) => {
          item.d.x = item.d.t = i;
          item.d.v = 0;
          item.x.x = item.x.t = item.x.v = 0;
          item.y.x = item.y.t = item.y.v = 0;
        });
      } else {
        tune(last.x, ...T.back);
        tune(last.y, ...T.back);
        last.x.x = -Math.min(260, window.innerWidth * 0.55);
        last.x.t = 0;
        last.x.v = 360;
        last.y.x = 0;
        last.y.t = 0;
        last.d.x = 0;
      }
      updateCounter();
      wakeDeck();
    };

    const toggleExpand = () => {
      if (!section || isTransitioning) return;
      const firstSnapshots = cards.map((c) => {
        const rect = c.el.getBoundingClientRect();
        const cs = window.getComputedStyle(c.el);
        return {
          rect,
          opacity: parseFloat(cs.opacity) || 1,
          filter: cs.filter === 'none' ? 'brightness(1)' : cs.filter
        };
      });

      isExpanded = !isExpanded;
      markInteracted();
      section.classList.toggle('is-expanded', isExpanded);
      syncExpandLabel();

      // Sync target layout cleanly
      if (isExpanded) {
        deck.style.height = '';
        cards.forEach((c) => {
          c.flying = false;
          c.x.x = c.x.t = c.x.v = 0;
          c.y.x = c.y.t = c.y.v = 0;
          c.el.style.transform = '';
          c.el.style.opacity = '';
          c.el.style.filter = '';
          c.el.style.zIndex = '';
        });
      } else {
        syncDeckHeight();
        order.forEach((c, i) => {
          c.flying = false;
          c.d.x = c.d.t = i;
          c.d.v = 0;
          c.x.x = c.x.t = c.x.v = 0;
          c.y.x = c.y.t = c.y.v = 0;
          c.el.classList.toggle('is-top', i === 0);
        });
        syncDots();
      }

      if (isMotionReduced() || typeof deck.animate !== 'function') {
        if (!isExpanded) render();
        return;
      }

      // Compute exact end transform/opacity/filter for stacked vs expanded state
      const targetMeta = cards.map((c) => {
        if (isExpanded) {
          return {
            transform: 'translate3d(0px, 0px, 0px) scale(1, 1)',
            opacity: 1,
            filter: 'brightness(1)',
            zIndex: '1'
          };
        }
        const depth = order.indexOf(c);
        const s = 1 - Math.min(depth, 3) * 0.055;
        const y = Math.min(depth, 3) * 14;
        return {
          transform: `translate3d(0px, ${y.toFixed(2)}px, 0px) scale(${s.toFixed(4)})`,
          opacity: clamp(3.6 - depth, 0, 1),
          filter: depth > 0.01 ? `brightness(${(1 - Math.min(depth, 3) * 0.1).toFixed(3)})` : 'brightness(1)',
          zIndex: String(40 - depth)
        };
      });

      const lastRects = cards.map((c) => {
        c.el.style.transform = 'none';
        return c.el.getBoundingClientRect();
      });

      isTransitioning = true;
      const anims = cards.map((c, i) => {
        const first = firstSnapshots[i];
        const last = lastRects[i];
        const target = targetMeta[i];

        const firstCx = first.rect.left + first.rect.width / 2;
        const firstCy = first.rect.top + first.rect.height / 2;
        const lastCx = last.left + last.width / 2;
        const lastCy = last.top + last.height / 2;
        const dx = firstCx - lastCx;
        const dy = firstCy - lastCy;
        const sx = last.width > 0 ? first.rect.width / last.width : 1;
        const sy = last.height > 0 ? first.rect.height / last.height : 1;

        c.el.style.zIndex = target.zIndex;

        const anim = c.el.animate([
          {
            transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
            opacity: first.opacity,
            filter: first.filter
          },
          {
            transform: target.transform,
            opacity: target.opacity,
            filter: target.filter
          }
        ], {
          duration: isExpanded ? 520 : 480,
          delay: isExpanded ? i * 45 : (order.length - 1 - order.indexOf(c)) * 28,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards'
        });

        return anim.finished.catch(() => {});
      });

      Promise.all(anims).then(() => {
        isTransitioning = false;
        cards.forEach((c) => {
          c.el.getAnimations().forEach((a) => a.cancel());
          if (isExpanded) {
            c.el.style.transform = '';
            c.el.style.opacity = '';
            c.el.style.filter = '';
            c.el.style.zIndex = '';
          }
        });
        if (!isExpanded) {
          render();
          syncDots();
        }
      });
    };

    let drag = null;
    let movedDist = 0;

    const onDown = (e) => {
      if (isExpanded) return;
      const c = order[0];
      if (e.currentTarget !== c.el || c.flying) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      markInteracted();
      const r = c.el.getBoundingClientRect();
      movedDist = 0;
      drag = {
        c,
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        x0: e.clientX - c.x.x,
        y0: e.clientY - c.y.x,
        lx: e.clientX,
        ly: e.clientY,
        lt: performance.now(),
        vx: 0,
        vy: 0
      };
      c.grabSign = e.clientY < r.top + r.height / 2 ? 1 : -1;
      tune(c.x, ...T.drag);
      tune(c.y, ...T.drag);
      c.el.classList.add('is-dragging');
      wakeDeck();
    };

    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const now = performance.now();
      const dt = Math.max(1, now - drag.lt) / 1000;
      const dxTotal = Math.abs(e.clientX - drag.startX);
      const dyTotal = Math.abs(e.clientY - drag.startY);
      movedDist = Math.max(movedDist, Math.hypot(dxTotal, dyTotal));
      if (movedDist > 8 && !drag.captured) {
        drag.captured = true;
        try { drag.c.el.setPointerCapture(e.pointerId); } catch {}
      }
      drag.vx = drag.vx * 0.5 + ((e.clientX - drag.lx) / dt) * 0.5;
      drag.vy = drag.vy * 0.5 + ((e.clientY - drag.ly) / dt) * 0.5;
      drag.lx = e.clientX;
      drag.ly = e.clientY;
      drag.lt = now;
      drag.c.x.t = e.clientX - drag.x0;
      drag.c.y.t = (e.clientY - drag.y0) * 0.45;
    };

    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { c, vx, vy } = drag;
      drag = null;
      c.el.classList.remove('is-dragging');
      const x = c.x.t;
      const dir = Math.abs(x) > T.th
        ? Math.sign(x)
        : (Math.abs(vx) > 700 && Math.sign(vx) === Math.sign(x || vx) ? Math.sign(vx) : 0);
      if (dir) {
        fling(dir, vx, vy);
      } else {
        tune(c.x, ...T.back);
        tune(c.y, ...T.back);
        c.x.t = 0;
        c.y.t = 0;
        wakeDeck();
      }
    };

    cards.forEach((c) => {
      c.el.addEventListener('pointerdown', onDown);
      c.el.addEventListener('pointermove', onMove);
      c.el.addEventListener('pointerup', onUp);
      c.el.addEventListener('pointercancel', onUp);
      c.el.addEventListener('click', (e) => {
        if (!isExpanded && movedDist > 8) {
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);
    });

    if (prevBtn) prevBtn.addEventListener('click', showPrev);
    if (nextBtn) nextBtn.addEventListener('click', () => fling(-1));
    expandBtns.forEach((btn) => btn.addEventListener('click', toggleExpand));

    dotBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-deck-dot'));
        goToIndex(idx);
      });
    });

    deck.addEventListener('keydown', (e) => {
      if (isExpanded) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        fling(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showPrev();
      }
    });

    window.addEventListener('resize', () => {
      syncDeckHeight();
      syncDots();
    });
    window.addEventListener('cyut:langchange', () => {
      syncExpandLabel();
      window.requestAnimationFrame(() => {
        syncDeckHeight();
        syncDots();
      });
    });
    window.addEventListener('cyut:motionchange', () => {
      if (isMotionReduced()) clearHintTimers();
      else schedulePeekHint(5000);
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isInView = entry.isIntersecting;
          if (isInView) {
            schedulePeekHint(650);
          } else {
            clearHintTimers();
          }
        });
      }, { threshold: 0.35 });
      observer.observe(deck);
    }

    syncExpandLabel();
    syncDeckHeight();
    updateCounter();
    render();
    deck._autoFling = () => {
      if (!drag && !isExpanded && !isMotionReduced()) fling(-1);
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        syncDeckHeight();
        syncDots();
      });
    }
  };

  initFeaturedSwipeDeck();

  /* ------------------------------------------------------------------------
     8. Motion Gallery Interactive Demos (Auto-Play <-> Hover Takeover)
     ------------------------------------------------------------------------ */
  const initMotionShowcaseDemos = () => {
    const galleryGrid = document.getElementById('motionGalleryGrid');
    if (!galleryGrid) return;

    // 8.0 Top Category Filter (driven by db-tab-pill)
    const filterWrap = document.getElementById('motionFilterTabs');
    const galleryCards = [...galleryGrid.querySelectorAll('.motion-spec-card')];
    if (filterWrap) {
      const filterBtns = [...filterWrap.querySelectorAll('[data-filter-cat]')];
      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const cat = btn.getAttribute('data-filter-cat') || 'all';
          galleryCards.forEach((card) => {
            const match = cat === 'all' || card.getAttribute('data-category') === cat;
            card.hidden = !match;
          });
          // Re-measure only cards that depend on offset geometry (avoid firing global window resize)
          window.requestAnimationFrame(() => {
            if (typeof resyncGalleryMetrics === 'function') resyncGalleryMetrics();
          });
        });
      });
    }

    const galleryMetricSyncs = [];
    const resyncGalleryMetrics = () => {
      galleryMetricSyncs.forEach((fn) => fn());
    };

    // Shared Auto-Play Controller Factory (pauses on hover/focus/touch, resumes ~1s after leave)
    let autoplaySeq = 0;
    const registerAutoplay = (cardId, { step, onPause, onResume, interval = 2000 }) => {
      const card = galleryGrid.querySelector(`[data-motion-card="${cardId}"]`);
      if (!card) return null;
      const staggerMs = 650 + (autoplaySeq++ % 5) * 320;
      let hovered = false;
      let inView = true;
      let timerId = null;
      let resumeDelayId = null;

      const clearAll = () => {
        if (timerId) { window.clearTimeout(timerId); timerId = null; }
        if (resumeDelayId) { window.clearTimeout(resumeDelayId); resumeDelayId = null; }
      };

      const canPlay = () => !hovered && inView && !card.hidden && !isMotionReduced() && !document.hidden;

      const scheduleNext = (ms = interval) => {
        clearAll();
        if (!canPlay()) return;
        timerId = window.setTimeout(() => {
          timerId = null;
          if (!canPlay()) return;
          const nextDelay = step();
          scheduleNext(typeof nextDelay === 'number' ? nextDelay : interval);
        }, ms);
      };

      const pauseNow = () => {
        hovered = true;
        clearAll();
        if (onPause) onPause();
      };

      const scheduleResume = () => {
        hovered = false;
        clearAll();
        if (!canPlay()) return;
        resumeDelayId = window.setTimeout(() => {
          resumeDelayId = null;
          if (!canPlay()) return;
          if (onResume) onResume();
          scheduleNext(Math.min(700, interval));
        }, 1000);
      };

      card.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') pauseNow();
      });
      card.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse') scheduleResume();
      });
      card.addEventListener('pointerdown', pauseNow);
      card.addEventListener('focusin', pauseNow);
      card.addEventListener('focusout', () => {
        window.setTimeout(() => {
          if (!card.contains(document.activeElement) && !card.matches(':hover')) {
            scheduleResume();
          }
        }, 0);
      });

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            inView = entry.isIntersecting;
            if (inView && canPlay() && !timerId && !resumeDelayId) {
              scheduleNext(900);
            } else if (!inView) {
              clearAll();
              if (onPause) onPause();
            }
          });
        }, { threshold: 0.25 });
        io.observe(card);
      }

      window.addEventListener('cyut:motionchange', () => {
        if (isMotionReduced()) {
          clearAll();
          if (onPause) onPause();
        } else if (canPlay()) {
          scheduleNext(800);
        }
      });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          clearAll();
          if (onPause) onPause();
        } else if (canPlay()) {
          scheduleNext(800);
        }
      });

      if (canPlay()) scheduleNext(staggerMs);
      return { pauseNow, scheduleResume, isHovered: () => hovered, canPlay };
    };

    // Smooth programmatic scroll helper (cancels immediately on user takeover)
    const createScrollDriver = (el) => {
      let raf = null;
      const stop = () => {
        if (raf) { window.cancelAnimationFrame(raf); raf = null; }
      };
      const animateTo = (targetTop, duration = 1200, onDone) => {
        stop();
        const startTop = el.scrollTop;
        const delta = targetTop - startTop;
        if (Math.abs(delta) < 1 || isMotionReduced()) {
          el.scrollTop = targetTop;
          if (onDone) onDone();
          return;
        }
        const startTs = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - startTs) / duration);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          el.scrollTop = startTop + delta * eased;
          if (t < 1) {
            raf = window.requestAnimationFrame(tick);
          } else {
            raf = null;
            if (onDone) onDone();
          }
        };
        raf = window.requestAnimationFrame(tick);
      };
      return { stop, animateTo };
    };

    // 8a. Sliding Tabs Auto-Play
    const demoTabs = document.getElementById('demoSpringTabs');
    if (demoTabs && typeof demoTabs._selectTab === 'function') {
      galleryMetricSyncs.push(() => demoTabs._selectTab(demoTabs._getCurTab(), true));
      registerAutoplay('tabs', {
        interval: 1700,
        step: () => {
          const count = demoTabs._getTabCount();
          const next = (demoTabs._getCurTab() + 1) % count;
          demoTabs._selectTab(next, false);
        }
      });
    }

    // 8b. Mini Navbar Two-Edge Spring Underline
    const demoNavWrap = document.getElementById('demoNavWrap');
    const demoNavLine = document.getElementById('demoNavUnderline');
    if (demoNavWrap && demoNavLine) {
      const items = [...demoNavWrap.querySelectorAll('.demo-nav-item')];
      let activeItem = items.find((b) => b.classList.contains('is-active')) || items[0];
      let navIdx = items.indexOf(activeItem);
      const DL = makeSpring(0, 400, 30);
      const DR = makeSpring(0, 400, 30);
      let baseW = 1;
      let rafId = null;
      let lastTs = performance.now();

      const measureItem = (el) => {
        const inset = 10;
        const left = el.offsetLeft + inset;
        const right = Math.max(left + 12, el.offsetLeft + el.offsetWidth - inset);
        return { left, right };
      };
      const paintLine = () => {
        const w = Math.max(1, DR.x - DL.x);
        demoNavLine.style.transform = `translate3d(${DL.x.toFixed(2)}px, 0, 0) scaleX(${(w / baseW).toFixed(4)})`;
      };
      const tickLine = (now) => {
        const dt = Math.min((now - lastTs) / 1000, 1 / 30);
        lastTs = now;
        if (isMotionReduced()) {
          DL.x = DL.t; DL.v = 0;
          DR.x = DR.t; DR.v = 0;
          paintLine();
          rafId = null;
          return;
        }
        for (let i = 0; i < 4; i++) {
          stepSpring(DL, dt / 4);
          stepSpring(DR, dt / 4);
        }
        paintLine();
        const done =
          Math.abs(DL.x - DL.t) < 0.12 && Math.abs(DL.v) < 0.4 &&
          Math.abs(DR.x - DR.t) < 0.12 && Math.abs(DR.v) < 0.4;
        if (!done) rafId = window.requestAnimationFrame(tickLine);
        else {
          DL.x = DL.t; DL.v = 0;
          DR.x = DR.t; DR.v = 0;
          paintLine();
          rafId = null;
        }
      };
      const selectNavDemo = (el, animate = true) => {
        if (!el) return;
        const m = measureItem(el);
        const movingRight = m.left >= DL.x;
        if (movingRight) {
          tuneSpring(DR, 520, 30);
          tuneSpring(DL, 270, 26);
        } else {
          tuneSpring(DL, 520, 30);
          tuneSpring(DR, 270, 26);
        }
        DL.t = m.left;
        DR.t = m.right;
        items.forEach((b, i) => {
          const isAct = b === el;
          if (isAct) navIdx = i;
          b.classList.toggle('is-active', isAct);
          b.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
        activeItem = el;
        if (!animate || isMotionReduced()) {
          if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; }
          baseW = Math.max(1, m.right - m.left);
          demoNavLine.style.width = `${baseW.toFixed(2)}px`;
          DL.x = m.left; DL.v = 0;
          DR.x = m.right; DR.v = 0;
          paintLine();
          return;
        }
        lastTs = performance.now();
        if (!rafId) rafId = window.requestAnimationFrame(tickLine);
      };
      items.forEach((b) => b.addEventListener('click', () => selectNavDemo(b, true)));
      const resync = () => selectNavDemo(activeItem, false);
      galleryMetricSyncs.push(resync);
      window.addEventListener('resize', resync);
      window.addEventListener('cyut:langchange', () => window.requestAnimationFrame(resync));
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(resync);
      selectNavDemo(activeItem, false);

      registerAutoplay('navbar-line', {
        interval: 1750,
        step: () => {
          const next = (navIdx + 1) % items.length;
          selectNavDemo(items[next], true);
        }
      });
    }

    // 8c. Mini Sidebar Persistent Black Pill
    const demoSbNav = document.getElementById('demoSidebarNav');
    const demoSbPill = document.getElementById('demoSidebarPill');
    if (demoSbNav && demoSbPill) {
      const sbBtns = [...demoSbNav.querySelectorAll('.demo-sidebar-btn')];
      let activeBtn = sbBtns.find((b) => b.classList.contains('is-active')) || sbBtns[0];
      let sbIdx = sbBtns.indexOf(activeBtn);
      const PY = makeSpring(0, 380, 28);
      const PH = makeSpring(0, 380, 28);
      let sbRaf = null;
      let sbLast = performance.now();

      const paintSb = () => {
        demoSbPill.style.transform = `translate3d(0, ${PY.x.toFixed(2)}px, 0)`;
        demoSbPill.style.height = `${Math.max(0, PH.x).toFixed(2)}px`;
      };
      const tickSb = (now) => {
        const dt = Math.min((now - sbLast) / 1000, 1 / 30);
        sbLast = now;
        if (isMotionReduced()) {
          PY.x = PY.t; PY.v = 0;
          PH.x = PH.t; PH.v = 0;
          paintSb();
          sbRaf = null;
          return;
        }
        for (let i = 0; i < 4; i++) {
          stepSpring(PY, dt / 4);
          stepSpring(PH, dt / 4);
        }
        paintSb();
        const done =
          Math.abs(PY.x - PY.t) < 0.08 && Math.abs(PY.v) < 0.35 &&
          Math.abs(PH.x - PH.t) < 0.08 && Math.abs(PH.v) < 0.35;
        if (!done) sbRaf = window.requestAnimationFrame(tickSb);
        else {
          PY.x = PY.t; PY.v = 0;
          PH.x = PH.t; PH.v = 0;
          paintSb();
          sbRaf = null;
        }
      };
      const moveSb = (btn, animate = true) => {
        if (!btn) return;
        PY.t = btn.offsetTop;
        PH.t = btn.offsetHeight;
        tuneSpring(PY, 380, 28);
        tuneSpring(PH, 380, 28);
        sbBtns.forEach((b, i) => {
          const isAct = b === btn;
          if (isAct) sbIdx = i;
          b.classList.toggle('is-active', isAct);
          b.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
        activeBtn = btn;
        if (!animate || isMotionReduced()) {
          if (sbRaf) { window.cancelAnimationFrame(sbRaf); sbRaf = null; }
          PY.x = PY.t; PY.v = 0;
          PH.x = PH.t; PH.v = 0;
          paintSb();
          return;
        }
        sbLast = performance.now();
        if (!sbRaf) sbRaf = window.requestAnimationFrame(tickSb);
      };
      sbBtns.forEach((b) => b.addEventListener('click', () => moveSb(b, true)));
      galleryMetricSyncs.push(() => moveSb(activeBtn, false));
      window.addEventListener('resize', () => moveSb(activeBtn, false));
      window.addEventListener('cyut:langchange', () => window.requestAnimationFrame(() => moveSb(activeBtn, false)));
      moveSb(activeBtn, false);

      registerAutoplay('sidebar-pill', {
        interval: 1700,
        step: () => {
          const next = (sbIdx + 1) % sbBtns.length;
          moveSb(sbBtns[next], true);
        }
      });
    }

    // 8d. Swipe Deck Auto-Play
    const swipeDeckEl = document.getElementById('featuredLinksDeck');
    if (swipeDeckEl && typeof swipeDeckEl._autoFling === 'function') {
      registerAutoplay('swipe-deck', {
        interval: 2500,
        step: () => {
          swipeDeckEl._autoFling();
        }
      });
    }

    // 8e. Shrinking Sticky Header (kj-117) + Auto-Scroll Loop
    const demoHeaderVp = document.getElementById('demoHeaderViewport');
    const demoMiniHeader = document.getElementById('demoMiniHeader');
    if (demoHeaderVp && demoMiniHeader) {
      const syncShrunk = () => {
        demoMiniHeader.classList.toggle('is-shrunk', demoHeaderVp.scrollTop > 16);
      };
      demoHeaderVp.addEventListener('scroll', syncShrunk, { passive: true });
      const driver = createScrollDriver(demoHeaderVp);
      let headerDown = true;
      registerAutoplay('shrinking-header', {
        interval: 1900,
        onPause: () => driver.stop(),
        step: () => {
          const maxScroll = Math.max(0, demoHeaderVp.scrollHeight - demoHeaderVp.clientHeight);
          if (headerDown) {
            driver.animateTo(Math.round(maxScroll * 0.72), 1100);
          } else {
            driver.animateTo(0, 950);
          }
          headerDown = !headerDown;
          return 2200;
        }
      });
    }

    // 8f. Reading Progress Ring (kj-211) + Auto-Scroll & Pop-In Loop
    const demoRingVp = document.getElementById('demoRingViewport');
    const demoRingBtn = document.getElementById('demoRingBtn');
    const demoRingArc = document.getElementById('demoRingArc');
    if (demoRingVp && demoRingArc) {
      const r = 25;
      const circ = 2 * Math.PI * r;
      demoRingArc.style.strokeDasharray = `${circ.toFixed(2)}`;
      const syncDemoRing = () => {
        const maxScroll = Math.max(1, demoRingVp.scrollHeight - demoRingVp.clientHeight);
        const ratio = clampNum(demoRingVp.scrollTop / maxScroll, 0, 1);
        demoRingArc.style.strokeDashoffset = (circ * (1 - ratio)).toFixed(2);
        if (demoRingBtn) demoRingBtn.classList.toggle('is-visible', ratio > 0.08);
      };
      demoRingVp.addEventListener('scroll', syncDemoRing, { passive: true });
      const driver = createScrollDriver(demoRingVp);
      if (demoRingBtn) {
        demoRingBtn.addEventListener('click', () => {
          driver.animateTo(0, 520);
        });
      }
      syncDemoRing();

      let ringPhase = 0;
      registerAutoplay('reading-ring', {
        interval: 1500,
        onPause: () => {
          driver.stop();
          if (demoRingBtn) demoRingBtn.classList.remove('is-pressed');
        },
        step: () => {
          const maxScroll = Math.max(0, demoRingVp.scrollHeight - demoRingVp.clientHeight);
          if (ringPhase === 0) {
            driver.animateTo(maxScroll, 1500);
            ringPhase = 1;
            return 2200;
          }
          if (demoRingBtn) {
            demoRingBtn.classList.add('is-pressed');
            window.setTimeout(() => demoRingBtn.classList.remove('is-pressed'), 180);
          }
          driver.animateTo(0, 850);
          ringPhase = 0;
          return 1700;
        }
      });
    }

    // 8g. Scroll Reveal + Top Fine Progress Line + Auto-Scroll Loop
    const demoRevealVp = document.getElementById('demoRevealViewport');
    const demoRevealPbar = document.getElementById('demoRevealPbar');
    if (demoRevealVp) {
      const demoTiles = [...demoRevealVp.querySelectorAll('[data-demo-reveal]')];
      const syncRevealBar = () => {
        const maxScroll = Math.max(1, demoRevealVp.scrollHeight - demoRevealVp.clientHeight);
        const ratio = clampNum(demoRevealVp.scrollTop / maxScroll, 0, 1);
        if (demoRevealPbar) demoRevealPbar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        if (demoRevealVp.scrollTop <= 4) {
          demoTiles.forEach((t) => t.classList.remove('is-revealed'));
        }
      };
      if ('IntersectionObserver' in window) {
        const vpObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
            } else if (entry.rootBounds && entry.boundingClientRect.top >= entry.rootBounds.bottom - 4) {
              entry.target.classList.remove('is-revealed');
            }
          });
        }, { root: demoRevealVp, threshold: 0.25 });
        demoTiles.forEach((t) => vpObserver.observe(t));
      } else {
        demoTiles.forEach((t) => t.classList.add('is-revealed'));
      }
      demoRevealVp.addEventListener('scroll', syncRevealBar, { passive: true });

      const driver = createScrollDriver(demoRevealVp);
      let revealDown = true;
      registerAutoplay('scroll-reveal', {
        interval: 1600,
        onPause: () => driver.stop(),
        step: () => {
          const maxScroll = Math.max(0, demoRevealVp.scrollHeight - demoRevealVp.clientHeight);
          if (revealDown) {
            driver.animateTo(maxScroll, 1600);
            revealDown = false;
            return 2500;
          }
          driver.animateTo(0, 750);
          revealDown = true;
          return 1500;
        }
      });
    }

    // 8h. Solid Loading Progress Bar + Auto-Play
    const topProgressBtn = document.getElementById('demoTopProgressBtn');
    const demoProgressFill = document.getElementById('demoProgressFill');
    let progressDemoTimer = null;
    let demoFillRaf = null;
    if (topProgressBtn && demoProgressFill) {
      const runSolidProgress = () => {
        if (progressDemoTimer) window.clearTimeout(progressDemoTimer);
        if (demoFillRaf) window.cancelAnimationFrame(demoFillRaf);

        let val = 0.16;
        let phase = 'trickle';
        let last = performance.now();
        let pStart = last;
        let pStartVal = val;
        const paintFill = (v, op) => {
          demoProgressFill.style.transform = `scaleX(${Math.max(0, Math.min(1, v)).toFixed(4)})`;
          demoProgressFill.style.opacity = `${Math.max(0, Math.min(1, op)).toFixed(3)}`;
        };
        const tickFill = (now) => {
          const dt = Math.min((now - last) / 1000, 0.05);
          last = now;
          if (phase === 'trickle') {
            val += (0.86 - val) * (1 - Math.exp(-3.4 * dt));
            paintFill(val, 1);
            demoFillRaf = window.requestAnimationFrame(tickFill);
          } else if (phase === 'complete') {
            const t = Math.min(1, (now - pStart) / (isMotionReduced() ? 60 : 210));
            const v = pStartVal + (1 - pStartVal) * (1 - Math.pow(1 - t, 3));
            paintFill(v, 1);
            if (t < 1) demoFillRaf = window.requestAnimationFrame(tickFill);
            else {
              phase = 'fade';
              pStart = now;
              demoFillRaf = window.requestAnimationFrame(tickFill);
            }
          } else {
            const t = Math.min(1, Math.max(0, (now - pStart - 85) / (isMotionReduced() ? 80 : 240)));
            paintFill(1, 1 - t);
            if (t < 1) demoFillRaf = window.requestAnimationFrame(tickFill);
            else {
              paintFill(0, 0);
              demoFillRaf = null;
            }
          }
        };
        demoFillRaf = window.requestAnimationFrame(tickFill);
        progressDemoTimer = window.setTimeout(() => {
          phase = 'complete';
          pStart = performance.now();
          pStartVal = val;
          progressDemoTimer = null;
        }, isMotionReduced() ? 180 : 620);
      };

      topProgressBtn.addEventListener('click', runSolidProgress);
      registerAutoplay('loading-bar', {
        interval: 2400,
        step: () => {
          runSolidProgress();
          return 2500;
        }
      });
    }

    // 8i. List Hover Highlight (kj-282) + Auto-Highlight Cycle
    const demoListCard = document.getElementById('demoListCard');
    if (demoListCard) {
      const listLinks = [...demoListCard.querySelectorAll('.editorial-row-link')];
      let listIdx = -1;
      const clearDemoHover = () => listLinks.forEach((l) => l.classList.remove('is-demo-hover'));
      registerAutoplay('list-hover', {
        interval: 1300,
        onPause: clearDemoHover,
        step: () => {
          listIdx = (listIdx + 1) % listLinks.length;
          listLinks.forEach((l, i) => l.classList.toggle('is-demo-hover', i === listIdx));
        }
      });
    }

    // 8j. Self-Contained Search Modal + Auto Open / Filter / Close Loop
    const demoSearchFrame = document.getElementById('demoSearchFrame');
    const demoOpenSearchBtn = document.getElementById('demoOpenSearchBtn');
    const demoCloseSearchBtn = document.getElementById('demoCloseSearchBtn');
    const demoSearchBackdrop = document.getElementById('demoSearchBackdrop');
    const demoSearchInput = document.getElementById('demoSearchInput');
    const demoSearchResults = document.getElementById('demoSearchResults');
    if (demoSearchFrame && demoOpenSearchBtn && demoSearchBackdrop && demoSearchInput && demoSearchResults) {
      const sampleRecords = [
        { zh: '會議資訊日程表', en: 'Meeting Schedules', tag: '會議' },
        { zh: '行政庶務組', en: 'Administration Affairs', tag: '組織' },
        { zh: '文書格式下載', en: 'Document Formats', tag: '表單' },
        { zh: '印信管理申請單', en: 'Seal Management Forms', tag: '表單' },
        { zh: '全校法規查詢', en: 'CYUT Regulations', tag: '法規' }
      ];
      const renderDemoSearch = () => {
        const q = demoSearchInput.value.trim().toLowerCase();
        const isEn = window.CYUT_I18N && window.CYUT_I18N.getLang() === 'en';
        const matched = sampleRecords.filter((item) =>
          !q || item.zh.toLowerCase().includes(q) || item.en.toLowerCase().includes(q) || item.tag.includes(q)
        );
        if (matched.length === 0) {
          demoSearchResults.innerHTML = `<li class="stage-search-empty">${isEn ? 'No results' : '查無符合項目'}</li>`;
          return;
        }
        demoSearchResults.innerHTML = matched
          .map((item) => `<li><span>${isEn ? item.en : item.zh}</span><span class="stage-search-tag">${item.tag}</span></li>`)
          .join('');
      };
      const setModalOpen = (open, focusInput = false) => {
        demoSearchFrame.classList.toggle('is-modal-open', open);
        demoSearchBackdrop.setAttribute('aria-hidden', open ? 'false' : 'true');
        if (open) {
          renderDemoSearch();
          if (focusInput) demoSearchInput.focus();
        }
      };
      demoOpenSearchBtn.addEventListener('click', () => setModalOpen(true, true));
      if (demoCloseSearchBtn) demoCloseSearchBtn.addEventListener('click', () => setModalOpen(false));
      demoSearchBackdrop.addEventListener('click', (e) => {
        if (e.target === demoSearchBackdrop) setModalOpen(false);
      });
      demoSearchInput.addEventListener('input', renderDemoSearch);
      window.addEventListener('cyut:langchange', () => {
        if (demoSearchFrame.classList.contains('is-modal-open')) renderDemoSearch();
      });

      let searchStage = 0;
      registerAutoplay('search-modal', {
        interval: 1500,
        step: () => {
          const isEn = window.CYUT_I18N && window.CYUT_I18N.getLang() === 'en';
          if (searchStage === 0) {
            demoSearchInput.value = '';
            setModalOpen(true, false);
            searchStage = 1;
            return 1200;
          }
          if (searchStage === 1) {
            demoSearchInput.value = isEn ? 'Form' : '表單';
            renderDemoSearch();
            searchStage = 2;
            return 1600;
          }
          setModalOpen(false);
          demoSearchInput.value = '';
          searchStage = 0;
          return 1300;
        }
      });
    }

    // 8k. Self-Contained Hover Menu + Side Drawer + Auto Showcase Cycle
    const demoDrawerFrame = document.getElementById('demoDrawerFrame');
    const demoBrandDd = document.getElementById('demoBrandDd');
    const demoOpenDrawerBtn = document.getElementById('demoOpenDrawerBtn');
    const demoCloseDrawerBtn = document.getElementById('demoCloseDrawerBtn');
    const demoDrawerBackdrop = document.getElementById('demoDrawerBackdrop');
    const demoDrawerPanel = document.getElementById('demoDrawerPanel');
    const demoGroup2 = document.getElementById('demoDrawerGroup2');
    if (demoDrawerFrame && demoOpenDrawerBtn && demoDrawerPanel) {
      const setDrawerOpen = (open) => {
        demoDrawerFrame.classList.toggle('is-drawer-open', open);
        demoDrawerPanel.setAttribute('aria-hidden', open ? 'false' : 'true');
        if (open && demoBrandDd) demoBrandDd.classList.remove('is-auto-open');
      };
      const toggleGroup = (group, open) => {
        if (!group) return;
        group.classList.toggle('is-open', open);
        const btn = group.querySelector('.stage-drawer-group-btn');
        if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      };

      demoOpenDrawerBtn.addEventListener('click', () => setDrawerOpen(true));
      if (demoCloseDrawerBtn) demoCloseDrawerBtn.addEventListener('click', () => setDrawerOpen(false));
      if (demoDrawerBackdrop) demoDrawerBackdrop.addEventListener('click', () => setDrawerOpen(false));
      demoDrawerPanel.querySelectorAll('.stage-drawer-group-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const group = btn.closest('.stage-drawer-group');
          if (group) toggleGroup(group, !group.classList.contains('is-open'));
        });
      });

      let menuStep = 0;
      registerAutoplay('menu-drawer', {
        interval: 1400,
        onPause: () => {
          if (demoBrandDd) demoBrandDd.classList.remove('is-auto-open');
        },
        step: () => {
          if (menuStep === 0) {
            setDrawerOpen(false);
            if (demoBrandDd) demoBrandDd.classList.add('is-auto-open');
            menuStep = 1;
            return 1400;
          }
          if (menuStep === 1) {
            if (demoBrandDd) demoBrandDd.classList.remove('is-auto-open');
            toggleGroup(demoGroup2, false);
            setDrawerOpen(true);
            menuStep = 2;
            return 1100;
          }
          if (menuStep === 2) {
            toggleGroup(demoGroup2, true);
            menuStep = 3;
            return 1400;
          }
          setDrawerOpen(false);
          toggleGroup(demoGroup2, false);
          menuStep = 0;
          return 1200;
        }
      });
    }

    // 8l. Prevent no-op demo links from jumping scroll
    document.querySelectorAll('[data-demo-noop="1"]').forEach((a) => {
      a.addEventListener('click', (e) => e.preventDefault());
    });
  };

  initMotionShowcaseDemos();

  // Keyboard shortcut "/" or Cmd/Ctrl+K opens site search when not typing in an input
  document.addEventListener('keydown', (e) => {
    if (!searchModalEl || !window.bootstrap) return;
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    const isInput = tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable;
    if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !isInput)) {
      e.preventDefault();
      const modal = window.bootstrap.Modal.getOrCreateInstance(searchModalEl);
      modal.show();
    }
  });
})();
