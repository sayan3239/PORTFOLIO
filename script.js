// ==========================================================================
// Sayan Pattanayak - Interactive Portfolio Script
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {

  // Disable web page zooming (pinch zoom, double-tap zoom, Ctrl + wheel, Ctrl + +/- shortcuts)
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('gesturechange', (e) => e.preventDefault());
  document.addEventListener('gestureend', (e) => e.preventDefault());

  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey) {
      e.preventDefault();
    }
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '=' || e.key === '0' || e.code === 'NumpadAdd' || e.code === 'NumpadSubtract')) {
      e.preventDefault();
    }
  });

  // --------------------------------------------------------------------------
  // Theme Toggle System (Dark / Light Mode)
  // --------------------------------------------------------------------------
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const storedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }

  // Initial Theme Load
  let currentTheme = storedTheme ? storedTheme : (prefersDark ? 'dark' : 'light');
  applyTheme(currentTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const activeTheme = document.documentElement.getAttribute('data-theme') || 'light';
      const nextTheme = activeTheme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }

  // 0. Interactive High-Impact Animated Canvas & Spotlight
  const spotlight = document.getElementById('cursor-spotlight');
  const canvas = document.getElementById('bg-canvas');

  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    let mouse = { x: width / 2, y: height / 2, radius: 200, active: false, dirty: false };
    let resizeTimer;

    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initParticles();
      }, 150);
    });

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      mouse.dirty = true;
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
      mouse.active = false;
    });

    // Click Shockwave Pulse Effect
    let shockwaves = [];
    window.addEventListener('click', (e) => {
      shockwaves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 5,
        maxRadius: 220,
        alpha: 0.8
      });
    }, { passive: true });

    let particlesArray = [];
    const colorPalettes = [
      { r: 99, g: 102, b: 241 },   // Indigo
      { r: 6, g: 182, b: 212 },    // Cyber Cyan
      { r: 236, g: 72, b: 153 },   // Electric Pink
      { r: 37, g: 99, b: 235 }     // Royal Blue
    ];

    // Shooting Stars / Comets Array
    let comets = [];
    function spawnComet() {
      if (Math.random() < 0.03 && comets.length < 3) {
        comets.push({
          x: Math.random() * width,
          y: Math.random() * (height / 2),
          length: Math.random() * 80 + 40,
          vx: (Math.random() + 1.5) * 3,
          vy: (Math.random() + 1.2) * 3,
          alpha: 1,
          size: Math.random() * 2 + 1
        });
      }
    }

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.baseRadius = Math.random() * 2.5 + 1.5;
        this.radius = this.baseRadius;
        this.vx = (Math.random() - 0.5) * 0.9;
        this.vy = (Math.random() - 0.5) * 0.9;
        this.colorObj = colorPalettes[Math.floor(Math.random() * colorPalettes.length)];
        this.alpha = Math.random() * 0.4 + 0.3;
        this.pulseSpeed = Math.random() * 0.03 + 0.01;
        this.pulseAngle = Math.random() * Math.PI * 2;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.colorObj.r}, ${this.colorObj.g}, ${this.colorObj.b}, ${this.alpha})`;
        ctx.fill();
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx = -this.vx;
        if (this.y < 0 || this.y > height) this.vy = -this.vy;

        // Pulsating size
        this.pulseAngle += this.pulseSpeed;
        this.radius = this.baseRadius + Math.sin(this.pulseAngle) * 0.8;

        // Mouse Repulsion & Dynamic Magnetic Flex
        if (mouse.active) {
          let dx = mouse.x - this.x;
          let dy = mouse.y - this.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < mouse.radius) {
            let angle = Math.atan2(dy, dx);
            let force = (mouse.radius - distance) / mouse.radius;
            this.x -= Math.cos(angle) * force * 3.5;
            this.y -= Math.sin(angle) * force * 3.5;
          }
        }

        // Shockwave interaction
        for (let s = 0; s < shockwaves.length; s++) {
          let sw = shockwaves[s];
          let dx = this.x - sw.x;
          let dy = this.y - sw.y;
          let dist = Math.sqrt(dx * dx + dy * dy);
          if (Math.abs(dist - sw.radius) < 25) {
            let angle = Math.atan2(dy, dx);
            this.x += Math.cos(angle) * 4;
            this.y += Math.sin(angle) * 4;
          }
        }

        this.draw();
      }
    }

    function initParticles() {
      particlesArray = [];
      const numberOfParticles = Math.min(Math.floor((width * height) / 24000), 45);
      for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
      }
    }

    function handleShockwaves() {
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        let sw = shockwaves[i];
        sw.radius += 4;
        sw.alpha -= 0.015;

        if (sw.alpha <= 0 || sw.radius >= sw.maxRadius) {
          shockwaves.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(99, 102, 241, ${sw.alpha * 0.4})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    function handleComets() {
      spawnComet();
      for (let i = comets.length - 1; i >= 0; i--) {
        let c = comets[i];
        c.x += c.vx;
        c.y += c.vy;
        c.alpha -= 0.008;

        if (c.alpha <= 0 || c.x > width || c.y > height) {
          comets.splice(i, 1);
          continue;
        }

        let grad = ctx.createLinearGradient(c.x, c.y, c.x - c.vx * 15, c.y - c.vy * 15);
        grad.addColorStop(0, `rgba(6, 182, 212, ${c.alpha})`);
        grad.addColorStop(1, 'rgba(99, 102, 241, 0)');

        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x - c.vx * 15, c.y - c.vy * 15);
        ctx.strokeStyle = grad;
        ctx.lineWidth = c.size;
        ctx.stroke();
      }
    }

    function connectParticles() {
      const maxDist = 140;
      const maxDistSq = 19600; // 140^2
      const mouseMaxDist = 180;
      const mouseMaxDistSq = 32400; // 180^2

      for (let a = 0; a < particlesArray.length; a++) {
        const pa = particlesArray[a];
        for (let b = a + 1; b < particlesArray.length; b++) {
          const pb = particlesArray[b];
          let dx = pa.x - pb.x;
          let dy = pa.y - pb.y;
          let distSq = dx * dx + dy * dy;

          if (distSq < maxDistSq) {
            let distance = Math.sqrt(distSq);
            let opacity = (1 - (distance / maxDist)) * 0.3;
            ctx.strokeStyle = `rgba(${pa.colorObj.r}, ${pa.colorObj.g}, ${pa.colorObj.b}, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.stroke();
          }
        }

        // Connect particles near mouse cursor
        if (mouse.active) {
          let dx = mouse.x - pa.x;
          let dy = mouse.y - pa.y;
          let distSq = dx * dx + dy * dy;

          if (distSq < mouseMaxDistSq) {
            let distance = Math.sqrt(distSq);
            let opacity = (1 - (distance / mouseMaxDist)) * 0.45;
            ctx.strokeStyle = `rgba(99, 102, 241, ${opacity})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
    }

    function animateCanvas() {
      if (!document.hidden) {
        if (mouse.dirty && spotlight) {
          spotlight.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
          mouse.dirty = false;
        }

        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particlesArray.length; i++) {
          particlesArray[i].update();
        }

        connectParticles();
        handleShockwaves();
        handleComets();
      }

      requestAnimationFrame(animateCanvas);
    }

    initParticles();
    animateCanvas();
  }

  // 1. Dynamic Footer Year
  const currentYearSpan = document.getElementById('current-year');
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  // 2. Typewriter Effect
  const typewriterElement = document.getElementById('typewriter');
  const phrases = [
    'Full-Stack Web Apps.',
    'Sleek UI/UX Interfaces.',
    'Scalable Cloud Backends.',
    'Innovative Digital Solutions.'
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typeSpeed = 100;

  function typeEffect() {
    if (!typewriterElement) return;

    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      typewriterElement.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
      typeSpeed = 50;
    } else {
      typewriterElement.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
      typeSpeed = 100;
    }

    if (!isDeleting && charIndex === currentPhrase.length) {
      isDeleting = true;
      typeSpeed = 2000; // Pause at end of word
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      typeSpeed = 500;
    }

    setTimeout(typeEffect, typeSpeed);
  }

  typeEffect();

  // 3. Navbar Scroll Shadow & Blur
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-link');
  let scrollRafPending = false;

  function handleScrollUpdate() {
    scrollRafPending = false;
    const scrollY = window.scrollY;

    if (navbar) {
      navbar.classList.toggle('scrolled', scrollY > 50);
    }

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navItems.forEach(item => {
          item.classList.toggle('active', item.getAttribute('href') === `#${sectionId}`);
        });
      }
    });
  }

  window.addEventListener('scroll', () => {
    if (!scrollRafPending) {
      scrollRafPending = true;
      requestAnimationFrame(handleScrollUpdate);
    }
  }, { passive: true });

  // 4. Enhanced Mobile Menu Drawer & Overlay Controller
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileDrawerClose = document.getElementById('mobile-drawer-close');
  const navLinks = document.getElementById('nav-links');
  const navOverlay = document.getElementById('nav-overlay');

  function openMobileMenu() {
    if (!navLinks) return;
    navLinks.classList.add('active');
    if (navOverlay) navOverlay.classList.add('active');
    document.body.classList.add('menu-open');
    if (mobileToggle) {
      mobileToggle.setAttribute('aria-expanded', 'true');
      const icon = mobileToggle.querySelector('i');
      if (icon) icon.className = 'fa-solid fa-xmark';
    }
  }

  function closeMobileMenu() {
    if (!navLinks) return;
    navLinks.classList.remove('active');
    if (navOverlay) navOverlay.classList.remove('active');
    document.body.classList.remove('menu-open');
    if (mobileToggle) {
      mobileToggle.setAttribute('aria-expanded', 'false');
      const icon = mobileToggle.querySelector('i');
      if (icon) icon.className = 'fa-solid fa-bars-staggered';
    }
  }

  if (mobileToggle) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (navLinks && navLinks.classList.contains('active')) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  if (mobileDrawerClose) {
    mobileDrawerClose.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMobileMenu();
    });
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', () => {
      closeMobileMenu();
    });
  }

  // Close menu when any nav link or CTA button is clicked
  if (navLinks) {
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        closeMobileMenu();
      });
    });

    // Mobile touch swipe to close menu drawer
    let touchStartX = 0;
    let touchEndX = 0;

    navLinks.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    navLinks.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      // If swiping right (towards right edge of screen) by 50px or more, close menu
      if (touchEndX > touchStartX + 50) {
        closeMobileMenu();
      }
    }, { passive: true });
  }

  // Keyboard accessibility: Close drawer on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks && navLinks.classList.contains('active')) {
      closeMobileMenu();
    }
  });

  // 5. ScrollSpy Link Activation (handled by throttled handleScrollUpdate above)

  // 6. Skills Category Filter & Progress Animation
  const tabBtns = document.querySelectorAll('.tab-btn');
  const skillCards = document.querySelectorAll('.skill-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.getAttribute('data-category');

      skillCards.forEach(card => {
        if (category === 'all' || card.getAttribute('data-category') === category) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 7. Stat Counter Animation
  const statNumbers = document.querySelectorAll('.stat-number');
  const aboutSection = document.getElementById('about');

  if (aboutSection && statNumbers.length > 0) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'));
            let current = 0;
            const increment = target / 40;
            const timer = setInterval(() => {
              current += increment;
              if (current >= target) {
                stat.textContent = target + '+';
                clearInterval(timer);
              } else {
                stat.textContent = Math.ceil(current) + '+';
              }
            }, 40);
          });
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    counterObserver.observe(aboutSection);
  }

  // 8. Project Gallery Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const cat = card.getAttribute('data-category') || '';
        if (filter === 'all' || cat.includes(filter)) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 9. Contact Form Integration (EmailJS) & Fake Email Detection
  const contactForm = document.getElementById('contact-form');
  const toast = document.getElementById('toast');
  const emailInput = document.getElementById('user-email');
  const emailValidationMsg = document.getElementById('email-validation-msg');

  const TRUSTED_EMAIL_DOMAINS = new Set([
    'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.in', 'yahoo.in',
    'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 'icloud.com',
    'me.com', 'mac.com', 'proton.me', 'protonmail.com', 'zoho.com',
    'aol.com', 'gmx.com', 'yandex.com', 'adamasuniversity.ac.in'
  ]);

  const DISPOSABLE_AND_FAKE_DOMAINS = new Set([
    'mailinator.com', 'tempmail.com', 'temp-mail.org', 'guerrillamail.com',
    'guerrillamailblock.com', '10minutemail.com', '10minutemail.net',
    'yopmail.com', 'yopmail.fr', 'throwawaymail.com', 'trashmail.com',
    'trashmail.net', 'fakeinbox.com', 'getnada.com', 'maildrop.cc',
    'dispostable.com', 'sharklasers.com', 'mintemail.com', 'mohmal.com',
    'emailondeck.com', 'tempail.com', 'fakemailgenerator.com', 'burnermail.io',
    'mailnesia.com', 'spamgourmet.com', 'mytemp.email', 'tempmailo.com',
    'crazymailing.com', 'inboxbear.com', 'dropmail.me', 'harakirimail.com',
    'moakt.com', 'wegwerfemail.de', 'spam4.me', 'tempinbox.com',
    'fakemail.net', 'mailcatch.com', 'example.com', 'example.org',
    'example.net', 'test.com', 'fake.com', 'invalid.com', 'abc.com',
    'xyz.com', 'email.com', 'domain.com', 'sample.com', 'demo.com',
    'none.com', 'noemail.com', 'noreply.com', 'asdf.com', 'qwerty.com',
    'localhost.com', 'nomail.com', '123.com'
  ]);

  const DOMAIN_TYPO_MAP = {
    'gamil.com': 'gmail.com',
    'gmial.com': 'gmail.com',
    'gnail.com': 'gmail.com',
    'gmaill.com': 'gmail.com',
    'gmail.co': 'gmail.com',
    'gmail.con': 'gmail.com',
    'gmail.cm': 'gmail.com',
    'gmail.om': 'gmail.com',
    'yaho.com': 'yahoo.com',
    'yahooo.com': 'yahoo.com',
    'yahoo.con': 'yahoo.com',
    'yhoo.com': 'yahoo.com',
    'hotmal.com': 'hotmail.com',
    'hotmial.com': 'hotmail.com',
    'hotmail.con': 'hotmail.com',
    'outlok.com': 'outlook.com',
    'outllok.com': 'outlook.com',
    'outlook.con': 'outlook.com',
    'iclod.com': 'icloud.com',
    'icloud.con': 'icloud.com',
    'protonmal.com': 'protonmail.com'
  };

  const FAKE_LOCAL_PARTS = new Set([
    'test', 'testing', 'fake', 'fakemail', 'asdf', 'asdfgh', 'qwerty',
    'qwert', '1234', '12345', '123456', '123456789', 'abcd', 'abc',
    'none', 'null', 'na', 'noemail', 'noreply', 'demo', 'sample',
    'example', 'spam', 'temp', 'tempmail', 'invalid', 'anonymous',
    'anon', 'dummy', 'user', 'admin123', 'xyz', 'xxx'
  ]);

  const domainDnsCache = new Map();
  let emailDebounceTimer = null;
  let emailValidationRequestId = 0;

  function validateEmailSync(rawEmail) {
    const email = (rawEmail || '').trim().toLowerCase();
    if (!email) {
      return { valid: false, empty: true, message: '' };
    }

    const emailRegex = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@([a-z0-9-]+\.)+[a-z]{2,24}$/;
    if (email.length > 254 || !emailRegex.test(email)) {
      return { valid: false, message: 'Invalid email, please enter correct email' };
    }

    const parts = email.split('@');
    if (parts.length !== 2) {
      return { valid: false, message: 'Invalid email, please enter correct email' };
    }

    const [localPart, domain] = parts;
    if (
      localPart.length < 1 ||
      localPart.length > 64 ||
      localPart.startsWith('.') ||
      localPart.endsWith('.') ||
      localPart.includes('..') ||
      domain.includes('..')
    ) {
      return { valid: false, message: 'Invalid email, please enter correct email' };
    }

    const domainLabels = domain.split('.');
    const tld = domainLabels[domainLabels.length - 1];
    const sld = domainLabels[domainLabels.length - 2] || '';

    if (
      !/^[a-z]{2,24}$/.test(tld) ||
      sld.length < 2 ||
      /^\d+$/.test(sld) ||
      /^(.)\1+$/.test(sld) ||
      domainLabels.some(lbl => !lbl || lbl.startsWith('-') || lbl.endsWith('-'))
    ) {
      return { valid: false, message: 'Invalid email, please enter correct email' };
    }

    if (DOMAIN_TYPO_MAP[domain]) {
      return {
        valid: false,
        message: `Invalid email, please enter correct email (did you mean @${DOMAIN_TYPO_MAP[domain]}?)`
      };
    }

    for (const blocked of DISPOSABLE_AND_FAKE_DOMAINS) {
      if (domain === blocked || domain.endsWith('.' + blocked)) {
        return { valid: false, message: 'Invalid email, please enter correct email' };
      }
    }

    const localClean = localPart.split('+')[0].replace(/\./g, '');
    if (
      FAKE_LOCAL_PARTS.has(localClean) ||
      (localClean.length >= 3 && /^(.)\1+$/.test(localClean))
    ) {
      return { valid: false, message: 'Invalid email, please enter correct email' };
    }

    return { valid: true, domain, message: 'Valid mail' };
  }

  async function verifyEmailDomainOnline(domain) {
    if (TRUSTED_EMAIL_DOMAINS.has(domain)) return true;
    if (domainDnsCache.has(domain)) return domainDnsCache.get(domain);

    const checkDnsType = async (type) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);
      try {
        const res = await fetch(
          `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${type}`,
          { signal: controller.signal }
        );
        if (!res.ok) return null;
        return await res.json();
      } catch {
        return null;
      } finally {
        clearTimeout(timeoutId);
      }
    };

    const mxData = await checkDnsType('MX');
    if (!mxData) {
      // Offline or DNS API unreachable: rely on synchronous checks without blocking valid users
      return true;
    }

    if (mxData.Status === 3) {
      domainDnsCache.set(domain, false);
      return false;
    }

    if (Array.isArray(mxData.Answer) && mxData.Answer.length > 0) {
      domainDnsCache.set(domain, true);
      return true;
    }

    const aData = await checkDnsType('A');
    const hasARecord = Boolean(aData && aData.Status === 0 && Array.isArray(aData.Answer) && aData.Answer.length > 0);
    domainDnsCache.set(domain, hasARecord);
    return hasARecord;
  }

  function renderEmailValidationUI(state, text = '') {
    if (!emailInput || !emailValidationMsg) return;

    emailInput.classList.remove('is-valid', 'is-invalid');
    emailValidationMsg.className = 'email-validation-msg';

    if (state === 'clear') {
      emailValidationMsg.innerHTML = '';
      return;
    }

    if (state === 'checking') {
      emailValidationMsg.classList.add('checking');
      emailValidationMsg.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Checking email...</span>';
      return;
    }

    if (state === 'valid') {
      emailInput.classList.add('is-valid');
      emailValidationMsg.classList.add('valid');
      emailValidationMsg.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${text || 'Valid mail'}</span>`;
      return;
    }

    emailInput.classList.add('is-invalid');
    emailValidationMsg.classList.add('invalid');
    emailValidationMsg.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> <span>${text || 'Invalid email, please enter correct email'}</span>`;
  }

  async function validateEmailFull(rawEmail, showChecking = false) {
    const syncResult = validateEmailSync(rawEmail);
    if (syncResult.empty) {
      renderEmailValidationUI('clear');
      return { valid: false, message: 'Invalid email, please enter correct email' };
    }

    if (!syncResult.valid) {
      renderEmailValidationUI('invalid', syncResult.message);
      return syncResult;
    }

    const domain = syncResult.domain;
    if (TRUSTED_EMAIL_DOMAINS.has(domain) || domainDnsCache.has(domain)) {
      const isReachable = domainDnsCache.has(domain) ? domainDnsCache.get(domain) : true;
      if (isReachable) {
        renderEmailValidationUI('valid', 'Valid mail');
        return { valid: true, message: 'Valid mail' };
      }
      renderEmailValidationUI('invalid', 'Invalid email, please enter correct email');
      return { valid: false, message: 'Invalid email, please enter correct email' };
    }

    const reqId = ++emailValidationRequestId;
    if (showChecking) {
      renderEmailValidationUI('checking');
    }

    const domainExists = await verifyEmailDomainOnline(domain);
    if (reqId !== emailValidationRequestId) {
      return { valid: domainExists, stale: true };
    }

    if (domainExists) {
      renderEmailValidationUI('valid', 'Valid mail');
      return { valid: true, message: 'Valid mail' };
    }

    renderEmailValidationUI('invalid', 'Invalid email, please enter correct email');
    return { valid: false, message: 'Invalid email, please enter correct email' };
  }

  if (emailInput) {
    emailInput.addEventListener('input', () => {
      clearTimeout(emailDebounceTimer);
      const val = emailInput.value;
      const syncResult = validateEmailSync(val);

      if (syncResult.empty) {
        renderEmailValidationUI('clear');
        return;
      }

      if (!syncResult.valid) {
        renderEmailValidationUI('invalid', syncResult.message);
        return;
      }

      if (TRUSTED_EMAIL_DOMAINS.has(syncResult.domain) || domainDnsCache.has(syncResult.domain)) {
        validateEmailFull(val, false);
        return;
      }

      emailDebounceTimer = setTimeout(() => {
        validateEmailFull(emailInput.value, true);
      }, 450);
    });

    emailInput.addEventListener('blur', () => {
      clearTimeout(emailDebounceTimer);
      if (emailInput.value.trim()) {
        validateEmailFull(emailInput.value, true);
      }
    });
  }

  // YOUR EMAILJS CREDENTIALS HERE
  const EMAILJS_PUBLIC_KEY = 'AuCIwPGGf9R8YwFJf';
  const EMAILJS_SERVICE_ID = 'service_nshu2ae';
  const EMAILJS_TEMPLATE_ID = 'template_v0ojkif';
  const EMAILJS_AUTOREPLY_TEMPLATE_ID = 'template_mdgf66w';

  if (typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      const nameField = contactForm.querySelector('[name="name"]');
      const messageField = contactForm.querySelector('[name="message"]');
      const userName = (nameField?.value || '').trim();
      const userEmail = (emailInput?.value || '').trim();
      const userMessage = (messageField?.value || '').trim();

      if (!userName) {
        showToast('Please enter your full name.', 'error');
        nameField?.focus();
        return;
      }

      const emailCheck = await validateEmailFull(userEmail, true);
      if (!emailCheck.valid) {
        showToast(emailCheck.message || 'Invalid email, please enter correct email', 'error');
        emailInput?.focus();
        return;
      }

      if (!userMessage) {
        showToast('Please enter your message.', 'error');
        messageField?.focus();
        return;
      }

      const templateParams = {
        name: userName,
        from_name: userName,
        user_name: userName,
        email: userEmail,
        user_email: userEmail,
        to_email: userEmail,
        reply_to: userEmail,
        message: userMessage
      };

      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
      submitBtn.disabled = true;

      if (typeof emailjs !== 'undefined' && EMAILJS_SERVICE_ID !== 'YOUR_SERVICE_ID' && EMAILJS_TEMPLATE_ID !== 'YOUR_TEMPLATE_ID') {
        // Send main notification email
        emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, contactForm, EMAILJS_PUBLIC_KEY)
          .then((res1) => {
            console.log('Main Email Notification Sent:', res1);
            if (EMAILJS_AUTOREPLY_TEMPLATE_ID && EMAILJS_AUTOREPLY_TEMPLATE_ID !== EMAILJS_TEMPLATE_ID) {
              return emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_AUTOREPLY_TEMPLATE_ID, templateParams, EMAILJS_PUBLIC_KEY).catch(err => console.warn('Auto-reply template call note:', err));
            }
          })
          .then((res2) => {
            console.log('Email Send Sequence Complete:', res2);
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            contactForm.reset();
            renderEmailValidationUI('clear');
            showToast('Success! Your message has been sent to Sayan Pattanayak.');
          })
          .catch((error) => {
            console.error('EmailJS Error:', error);
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            const errDetail = error?.text || error?.message || 'Check EmailJS Dashboard connection';
            showToast('EmailJS Error: ' + errDetail, 'error');
            alert('EmailJS Error: ' + errDetail + '\n\nPlease verify that your EmailJS Service (' + EMAILJS_SERVICE_ID + ') is connected in EmailJS Dashboard.');
          });
      } else {
        // Simulation mode until keys are replaced
        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
          contactForm.reset();
          renderEmailValidationUI('clear');
          showToast('Thank you! Your message has been sent to Sayan Pattanayak.');
        }, 1200);
      }
    });
  }

  function showToast(message, type = 'success') {
    const toastMessage = document.getElementById('toast-message');
    const toastIcon = document.getElementById('toast-icon');
    if (toastMessage) toastMessage.textContent = message;

    if (toastIcon) {
      if (type === 'error') {
        toastIcon.className = 'fa-solid fa-circle-exclamation';
        toastIcon.style.color = '#ef4444';
      } else {
        toastIcon.className = 'fa-solid fa-circle-check';
        toastIcon.style.color = '#10b981';
      }
    }

    if (toast) {
      toast.classList.toggle('toast-error', type === 'error');
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 4000);
    }
  }

  // 10. Scroll To Top Button
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
});

// 11. Certificate Verification & Lightbox Modal Controls
window.openCertModal = function (title, issuer, date, certId, skills, imgSrc = '', pdfSrc = '') {
  const modalBackdrop = document.getElementById('cert-modal-backdrop');
  if (!modalBackdrop) return;

  const titleEl = document.getElementById('modal-cert-title');
  const issuerEl = document.getElementById('modal-cert-issuer');
  const dateEl = document.getElementById('modal-cert-date');
  const idEl = document.getElementById('modal-cert-id');
  const skillsEl = document.getElementById('modal-cert-skills');
  const imgWrapper = document.getElementById('modal-cert-img-wrapper');
  const imgEl = document.getElementById('modal-cert-img');
  const pdfBtn = document.getElementById('modal-cert-pdf-btn');

  if (titleEl) titleEl.textContent = title;
  if (issuerEl) issuerEl.textContent = issuer;
  if (dateEl) dateEl.textContent = date;
  if (idEl) idEl.textContent = certId;
  if (skillsEl) skillsEl.textContent = 'Key Focus Areas: ' + skills;

  if (imgSrc && imgWrapper && imgEl) {
    imgEl.src = imgSrc;
    imgWrapper.style.display = 'block';
  } else if (imgWrapper) {
    imgWrapper.style.display = 'none';
  }

  if (pdfSrc && pdfBtn) {
    pdfBtn.href = pdfSrc;
    pdfBtn.style.display = 'inline-flex';
  } else if (pdfBtn) {
    pdfBtn.style.display = 'none';
  }

  modalBackdrop.classList.add('active');
  document.body.style.overflow = 'hidden';
};

window.closeCertModal = function (e) {
  if (e && e.target !== e.currentTarget && !e.target.classList.contains('cert-modal-close') && !e.target.closest('.cert-modal-close')) {
    return;
  }
  const modalBackdrop = document.getElementById('cert-modal-backdrop');
  if (modalBackdrop) {
    modalBackdrop.classList.remove('active');
    document.body.style.overflow = 'auto';
  }
};

window.copyCertId = function () {
  const idEl = document.getElementById('modal-cert-id');
  if (!idEl) return;
  const certId = idEl.textContent;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(certId).then(() => {
      const toastMessage = document.getElementById('toast-message');
      const toast = document.getElementById('toast');
      if (toastMessage) toastMessage.textContent = `Copied Credential ID (${certId}) to clipboard!`;
      if (toast) {
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
      }
    });
  }
};

// 12. Certificate 3D Stack Deck Controller & Fly-out Animation
let currentCertIndex = 0;
let isCertAnimating = false;

window.updateCertDeck = function () {
  const cards = document.querySelectorAll('.cert-card-item');
  const currentIndexEl = document.getElementById('cert-current-index');
  const totalSlidesEl = document.getElementById('cert-total-slides');

  if (cards.length === 0) return;
  const totalCards = cards.length;

  cards.forEach((card, index) => {
    let offset = (index - currentCertIndex + totalCards) % totalCards;

    card.classList.remove('pos-0', 'pos-1', 'pos-2', 'pos-hidden', 'fly-out-next', 'fly-out-prev');

    if (offset === 0) {
      card.classList.add('pos-0');
    } else if (offset === 1) {
      card.classList.add('pos-1');
    } else if (offset === 2) {
      card.classList.add('pos-2');
    } else {
      card.classList.add('pos-hidden');
    }
  });

  if (currentIndexEl) currentIndexEl.textContent = String(currentCertIndex + 1).padStart(2, '0');
  if (totalSlidesEl) totalSlidesEl.textContent = String(totalCards).padStart(2, '0');
};

window.nextCertSlide = function () {
  if (isCertAnimating) return;
  isCertAnimating = true;

  const cards = document.querySelectorAll('.cert-card-item');
  const activeCard = cards[currentCertIndex];

  if (activeCard) {
    activeCard.classList.add('fly-out-next');
  }

  setTimeout(() => {
    currentCertIndex = (currentCertIndex + 1) % cards.length;
    window.updateCertDeck();
    isCertAnimating = false;
  }, 320);
};

window.prevCertSlide = function () {
  if (isCertAnimating) return;
  isCertAnimating = true;

  const cards = document.querySelectorAll('.cert-card-item');
  const activeCard = cards[currentCertIndex];

  if (activeCard) {
    activeCard.classList.add('fly-out-prev');
  }

  setTimeout(() => {
    currentCertIndex = (currentCertIndex - 1 + cards.length) % cards.length;
    window.updateCertDeck();
    isCertAnimating = false;
  }, 320);
};

// Initialize Stack Deck & Touch Gestures
document.addEventListener('DOMContentLoaded', () => {
  window.updateCertDeck();
  initCustomCursor();

  const deck = document.getElementById('cert-stack-deck');
  if (deck) {
    let touchStartX = 0;
    let touchEndX = 0;

    deck.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    deck.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      if (touchEndX < touchStartX - 45) {
        window.nextCertSlide();
      } else if (touchEndX > touchStartX + 45) {
        window.prevCertSlide();
      }
    }, { passive: true });
  }
});

// ==========================================================================
// HIGH-IMPACT CUSTOM ANIMATED CURSOR & INTERACTIVE PARTICLE ENGINE
// ==========================================================================
function initCustomCursor() {
  const cursor = document.getElementById('custom-cursor');
  const trailCanvas = document.getElementById('cursor-particles-canvas');

  if (!cursor || !trailCanvas) return;

  // Check if touch device
  const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (isTouchDevice) return;

  document.body.classList.add('custom-cursor-enabled');

  let mouseX = -100;
  let mouseY = -100;
  let isCursorActive = false;
  let isHoverActive = false;
  let trailAnimRunning = false;
  let lastCheckedTarget = null;

  // Particle Canvas Setup
  const ctx = trailCanvas.getContext('2d');
  let canvasWidth = trailCanvas.width = window.innerWidth;
  let canvasHeight = trailCanvas.height = window.innerHeight;
  let cursorResizeTimer;

  window.addEventListener('resize', () => {
    clearTimeout(cursorResizeTimer);
    cursorResizeTimer = setTimeout(() => {
      canvasWidth = trailCanvas.width = window.innerWidth;
      canvasHeight = trailCanvas.height = window.innerHeight;
    }, 150);
  });

  const particles = [];
  const palette = [
    { r: 79, g: 70, b: 229 },   // Indigo
    { r: 6, g: 182, b: 212 },   // Cyan
    { r: 236, g: 72, b: 153 },  // Electric Pink
    { r: 37, g: 99, b: 235 }    // Royal Blue
  ];

  function startTrailLoop() {
    if (!trailAnimRunning) {
      trailAnimRunning = true;
      requestAnimationFrame(animLoop);
    }
  }

  function spawnParticles(x, y, count = 2, isBurst = false) {
    if (particles.length > 24 && !isBurst) return;
    for (let i = 0; i < count; i++) {
      const color = palette[Math.floor(Math.random() * palette.length)];
      const angle = Math.random() * Math.PI * 2;
      const speed = isBurst ? Math.random() * 4.5 + 1.8 : Math.random() * 1.4 + 0.3;

      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: isBurst ? Math.random() * 3.8 + 2 : Math.random() * 2.5 + 1,
        life: 1,
        decay: isBurst ? Math.random() * 0.02 + 0.015 : Math.random() * 0.035 + 0.02,
        color: color
      });
    }
    startTrailLoop();
  }

  function renderTrail() {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    if (particles.length === 0) {
      trailAnimRunning = false;
      return;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color.r}, ${p.color.g}, ${p.color.b}, ${p.life * 0.85})`;
      ctx.fill();
    }
  }

  // Mouse Motion Loop (Zero-Delay Instant Hardware Sync)
  let lastX = -100, lastY = -100;

  function updateCursorPos(x, y) {
    cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    updateCursorPos(mouseX, mouseY);

    if (!isCursorActive) {
      isCursorActive = true;
      document.body.classList.add('custom-cursor-active');
    }

    // Spawn movement sparkles if moved enough distance
    const dx = mouseX - lastX;
    const dy = mouseY - lastY;
    if (dx * dx + dy * dy > 484) {
      spawnParticles(mouseX, mouseY, 1);
      lastX = mouseX;
      lastY = mouseY;
    }
  }, { passive: true });

  // Fade out on window leave
  document.addEventListener('mouseleave', () => {
    isCursorActive = false;
    isHoverActive = false;
    lastCheckedTarget = null;
    document.body.classList.remove('custom-cursor-active');
    cursor.classList.remove('hover-active');
  });
  document.addEventListener('mouseenter', () => {
    isCursorActive = true;
    document.body.classList.add('custom-cursor-active');
  });

  // Click shockwave & active state
  window.addEventListener('mousedown', (e) => {
    cursor.classList.add('click-active');
    spawnParticles(e.clientX, e.clientY, 10, true);
  }, { passive: true });

  window.addEventListener('mouseup', () => {
    setTimeout(() => {
      cursor.classList.remove('click-active');
    }, 100);
  }, { passive: true });

  // Interactive Elements Hover Delegation (cached to minimize DOM queries)
  const interactiveSelectors = [
    'a', 'button', '.btn', '.project-card', '.cert-preview-box',
    '.skill-card', '.social-link', '.brand-logo', '.cert-card-item',
    '.nav-link', 'input', 'textarea', '.timeline-content', '[data-cursor]',
    '.hardware-photo-frame', '.hardware-collage-tile', '.edu-icon-photo'
  ].join(', ');

  document.addEventListener('mouseover', (e) => {
    if (e.target === lastCheckedTarget) return;
    lastCheckedTarget = e.target;
    const shouldHover = Boolean(e.target.closest(interactiveSelectors));
    if (shouldHover !== isHoverActive) {
      isHoverActive = shouldHover;
      cursor.classList.toggle('hover-active', shouldHover);
    }
  }, { passive: true });

  // On-demand Trail Particle Animation Loop (stops automatically when idle)
  function animLoop() {
    renderTrail();
    if (trailAnimRunning) {
      requestAnimationFrame(animLoop);
    }
  }
}

// ==========================================================================
// CV / RESUME TEMPLATE & MODAL INTERACTION FUNCTIONS
// ==========================================================================

function switchCvTab(tabId) {
  const tabs = ['web-template', 'pdf-pages', 'pdf-embed'];
  tabs.forEach(id => {
    const content = document.getElementById(`cv-tab-${id}`);
    const btn = document.getElementById(`tab-btn-${id}`);
    if (content) content.classList.remove('active');
    if (btn) btn.classList.remove('active');
  });

  const activeContent = document.getElementById(`cv-tab-${tabId}`);
  const activeBtn = document.getElementById(`tab-btn-${tabId}`);
  if (activeContent) activeContent.classList.add('active');
  if (activeBtn) activeBtn.classList.add('active');
}

function openCvModal() {
  const modal = document.getElementById('cv-modal-backdrop');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeCvModal(e) {
  if (e && e.target && e.target.id !== 'cv-modal-backdrop' && !e.target.classList.contains('cert-modal-close') && !e.target.closest('.cert-modal-close')) {
    return;
  }
  const modal = document.getElementById('cv-modal-backdrop');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function switchModalCvView(mode) {
  const embedView = document.getElementById('cv-modal-embed-view');
  const imagesView = document.getElementById('cv-modal-images-view');
  const embedBtn = document.getElementById('modal-tab-embed');
  const imagesBtn = document.getElementById('modal-tab-images');

  if (mode === 'embed') {
    if (embedView) embedView.style.display = 'block';
    if (imagesView) imagesView.style.display = 'none';
    if (embedBtn) embedBtn.classList.add('active');
    if (imagesBtn) imagesBtn.classList.remove('active');
  } else {
    if (embedView) embedView.style.display = 'none';
    if (imagesView) imagesView.style.display = 'block';
    if (embedBtn) embedBtn.classList.remove('active');
    if (imagesBtn) imagesBtn.classList.add('active');
  }
}

function openCvPageLightbox(imgSrc) {
  if (typeof openCertModal === 'function') {
    openCertModal('Curriculum Vitae (cv.pdf)', 'Sayan Pattanayak', '2026', 'CV-SAYAN-2026', 'Computer Science Engineering, Robotics, AI, IoT, Embedded Systems', imgSrc, 'cv.pdf');
  }
}

function printCv() {
  switchCvTab('web-template');
  setTimeout(() => {
    window.print();
  }, 100);
}

// ==========================================================================
// HARDWARE PHOTO GALLERY LIGHTBOX MODAL CONTROLS
// ==========================================================================

window.openPhotoModal = function (imgSrc, title, desc = '', location = '', date = '') {
  const modalBackdrop = document.getElementById('photo-modal-backdrop');
  if (!modalBackdrop) return;

  const imgEl = document.getElementById('photo-modal-img');
  const titleEl = document.getElementById('photo-modal-title');
  const metaEl = document.getElementById('photo-modal-meta');
  const descEl = document.getElementById('photo-modal-desc');
  const openLink = document.getElementById('photo-modal-open-link');

  if (imgEl) {
    imgEl.src = imgSrc;
    imgEl.alt = title || 'Hardware Project Photo';
  }
  if (titleEl) titleEl.textContent = title || 'Hardware Project Photo';

  const metaParts = [location, date].filter(Boolean);
  if (metaEl) metaEl.textContent = metaParts.length ? metaParts.join(' • ') : 'Hardware Showcase';

  if (descEl) {
    descEl.textContent = desc;
    descEl.style.display = desc ? 'block' : 'none';
  }
  if (openLink) openLink.href = imgSrc;

  modalBackdrop.classList.add('active');
  document.body.style.overflow = 'hidden';
};

window.closePhotoModal = function (e) {
  if (e && e.target !== e.currentTarget && !e.target.classList.contains('cert-modal-close') && !e.target.closest('.cert-modal-close')) {
    return;
  }
  const modalBackdrop = document.getElementById('photo-modal-backdrop');
  if (modalBackdrop) {
    modalBackdrop.classList.remove('active');
    document.body.style.overflow = '';
  }
};

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const photoModal = document.getElementById('photo-modal-backdrop');
    if (photoModal && photoModal.classList.contains('active')) {
      window.closePhotoModal();
    }
  }
});

// ==========================================================================
// HARDWARE PHOTO GALLERY 3D STACK DECK SLIDER CONTROLLER
// ==========================================================================
let currentHwIndex = 0;
let isHwAnimating = false;

window.updateHardwareDeck = function () {
  const cards = document.querySelectorAll('.hardware-slide-item');
  const currentIndexEl = document.getElementById('hw-current-index');
  const totalSlidesEl = document.getElementById('hw-total-slides');

  if (cards.length === 0) return;
  const totalCards = cards.length;
  currentHwIndex = ((currentHwIndex % totalCards) + totalCards) % totalCards;

  cards.forEach((card, index) => {
    const offset = (index - currentHwIndex + totalCards) % totalCards;

    card.classList.remove('pos-0', 'pos-1', 'pos-2', 'pos-hidden', 'fly-out-next', 'fly-out-prev');

    if (offset === 0) {
      card.classList.add('pos-0');
      card.setAttribute('aria-hidden', 'false');
    } else if (offset === 1) {
      card.classList.add('pos-1');
      card.setAttribute('aria-hidden', 'true');
    } else if (offset === 2) {
      card.classList.add('pos-2');
      card.setAttribute('aria-hidden', 'true');
    } else {
      card.classList.add('pos-hidden');
      card.setAttribute('aria-hidden', 'true');
    }
  });

  if (currentIndexEl) currentIndexEl.textContent = String(currentHwIndex + 1).padStart(2, '0');
  if (totalSlidesEl) totalSlidesEl.textContent = String(totalCards).padStart(2, '0');
};

window.nextHardwareSlide = function () {
  if (isHwAnimating) return;
  const cards = document.querySelectorAll('.hardware-slide-item');
  if (cards.length === 0) return;

  isHwAnimating = true;
  const activeCard = cards[currentHwIndex];
  if (activeCard) {
    activeCard.classList.add('fly-out-next');
  }

  setTimeout(() => {
    currentHwIndex = (currentHwIndex + 1) % cards.length;
    window.updateHardwareDeck();
    isHwAnimating = false;
  }, 320);
};

window.prevHardwareSlide = function () {
  if (isHwAnimating) return;
  const cards = document.querySelectorAll('.hardware-slide-item');
  if (cards.length === 0) return;

  isHwAnimating = true;
  const activeCard = cards[currentHwIndex];
  if (activeCard) {
    activeCard.classList.add('fly-out-prev');
  }

  setTimeout(() => {
    currentHwIndex = (currentHwIndex - 1 + cards.length) % cards.length;
    window.updateHardwareDeck();
    isHwAnimating = false;
  }, 320);
};

document.addEventListener('DOMContentLoaded', () => {
  window.updateHardwareDeck();

  const deck = document.getElementById('hardware-stack-deck');
  if (deck) {
    let touchStartX = 0;
    let touchEndX = 0;

    deck.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    deck.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      if (touchEndX < touchStartX - 45) {
        window.nextHardwareSlide();
      } else if (touchEndX > touchStartX + 45) {
        window.prevHardwareSlide();
      }
    }, { passive: true });
  }
});

// ==========================================================================
// LIVE GITHUB CONTRIBUTIONS CALENDAR (Synced with github.com/sayan3239)
// ==========================================================================
(function initGitHubContributions() {
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const CACHE_KEY_PREFIX = 'gh_contrib_cache_';
  const AUTO_SYNC_INTERVAL_MS = 5 * 60 * 1000;

  function parseUtcDate(dateStr) {
    return new Date(`${dateStr}T00:00:00Z`);
  }

  function formatTooltipDate(dateStr) {
    const d = parseUtcDate(dateStr);
    return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
  }

  function buildWeeks(contributions) {
    if (!Array.isArray(contributions) || contributions.length === 0) return [];

    const sorted = [...contributions].sort((a, b) => a.date.localeCompare(b.date));
    const firstDow = parseUtcDate(sorted[0].date).getUTCDay();
    const weeks = [];
    let currentWeek = new Array(firstDow).fill(null);

    sorted.forEach((item) => {
      currentWeek.push(item);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    });

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      weeks.push(currentWeek);
    }

    return weeks;
  }

  function getMonthLabels(weeks) {
    const labels = [];
    const weekHasFirstOfMonth = weeks.map((week) => {
      for (const day of week) {
        if (day && parseUtcDate(day.date).getUTCDate() === 1) {
          return parseUtcDate(day.date).getUTCMonth();
        }
      }
      return -1;
    });

    weeks.forEach((week, colIndex) => {
      const firstMonth = weekHasFirstOfMonth[colIndex];
      if (firstMonth !== -1) {
        labels.push({ colIndex, label: MONTHS[firstMonth] });
        return;
      }

      if (colIndex === 0) {
        const firstDay = week.find(Boolean);
        const nextStartsNewMonth = weeks.length > 1 && weekHasFirstOfMonth[1] !== -1;
        if (firstDay && !nextStartsNewMonth) {
          labels.push({ colIndex: 0, label: MONTHS[parseUtcDate(firstDay.date).getUTCMonth()] });
        }
      }
    });

    return labels;
  }

  function renderCalendar(container, totalEl, data) {
    const contributions = Array.isArray(data?.contributions) ? data.contributions : [];
    const totalCount =
      typeof data?.total?.lastYear === 'number'
        ? data.total.lastYear
        : contributions.reduce((sum, item) => sum + (Number(item.count) || 0), 0);

    if (totalEl) {
      totalEl.textContent = totalCount.toLocaleString();
    }

    const weeks = buildWeeks(contributions);
    if (weeks.length === 0) {
      container.innerHTML = '<div class="gh-loading-state">No contribution data found for this profile.</div>';
      return;
    }

    const layout = document.createElement('div');
    layout.className = 'gh-calendar-layout';

    // Month labels row
    const monthsRow = document.createElement('div');
    monthsRow.className = 'gh-months-row';
    monthsRow.style.gridTemplateColumns = `repeat(${weeks.length}, var(--gh-cell-size))`;

    getMonthLabels(weeks).forEach(({ colIndex, label }) => {
      const span = document.createElement('span');
      span.className = 'gh-month-label';
      span.style.gridColumn = String(colIndex + 1);
      span.textContent = label;
      monthsRow.appendChild(span);
    });

    // Weekday labels column (Sun..Sat, showing Mon, Wed, Fri like GitHub)
    const daysCol = document.createElement('div');
    daysCol.className = 'gh-days-col';
    ['', 'Mon', '', 'Wed', '', 'Fri', ''].forEach((dayName) => {
      const span = document.createElement('span');
      span.className = 'gh-day-label';
      span.textContent = dayName;
      daysCol.appendChild(span);
    });

    // 53-week grid
    const weeksGrid = document.createElement('div');
    weeksGrid.className = 'gh-weeks-grid';

    weeks.forEach((week) => {
      const weekCol = document.createElement('div');
      weekCol.className = 'gh-week-col';

      week.forEach((day) => {
        const cell = document.createElement('span');
        if (!day) {
          cell.className = 'gh-cell-empty';
          cell.setAttribute('aria-hidden', 'true');
        } else {
          const count = Number(day.count) || 0;
          const level = Math.min(4, Math.max(0, Number(day.level) || 0));
          const label = count === 0
            ? `No contributions on ${formatTooltipDate(day.date)}`
            : `${count} contribution${count === 1 ? '' : 's'} on ${formatTooltipDate(day.date)}`;

          cell.className = 'gh-cell';
          cell.dataset.date = day.date;
          cell.dataset.count = String(count);
          cell.dataset.level = String(level);
          cell.dataset.tooltip = label;
          cell.setAttribute('tabindex', '0');
          cell.setAttribute('aria-label', label);
        }
        weekCol.appendChild(cell);
      });

      weeksGrid.appendChild(weekCol);
    });

    layout.appendChild(monthsRow);
    layout.appendChild(daysCol);
    layout.appendChild(weeksGrid);

    container.innerHTML = '';
    container.appendChild(layout);

    // Scroll to the latest week on narrow mobile screens
    const scrollBox = document.getElementById('gh-contrib-scroll');
    if (scrollBox && scrollBox.scrollWidth > scrollBox.clientWidth) {
      scrollBox.scrollLeft = scrollBox.scrollWidth;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const wrapper = document.getElementById('github-contributions');
    const graphEl = document.getElementById('gh-contrib-graph');
    const totalEl = document.getElementById('gh-contrib-total');
    const refreshBtn = document.getElementById('gh-refresh-btn');
    const tooltipEl = document.getElementById('gh-tooltip');

    if (!wrapper || !graphEl) return;

    const username = (wrapper.dataset.username || 'sayan3239').trim();
    const cacheKey = `${CACHE_KEY_PREFIX}${username}`;
    const apiUrl = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`;

    async function syncContributions(showSpinner = false) {
      if (refreshBtn) refreshBtn.classList.add('spinning');
      if (showSpinner) {
        graphEl.innerHTML = `
          <div class="gh-loading-state">
            <i class="fa-solid fa-circle-notch fa-spin"></i>
            <span>Syncing live contributions from GitHub (@${username})...</span>
          </div>`;
      }

      try {
        const res = await fetch(apiUrl, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!data || !Array.isArray(data.contributions)) {
          throw new Error('Invalid contribution payload');
        }

        try {
          localStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), data }));
        } catch (_) {
          // Ignore storage quota errors
        }

        renderCalendar(graphEl, totalEl, data);
      } catch (err) {
        let usedCache = false;
        try {
          const cachedRaw = localStorage.getItem(cacheKey);
          if (cachedRaw) {
            const parsed = JSON.parse(cachedRaw);
            if (parsed?.data?.contributions) {
              renderCalendar(graphEl, totalEl, parsed.data);
              usedCache = true;
            }
          }
        } catch (_) {
          // Ignore malformed cache
        }

        if (!usedCache) {
          graphEl.innerHTML = `
            <div class="gh-loading-state">
              <i class="fa-brands fa-github"></i>
              <span>Unable to load live GitHub graph right now. <a href="https://github.com/${encodeURIComponent(username)}" target="_blank" rel="noopener noreferrer" style="color: #58a6ff; text-decoration: underline;">View @${username} on GitHub</a></span>
            </div>`;
        }
      } finally {
        if (refreshBtn) refreshBtn.classList.remove('spinning');
      }
    }

    function showTooltip(cell) {
      if (!tooltipEl || !cell?.dataset?.tooltip) return;
      const wrapperRect = wrapper.getBoundingClientRect();
      const cellRect = cell.getBoundingClientRect();
      const centerX = cellRect.left - wrapperRect.left + cellRect.width / 2;
      const topY = cellRect.top - wrapperRect.top - 8;

      tooltipEl.textContent = cell.dataset.tooltip;
      tooltipEl.style.top = `${topY}px`;
      tooltipEl.style.left = `${Math.max(85, Math.min(wrapperRect.width - 85, centerX))}px`;
      tooltipEl.classList.add('visible');
      tooltipEl.setAttribute('aria-hidden', 'false');
    }

    function hideTooltip() {
      if (!tooltipEl) return;
      tooltipEl.classList.remove('visible');
      tooltipEl.setAttribute('aria-hidden', 'true');
    }

    graphEl.addEventListener('mouseover', (e) => {
      const cell = e.target.closest('.gh-cell[data-date]');
      if (cell) showTooltip(cell);
    });

    graphEl.addEventListener('mouseout', (e) => {
      if (e.target.closest('.gh-cell[data-date]')) hideTooltip();
    });

    graphEl.addEventListener('focusin', (e) => {
      const cell = e.target.closest('.gh-cell[data-date]');
      if (cell) showTooltip(cell);
    });

    graphEl.addEventListener('focusout', (e) => {
      if (e.target.closest('.gh-cell[data-date]')) hideTooltip();
    });

    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => syncContributions(false));
    }

    // Initial live sync + periodic background sync so the page stays matched with GitHub
    syncContributions(true);
    setInterval(() => syncContributions(false), AUTO_SYNC_INTERVAL_MS);
  });
})();

// ==========================================================================
// LIVE WEBSITE VISITOR & UNIQUE USER COUNTER (Proper Session & Bot-Safe)
// ==========================================================================
(function initPortfolioVisitorCounter() {
  const NAMESPACE = 'sayan-pattanayak-portfolio-2026';
  const UNIQUE_FLAG_KEY = 'sayan_portfolio_unique_user_v1';
  const SESSION_FLAG_KEY = 'sayan_portfolio_session_counted_v1';
  const CACHE_KEY = 'sayan_portfolio_counter_cache_v1';
  const API_BASE = 'https://abacus.jasoncameron.dev';
  const REQUEST_TIMEOUT_MS = 5000;

  function isBotVisitor() {
    if (navigator.webdriver) return true;
    const ua = navigator.userAgent || '';
    return /bot|crawler|spider|crawling|headless|lighthouse|pagespeed|gtmetrix|pingdom|whatsapp|facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|applebot|bingpreview/i.test(
      ua
    );
  }

  function animateNumber(el, target) {
    if (!el || typeof target !== 'number' || Number.isNaN(target)) return;
    const duration = 500;
    const start = 0;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (target - start) * eased);
      el.textContent = current.toLocaleString();
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString();
      }
    }

    requestAnimationFrame(step);
  }

  function updateDisplay(visits, users) {
    const safeUsers = Math.max(0, Number(users) || 0);
    const safeVisits = Math.max(safeUsers, Number(visits) || 0);

    const visitEls = [
      document.getElementById('visitor-visits-hero'),
      document.getElementById('visitor-visits-footer')
    ];
    const userEls = [
      document.getElementById('visitor-users-hero'),
      document.getElementById('visitor-users-footer')
    ];

    visitEls.forEach((el) => animateNumber(el, safeVisits));
    userEls.forEach((el) => animateNumber(el, safeUsers));
  }

  async function fetchViaFetch(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(url, { cache: 'no-store', signal: controller.signal });
      if (res.status === 404) {
        const err = new Error('Not found');
        err.status = 404;
        throw err;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (typeof data?.value !== 'number') throw new Error('Invalid payload');
      return data.value;
    } finally {
      clearTimeout(timer);
    }
  }

  function fetchViaJsonp(url) {
    return new Promise((resolve, reject) => {
      const cbName = `__abacusCb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const script = document.createElement('script');
      let settled = false;

      const cleanup = () => {
        if (script.parentNode) script.parentNode.removeChild(script);
        try {
          delete window[cbName];
        } catch (_) {
          window[cbName] = undefined;
        }
      };

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('JSONP timeout'));
      }, REQUEST_TIMEOUT_MS);

      window[cbName] = (data) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        if (typeof data?.value === 'number') {
          resolve(data.value);
        } else {
          reject(new Error('Invalid JSONP payload'));
        }
      };

      script.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        reject(new Error('JSONP script error'));
      };

      script.async = true;
      script.src = `${url}?callback=${encodeURIComponent(cbName)}`;
      document.head.appendChild(script);
    });
  }

  async function fetchCounter(action, key) {
    const url = `${API_BASE}/${action}/${NAMESPACE}/${key}`;
    try {
      return await fetchViaFetch(url);
    } catch (err) {
      if (err?.status === 404 && action === 'get') {
        return fetchCounter('hit', key);
      }
      // Fallback to JSONP (handles file:// origin or strict CORS environments)
      try {
        return await fetchViaJsonp(url);
      } catch (jsonpErr) {
        if (action === 'get') {
          return fetchViaJsonp(`${API_BASE}/hit/${NAMESPACE}/${key}`);
        }
        throw jsonpErr;
      }
    }
  }

  async function runCounter() {
    const hasDisplay =
      document.getElementById('visitor-visits-hero') ||
      document.getElementById('visitor-visits-footer');
    if (!hasDisplay) return;

    const bot = isBotVisitor();
    let isNewSession = false;
    let isNewUser = false;

    if (!bot) {
      try {
        isNewSession = !sessionStorage.getItem(SESSION_FLAG_KEY);
      } catch (_) {
        isNewSession = true;
      }
      try {
        isNewUser = !localStorage.getItem(UNIQUE_FLAG_KEY);
      } catch (_) {
        isNewUser = true;
      }
    }

    let cached = null;
    try {
      cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    } catch (_) {
      cached = null;
    }

    const [visitsRes, usersRes] = await Promise.allSettled([
      fetchCounter(isNewSession ? 'hit' : 'get', 'visits'),
      fetchCounter(isNewUser ? 'hit' : 'get', 'users')
    ]);

    let visits =
      visitsRes.status === 'fulfilled'
        ? visitsRes.value
        : typeof cached?.visits === 'number'
          ? cached.visits + (isNewSession ? 1 : 0)
          : 1;

    let users =
      usersRes.status === 'fulfilled'
        ? usersRes.value
        : typeof cached?.users === 'number'
          ? cached.users + (isNewUser ? 1 : 0)
          : 1;

    if (visits < users) visits = users;

    try {
      if (isNewSession) sessionStorage.setItem(SESSION_FLAG_KEY, '1');
      if (isNewUser) localStorage.setItem(UNIQUE_FLAG_KEY, '1');
      localStorage.setItem(CACHE_KEY, JSON.stringify({ visits, users }));
    } catch (_) {
      // Ignore storage errors
    }

    updateDisplay(visits, users);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.visibilityState === 'prerender') {
      document.addEventListener('prerenderingchange', runCounter, { once: true });
    } else {
      runCounter();
    }
  });
})();

// ==========================================================================
// AUTO-UPDATING B.TECH ACADEMIC YEAR & TIMELINE (Advances every July)
// ==========================================================================
(function initAutoAcademicProgress() {
  const START_YEAR = 2025;
  const GRAD_YEAR = 2029;
  const ORDINALS = {
    1: '1st Year',
    2: '2nd Year',
    3: '3rd Year',
    4: '4th Year'
  };

  function updateAcademicLabels() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0 = Jan, 6 = July

    const displayEndYear = Math.min(GRAD_YEAR, Math.max(2026, currentYear));
    const studyYearNum = Math.max(1, (currentYear - START_YEAR) + (currentMonth >= 6 ? 1 : 0));

    const yearLabel = studyYearNum <= 4 ? ORDINALS[studyYearNum] : 'Graduated';
    const badgeLabel = studyYearNum <= 4 ? `${yearLabel} Student` : 'B.Tech Graduate';

    const eduYearEl = document.getElementById('btech-edu-year');
    const badgeTextEl = document.getElementById('btech-year-badge-text');
    const cvYearEl = document.getElementById('cv-btech-year');

    if (eduYearEl) {
      eduYearEl.textContent = `${START_YEAR} – ${displayEndYear} (${yearLabel})`;
    }
    if (badgeTextEl) {
      badgeTextEl.textContent = badgeLabel;
    }
    if (cvYearEl) {
      cvYearEl.textContent = `${START_YEAR} - ${GRAD_YEAR} (${yearLabel})`;
    }
  }

  document.addEventListener('DOMContentLoaded', updateAcademicLabels);
})();

/* ==========================================================================
   Fullscreen Custom Cinematic Intro Controller (Canvas + Synth Audio)
   ========================================================================== */
(function () {
  const overlay = document.getElementById('intro-overlay');
  const canvas = document.getElementById('intro-canvas');
  const skipBtn = document.getElementById('intro-skip-btn');
  const soundBtn = document.getElementById('intro-sound-btn');
  const soundIcon = document.getElementById('intro-sound-icon');
  const soundLabel = document.getElementById('intro-sound-label');
  const progressBar = document.getElementById('intro-progress-bar');

  if (!overlay) {
    document.body.classList.remove('intro-active');
    return;
  }

  const DURATION_MS = 5200;
  const startTime = performance.now();
  let dismissed = false;
  let rafId = null;
  let soundPlayed = false;
  let soundMuted = false;
  let awaitingGesture = false;
  let introAudioCtx = null;

  function updateSoundUI(isMuted, needsTapHint) {
    if (soundIcon) {
      soundIcon.className = isMuted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
    }
    if (soundLabel) {
      soundLabel.textContent = needsTapHint ? 'Tap for Sound' : (isMuted ? 'Sound Off' : 'Sound On');
    }
    if (soundBtn) {
      soundBtn.classList.toggle('needs-interaction', Boolean(needsTapHint));
      soundBtn.setAttribute('aria-label', isMuted ? 'Play intro sound' : 'Mute intro sound');
    }
  }

  function playCinematicIntroSound() {
    if (soundPlayed || soundMuted || dismissed) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;

    try {
      if (!introAudioCtx) {
        introAudioCtx = new Ctx();
      }
      if (introAudioCtx.state === 'suspended') {
        introAudioCtx.resume().catch(() => {});
      }
      if (introAudioCtx.state !== 'running') {
        awaitingGesture = true;
        updateSoundUI(true, true);
        return;
      }

      soundPlayed = true;
      awaitingGesture = false;
      updateSoundUI(false, false);

      const ctx = introAudioCtx;
      const now = ctx.currentTime;

      // Master gain with smooth fade-out
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.22, now + 0.35);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
      master.connect(ctx.destination);

      // 1. Deep warm sub-bass swell
      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(55, now);
      sub.frequency.exponentialRampToValueAtTime(110, now + 1.6);
      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.55, now);
      sub.connect(subGain);
      subGain.connect(master);
      sub.start(now);
      sub.stop(now + 3.5);

      // 2. Futuristic crystalline chord shimmer (A minor 9th airy pad)
      [220, 329.63, 440, 493.88, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq * 0.992, now + idx * 0.08);
        osc.frequency.exponentialRampToValueAtTime(freq, now + idx * 0.08 + 0.5);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.exponentialRampToValueAtTime(2600, now + 1.2);
        filter.frequency.exponentialRampToValueAtTime(900, now + 3.2);

        g.gain.setValueAtTime(0.0001, now + idx * 0.08);
        g.gain.linearRampToValueAtTime(0.16 / (idx * 0.2 + 1), now + idx * 0.08 + 0.45);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

        osc.connect(filter);
        filter.connect(g);
        g.connect(master);
        osc.start(now + idx * 0.08);
        osc.stop(now + 3.4);
      });
    } catch (_) {}
  }

  // ---- Canvas: Flowing Energy Waves & Floating Starlight Particles ----
  let ctx2d = null;
  let w = 0;
  let h = 0;
  let particles = [];

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx2d = canvas.getContext('2d');
    if (ctx2d) {
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const count = Math.min(95, Math.max(42, Math.floor((w * h) / 14500)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.7 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.18 - Math.random() * 0.42,
      alpha: 0.25 + Math.random() * 0.65,
      hue: Math.random() > 0.3 ? 'rgba(103, 232, 249,' : 'rgba(165, 180, 252,',
      twinkle: Math.random() * Math.PI * 2
    }));
  }

  function drawSideWave(t, baseX, amp, dir, strokeColor, beadColor) {
    if (!ctx2d) return;
    const steps = 64;
    ctx2d.beginPath();
    for (let i = 0; i <= steps; i++) {
      const py = (i / steps) * h;
      const offset = Math.sin((py / h) * Math.PI * 3.1 + t * 1.45 * dir) * amp
        + Math.cos((py / h) * Math.PI * 1.7 - t * 0.9) * (amp * 0.42);
      const px = baseX + offset * dir;
      if (i === 0) ctx2d.moveTo(px, py);
      else ctx2d.lineTo(px, py);
    }
    ctx2d.strokeStyle = strokeColor;
    ctx2d.lineWidth = 1.6;
    ctx2d.shadowColor = beadColor;
    ctx2d.shadowBlur = 14;
    ctx2d.stroke();
    ctx2d.shadowBlur = 0;

    // Traveling glowing light bead along wave
    const beadProg = (t * 0.28 + (dir > 0 ? 0.15 : 0.65)) % 1;
    const by = beadProg * h;
    const bx = baseX + (Math.sin((by / h) * Math.PI * 3.1 + t * 1.45 * dir) * amp
      + Math.cos((by / h) * Math.PI * 1.7 - t * 0.9) * (amp * 0.42)) * dir;

    const grad = ctx2d.createRadialGradient(bx, by, 0, bx, by, 14);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, beadColor);
    grad.addColorStop(1, 'transparent');
    ctx2d.fillStyle = grad;
    ctx2d.beginPath();
    ctx2d.arc(bx, by, 14, 0, Math.PI * 2);
    ctx2d.fill();
  }

  function renderFrame(now) {
    if (dismissed) return;
    const elapsed = now - startTime;
    const t = elapsed / 1000;

    if (progressBar) {
      const pct = Math.min(100, (elapsed / DURATION_MS) * 100);
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (ctx2d && w > 0 && h > 0) {
      ctx2d.clearRect(0, 0, w, h);

      // Symmetrical undulating energy waves on left & right sides
      const waveSpan = Math.min(w * 0.18, 190);
      const amp = Math.min(48, Math.max(22, w * 0.036));
      drawSideWave(t, waveSpan, amp, 1, 'rgba(34, 211, 238, 0.34)', 'rgba(34, 211, 238, 0.9)');
      drawSideWave(t * 0.85 + 1.4, waveSpan * 0.72, amp * 0.8, 1, 'rgba(129, 140, 248, 0.22)', 'rgba(165, 180, 252, 0.75)');
      drawSideWave(t, w - waveSpan, amp, -1, 'rgba(34, 211, 238, 0.34)', 'rgba(34, 211, 238, 0.9)');
      drawSideWave(t * 0.85 + 1.4, w - waveSpan * 0.72, amp * 0.8, -1, 'rgba(129, 140, 248, 0.22)', 'rgba(165, 180, 252, 0.75)');

      // Drifting glowing particles / dust
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.twinkle += 0.04;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        const a = p.alpha * (0.65 + 0.35 * Math.sin(p.twinkle));
        ctx2d.fillStyle = `${p.hue}${a.toFixed(2)})`;
        ctx2d.beginPath();
        ctx2d.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx2d.fill();
      }
    }

    if (elapsed >= DURATION_MS) {
      dismissIntro();
      return;
    }

    rafId = requestAnimationFrame(renderFrame);
  }

  function removeUnlockListeners() {
    document.removeEventListener('pointerdown', handleGestureUnlock, true);
    document.removeEventListener('touchstart', handleGestureUnlock, true);
    document.removeEventListener('keydown', handleGestureUnlock, true);
  }

  function handleGestureUnlock(e) {
    if (dismissed || soundMuted || !awaitingGesture) {
      removeUnlockListeners();
      return;
    }
    if (e.type === 'keydown' && e.key === 'Escape') return;
    if (skipBtn && skipBtn.contains(e.target)) return;
    if (soundBtn && soundBtn.contains(e.target)) return;
    removeUnlockListeners();
    playCinematicIntroSound();
  }

  function dismissIntro() {
    if (dismissed) return;
    dismissed = true;
    removeUnlockListeners();
    window.removeEventListener('resize', resizeCanvas);

    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (progressBar) {
      progressBar.style.width = '100%';
    }

    overlay.classList.add('is-hidden');
    document.body.classList.remove('intro-active');

    setTimeout(() => {
      overlay.style.display = 'none';
      if (introAudioCtx) {
        introAudioCtx.close().catch(() => {});
        introAudioCtx = null;
      }
    }, 900);
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', dismissIntro);
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      if (awaitingGesture || soundMuted) {
        soundMuted = false;
        removeUnlockListeners();
        playCinematicIntroSound();
        if (soundPlayed) {
          updateSoundUI(false, false);
        }
      } else {
        soundMuted = true;
        if (introAudioCtx) {
          introAudioCtx.suspend().catch(() => {});
        }
        updateSoundUI(true, false);
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!dismissed && e.key === 'Escape') {
      dismissIntro();
    }
  });

  // Boot intro immediately
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });
  rafId = requestAnimationFrame(renderFrame);

  // Attempt cinematic synth sound on load; gracefully show "Tap for Sound" if browser blocks autoplay
  playCinematicIntroSound();
  if (awaitingGesture) {
    document.addEventListener('pointerdown', handleGestureUnlock, true);
    document.addEventListener('touchstart', handleGestureUnlock, true);
    document.addEventListener('keydown', handleGestureUnlock, true);
  }
})();

/* ==========================================================================
   Global Tactile Cursor Click Sound Engine (Web Audio API)
   ========================================================================== */
(function () {
  const STORAGE_KEY = 'portfolio_click_sound';
  const toggleBtn = document.getElementById('sound-toggle-btn');
  const toggleIcon = document.getElementById('sound-toggle-icon');

  let enabled = true;
  try {
    enabled = localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch (_) { }

  let audioCtx = null;
  let noiseBuffer = null;

  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
      // Pre-generate a tiny 20ms noise burst buffer for a crisp mechanical tick
      const sampleCount = Math.floor(audioCtx.sampleRate * 0.02);
      noiseBuffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => { });
    }
    return audioCtx;
  }

  function playClickSound(isInteractive) {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Crisp tonal body (short pitch drop)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = isInteractive ? 'triangle' : 'sine';
    const startFreq = isInteractive ? 1180 : 760;
    const endFreq = isInteractive ? 380 : 250;
    const duration = isInteractive ? 0.042 : 0.032;
    const peakGain = isInteractive ? 0.14 : 0.085;

    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(peakGain, now + 0.003);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.005);

    // 2. Subtle high-pass tactile snap for interactive controls
    if (noiseBuffer && isInteractive) {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(2200, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.06, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.018);
    }
  }

  function syncToggleUI() {
    if (!toggleBtn) return;
    toggleBtn.classList.toggle('is-muted', !enabled);
    toggleBtn.setAttribute('aria-pressed', String(enabled));
    toggleBtn.title = enabled ? 'Click Sound: ON' : 'Click Sound: OFF';
    if (toggleIcon) {
      toggleIcon.className = enabled ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      enabled = !enabled;
      try {
        localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
      } catch (_) { }
      syncToggleUI();
      if (enabled) {
        playClickSound(true);
      }
    });
  }

  const INTERACTIVE_SELECTOR = [
    'a', 'button', 'input', 'select', 'textarea', 'label',
    '[role="button"]', '.btn', '.nav-link', '.skill-card',
    '.project-card', '.social-link', '.brand-logo', '.cert-card',
    '.photo-card', '.tab-btn', '.filter-btn'
  ].join(', ');

  document.addEventListener('pointerdown', (e) => {
    if (!enabled) return;
    // Primary button clicks / touch taps only
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    // Don't play click sound over the fullscreen intro video overlay
    if (document.body.classList.contains('intro-active')) return;

    const target = e.target;
    if (toggleBtn && toggleBtn.contains(target)) return;

    const isInteractive = Boolean(target && target.closest && target.closest(INTERACTIVE_SELECTOR));
    playClickSound(isInteractive);
  }, true);

  syncToggleUI();
})();







