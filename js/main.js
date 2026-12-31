/* ============================================================
   Merlin Portfolio — main.js
   Navigation, Modal, Comments Carousel, Back to Top
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---- Hamburger / Mobile Menu ---- */
  const hamburger = document.querySelector('.nav-hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileClose = document.querySelector('.mobile-menu-close');

  /* ---- 上一頁／返回手勢：只在燈箱或手機選單打開時多留一筆紀錄，讓返回先關掉它們；平常交給瀏覽器正常回上一頁 ---- */
  window.pushOverlayState = () => { if (!(history.state && history.state.overlay)) history.pushState({ overlay: true }, ''); };
  window.popOverlayState  = () => { if (history.state && history.state.overlay) history.back(); };

  const openMenu  = () => { mobileMenu?.classList.add('open');    hamburger?.classList.add('is-open'); window.pushOverlayState(); };
  const closeMenu = (fromPop) => {
    if (!mobileMenu?.classList.contains('open')) return;
    mobileMenu.classList.remove('open'); hamburger?.classList.remove('is-open');
    if (fromPop !== true) window.popOverlayState();
  };

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', openMenu);
    mobileClose?.addEventListener('click', closeMenu);
    mobileMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', closeMenu);
    });
  }

  // 首頁、而且是從站外進來（再上一頁就會離開網站）：留一筆緩衝，第一次返回先留在首頁
  const atHome = /(^|\/)(index\.html)?$/.test(location.pathname);
  const fromSite = document.referrer && document.referrer.indexOf(location.host) > -1;
  if (atHome && !fromSite && !history.state) history.pushState({ homeGuard: true }, '');
  window.addEventListener('popstate', function () {
    if (window.isLightboxOpen && window.isLightboxOpen()) window.closeLightbox(true);
    else if (mobileMenu && mobileMenu.classList.contains('open')) closeMenu(true);
    else if (atHome && !fromSite && !history.state) history.pushState({ homeGuard: true }, '');
  });

  /* ---- 從上一頁／下一頁回來時（瀏覽器快取還原），把離開前的淡出狀態復原，不然整頁會是空白 ---- */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    document.body.style.animation = 'none';
    document.body.style.transition = 'none';
    document.body.style.opacity = '1';
  });

  /* ---- Hide/Show Nav on scroll (mobile only) ---- */
  const siteNav = document.querySelector('.site-nav');
  if (siteNav) {
    const backBtn = document.querySelector('.back-btn');
    let lastScrollY = window.scrollY;
    let downDelta = 0; // 累積往下的滑動距離

    function setNavHidden(hidden) {
      siteNav.classList.toggle('nav-hidden', hidden);
      backBtn?.classList.toggle('nav-hidden', hidden);
    }

    window.addEventListener('scroll', () => {
      if (window.innerWidth > 600) {
        // 桌面版：確保不殘留 nav-hidden 狀態
        setNavHidden(false);
        lastScrollY = window.scrollY;
        downDelta = 0;
        return;
      }
      const currentScrollY = window.scrollY;
      if (currentScrollY < 80) {
        // 接近頁頂：永遠顯示
        setNavHidden(false);
        downDelta = 0;
      } else if (currentScrollY > lastScrollY) {
        // 往下滑：累積距離，超過 40px 才隱藏
        downDelta += currentScrollY - lastScrollY;
        if (downDelta > 40) {
          setNavHidden(true);
        }
      } else if (currentScrollY < lastScrollY - 4) {
        // 往上滑 → 立即顯示，重置累積
        setNavHidden(false);
        downDelta = 0;
      }
      lastScrollY = currentScrollY;
    }, { passive: true });
  }

  /* ---- Contact Modal ---- */
  const modalOverlay = document.querySelector('.modal-overlay');
  const modalClose   = document.querySelector('.modal-close');
  const contactBtns  = document.querySelectorAll('.btn-contact, .mobile-btn-contact');

  function openModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  contactBtns.forEach(btn => btn.addEventListener('click', openModal));
  modalClose?.addEventListener('click', closeModal);
  modalOverlay?.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  /* ---- Comments Carousel ---- */
  const track    = document.querySelector('.comments-track');
  const prevBtn  = document.querySelector('.comments-prev');
  const nextBtn  = document.querySelector('.comments-next');

  if (track && prevBtn && nextBtn) {
    const cards = track.querySelectorAll('.comment-card');
    let current = 0;

    function getVisible() {
      return window.innerWidth <= 640 ? 1
           : window.innerWidth <= 900 ? 2
           : 4;
    }

    function maxIndex() {
      return Math.max(0, cards.length - getVisible());
    }

    function updateCarousel() {
      if (!cards.length) return;
      const cardW   = cards[0].offsetWidth;
      const gap     = 20;
      const offset  = current * (cardW + gap);
      track.style.transform = `translateX(-${offset}px)`;

      prevBtn.disabled = current <= 0;
      nextBtn.disabled = current >= maxIndex();
    }

    prevBtn.addEventListener('click', () => {
      current = Math.max(0, current - getVisible());
      updateCarousel();
      prevBtn.blur();
    });
    nextBtn.addEventListener('click', () => {
      current = Math.min(maxIndex(), current + getVisible());
      updateCarousel();
      nextBtn.blur();
    });

    // 手機觸控按壓視覺回饋（可靠的 touchstart/touchend 方式）
    [prevBtn, nextBtn].forEach(btn => {
      btn.addEventListener('touchstart', () => btn.classList.add('is-pressed'), { passive: true });
      btn.addEventListener('touchend',   () => btn.classList.remove('is-pressed'));
      btn.addEventListener('touchcancel',() => btn.classList.remove('is-pressed'));
    });

    // Reset on resize
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        current = Math.min(current, maxIndex());
        updateCarousel();
      }, 150);
    });

    updateCarousel();
  }

  /* ---- Back to Top ---- */
  const backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      backToTop.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---- Active nav link highlight ---- */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link[data-page]').forEach(link => {
    if (link.dataset.page === currentPath) link.classList.add('active');
  });

  /* ---- 導覽連結：滑動膠囊底 ---- */
  (function () {
    const bar = document.querySelector('.nav-right');
    if (!bar) return;
    const links = [...bar.querySelectorAll('.nav-link')];
    if (!links.length) return;
    const pill = document.createElement('span');
    pill.className = 'nav-pill';
    pill.setAttribute('aria-hidden', 'true');
    bar.insertBefore(pill, bar.firstChild);
    const active = links.find(l => l.classList.contains('active'));
    function moveTo(el, instant) {
      if (!el) { pill.classList.remove('is-on'); return; }
      const wasOff = !pill.classList.contains('is-on');
      pill.classList.toggle('no-anim', instant || wasOff);
      pill.style.width = el.offsetWidth + 'px';
      pill.style.height = el.offsetHeight + 'px';
      pill.style.transform = 'translate(' + el.offsetLeft + 'px,' + el.offsetTop + 'px)';
      void pill.offsetWidth;
      pill.classList.add('is-on');
      pill.classList.remove('no-anim');
    }
    if (matchMedia('(hover: hover)').matches) {
      links.forEach(l => l.addEventListener('mouseenter', () => moveTo(l)));
      bar.addEventListener('mouseleave', () => moveTo(active || null));
    }
    const place = () => moveTo(active || null, true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place); else place();
    window.addEventListener('resize', place);
  })();

  /* ---- Header 立體傾斜 ---- */
  if (matchMedia('(hover: hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.site-nav .nav-logo, .site-nav .nav-right').forEach(el => {
      const max = el.classList.contains('nav-right') ? 3 : 7;
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.classList.add('is-tilting');
        el.style.setProperty('--ry', (x * max * 2).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-y * max * 2).toFixed(2) + 'deg');
      });
      el.addEventListener('mouseleave', () => {
        el.classList.remove('is-tilting');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---- 專案篩選器 ---- */
  (function () {
    const bar = document.querySelector('.proj-filter');
    const grid = document.querySelector('.projects-grid');
    if (!bar || !grid) return;
    const btns = [...bar.querySelectorAll('.proj-filter-btn')];
    const cards = [...grid.querySelectorAll('.proj-card-m')];
    const pill = document.createElement('span');
    pill.className = 'proj-filter-pill no-anim';
    pill.setAttribute('aria-hidden', 'true');
    bar.insertBefore(pill, bar.firstChild);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = 'all', timer;

    function placePill(btn, instant) {
      pill.classList.toggle('no-anim', !!instant);
      pill.style.width = btn.offsetWidth + 'px';
      pill.style.height = btn.offsetHeight + 'px';
      pill.style.transform = 'translate(' + btn.offsetLeft + 'px,' + btn.offsetTop + 'px)';
      if (instant) { void pill.offsetWidth; pill.classList.remove('no-anim'); }
      const l = btn.offsetLeft, r = l + btn.offsetWidth;
      if (l < bar.scrollLeft || r > bar.scrollLeft + bar.clientWidth) bar.scrollTo({ left: l - 24, behavior: instant ? 'auto' : 'smooth' });
    }
    function match(card, f) { return f === 'all' || (card.dataset.skills || '').split(' ').includes(f); }
    function show(f) {
      cards.forEach(c => c.classList.remove('is-filtering-out', 'is-filtering-in'));
      const btn = btns.find(b => b.dataset.filter === f);
      const order = btn && btn.dataset.order ? btn.dataset.order.split(' ') : [];
      cards.forEach((c, idx) => {
        const slug = (c.getAttribute('href') || '').split('/').pop().replace(/^project-|\.html.*$/g, '');
        const k = order.indexOf(slug);
        c.style.order = k > -1 ? k : order.length + idx;
      });
      const visible = cards.filter(c => match(c, f)).sort((a, b) => a.style.order - b.style.order);
      let i = 0;
      cards.forEach(c => {
        const on = match(c, f);
        c.classList.toggle('is-filter-hidden', !on);
        if (on) {
          c.classList.add('visible');
          if (!reduce) { c.style.setProperty('--i', visible.indexOf(c)); void c.offsetWidth; c.classList.add('is-filtering-in'); }
        }
      });
    }
    function apply(f, instant) {
      if (!btns.some(b => b.dataset.filter === f)) f = 'all';
      const btn = btns.find(b => b.dataset.filter === f);
      btns.forEach(b => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
      placePill(btn, instant);
      if (f === current && !instant) return;
      current = f;
      clearTimeout(timer);
      if (instant || reduce) { show(f); return; }
      cards.filter(c => !c.classList.contains('is-filter-hidden')).forEach(c => c.classList.add('is-filtering-out'));
      timer = setTimeout(() => show(f), 180);
    }
    btns.forEach(b => {
      b.addEventListener('click', () => {
        apply(b.dataset.filter);
        try { history.replaceState(history.state, '', b.dataset.filter === 'all' ? location.pathname : '#' + b.dataset.filter); } catch (e) {}
      });
      b.addEventListener('touchstart', () => b.classList.add('is-pressed'), { passive: true });
      b.addEventListener('touchend',   () => b.classList.remove('is-pressed'));
      b.addEventListener('touchcancel',() => b.classList.remove('is-pressed'));
    });
    const init = () => {
      const h = location.hash.slice(1);
      if (h && h !== 'all') apply(h, true); else placePill(btns[0], true);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(init); else init();
    window.addEventListener('resize', () => placePill(btns.find(b => b.classList.contains('is-active')), true));
  })();

  /* ---- Page Transition: 淡出後導航 (200ms ease-out) ---- */
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    // 只處理頁面導航連結，跳過 anchor、外部、email、tel
    if (!href || href.startsWith('#') || href.startsWith('http') ||
        href.startsWith('mailto') || href.startsWith('tel')) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      // 停止淡入動畫並改為淡出
      document.body.style.animation = 'none';
      document.body.style.transition = 'opacity 0.2s ease-out';
      document.body.style.opacity = '0';
      setTimeout(() => { window.location.href = href; }, 200);
    });
  });

  /* ---- 詳情頁 Cover：往下捲時從目前寬度等比例擴展到畫面寬，往上捲回原狀 ----
     高度固定在原本的大小（圖片 object-fit: contain，維持完整不裁切），下方文字不會因此跳動；
     --full-w 設有上限 MAX_FULL_W，避免超寬螢幕（如三螢幕/寬螢幕顯示器）展開後兩側留白色塊過大、
     圖片相對變得很小的問題；捲動距離 0 → dist 對應進度 0 → 1，圓角同步收成直角 */
  function initProjHeroExpand(wrap) {
    if (!wrap || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const MAX_DIST = 480;      // 捲動多少 px 後完全展開（跟 Cover 高度取小值；原本 280 一兩下捲動就結束，感覺不出漸變）
    const MAX_FULL_W = 1600;   // 展開上限寬度（px）；超寬螢幕時不會撐到整個視窗寬
    let dist = MAX_DIST;
    let ticking = false;
    function measure() {
      wrap.classList.remove('is-expandable');
      wrap.style.removeProperty('--p');
      const rect = wrap.getBoundingClientRect();
      const cs = getComputedStyle(wrap);
      const baseW = rect.width;
      const baseH = rect.height;
      const fullW = Math.min(window.innerWidth, MAX_FULL_W);
      // 高度跟寬度同比例放大（而不是鎖固定高度），這樣圖片本身才會真的「放大」，
      // 不會因為 object-fit: contain 卡在固定高度而只有外框變寬、看不出放大效果
      // 展開到底時高度剛好等於圖片本身比例（圖片貼齊邊緣、上下不留色條）；圖片還沒載入就先用外框比例
      const im = wrap.querySelector('img');
      const ratio = (im && im.naturalWidth) ? im.naturalHeight / im.naturalWidth : baseH / baseW;
      const fullH = fullW * ratio;
      wrap.style.setProperty('--base-w', baseW + 'px');
      wrap.style.setProperty('--full-w', fullW + 'px');
      wrap.style.setProperty('--base-h', baseH + 'px');
      wrap.style.setProperty('--full-h', fullH + 'px');
      wrap.style.setProperty('--pad-x', cs.paddingLeft);
      wrap.style.setProperty('--pad-y', cs.paddingTop);
      dist = Math.min(MAX_DIST, baseH / 2);
      wrap.classList.add('is-expandable');
      update();
    }
    function update() {
      ticking = false;
      const prog = Math.min(1, Math.max(0, window.scrollY / dist));
      wrap.style.setProperty('--p', prog.toFixed(4));
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    // 圖片若是第一次載入（尚未從快取讀到），DOMContentLoaded 當下量到的高度可能是 0，
    // 導致 Cover 被鎖成 0 高度而「消失」；等圖片真正載入完成後要再量一次
    const img = wrap.querySelector('img');
    if (img && !img.complete) img.addEventListener('load', measure, { once: true });
  }
  initProjHeroExpand(document.querySelector('.proj-hero-wrap'));

  /* ---- Scroll Reveal ---- */
  setTimeout(() => {
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length) {
      const revealObserver = new IntersectionObserver((entries) => {
        const showing = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        showing.forEach((entry, i) => {
          const el = entry.target;
          el.style.transitionDelay = `${i * 0.12}s`;
          el.classList.add('visible');
          // 進場結束後清掉 delay，避免之後的 hover 效果也被延遲
          el.addEventListener('transitionend', function clear(ev) {
            if (ev.target !== el || ev.propertyName !== 'transform') return;
            el.style.transitionDelay = '';
            el.removeEventListener('transitionend', clear);
          });
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
      revealEls.forEach(el => revealObserver.observe(el));
    }
  }, 200);

  /* ---- Parallax: Hero Photo (desktop only) ---- */
  const heroPhotoWrap = document.querySelector('.hero-photo-wrap');
  if (heroPhotoWrap) {
    // 桌面 0.22，手機 0.30（視野較小，加強效果更明顯）
    window.addEventListener('scroll', () => {
      const factor = window.innerWidth <= 600 ? 0.18 : 0.22;
      heroPhotoWrap.style.transform = `translateY(${window.scrollY * factor}px)`;
    }, { passive: true });
  }


  /* ---- Link card: 手機按壓回饋 ---- */
  document.querySelectorAll('.proj-link-card').forEach(card => {
    card.addEventListener('touchstart', () => card.classList.add('is-pressed'), { passive: true });
    card.addEventListener('touchend',   () => card.classList.remove('is-pressed'));
    card.addEventListener('touchcancel',() => card.classList.remove('is-pressed'));
  });


  /* ---- Lightbox：專案詳情頁圖片點擊放大（參考曉山波官網） ---- */
  (function initLightbox() {
    const pageImgs = Array.from(document.querySelectorAll('.proj-detail-page img.proj-img'));
    if (!pageImgs.length) return;
    const total = pageImgs.length;
    const LONG_RATIO = 1.5; // 高／寬超過這個比例就當長截圖，改成上下捲動

    document.body.insertAdjacentHTML('beforeend',
      '<div class="lightbox" role="dialog" aria-modal="true" aria-label="圖片檢視" hidden>' +
        '<button class="lightbox-close" type="button" aria-label="關閉圖片檢視"><svg viewBox="0 0 40 40" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M20 21.9446L11.4446 30.5C11.176 30.7686 10.8518 30.9029 10.4721 30.9029C10.0926 30.9029 9.7686 30.7686 9.49999 30.5C9.23138 30.2314 9.09708 29.9074 9.09708 29.5279C9.09708 29.1482 9.23138 28.824 9.49999 28.5554L18.0554 20L9.49999 11.4446C9.23138 11.176 9.09708 10.8518 9.09708 10.4721C9.09708 10.0926 9.23138 9.7686 9.49999 9.49999C9.7686 9.23138 10.0926 9.09708 10.4721 9.09708C10.8518 9.09708 11.176 9.23138 11.4446 9.49999L20 18.0554L28.5554 9.49999C28.824 9.23138 29.1482 9.09708 29.5279 9.09708C29.9074 9.09708 30.2314 9.23138 30.5 9.49999C30.7686 9.7686 30.9029 10.0926 30.9029 10.4721C30.9029 10.8518 30.7686 11.176 30.5 11.4446L21.9446 20L30.5 28.5554C30.7686 28.824 30.9029 29.1482 30.9029 29.5279C30.9029 29.9074 30.7686 30.2314 30.5 30.5C30.2314 30.7686 29.9074 30.9029 29.5279 30.9029C29.1482 30.9029 28.824 30.7686 28.5554 30.5L20 21.9446Z"/></svg></button>' +
        '<div class="lightbox-stage"><figure class="lightbox-figure">' +
          '<img class="lightbox-img" alt="">' +
          '<figcaption class="lightbox-caption" hidden><span class="lightbox-caption-text"></span></figcaption>' +
          '<p class="lightbox-credit" hidden></p>' +
          (total > 1 ? '<p class="lightbox-count" aria-live="polite"></p>' : '') +
        '</figure></div>' +
        (total > 1 ?
          '<button class="lightbox-nav lightbox-prev" type="button" aria-label="上一張"><span class="lightbox-dot"><svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M28.0417 21.3888H8.05541C7.65736 21.3888 7.32639 21.2568 7.0625 20.9929C6.79861 20.729 6.66666 20.3981 6.66666 20C6.66666 19.6019 6.79861 19.271 7.0625 19.0071C7.32639 18.7432 7.65736 18.6113 8.05541 18.6113H28.0417L19.0137 9.58333C18.736 9.30556 18.5994 8.98153 18.6042 8.61125C18.6089 8.2407 18.7501 7.91653 19.0279 7.63875C19.3057 7.37042 19.6297 7.23389 20 7.22917C20.3703 7.22445 20.6943 7.36097 20.9721 7.63875L32.3612 19.0279C32.5093 19.176 32.6135 19.3288 32.6737 19.4863C32.7337 19.6435 32.7637 19.8147 32.7637 20C32.7637 20.1853 32.7337 20.3565 32.6737 20.5138C32.6135 20.6713 32.5093 20.824 32.3612 20.9721L20.9721 32.3613C20.7037 32.6296 20.3821 32.7638 20.0071 32.7638C19.6321 32.7638 19.3057 32.6296 19.0279 32.3613C18.7501 32.0835 18.6112 31.7571 18.6112 31.3821C18.6112 31.0071 18.7501 30.6807 19.0279 30.4029L28.0417 21.3888Z" fill="currentColor"/></svg></span></button>' +
          '<button class="lightbox-nav lightbox-next" type="button" aria-label="下一張"><span class="lightbox-dot"><svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M28.0417 21.3888H8.05541C7.65736 21.3888 7.32639 21.2568 7.0625 20.9929C6.79861 20.729 6.66666 20.3981 6.66666 20C6.66666 19.6019 6.79861 19.271 7.0625 19.0071C7.32639 18.7432 7.65736 18.6113 8.05541 18.6113H28.0417L19.0137 9.58333C18.736 9.30556 18.5994 8.98153 18.6042 8.61125C18.6089 8.2407 18.7501 7.91653 19.0279 7.63875C19.3057 7.37042 19.6297 7.23389 20 7.22917C20.3703 7.22445 20.6943 7.36097 20.9721 7.63875L32.3612 19.0279C32.5093 19.176 32.6135 19.3288 32.6737 19.4863C32.7337 19.6435 32.7637 19.8147 32.7637 20C32.7637 20.1853 32.7337 20.3565 32.6737 20.5138C32.6135 20.6713 32.5093 20.824 32.3612 20.9721L20.9721 32.3613C20.7037 32.6296 20.3821 32.7638 20.0071 32.7638C19.6321 32.7638 19.3057 32.6296 19.0279 32.3613C18.7501 32.0835 18.6112 31.7571 18.6112 31.3821C18.6112 31.0071 18.7501 30.6807 19.0279 30.4029L28.0417 21.3888Z" fill="currentColor"/></svg></span></button>' : '') +
      '</div>');
    const lb = document.querySelector('.lightbox');
    const fig = lb.querySelector('.lightbox-figure');
    const img = lb.querySelector('.lightbox-img');
    const countEl = lb.querySelector('.lightbox-count');
    const capEl = lb.querySelector('.lightbox-caption');
    const capText = lb.querySelector('.lightbox-caption-text');
    // 「…展開／收合」按鈕放在圖說文字裡：收合時用浮動排版固定在第二行最後面
    const moreBtn = document.createElement('button');
    moreBtn.className = 'lightbox-more'; moreBtn.type = 'button';
    // 每張圖的圖說：取頁面上同一個 figure 裡的 figcaption（沒有就不顯示）
    // 版權標示（.proj-fig-credit）另外放一行，不算在兩行的範圍內
    const creditEl = lb.querySelector('.lightbox-credit');
    const capOf = i => {
      const f = pageImgs[i].closest('figure'); const c = f && f.querySelector('figcaption');
      if (!c) return { text: '', credit: '' };
      const cl = c.cloneNode(true); const cr = cl.querySelector('.proj-fig-credit');
      const credit = cr ? cr.textContent.trim() : ''; if (cr) cr.remove();
      return { text: cl.innerHTML.trim(), credit };
    };
    // 圖說超過兩行才放「…展開」；圖片載入、視窗縮放後圖說寬度會變，要重新判斷
    function updateMore() {
      if (capEl.hidden || !capEl.classList.contains('is-clamped')) return;
      if (moreBtn.parentNode) moreBtn.remove();
      capEl.classList.remove('has-more');
      if (capText.scrollHeight > capText.clientHeight + 2) { capText.insertBefore(moreBtn, capText.firstChild); capEl.classList.add('has-more'); }
    }
    function setCaption({ text: html, credit }) {
      creditEl.textContent = credit; creditEl.hidden = !credit;
      if (moreBtn.parentNode) moreBtn.remove();
      capText.innerHTML = html;
      capEl.hidden = !html;
      lb.classList.toggle('has-caption', !!html);
      capEl.classList.add('is-clamped');
      capEl.classList.remove('has-more');
      moreBtn.textContent = '…展開';
      moreBtn.setAttribute('aria-expanded', 'false');
      if (html) requestAnimationFrame(updateMore);
    }
    moreBtn.addEventListener('click', e => {
      e.stopPropagation();
      const opened = !capEl.classList.toggle('is-clamped');
      // 展開時「收合」接在全文最後面；收合時回到第二行最後面
      if (opened) capText.appendChild(moreBtn); else capText.insertBefore(moreBtn, capText.firstChild);
      moreBtn.textContent = opened ? '收合' : '…展開';
      moreBtn.setAttribute('aria-expanded', opened ? 'true' : 'false');
    });
    window.addEventListener('resize', () => { if (!lb.hidden) updateMore(); });
    const prevBtn = lb.querySelector('.lightbox-prev');
    const nextBtn = lb.querySelector('.lightbox-next');
    const closeBtn = lb.querySelector('.lightbox-close');
    let idx = -1, lastFocus = null;

    const srcOf = i => pageImgs[i].currentSrc || pageImgs[i].src;
    // 內文用較小的圖，燈箱另外載入 data-full 的大圖
    const fullOf = i => pageImgs[i].dataset.full || srcOf(i);
    const preload = i => { if (i >= 0 && i < total) { const p = new Image(); p.src = fullOf(i); } };
    // 桌機：圖片縮小顯示時可以點擊放大，放大後可拖曳平移，再點一下縮回
    let zoomed = false, drag = null, dragMoved = false;
    const hoverable = window.matchMedia('(hover: hover)');
    const canZoom = () => hoverable.matches && !lb.classList.contains('is-long') &&
      img.naturalWidth > 0 && img.naturalWidth > img.getBoundingClientRect().width * 1.15;
    function updateZoomable() { lb.classList.toggle('can-zoom', !zoomed && canZoom()); }
    function setZoom(on, ev) {
      if (on) {
        const r = img.getBoundingClientRect();
        const fx = ev ? (ev.clientX - r.left) / r.width : .5, fy = ev ? (ev.clientY - r.top) / r.height : .5;
        img.style.setProperty('--zoom-w', Math.min(img.naturalWidth, Math.round(r.width * 2)) + 'px');
        lb.classList.add('is-zoomed'); zoomed = true;
        // 放大後讓點擊的位置維持在游標下方
        const r2 = img.getBoundingClientRect();
        lb.scrollLeft += r2.left + fx * r2.width - (ev ? ev.clientX : window.innerWidth / 2);
        lb.scrollTop += r2.top + fy * r2.height - (ev ? ev.clientY : window.innerHeight / 2);
      } else {
        if (!zoomed) { updateZoomable(); return; }
        lb.classList.remove('is-zoomed'); zoomed = false;
        lb.scrollLeft = 0; lb.scrollTop = 0;
      }
      updateZoomable();
    }
    img.draggable = false;
    img.addEventListener('click', e => {
      if (zoomed) { if (!dragMoved) setZoom(false); }
      else if (lb.classList.contains('can-zoom')) setZoom(true, e);
    });
    img.addEventListener('mousedown', e => {
      if (!zoomed || e.button !== 0) return;
      e.preventDefault();
      drag = { x: e.clientX, y: e.clientY, sl: lb.scrollLeft, st: lb.scrollTop }; dragMoved = false;
    });
    window.addEventListener('mousemove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!dragMoved && Math.abs(dx) + Math.abs(dy) > 4) { dragMoved = true; lb.classList.add('is-dragging'); }
      if (dragMoved) { lb.scrollLeft = drag.sl - dx; lb.scrollTop = drag.st - dy; }
    });
    window.addEventListener('mouseup', () => { if (drag) { drag = null; lb.classList.remove('is-dragging'); } });
    window.addEventListener('resize', () => { if (!lb.hidden) updateZoomable(); });

    function layout() {
      const long = img.naturalWidth && img.naturalHeight / img.naturalWidth > LONG_RATIO;
      lb.classList.toggle('is-long', !!long);
      // 長截圖以「畫面寬、1000px、原圖寬」三者最小值顯示，不放大到糊掉
      img.style.setProperty('--natural-w', img.naturalWidth ? img.naturalWidth + 'px' : '100%');
      if (img.naturalWidth) img.style.setProperty('--ratio', (img.naturalHeight / img.naturalWidth).toFixed(4));
      requestAnimationFrame(updateZoomable);
    }
    function show(i) {
      idx = i;
      setZoom(false);
      img.onload = () => { layout(); requestAnimationFrame(updateMore); };
      setCaption(capOf(i));
      img.alt = pageImgs[i].alt;
      img.src = srcOf(i);
      if (img.complete) layout();
      const full = pageImgs[i].dataset.full;
      if (full) {
        const p = new Image();
        p.onload = () => { if (idx === i) img.src = full; };
        p.src = full;
      }
      if (countEl) countEl.textContent = (i + 1) + ' / ' + total;
      if (prevBtn) { prevBtn.disabled = i === 0; nextBtn.disabled = i === total - 1; }
      lb.scrollTop = 0;
      preload(i + 1); preload(i - 1);
    }
    function go(step) {
      const n = idx + step;
      if (n < 0 || n >= total || lb.hidden) return;
      fig.classList.add('is-switching');
      setTimeout(() => { show(n); fig.classList.remove('is-switching'); }, 140);
    }
    // 燈箱開著時鎖住背景頁面（html、body 都有 overflow-x: hidden，兩個都要鎖）；補上捲軸寬度避免畫面左右跳
    function lockPage(on) {
      const html = document.documentElement;
      if (on) {
        const sbw = window.innerWidth - html.clientWidth;
        html.style.overflow = 'hidden'; document.body.style.overflow = 'hidden';
        if (sbw > 0) html.style.paddingRight = sbw + 'px';
      } else {
        html.style.overflow = ''; html.style.paddingRight = ''; document.body.style.overflow = '';
      }
    }
    function open(i, viaKey) {
      if (lb.hidden) window.pushOverlayState && window.pushOverlayState();
      lastFocus = document.activeElement;
      // 頁面上還沒載入的圖一起載，關閉時版面高度才正確
      pageImgs.forEach(im => { if (im.loading === 'lazy') im.loading = 'eager'; });
      show(i);
      lb.hidden = false;
      lb.scrollTop = 0;
      lockPage(true);
      requestAnimationFrame(() => lb.classList.add('open'));
      // 用滑鼠點開時不顯示焦點框，用鍵盤開啟才顯示
      closeBtn.focus({ preventScroll: true, focusVisible: !!viaKey });
    }
    function close(fromPop) {
      if (lb.hidden) return;
      if (fromPop !== true && window.popOverlayState) window.popOverlayState();
      lb.classList.remove('open');
      setZoom(false);
      lockPage(false);
      // 關閉後停在「最後看的那張圖」，可以接著往下看
      const target = pageImgs[idx];
      if (target) {
        const navH = window.innerWidth <= 600 ? 100 : 160;
        const y = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
        target.focus({ preventScroll: true });
      } else if (lastFocus) lastFocus.focus({ preventScroll: true });
      setTimeout(() => { lb.hidden = true; img.removeAttribute('src'); }, 250);
    }
    window.closeLightbox = close;
    window.isLightboxOpen = () => !lb.hidden && lb.classList.contains('open');

    pageImgs.forEach((im, i) => {
      im.setAttribute('tabindex', '0');
      im.setAttribute('role', 'button');
      im.setAttribute('aria-label', '放大檢視' + (im.alt ? '：' + im.alt : ''));
      im.addEventListener('click', () => open(i));
      im.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i, true); } });
    });
    closeBtn.addEventListener('click', close);
    if (prevBtn) {
      prevBtn.addEventListener('click', e => { e.stopPropagation(); go(-1); });
      nextBtn.addEventListener('click', e => { e.stopPropagation(); go(1); });
      [prevBtn, nextBtn].forEach(btn => {
        btn.addEventListener('touchstart', () => btn.classList.add('is-pressed'), { passive: true });
        btn.addEventListener('touchend',   () => btn.classList.remove('is-pressed'));
        btn.addEventListener('touchcancel',() => btn.classList.remove('is-pressed'));
      });
    }
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') { if (zoomed) setZoom(false); else close(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'Tab') {
        // 焦點留在燈箱裡
        const f = Array.from(lb.querySelectorAll('button:not(:disabled)'));
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // 手機：點圖片以外的背景就關閉（桌機背景是左右切換區，不適用）
    lb.addEventListener('click', e => {
      if (!window.matchMedia('(max-width: 600px)').matches) return;
      if (e.target.closest('.lightbox-img, .lightbox-caption, .lightbox-credit, .lightbox-count, button')) return;
      close();
    });
    // 手機：左右滑動切換（上下滑留給長截圖捲動）
    let tx = 0, ty = 0;
    lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    }, { passive: true });
  })();

});

// 微動態：按鈕的手機按壓回饋
(function () {
  document.querySelectorAll('.btn-contact, .btn-outline, .back-btn, .back-to-top').forEach(btn => {
    btn.addEventListener('touchstart', () => btn.classList.add('is-pressed'), { passive: true });
    btn.addEventListener('touchend',   () => btn.classList.remove('is-pressed'));
    btn.addEventListener('touchcancel',() => btn.classList.remove('is-pressed'));
  });
})();

// 聯絡視窗：信箱後方加複製按鈕
(function () {
  const mail = document.querySelector('.modal-items a.modal-item[href^="mailto:"]');
  if (!mail) return;
  const addr = mail.getAttribute('href').replace(/^mailto:/, '');
  const row = document.createElement('div');
  row.className = 'modal-row';
  mail.parentNode.insertBefore(row, mail);
  row.appendChild(mail);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'modal-copy';
  btn.setAttribute('aria-label', '複製信箱');
  btn.innerHTML =
    '<svg class="ic-copy" viewBox="0 -960 960 960" aria-hidden="true"><path d="M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z"/></svg>' +
    '<svg class="ic-check" viewBox="0 -960 960 960" aria-hidden="true"><path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/></svg>' +
    '<span class="modal-copy-tip" role="status">已複製</span>';
  row.appendChild(btn);
  let timer;
  function done() {
    btn.classList.add('is-copied');
    clearTimeout(timer);
    timer = setTimeout(() => btn.classList.remove('is-copied'), 1600);
  }
  function fallback() {
    const ta = document.createElement('textarea');
    ta.value = addr; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    ta.remove();
  }
  btn.addEventListener('click', () => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(addr).then(done, fallback);
    } else fallback();
  });
  btn.addEventListener('touchstart', () => btn.classList.add('is-pressed'), { passive: true });
  btn.addEventListener('touchend',   () => btn.classList.remove('is-pressed'));
  btn.addEventListener('touchcancel',() => btn.classList.remove('is-pressed'));
})();

// 深淺模式切換（開關）
(function () {
  const root = document.documentElement;
  const SUN = 'M480-360q50 0 85-35t35-85q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 50 35 85t85 35Zm0 80q-83 0-141.5-58.5T280-480q0-83 58.5-141.5T480-680q83 0 141.5 58.5T680-480q0 83-58.5 141.5T480-280ZM200-440H40v-80h160v80Zm720 0H760v-80h160v80ZM440-760v-160h80v160h-80Zm0 720v-160h80v160h-80ZM256-650l-101-97 57-59 96 100-52 56Zm492 496-97-101 53-55 101 97-57 59Zm-98-550 97-101 59 57-100 96-56-52ZM154-212l101-97 55 53-97 101-59-57Z';
  const MOON = 'M480-120q-150 0-255-105T120-480q0-150 105-255t255-105q14 0 27.5 1t26.5 3q-41 29-65.5 75.5T444-660q0 90 63 153t153 63q55 0 101-24.5t75-65.5q2 13 3 26.5t1 27.5q0 150-105 255T480-120Z';
  const svg = (cls, d) => '<svg class="' + cls + '" viewBox="0 -960 960 960" aria-hidden="true"><path d="' + d + '"/></svg>';
  const current = () => root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const btns = [];
  function sync() {
    const dark = current() === 'dark';
    btns.forEach(b => { b.setAttribute('aria-checked', String(dark)); b.title = dark ? '深色模式（點擊切換為淺色）' : '淺色模式（點擊切換為深色）'; });
  }
  function apply(theme, animate, origin) {
    // 支援畫面轉場的瀏覽器：從開關位置用圓形擴散出新模式，整個畫面一起換，不會有漸層、陰影不同步而閃一下的問題
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (animate && origin && document.startViewTransition && !reduce) {
      const r = origin.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const soft = window.CSS && CSS.registerProperty !== undefined && CSS.supports('mask-image', 'radial-gradient(#000, transparent)');
      const feather = 180; // 邊緣柔化的寬度（px）
      root.style.setProperty('--vt-x', x + 'px');
      root.style.setProperty('--vt-y', y + 'px');
      root.classList.add('theme-vt');
      if (soft) root.classList.add('theme-vt-soft');
      const vt = document.startViewTransition(() => { root.setAttribute('data-theme', theme); sync(); });
      vt.ready.then(() => {
        const opt = { duration: 800, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards', pseudoElement: '::view-transition-new(root)' }; // forwards：動畫結束後停在全開，不然會閃回舊畫面一格
        if (soft) root.animate({ '--vt-r': ['0px', (end + feather) + 'px'] }, opt);
        else root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] }, opt);
      }).catch(() => {});
      vt.finished.finally(() => root.classList.remove('theme-vt-soft'));
      vt.finished.finally(() => root.classList.remove('theme-vt'));
      return;
    }
    if (animate) {
      root.classList.add('theme-switching');
      clearTimeout(apply.t);
      apply.t = setTimeout(() => root.classList.remove('theme-switching'), 350);
    }
    root.setAttribute('data-theme', theme);
    sync();
  }
  function make() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'theme-toggle';
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-label', '深色模式');
    b.innerHTML = svg('tt-ic tt-sun', SUN) + svg('tt-ic tt-moon', MOON) +
      '<span class="tt-knob">' + svg('k-sun', SUN) + svg('k-moon', MOON) + '</span>';
    b.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', next); } catch (e) {}
      b.classList.remove('is-flipping'); void b.offsetWidth; b.classList.add('is-flipping');
      apply(next, true, b);
    });
    b.addEventListener('touchstart', () => b.classList.add('is-pressed'), { passive: true });
    b.addEventListener('touchend',   () => b.classList.remove('is-pressed'));
    b.addEventListener('touchcancel',() => b.classList.remove('is-pressed'));
    b.addEventListener('animationend', () => b.classList.remove('is-flipping'));
    btns.push(b);
    return b;
  }
  const contact = document.querySelector('.nav-right .btn-contact');
  if (contact) {
    const sep = () => { const i = document.createElement('i'); i.className = 'nav-sep'; i.setAttribute('aria-hidden', 'true'); return i; };
    const t = make();
    contact.parentNode.insertBefore(sep(), contact);
    contact.parentNode.insertBefore(t, contact.previousSibling);
    contact.parentNode.insertBefore(sep(), t);
  }
  const burger = document.querySelector('.nav-inner > .nav-hamburger');
  if (burger) {
    const wrap = document.createElement('div');
    wrap.className = 'nav-toggle-wrap';
    wrap.appendChild(make());
    burger.parentNode.insertBefore(wrap, burger);
  }
  if (!root.hasAttribute('data-theme')) root.setAttribute('data-theme', 'light');
  sync();
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = e => {
    let saved = null; try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (saved !== 'dark' && saved !== 'light') apply(e.matches ? 'dark' : 'light', true);
  };
  mq.addEventListener ? mq.addEventListener('change', onChange) : mq.addListener(onChange);
})();

// Logo：光暈跟著游標位置
(function () {
  const logo = document.querySelector('.nav-logo');
  if (!logo) return;
  logo.addEventListener('pointermove', e => {
    const r = logo.getBoundingClientRect();
    logo.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    logo.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
  logo.addEventListener('touchstart', () => logo.classList.add('is-pressed'), { passive: true });
  logo.addEventListener('touchend',   () => logo.classList.remove('is-pressed'));
  logo.addEventListener('touchcancel',() => logo.classList.remove('is-pressed'));
})();

// Comments：可見的卡片輪流放大；游標停在哪張就放大哪張，移開後從下一張接著輪
(function () {
  const section = document.querySelector('.comments-section');
  const viewport = document.querySelector('.comments-viewport');
  const track = document.querySelector('.comments-track');
  if (!section || !viewport || !track) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const INTERVAL = 2600;
  let current = null, timer = null, inView = false, hovering = false;
  function visibleCards() {
    const box = section.querySelector('.container') || viewport;
    const vr = box.getBoundingClientRect();
    return [...track.querySelectorAll('.comment-card')].filter(c => {
      const r = c.getBoundingClientRect();
      return r.left >= vr.left - 4 && r.right <= vr.right + 4;
    });
  }
  function spotlight(card) {
    track.querySelectorAll('.comment-card.is-spotlight').forEach(c => { if (c !== card) c.classList.remove('is-spotlight'); });
    const near = card ? [card.previousElementSibling, card.nextElementSibling].filter(c => c && c.classList.contains('comment-card')) : [];
    track.querySelectorAll('.comment-card.is-near').forEach(c => { if (!near.includes(c)) c.classList.remove('is-near'); });
    if (card) { card.classList.remove('is-near'); card.classList.add('is-spotlight'); }
    near.forEach(c => c.classList.add('is-near'));
    current = card;
  }
  function next() {
    const cards = visibleCards();
    if (!cards.length) return spotlight(null);
    const i = cards.indexOf(current);
    spotlight(cards[(i + 1) % cards.length]);
  }
  function schedule() { clearInterval(timer); timer = setInterval(next, INTERVAL); }
  function start(immediate) {
    if (!inView || hovering) return;
    if (immediate || !current) next();
    schedule();
  }
  function stop(keep) { clearInterval(timer); timer = null; if (!keep) spotlight(null); }
  new IntersectionObserver(es => { inView = es[0].isIntersecting; inView ? start(true) : stop(); }, { threshold: .4 }).observe(section);
  track.addEventListener('mouseover', e => {
    const card = e.target.closest('.comment-card');
    if (!card) return;
    hovering = true; stop(true); spotlight(card);
  });
  track.addEventListener('mouseleave', () => { hovering = false; start(false); });
  document.querySelectorAll('.comments-prev, .comments-next').forEach(b => b.addEventListener('click', () => {
    spotlight(null);
    if (inView && !hovering) { clearInterval(timer); setTimeout(() => start(true), 420); }
  }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(true); else start(false); });
})();

// Comments 左右切換鈕：點擊時擴散漣漪
document.querySelectorAll('.comments-prev, .comments-next').forEach(btn => {
  btn.addEventListener('click', () => { btn.classList.remove('is-ripple'); void btn.offsetWidth; btn.classList.add('is-ripple'); });
  btn.addEventListener('animationend', () => btn.classList.remove('is-ripple'));
});

// 首頁清單：滑動的圓角底
(function () {
  const list = document.querySelector('.proj-list');
  if (!list || !window.matchMedia('(hover: hover) and (min-width: 601px)').matches) return;
  const cards = [...list.querySelectorAll('.proj-card-l')];
  if (!cards.length) return;
  const hl = document.createElement('div');
  hl.className = 'proj-list-hl';
  list.prepend(hl);
  list.classList.add('has-hl');
  let shown = false;
  function moveTo(card) {
    const y = card.offsetTop + 4, h = card.offsetHeight - 8;
    if (!shown) {
      hl.classList.add('no-anim');
      hl.style.transform = 'translateY(' + y + 'px)';
      hl.style.height = h + 'px';
      void hl.offsetWidth;
      hl.classList.remove('no-anim');
      shown = true;
    } else {
      hl.style.transform = 'translateY(' + y + 'px)';
      hl.style.height = h + 'px';
    }
    hl.style.opacity = '1';
  }
  cards.forEach(c => c.addEventListener('mouseenter', () => moveTo(c)));
  list.addEventListener('mouseleave', () => { hl.style.opacity = '0'; shown = false; });
})();

// 專案頁影片：系統開啟「減少動態效果」時不自動播放，改顯示播放控制列
(function () {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('video.proj-video').forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
})();
