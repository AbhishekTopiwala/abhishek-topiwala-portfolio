(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!prefersReducedMotion) {
    document.documentElement.classList.add('anim-ready');
  }

  /* ==========================================================================
     1. Toast Notification Helper
     ========================================================================== */
  const toastEl = document.querySelector('#toast');
  let toastTimer = null;

  function notify(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3400);
  }

  /* ==========================================================================
     2. Theme Persistence & Toggle
     ========================================================================== */
  const themeToggle = document.querySelector('#theme-toggle');
  const themeIcon = document.querySelector('#theme-icon');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    if (themeIcon) themeIcon.textContent = isDark ? '☼' : '◐';
    if (themeToggle) themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    if (themeColorMeta) themeColorMeta.setAttribute('content', isDark ? '#0f1218' : '#f6f4ee');
  }

  applyTheme(localStorage.getItem('at-theme') === 'dark' ? 'dark' : 'light');

  themeToggle?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('at-theme', next);
    applyTheme(next);
  });

  /* ==========================================================================
     3. Resume Download & Back-to-Top & Year
     ========================================================================== */
  document.querySelectorAll('[data-resume]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const link = document.createElement('a');
      link.href = 'assets/Abhishek-Topiwala-Resume.pdf';
      link.download = 'Abhishek-Topiwala-Resume.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      notify('Downloading Abhishek-Topiwala-Resume.pdf');
    });
  });

  document.querySelector('#footer-back-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  const yearEl = document.querySelector('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ==========================================================================
     4. Top Scroll Progress Bar & Sticky Header State (rAF throttled)
     ========================================================================== */
  const progressBar = document.querySelector('#scroll-progress-bar');
  const siteHeader = document.querySelector('#site-header');
  const timelineStage = document.querySelector('#experience-timeline');
  const timelineFill = document.querySelector('#timeline-spine-fill');
  const expItems = Array.from(document.querySelectorAll('.exp-item'));
  const philSection = document.querySelector('#philosophy');
  const philSteps = Array.from(document.querySelectorAll('[data-phil-step]'));
  const philPills = Array.from(document.querySelectorAll('[data-phil-jump]'));
  const philPanel = document.querySelector('#phil-tabpanel');
  const philBar = document.querySelector('#philosophy-progress-bar');
  const philConnector = document.querySelector('#phil-connector-fill');

  let activePhilIndex = 0;
  let philJumpLockUntil = 0;
  let scrollTicking = false;

  function setPhilosophyStep(index) {
    if (!philSteps.length) return;
    const clamped = Math.max(0, Math.min(philSteps.length - 1, index));
    activePhilIndex = clamped;
    philSteps.forEach((step, idx) => step.classList.toggle('active', idx === clamped));
    philPills.forEach((pill, idx) => {
      const active = idx === clamped;
      pill.classList.toggle('active', active);
      pill.setAttribute('aria-selected', String(active));
    });
    if (philPanel && philPills[clamped]?.id) {
      philPanel.setAttribute('aria-labelledby', philPills[clamped].id);
    }
    const ratio = (clamped + 1) / philSteps.length;
    if (philBar) philBar.style.transform = `scaleX(${ratio})`;
    if (philConnector) philConnector.style.transform = `scaleY(${ratio})`;
  }

  function syncPhilosophyOnScroll() {
    if (!philSection || !philSteps.length) return;
    if (Date.now() < philJumpLockUntil) return;

    const stepsContainer = philPanel || philSection;
    const rect = stepsContainer.getBoundingClientRect();
    const startLine = 120;
    const travel = Math.max(1, rect.height - 260);
    const progress = Math.min(0.9999, Math.max(0, (startLine - rect.top) / travel));
    const nextIdx = Math.floor(progress * philSteps.length);

    if (nextIdx !== activePhilIndex) {
      setPhilosophyStep(nextIdx);
    }
  }

  function updateScrollDrivenUI() {
    scrollTicking = false;
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', scrollY > 12);
    }

    // Fallback timeline spine progression if GSAP ScrollTrigger isn't driving it
    if (timelineStage && timelineFill && !window.gsap) {
      const rect = timelineStage.getBoundingClientRect();
      const viewMid = window.innerHeight * 0.65;
      const ratio = Math.min(1, Math.max(0, (viewMid - rect.top) / Math.max(1, rect.height)));
      timelineFill.style.transform = `scaleY(${prefersReducedMotion ? 1 : ratio.toFixed(3)})`;
      expItems.forEach((item) => {
        const itemRect = item.getBoundingClientRect();
        item.classList.toggle('is-lit', itemRect.top < window.innerHeight * 0.72);
      });
    }

    syncPhilosophyOnScroll();
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollDrivenUI);
    }
  }, { passive: true });
  window.addEventListener('resize', updateScrollDrivenUI, { passive: true });
  window.addEventListener('load', updateScrollDrivenUI);
  updateScrollDrivenUI();

  /* ==========================================================================
     5. Hero Interactive Terminal Sequence
     ========================================================================== */
  const heroTerminalLines = Array.from(document.querySelectorAll('#hero-terminal-lines [data-step]'));
  const rerunTerminalBtn = document.querySelector('#rerun-hero-terminal');
  let terminalTimers = [];

  function playHeroTerminal() {
    terminalTimers.forEach((t) => clearTimeout(t));
    terminalTimers = [];

    if (prefersReducedMotion) {
      heroTerminalLines.forEach((line) => line.classList.remove('is-pending'));
      return;
    }

    heroTerminalLines.forEach((line) => line.classList.add('is-pending'));
    heroTerminalLines.forEach((line, idx) => {
      const timer = setTimeout(() => {
        line.classList.remove('is-pending');
      }, 280 + idx * 320);
      terminalTimers.push(timer);
    });
  }

  rerunTerminalBtn?.addEventListener('click', playHeroTerminal);

  /* ==========================================================================
     6. Hero Entrance + Scroll Reveals + GSAP ScrollTrigger Choreography
     ========================================================================== */
  const revealSelectors = '.reveal-fade, .reveal-mask, .reveal-clip, .reveal-blur, .reveal-slide-left, .reveal-slide-right, .line-draw';
  const revealTargets = Array.from(document.querySelectorAll(revealSelectors));
  const showcaseCards = Array.from(document.querySelectorAll('.showcase-card.reveal-scale'));
  const projectsTrackEl = document.querySelector('#projects-track');

  function revealShowcaseStagger() {
    showcaseCards.forEach((card, idx) => {
      card.style.transitionDelay = `${idx * 65}ms`;
      card.classList.add('is-visible');
    });
  }

  function revealAboveFoldAndPassed() {
    const triggerY = window.innerHeight * 0.98;
    revealTargets.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      if (el.getBoundingClientRect().top <= triggerY) {
        el.classList.add('is-visible');
      }
    });
    if (projectsTrackEl && projectsTrackEl.getBoundingClientRect().top <= triggerY) {
      revealShowcaseStagger();
    }
  }

  if (prefersReducedMotion) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
    showcaseCards.forEach((el) => el.classList.add('is-visible'));
    expItems.forEach((el) => el.classList.add('is-lit'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (entry.target === projectsTrackEl) {
          revealShowcaseStagger();
        } else {
          entry.target.classList.add('is-visible');
        }
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 24px 0px' });

    revealTargets.forEach((el) => revealObserver.observe(el));
    if (projectsTrackEl) revealObserver.observe(projectsTrackEl);

    let revealTicking = false;
    const scheduleRevealCheck = () => {
      if (revealTicking) return;
      revealTicking = true;
      window.requestAnimationFrame(() => {
        revealTicking = false;
        revealAboveFoldAndPassed();
      });
    };

    window.addEventListener('scroll', scheduleRevealCheck, { passive: true });
    window.addEventListener('resize', scheduleRevealCheck, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(revealAboveFoldAndPassed, 60));
    window.addEventListener('load', () => {
      revealAboveFoldAndPassed();
      setTimeout(revealAboveFoldAndPassed, 120);
    });
    revealAboveFoldAndPassed();
  }

  // Testing Philosophy Interactive & Scroll Stepper
  philPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const idx = Number(pill.dataset.philJump || 0);
      philJumpLockUntil = Date.now() + (prefersReducedMotion ? 50 : 750);
      setPhilosophyStep(idx);
      const targetStep = philSteps[idx];
      if (targetStep) {
        targetStep.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'center'
        });
      }
    });
  });

  function bindTablistKeyboard(tabs, onActivate) {
    tabs.forEach((tab, idx) => {
      tab.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          nextIdx = (idx + 1) % tabs.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          nextIdx = (idx - 1 + tabs.length) % tabs.length;
        } else if (e.key === 'Home') {
          nextIdx = 0;
        } else if (e.key === 'End') {
          nextIdx = tabs.length - 1;
        }
        if (nextIdx !== null) {
          e.preventDefault();
          tabs[nextIdx].focus();
          onActivate(tabs[nextIdx], nextIdx);
        }
      });
    });
  }

  bindTablistKeyboard(philPills, (pill) => {
    const idx = Number(pill.dataset.philJump || 0);
    setPhilosophyStep(idx);
  });

  // Refresh ScrollTrigger when experience <details> accordions toggle
  document.querySelectorAll('.exp-details').forEach((det) => {
    det.addEventListener('toggle', () => {
      window.ScrollTrigger?.refresh();
      revealAboveFoldAndPassed();
    });
  });

  // Initialize GSAP + ScrollTrigger when loaded and motion is allowed
  function initMotionSystem() {
    const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

    if (prefersReducedMotion || !hasGSAP) {
      playHeroTerminal();
      return;
    }

    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    // A. Hero Word-by-Word Staggered Entrance
    const heroWords = document.querySelectorAll('#hero-headline .word');
    const heroEls = document.querySelectorAll('.anim-hero-el');
    const heroStage = document.querySelector('.hero-stage');

    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTl
      .from(heroWords, {
        yPercent: 115,
        opacity: 0,
        duration: 0.78,
        stagger: 0.055
      })
      .from(heroEls, {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1
      }, '-=0.45')
      .from(heroStage, {
        y: 24,
        opacity: 0,
        scale: 0.97,
        duration: 0.85
      }, '-=0.55');

    setTimeout(playHeroTerminal, 350);

    // B. Experience Timeline Scrubbed Spine & Sequential Node Activation
    if (timelineStage && timelineFill) {
      gsap.to(timelineFill, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timelineStage,
          start: 'top 65%',
          end: 'bottom 65%',
          scrub: 0.35
        }
      });

      expItems.forEach((item) => {
        ScrollTrigger.create({
          trigger: item,
          start: 'top 72%',
          onEnter: () => item.classList.add('is-lit'),
          onLeaveBack: () => item.classList.remove('is-lit')
        });
      });
    }

    // C. Responsive ScrollTrigger MatchMedia (Desktop Parallax & Pinned Philosophy)
    const mm = gsap.matchMedia();

    mm.add('(min-width: 960px)', () => {
      // Subtle Hero Parallax
      document.querySelectorAll('[data-parallax]').forEach((el) => {
        const factor = parseFloat(el.dataset.parallax || '0.1');
        gsap.to(el, {
          yPercent: factor * 100,
          ease: 'none',
          scrollTrigger: {
            trigger: '#hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      });

      // Testing Philosophy: native CSS sticky heading + scroll-triggered step progression
    });

    // Refresh trigger positions after fonts & layout fully settle
    window.addEventListener('load', () => ScrollTrigger.refresh());
    document.fonts?.ready?.then(() => ScrollTrigger.refresh());
  }

  window.addEventListener('DOMContentLoaded', initMotionSystem);

  /* ==========================================================================
     7. Desktop-Only Micro-Interactions (Custom Cursor, Magnetic CTAs, Card Tilt)
     ========================================================================== */
  if (isFinePointer && !prefersReducedMotion) {
    const cursorEl = document.querySelector('#cursor-follower');
    const cursorLabel = document.querySelector('#cursor-label');

    if (cursorEl) {
      document.documentElement.classList.add('has-custom-cursor');
      cursorEl.classList.add('enabled');
      let targetX = -100;
      let targetY = -100;
      let currentX = -100;
      let currentY = -100;
      let cursorVisible = false;
      let cursorRafId = null;

      function animateCursor() {
        const dx = targetX - currentX;
        const dy = targetY - currentY;
        if (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15) {
          currentX = targetX;
          currentY = targetY;
          cursorEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
          cursorRafId = null;
          return;
        }
        currentX += dx * 0.24;
        currentY += dy * 0.24;
        cursorEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        cursorRafId = window.requestAnimationFrame(animateCursor);
      }

      function scheduleCursorAnim() {
        if (cursorRafId === null) {
          cursorRafId = window.requestAnimationFrame(animateCursor);
        }
      }

      window.addEventListener('pointermove', (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!cursorVisible) {
          currentX = targetX;
          currentY = targetY;
          cursorVisible = true;
          cursorEl.classList.add('is-active');
        }
        scheduleCursorAnim();
      }, { passive: true });

      document.addEventListener('pointerleave', () => {
        cursorVisible = false;
        cursorEl.classList.remove('is-active');
      });

      document.addEventListener('pointerover', (e) => {
        const textField = e.target.closest('input, textarea, select');
        if (textField) {
          cursorEl.classList.add('is-hidden-on-input');
          cursorEl.classList.remove('is-hover', 'is-labeled');
          return;
        }
        cursorEl.classList.remove('is-hidden-on-input');
        const nestedLink = e.target.closest('[data-cursor] a, [data-cursor] button');
        const labeled = e.target.closest('[data-cursor]');
        const interactive = e.target.closest('a, button, summary, [role="tab"]');
        if (nestedLink) {
          cursorEl.classList.add('is-hover');
          cursorEl.classList.remove('is-labeled');
        } else if (labeled && cursorLabel) {
          cursorLabel.textContent = labeled.dataset.cursor || 'VIEW';
          cursorEl.classList.add('is-labeled');
          cursorEl.classList.remove('is-hover');
        } else if (interactive) {
          cursorEl.classList.add('is-hover');
          cursorEl.classList.remove('is-labeled');
        } else {
          cursorEl.classList.remove('is-hover', 'is-labeled');
        }
      });
    }

    // Magnetic Buttons
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });

    // Subtle 3D Tilt on Project Cards
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * 4.5).toFixed(2)}deg) rotateY(${(px * 5.5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ==========================================================================
     8. Selected Projects: Filters, Track Scroll & Inline Case-Study Drawer
     ========================================================================== */
  const projectData = {
    'streaming-routing-qa': {
      name: 'Broadcast Streaming & Routing Platform',
      category: 'Professional Software Testing',
      kind: 'Streaming Product · Case Study',
      overview: 'A summary of Abhishek’s professional QA experience on live streaming input/output routing products at IntelliMedia Networks, focusing on end-to-end signal workflows, regression stability, and API validation.',
      objectives: [
        'Validate expected user and streaming product workflows end to end',
        'Verify functional behavior across key scenarios and state transitions',
        'Surface defects with reproducible steps for engineering follow-up'
      ],
      responsibilities: 'Functional testing, regression checks, API-related validation, and structured defect reporting.',
      approach: 'Understand the expected workflow, map priority scenarios, explore edge cases beyond the happy path, validate behavior, and communicate clear findings.',
      tools: ['Manual Testing', 'API Testing', 'Postman', 'Regression Testing']
    },
    'cloud-video-platform': {
      name: 'Cloud Video Contribution Platform',
      category: 'Product Testing',
      kind: 'Cloud Media Platform · Case Study',
      overview: 'A summary of QA validation work performed for a professional cloud video contribution and distribution platform across multi-destination streaming workflows.',
      objectives: [
        'Validate core product workflows and operational readiness',
        'Verify expected behavior across updates and regression cycles',
        'Document issues clearly with environment and reproduction context'
      ],
      responsibilities: 'Product workflow testing, scenario verification, and quality validation across releases.',
      approach: 'Scenario-based functional verification supported by exploratory testing and disciplined regression checks.',
      tools: ['Manual Testing', 'Test Case Design', 'Regression Testing']
    },
    'field-operations-app': {
      name: 'Field Operations & Mobile Workflow App',
      category: 'Business Application / Mobile QA',
      kind: 'Business & Field Operations App · Case Study',
      overview: 'An overview of QA work across enterprise field operations web and mobile workflows, business rules, and backend REST API validation.',
      objectives: [
        'Validate business rules and field-operation workflows end to end',
        'Verify mobile application responsiveness and state handling',
        'Check REST API request payloads, status codes, and response contracts'
      ],
      responsibilities: 'Functional and mobile workflow validation, API testing with Postman, regression checks, and defect reporting.',
      approach: 'Trace user journeys across mobile and service boundaries, validate positive and negative paths, and test boundary conditions.',
      tools: ['Manual Testing', 'Postman', 'API Testing', 'Mobile Testing']
    },
    'qa-learning-hub': {
      name: 'QA Learning Hub',
      category: 'Personal Project',
      kind: 'Open QA Learning Platform',
      image: 'assets/images/qa-learning-hub.jpg',
      imageAlt: 'QA Learning Hub — Learn Quality Assurance the Practical Way',
      imageTheme: 'dark',
      overview: 'A practical, structured learning platform designed to help aspiring and working testers go from beginner fundamentals to job-ready QA — covering Manual Testing, API Testing with Postman, Automation Basics, Bug Report Library, Practice Zone, and Interview Prep.',
      objectives: [
        'Structure core software testing topics from beginner to job-ready stages',
        'Provide real-world bug examples, test case challenges, and interview preparation',
        'Keep QA reference guides practical, clear, and free of fluff'
      ],
      responsibilities: 'Product design, curriculum structuring, front-end implementation, and live deployment.',
      approach: 'Organize QA knowledge around practical workflows — SDLC/STLC, test design, API validation, bug reporting, and automation readiness.',
      tools: ['HTML', 'CSS', 'JavaScript', 'Vercel'],
      liveUrl: 'https://qalearninghub.vercel.app/index.html'
    },
    'qualia': {
      name: 'Qualia',
      category: 'Personal Project',
      kind: 'AI-Driven QA & Bug Tracking Platform',
      overview: 'Qualia is an AI-driven QA and bug-tracking pipeline designed to bridge the gap between QA Engineers and Developers — translating uploaded screenshots into structured reproduction steps, severity assessments, dual-role Kanban sprint boards, and organized regression test catalogs.',
      objectives: [
        'Eliminate ambiguous bug reports by extracting title, root cause summary, and reproduction steps from screenshots with AI',
        'Separate QA triage views and Developer sprint boards while keeping multi-tenant workspaces and regression catalogs unified',
        'Support shareable public bug boards and workspace health analytics with zero manual setup overhead'
      ],
      responsibilities: 'Product concept, QA workflow design, interactive AI sandbox UX, workspace architecture, and deployment on Vercel.',
      approach: 'Streamline the Capture → AI Spec Orchestration → Developer Resolution pipeline around real-world manual QA and sprint triage friction.',
      tools: ['AI Bug Orchestrator', 'Kanban Sprint Boards', 'Regression Catalog', 'Vercel'],
      liveUrl: 'https://qualia-stage.vercel.app/'
    },
    'zip-connect': {
      name: 'Zip Connect: Parallel Minds',
      category: 'Personal Project',
      kind: 'Interactive Logic & Path-Puzzle Game',
      overview: 'An interactive grid path-connection puzzle game built in Google AI Studio featuring Classic Mode and an unlockable Parallel Minds mode where point-symmetric movement challenges spatial reasoning across procedurally generated levels.',
      objectives: [
        'Implement deterministic path-connection and collision validation across pointer and touch inputs',
        'Design procedural level generation supporting both Classic progression and point-symmetric Parallel Minds gameplay',
        'Deliver a responsive, mobile-friendly UI with smooth level selection and progressive mode unlocking'
      ],
      responsibilities: 'Game concept, prompt-driven AI prototyping, gameplay mechanics refinement, collision & level testing.',
      approach: 'Iterate rapidly with AI-assisted prototyping, validate edge cases in path-drawing and boundary collisions, and keep core gameplay focused and intuitive.',
      tools: ['TypeScript', 'React', 'Procedural Levels', 'Google AI Studio']
    },
    'automation-playground': {
      name: 'Automation Testing Playground',
      category: 'Automation / Learning',
      kind: 'Hands-On Test Automation Lab',
      image: 'assets/images/automation-playground.jpg',
      imageAlt: 'Automation Testing Playground — browser automation and maintainable test architecture',
      imageTheme: 'dark',
      overview: 'An ongoing collection of practical browser and framework automation experiments built while deepening engineering craft in Playwright, TypeScript, and Selenium.',
      objectives: [
        'Practice resilient browser automation with explicit assertions',
        'Design clean, maintainable Page Object and helper abstractions',
        'Experiment with deterministic test data and repeatable setup patterns'
      ],
      responsibilities: 'Independent experiment design, test implementation, refactoring, and documentation.',
      approach: 'Start from a real user journey, define clear behavioral assertions, automate the repeatable checks, and refine framework structure.',
      tools: ['Playwright', 'TypeScript', 'Selenium WebDriver', 'Java', 'TestNG']
    }
  };

  const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
  const projectCards = Array.from(document.querySelectorAll('[data-project-card]'));
  const projectsCountLabel = document.querySelector('#projects-count-label');

  function updateProjectsLayout(chosenFilter) {
    const visibleCards = [];
    projectCards.forEach((card) => {
      const show = chosenFilter === 'all' || card.dataset.category === chosenFilter;
      card.classList.toggle('hidden', !show);
      card.classList.remove('is-featured');
      if (show) visibleCards.push(card);
    });

    if (visibleCards.length > 0 && visibleCards.length % 2 === 1) {
      visibleCards[0].classList.add('is-featured');
    }

    if (projectsCountLabel) {
      const n = visibleCards.length;
      projectsCountLabel.textContent = `SHOWING ${n} ${n === 1 ? 'PROJECT' : 'PROJECTS'}`;
    }

    window.ScrollTrigger?.refresh();
    revealAboveFoldAndPassed();
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.filter || 'all';
      filterButtons.forEach((other) => other.setAttribute('aria-pressed', String(other === btn)));
      updateProjectsLayout(chosen);
    });
  });

  updateProjectsLayout('all');

  // Inline Drawer Case Study
  const drawerBackdrop = document.querySelector('#project-drawer-backdrop');
  const drawerPanel = document.querySelector('#project-drawer');
  const drawerTitle = document.querySelector('#drawer-title');
  const drawerKind = document.querySelector('#drawer-kind');
  const drawerBody = document.querySelector('#drawer-body');
  const drawerClose = document.querySelector('#drawer-close');
  const backgroundLandmarks = [
    document.querySelector('#site-header'),
    document.querySelector('#about'),
    document.querySelector('#hero'),
    document.querySelector('#experience'),
    document.querySelector('#skills'),
    document.querySelector('#philosophy'),
    document.querySelector('#learning'),
    document.querySelector('#qa-lab'),
    document.querySelector('#contact'),
    document.querySelector('#site-footer')
  ].filter(Boolean);
  let lastFocusedTrigger = null;
  let drawerCloseTimer = null;

  function getDrawerFocusable() {
    if (!drawerPanel) return [];
    return Array.from(
      drawerPanel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
  }

  function setDrawerInert(isOpen) {
    document.querySelectorAll('body > header, body > footer, #projects > .container').forEach((el) => {
      el.inert = isOpen;
    });
    backgroundLandmarks.forEach((el) => {
      el.inert = isOpen;
    });
  }

  function openProjectDrawer(key, triggerEl) {
    const project = projectData[key];
    if (!project || !drawerBackdrop || !drawerBody) return;

    clearTimeout(drawerCloseTimer);
    lastFocusedTrigger = triggerEl || document.activeElement;
    if (drawerKind) drawerKind.textContent = project.kind;
    if (drawerTitle) drawerTitle.textContent = project.name;

    drawerBody.innerHTML = `
      <div class="drawer-block">
        <h4>Overview</h4>
        <p>${project.overview}</p>
      </div>
      <div class="drawer-block">
        <h4>Testing Objectives</h4>
        <ul>${project.objectives.map((obj) => `<li>${obj}</li>`).join('')}</ul>
      </div>
      <div class="drawer-block">
        <h4>Responsibilities</h4>
        <p>${project.responsibilities}</p>
      </div>
      <div class="drawer-block">
        <h4>Testing Approach</h4>
        <p>${project.approach}</p>
      </div>
      <div class="drawer-block">
        <h4>Tools &amp; Techniques</h4>
        <div class="tag-list" style="margin-top:8px">
          ${project.tools.map((t) => `<span class="tag">${t}</span>`).join('')}
        </div>
      </div>
      ${project.liveUrl ? `
        <div class="drawer-block">
          <a class="btn btn-primary" href="${project.liveUrl}" target="_blank" rel="noopener noreferrer">
            <span>Visit Live Project</span><span class="arrow">↗</span>
          </a>
        </div>` : `
        <div class="drawer-block">
          <p class="mono" style="font-size:0.65rem">NOTE // PUBLIC-SAFE SUMMARY — PROPRIETARY DETAILS INTENTIONALLY OMITTED.</p>
        </div>`}
    `;

    setDrawerInert(true);
    drawerBackdrop.hidden = false;
    requestAnimationFrame(() => {
      drawerBackdrop.classList.add('open');
      drawerClose?.focus();
    });
    document.body.style.overflow = 'hidden';
  }

  function closeProjectDrawer() {
    if (!drawerBackdrop || drawerBackdrop.hidden) return;
    drawerBackdrop.classList.remove('open');
    document.body.style.overflow = '';
    setDrawerInert(false);
    clearTimeout(drawerCloseTimer);
    drawerCloseTimer = setTimeout(() => {
      drawerBackdrop.hidden = true;
      lastFocusedTrigger?.focus?.();
    }, prefersReducedMotion ? 10 : 280);
  }

  projectCards.forEach((card) => {
    const key = card.dataset.project;
    if (!key) return;
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      const detailsBtn = card.querySelector('[data-open-project]');
      openProjectDrawer(key, detailsBtn || card);
    });
  });

  document.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.openProject;
      if (key) openProjectDrawer(key, btn);
    });
  });

  drawerClose?.addEventListener('click', closeProjectDrawer);
  drawerBackdrop?.addEventListener('click', (e) => {
    if (e.target === drawerBackdrop) closeProjectDrawer();
  });
  document.addEventListener('keydown', (e) => {
    if (!drawerBackdrop || drawerBackdrop.hidden) return;
    if (e.key === 'Escape') {
      closeProjectDrawer();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = getDrawerFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ==========================================================================
     9. Technical Skills Interactive Ecosystem
     ========================================================================== */
  const ecoMeta = {
    all: {
      label: 'ECOSYSTEM VIEW // ALL DOMAINS ACTIVE',
      desc: 'Select a domain to inspect how each tool supports product quality.'
    },
    manual: {
      label: '01 / MANUAL TESTING // RISK & CONTEXT',
      desc: 'Core foundation — understanding requirements, exploratory thinking, and clear defect reporting.'
    },
    api: {
      label: '02 / API TESTING // SERVICE BOUNDARIES',
      desc: 'Validating payloads, response contracts, and status integrity beneath the UI.'
    },
    automation: {
      label: '03 / AUTOMATION TESTING // REPEATABLE CONFIDENCE',
      desc: 'Turning critical journeys into clean, maintainable Playwright & Selenium checks.'
    },
    devtools: {
      label: '04 / DEVELOPMENT TOOLS // ENGINEERING FLUENCY',
      desc: 'Web fundamentals, Node.js, and Git workflows to collaborate seamlessly with developers.'
    },
    ai: {
      label: '05 / AI & MODERN QA // EMERGING SYSTEMS',
      desc: 'Exploring prompt workflows, golden datasets, and AI-assisted testing strategies.'
    }
  };

  const ecoTabs = Array.from(document.querySelectorAll('[data-skill-group]'));
  const ecoClusters = Array.from(document.querySelectorAll('[data-cluster]'));
  const ecoPanel = document.querySelector('#skills-tabpanel');
  const ecoLabel = document.querySelector('#eco-active-label');
  const ecoDesc = document.querySelector('#eco-active-desc');

  function activateSkillTab(tab) {
    const group = tab.dataset.skillGroup || 'all';
    ecoTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });

    if (ecoPanel && tab.id) ecoPanel.setAttribute('aria-labelledby', tab.id);
    if (ecoLabel && ecoMeta[group]) ecoLabel.textContent = ecoMeta[group].label;
    if (ecoDesc && ecoMeta[group]) ecoDesc.textContent = ecoMeta[group].desc;

    ecoClusters.forEach((cluster) => {
      const match = cluster.dataset.cluster === group;
      cluster.classList.toggle('highlighted', group !== 'all' && match);
      cluster.classList.toggle('dimmed', group !== 'all' && !match);
    });
  }

  ecoTabs.forEach((tab) => {
    tab.addEventListener('click', () => activateSkillTab(tab));
  });
  bindTablistKeyboard(ecoTabs, activateSkillTab);

  /* ==========================================================================
     10. QA Lab Interactive Technical Playground
     ========================================================================== */
  const labData = {
    playwright: {
      filename: 'specs/checkout-flow.spec.ts',
      badge: 'PLAYWRIGHT · TYPESCRIPT',
      code: `import { test, expect } from '@playwright/test';
import { FlowPage } from '../pages/FlowPage';

test.describe('Core workflow verification', () => {
  test('validates state transition without UI race conditions', async ({ page }) => {
    const flow = new FlowPage(page);
    await flow.open('/workflow');
    await flow.submitScenario({ mode: 'boundary-check' });

    await expect(flow.statusBanner).toHaveText('Validated');
    await expect(page).toHaveURL(/status=ready/);
  });
});`,
      explanation: 'Exploring resilient Playwright selectors, auto-waiting assertions, and clean Page Object boundaries so tests stay readable as suites scale.',
      output: 'Run trace: 1 passed (842ms) — web-first assertions avoided arbitrary sleep calls; locator verified in strict mode.'
    },
    api: {
      filename: 'collections/contract-checks.json',
      badge: 'POSTMAN · REST API',
      code: `{
  "endpoint": "POST /api/v1/tasks/validate",
  "assertions": [
    "status_code === 200",
    "response.headers['content-type'].includes('application/json')",
    "schema.required(['id', 'state', 'updatedAt'])",
    "negative_case: empty payload returns 400 with field error"
  ]
}`,
      explanation: 'Pair UI checks with direct REST contract validation: verifying response schemas, authorization boundaries, and predictable 4xx error messages.',
      output: 'Contract summary: 4/4 assertions verified — positive schema match (200 OK) and malformed payload guard (400 Bad Request).'
    },
    ai: {
      filename: 'evals/grounded-response.ts',
      badge: 'AI TESTING · EVALS',
      code: `export function evaluateResponse(output: string, expectedFacts: string[]) {
  const missing = expectedFacts.filter(
    (fact) => !output.toLowerCase().includes(fact.toLowerCase())
  );

  return {
    grounded: missing.length === 0,
    missingFacts: missing,
    note: 'Check factual coverage instead of brittle exact-string match'
  };
}`,
      explanation: 'Testing non-deterministic AI features requires shifting from exact string matching to structured rubric checks, factuality assertions, and failure-mode categorization.',
      output: 'Eval check: grounded = true | 0 missing facts | semantic invariant preserved across 3 prompt paraphrases.'
    },
    golden: {
      filename: 'datasets/golden-cases.json',
      badge: 'GOLDEN DATASETS',
      code: `[
  {
    "id": "GD-001",
    "category": "boundary_input",
    "input": "Empty optional filter with active pagination cursor",
    "expectedBehavior": "Preserve cursor state and return page 1 cleanly",
    "riskLevel": "high"
  },
  {
    "id": "GD-002",
    "category": "ambiguous_query",
    "input": "Conflicting status parameters in request",
    "expectedBehavior": "Reject with clear validation hint; no silent fallback"
  }
]`,
      explanation: 'Designing curated golden datasets that capture real edge cases, regression history, and high-risk ambiguity to benchmark quality over time.',
      output: 'Dataset coverage: 2 curated edge-case profiles loaded — tagged by risk level and deterministic expected behavior.'
    },
    testgen: {
      filename: 'prompts/boundary-matrix.md',
      badge: 'TEST CASE GENERATION',
      code: `# Prompt Pattern: Edge-Case Matrix
Context: Given a feature spec and API contract:
1. List Happy Path scenarios (minimum viable coverage)
2. Generate Boundary & Empty-State conditions
3. Identify State-Transition & Concurrency risks
4. Output as: [ID | Precondition | Action | Expected Result]

Guardrail: Human QA reviews & prunes redundant cases before execution.`,
      explanation: 'Using structured prompts as a thinking partner to surface blind spots quickly — while keeping human domain judgment in charge of what actually ships.',
      output: 'Matrix synthesized: 4 happy paths, 6 boundary checks, and 3 state-transition risks flagged for manual review.'
    },
    architecture: {
      filename: 'framework/layers.tree',
      badge: 'AUTOMATION ARCHITECTURE',
      code: `tests/
 ├── specs/          # Business-readable test intentions
 ├── pages/          # UI locators & page actions only (no assertions)
 ├── api/            # Reusable request clients for fast test setup
 ├── fixtures/       # Deterministic test data & isolated state
 └── utils/          # Shared helpers, config & reporting hooks`,
      explanation: 'Separating test intent (specs), UI mechanics (pages), and data setup (API fixtures) keeps automation suites modular and easy to debug when UI changes.',
      output: 'Architecture check: zero assertion leakage in page objects; API setup reduces UI test execution overhead.'
    }
  };

  const labTabs = Array.from(document.querySelectorAll('[data-lab]'));
  const labPanel = document.querySelector('#lab-tabpanel');
  const labFilename = document.querySelector('#lab-filename');
  const labCode = document.querySelector('#lab-code code');
  const labExplanation = document.querySelector('#lab-explanation');
  const labBadge = document.querySelector('#lab-tag-badge');
  const labStatusLabel = document.querySelector('#lab-status-label');
  const labSimBtn = document.querySelector('#lab-simulate-btn');
  let activeLabKey = 'playwright';
  let showingSimOutput = false;

  function renderLabExperiment(key) {
    const item = labData[key];
    if (!item) return;
    activeLabKey = key;
    showingSimOutput = false;

    labTabs.forEach((tab) => {
      const isCurrent = tab.dataset.lab === key;
      tab.classList.toggle('active', isCurrent);
      tab.setAttribute('aria-selected', String(isCurrent));
      if (isCurrent && labPanel && tab.id) {
        labPanel.setAttribute('aria-labelledby', tab.id);
      }
    });

    if (labFilename) labFilename.textContent = item.filename;
    if (labCode) labCode.textContent = item.code;
    if (labBadge) labBadge.textContent = item.badge;
    if (labStatusLabel) labStatusLabel.textContent = 'NOTES // EXPERIMENT CONTEXT';
    if (labExplanation) labExplanation.textContent = item.explanation;
    if (labSimBtn) labSimBtn.innerHTML = '<span>▶ Inspect Output</span>';
  }

  labTabs.forEach((tab) => {
    tab.addEventListener('click', () => renderLabExperiment(tab.dataset.lab));
  });
  bindTablistKeyboard(labTabs, (tab) => renderLabExperiment(tab.dataset.lab));

  labSimBtn?.addEventListener('click', () => {
    const item = labData[activeLabKey];
    if (!item) return;
    showingSimOutput = !showingSimOutput;
    if (showingSimOutput) {
      if (labStatusLabel) labStatusLabel.textContent = 'TRACE // SAMPLE VERIFICATION RESULT';
      if (labExplanation) labExplanation.textContent = item.output;
      labSimBtn.innerHTML = '<span>↺ Show Notes</span>';
    } else {
      if (labStatusLabel) labStatusLabel.textContent = 'NOTES // EXPERIMENT CONTEXT';
      if (labExplanation) labExplanation.textContent = item.explanation;
      labSimBtn.innerHTML = '<span>▶ Inspect Output</span>';
    }
  });

  renderLabExperiment('playwright');

  /* ==========================================================================
     11. Contact Form & Email Copy (Connected to atopiwala01@gmail.com)
     ========================================================================== */
  const TARGET_EMAIL = 'atopiwala01@gmail.com';
  const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${TARGET_EMAIL}`;
  const copyEmailBtn = document.querySelector('#copy-email-btn');
  const emailTextEl = document.querySelector('#email-placeholder-text');

  copyEmailBtn?.addEventListener('click', async () => {
    const text = emailTextEl?.textContent?.trim() || TARGET_EMAIL;
    try {
      await navigator.clipboard.writeText(text);
      notify(`Email copied: ${text}`);
    } catch {
      notify(`Email: ${text}`);
    }
  });

  const contactForm = document.querySelector('#contact-form');
  const formStatus = document.querySelector('#form-status');
  const submitBtn = document.querySelector('#contact-submit-btn');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  let lastSubmitAt = 0;

  const formFields = [
    {
      input: document.querySelector('#c-name'),
      errorEl: document.querySelector('#c-name-error'),
      validate(val) {
        if (!val) return 'Please enter your name.';
        if (val.length < 2) return 'Name must be at least 2 characters.';
        return '';
      }
    },
    {
      input: document.querySelector('#c-email'),
      errorEl: document.querySelector('#c-email-error'),
      validate(val) {
        if (!val) return 'Please enter your email address.';
        if (!emailRegex.test(val)) return 'Please enter a valid email address (e.g. name@domain.com).';
        return '';
      }
    },
    {
      input: document.querySelector('#c-subject'),
      errorEl: document.querySelector('#c-subject-error'),
      validate(val) {
        if (!val) return 'Please enter a subject.';
        if (val.length < 2) return 'Subject must be at least 2 characters.';
        return '';
      }
    },
    {
      input: document.querySelector('#c-message'),
      errorEl: document.querySelector('#c-message-error'),
      validate(val) {
        if (!val) return 'Please enter a message.';
        if (val.length < 10) return 'Message must be at least 10 characters.';
        if (val.length > 2000) return 'Message must be 2000 characters or fewer.';
        return '';
      }
    }
  ].filter((f) => f.input && f.errorEl);

  function setFieldError(field, message) {
    const wrapper = field.input.closest('.field');
    field.errorEl.textContent = message;
    if (message) {
      field.input.setAttribute('aria-invalid', 'true');
      wrapper?.classList.add('is-invalid');
    } else {
      field.input.removeAttribute('aria-invalid');
      wrapper?.classList.remove('is-invalid');
    }
  }

  formFields.forEach((field) => {
    field.input.addEventListener('input', () => {
      if (field.input.getAttribute('aria-invalid') === 'true') {
        const msg = field.validate(field.input.value.trim());
        setFieldError(field, msg);
      }
      if (formStatus && !formStatus.hidden) {
        formStatus.hidden = true;
      }
    });
  });

  contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastSubmitAt < 1200) return;

    let firstInvalid = null;
    formFields.forEach((field) => {
      const trimmed = field.input.value.trim();
      field.input.value = trimmed;
      const errMsg = field.validate(trimmed);
      setFieldError(field, errMsg);
      if (errMsg && !firstInvalid) firstInvalid = field.input;
    });

    if (firstInvalid) {
      if (formStatus) formStatus.hidden = true;
      firstInvalid.focus();
      notify('Please fix the highlighted form fields before submitting.');
      return;
    }

    lastSubmitAt = now;
    const payload = {
      name: document.querySelector('#c-name')?.value.trim() || '',
      email: document.querySelector('#c-email')?.value.trim() || '',
      subject: document.querySelector('#c-subject')?.value.trim() || '',
      message: document.querySelector('#c-message')?.value.trim() || '',
      _subject: `Portfolio Inquiry: ${document.querySelector('#c-subject')?.value.trim() || 'New Message'}`,
      _replyto: document.querySelector('#c-email')?.value.trim() || '',
      _template: 'table'
    };

    const btnLabel = submitBtn?.querySelector('span');
    const originalLabel = btnLabel?.textContent || 'Send Message';
    if (submitBtn) submitBtn.disabled = true;
    if (btnLabel) btnLabel.textContent = 'Sending...';

    try {
      const res = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      const ok = res.ok && (data.success === 'true' || data.success === true || !('success' in data));
      if (!ok) {
        throw new Error(data.message || 'Email service returned an error.');
      }

      if (formStatus) {
        formStatus.textContent = `Message sent! Thank you for reaching out — your note has been delivered to ${TARGET_EMAIL}.`;
        formStatus.hidden = false;
      }
      notify(`Message sent to ${TARGET_EMAIL}!`);
      contactForm.reset();
    } catch {
      const mailtoSubject = encodeURIComponent(payload.subject);
      const mailtoBody = encodeURIComponent(`Name: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}`);
      const mailtoHref = `mailto:${TARGET_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}`;
      if (formStatus) {
        formStatus.innerHTML = `Could not send automatically right now — <a href="${mailtoHref}" style="text-decoration:underline;font-weight:600">click here to send via your email app (${TARGET_EMAIL})</a>.`;
        formStatus.hidden = false;
      }
      notify(`Opening email fallback for ${TARGET_EMAIL}.`);
      const fallbackLink = document.createElement('a');
      fallbackLink.href = mailtoHref;
      document.body.appendChild(fallbackLink);
      fallbackLink.click();
      fallbackLink.remove();
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (btnLabel) btnLabel.textContent = originalLabel;
    }
  });
})();
