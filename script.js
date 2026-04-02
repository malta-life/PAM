let newsTickerInterval;
let sidebarManualMode = false;

// ── PREMIUM LOADER ──
function showLoader(duration = 2000, status = 'Securing Gateway...') {
  const loader = document.getElementById('pam-loader');
  if (!loader) return;

  const statusBar = loader.querySelector('.loader-status');
  const progressBar = loader.querySelector('.loader-progress-bar');
  
  if (statusBar) statusBar.textContent = status;
  if (progressBar) progressBar.style.width = '0%';

  loader.classList.add('active');

  // Simulate progress
  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 15;
    if (progress > 100) progress = 100;
    if (progressBar) progressBar.style.width = `${progress}%`;
    
    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        loader.classList.remove('active');
      }, 400);
    }
  }, duration / 8);

  return new Promise(resolve => setTimeout(resolve, duration + 400));
}

// ── LOGIN FLOW ──
function goToMFA() {
  const email = document.getElementById('inp-email').value;
  const pass = document.getElementById('inp-pass').value;

  // Basic Validation
  if (!email || !email.includes('@matlalife.co.za')) {
    showToast('Please enter a valid Matla email address.');
    return;
  }
  if (!pass || pass.length < 4) {
    showToast('Please enter your password.');
    return;
  }

  document.getElementById('step1').classList.remove('active');
  document.getElementById('step2').classList.add('active');
  document.getElementById('dot1').classList.remove('active');
  document.getElementById('dot1').classList.add('done');
  document.getElementById('dot2').classList.add('active');
  document.getElementById('login-heading').textContent = 'Verify Identity';
  document.getElementById('login-subtext').textContent = 'Enter the 6-digit code from your Microsoft Authenticator app.';
  
  setTimeout(() => { 
    const firstInput = document.querySelector('.otp-digit');
    if (firstInput) firstInput.focus(); 
  }, 300);
}

function goBack() {
  document.getElementById('step2').classList.remove('active');
  document.getElementById('step1').classList.add('active');
  document.getElementById('dot2').classList.remove('active');
  document.getElementById('dot1').classList.remove('done');
  document.getElementById('dot1').classList.add('active');
  document.getElementById('login-heading').textContent = 'Welcome Back';
  document.getElementById('login-subtext').textContent = 'Sign in with your Matla credentials to access your portal.';
}

function otpNext(el, idx) {
  el.value = el.value.replace(/[^0-9]/g, '');
  const inputs = document.querySelectorAll('.otp-digit');
  if (el.value && idx < 5) inputs[idx + 1].focus();
  // Auto-submit visual feedback
  const filled = Array.from(inputs).every(i => i.value);
  if (filled) { document.getElementById('btn-verify').style.animation = 'pulseDot 0.5s ease'; }
}

function doLogin() {
  const btn = document.getElementById('btn-verify') || document.querySelector('.btn-login');
  if (btn) {
    btn.textContent = '🔓 Signing in…';
    btn.disabled = true;
  }
  
  setTimeout(() => {
    showLoader(1200);
    setTimeout(() => {
      const loginPage = document.getElementById('page-login');
      const appShell = document.getElementById('app-shell');
      if (loginPage) loginPage.style.display = 'none';
      if (appShell) appShell.style.display = 'block';
      updateGreeting();
      sessionStorage.setItem('pam_is_logged_in', 'true');
      if (typeof showPage === 'function') showPage('home');
      syncAcademyProgress();
      updateNewsTicker();
      clearInterval(newsTickerInterval);
      newsTickerInterval = setInterval(updateNewsTicker, 600000); 
      handleAutoCollapse();
    }, 400);
  }, 1000);
}

function doLogout() {
  showLoader(1000);
  setTimeout(() => {
    const appShell = document.getElementById('app-shell');
    const loginPage = document.getElementById('page-login');
    if (appShell) appShell.style.display = 'none';
    if (loginPage) loginPage.style.display = 'flex';
    
    sessionStorage.removeItem('pam_is_logged_in');
    sessionStorage.removeItem('pam_current_page');
    goBack(); 
    const btnVerify = document.getElementById('btn-verify');
    if (btnVerify) {
      btnVerify.textContent = 'Verify & Sign In 🔓';
      btnVerify.disabled = false;
    }
    document.querySelectorAll('.otp-digit').forEach(i => i.value = '');
    clearInterval(newsTickerInterval);
    closeProfile();
  }, 400);
}

function syncAcademyProgress() {
  try {
    const academyProfile = JSON.parse(localStorage.getItem('matlaProfile') || '{}');
    if (academyProfile.progress !== undefined) {
      const prg = academyProfile.progress;
      
      // 1. Update overall Academy progress metrics
      const academyPctEls = document.querySelectorAll('.academy-pct, .progress-ring-val[style*="#34C759"]');
      academyPctEls.forEach(el => el.textContent = `${prg}%`);
      
      const cpdCircle = document.querySelector('.progress-ring-circle[stroke="#34C759"]');
      if (cpdCircle) {
        cpdCircle.dataset.pct = prg;
        animateProgressBars();
      }

      // 2. Update text in Academy card on home
      const academyCard = document.querySelector('.hero-card[onclick*="learning"] p');
      if (academyCard) academyCard.textContent = `${prg}% overall progress`;

      // 3. Sync individual courses from Academy data
      // Academy stores course progress in local storage with keys like 'matla_crs_sales'
      const salesProgress = JSON.parse(localStorage.getItem('matla_crs_sales') || '{"progress":0}');
      
      // Update PAM course cards based on title matching or indices
      const courseCards = document.querySelectorAll('#page-learning .course-card');
      if (courseCards.length > 0) {
        // Assume the first card is 'Advice & Financial Planning' or similar
        // Let's look for titles
        courseCards.forEach(card => {
          const title = card.querySelector('h4').textContent;
          if (title.includes('Advice & Financial Planning') || title.includes('Sales Training')) {
            const p = salesProgress.progress || 0;
            const bar = card.querySelector('.progress-bar');
            const label = card.querySelector('.progress-label');
            if (bar) bar.dataset.w = p;
            if (label) label.textContent = p === 100 ? '✓ Completed – Passed' : `${p}% complete`;
            if (p === 100 && bar) bar.style.background = 'linear-gradient(90deg,#34C759,#30D158)';
          }
        });
        animateProgressBars();
      }
    }
  } catch (e) {
    console.warn('Sync Academy: Failed to read progress', e);
  }
}

// ── NAVIGATION ──
async function showPage(name) {
  // Show loader for transitions
  const loaderVisible = await showLoader(800, `Navigating to ${name.charAt(0).toUpperCase() + name.slice(1)}...`);

  document.querySelectorAll('#app-shell .page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.side-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.m-nav-item').forEach(b => b.classList.remove('active'));

  const pg = document.getElementById('page-' + name);
  if (pg) {
    pg.classList.add('active');
    pg.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  const nb = document.getElementById('nav-' + name);
  if (nb) nb.classList.add('active');

  const sb = document.querySelector(`.side-btn[onclick*="showPage('${name}')"]`);
  if (sb) sb.classList.add('active');

  const mb = document.querySelector(`.m-nav-item[onclick*="showPage('${name}')"]`);
  if (mb) mb.classList.add('active');

  sessionStorage.setItem('pam_current_page', name);

  if (name === 'home') setTimeout(animateProgressBars, 200);
  if (name === 'home') setTimeout(initReadTimes, 250);
}
function initReadTimes() {
  document.querySelectorAll('#sec-updates .card-sm').forEach(card => {
    const info = card.querySelector('div:nth-child(2)');
    const p = info.querySelector('p');
    
    setTimeout(() => {
      if (p) p.classList.remove('skeleton-text');
      if (info && !info.querySelector('.read-time')) {
        const words = info.innerText.split(/\s+/).length;
        const time = Math.max(1, Math.ceil(words / 200));
        const span = document.createElement('span');
        span.className = 'read-time';
        span.innerHTML = `⏱️ ${time} min read`;
        info.appendChild(span);
      }
    }, 600);
  });
}

function scrollToSec(id) {
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior:'smooth', block:'start' });
  }, 100);
}

  let currentCategory = 'all';

  function filterProducts(cat, el) {
    currentCategory = cat;
    document.querySelectorAll('#product-tabs .tab-btn').forEach(b => b.classList.remove('active'));
    if (el) el.classList.add('active');
    applyProductFilters();
  }

  function applyProductFilters() {
    const query = (document.getElementById('product-search').value || '').toLowerCase();
    const tiles = document.querySelectorAll('#product-grid .product-tile');
    let visibleCount = 0;

    tiles.forEach(tile => {
      const name = tile.querySelector('h4').textContent.toLowerCase();
      const desc = tile.querySelector('p').textContent.toLowerCase();
      const matchesCat = (currentCategory === 'all' || tile.dataset.cat === currentCategory);
      const matchesSearch = name.includes(query) || desc.includes(query);
      tile.style.display = (matchesCat && matchesSearch) ? '' : 'none';
      if (tile.style.display !== 'none') visibleCount++;
    });

    const noResults = document.getElementById('no-results-msg');
    if (noResults) noResults.style.display = visibleCount === 0 ? 'block' : 'none';
  }

  function openModal(id) {
    document.getElementById(id).classList.add('open');
  }

  function closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }

  // Close modal on overlay click
  document.querySelectorAll('.modal-overlay').forEach(o => {
    o.addEventListener('click', (e) => { if (e.target === o) o.classList.remove('open'); });
  });

  let toastTimer;
  function showToast(msg) {
    const toast = document.getElementById('toast');
    document.getElementById('toast-msg').textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
  }

  function scrollToSection(id) {
    setTimeout(() => {
      const el = document.getElementById(id);
      const offset = 80; // Account for fixed header
      if (el) window.scrollTo({ top: el.offsetTop - offset, behavior: 'smooth' });
    }, 100);
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  window.addEventListener('scroll', () => {
    const btn = document.getElementById('backToTop');
    if (btn) {
      if (window.scrollY > 400) btn.classList.add('show');
      else btn.classList.remove('show');
    }
  });

  // Handle pasting into OTP inputs
  document.addEventListener('DOMContentLoaded', () => {
    const otpInputs = document.getElementById('otp-inputs');
    if (otpInputs) {
      otpInputs.addEventListener('paste', e => {
        const data = e.clipboardData.getData('text').trim();
        if (data.length === 6 && /^\d+$/.test(data)) {
          const inputs = document.querySelectorAll('.otp-digit');
          data.split('').forEach((char, i) => {
            if (inputs[i]) inputs[i].value = char;
          });
          const verifyBtn = document.getElementById('btn-verify');
          if (verifyBtn) verifyBtn.focus();
        }
      });
    }

    const sideOverlay = document.getElementById('side-overlay');
    if (sideOverlay) {
      sideOverlay.addEventListener('click', () => {
        closeSidebar();
        closeProfile();
      });
    }
  });

  // ── SIDEBAR ──
  function toggleSidebar() {
    const panel = document.getElementById('side-panel');
    const overlay = document.getElementById('side-overlay');
    const toggle = document.getElementById('sidebar-toggle');
    panel.classList.toggle('open');
    overlay.classList.toggle('show');
    toggle.classList.toggle('open');
  }

  function closeSidebar() {
    const panel = document.getElementById('side-panel');
    const overlay = document.getElementById('side-overlay');
    const toggle = document.getElementById('sidebar-toggle');
    if (panel) panel.classList.remove('open');
    if (overlay) overlay.classList.remove('show');
    if (toggle) toggle.classList.remove('open');
  }

  // Automatic rail view logic
  function handleAutoCollapse() {
    if (sidebarManualMode) return;
    const panel = document.getElementById('side-panel');
    if (!panel) return;

    if (window.innerWidth <= 768) {
      panel.classList.remove('collapsed');
    } else if (window.innerWidth < 1200) {
      panel.classList.add('collapsed');
    } else {
      panel.classList.remove('collapsed');
    }
  }

  function toggleCollapse() {
    const panel = document.getElementById('side-panel');
    if (panel) {
      panel.classList.toggle('collapsed');
      sidebarManualMode = true; // Disable auto-logic once user interacts
      showToast(panel.classList.contains('collapsed') ? 'Sidebar collapsed' : 'Sidebar expanded');
    }
  }

  function toggleSub(id) {
    const sub = document.getElementById(id);
    const arrowId = 'arrow-' + id.replace('sub-','');
    const arrow = document.getElementById(arrowId);
    sub.classList.toggle('open');
    if (arrow) arrow.style.transform = sub.classList.contains('open') ? 'rotate(180deg)' : '';
  }

// ── ACADEMY HELPERS ──
async function openAcademy() {
  await showLoader(1500, 'Syncing Student Profile...');
  window.location.href = 'Matla Academy/login.html';
}

function switchAcademyWeek(week, btn) {
  const container = btn.closest('.academy-curriculum');
  container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  container.querySelectorAll('.academy-week-panel').forEach(p => {
    p.style.display = 'none';
    p.classList.remove('active');
  });
  const activePanel = document.getElementById('academy-week-' + week);
  if (activePanel) {
    activePanel.style.display = 'block';
    setTimeout(() => activePanel.classList.add('active'), 10);
    if (week === 1 && typeof animateProgressBars === 'function') animateProgressBars();
  }
}

// ── SESSION RESTORATION ──
window.addEventListener('load', () => {
  const isLoggedIn = sessionStorage.getItem('pam_is_logged_in');
  const savedPage = sessionStorage.getItem('pam_current_page');

  if (isLoggedIn === 'true') {
    const loginPage = document.getElementById('page-login');
    const appShell = document.getElementById('app-shell');
    
    if (loginPage) loginPage.style.display = 'none';
    if (appShell) appShell.style.display = 'block';
    
    updateGreeting();
    updateNewsTicker();
    handleAutoCollapse();
    showPage(savedPage || 'home');
  }
});

  // --- EMPLOYEE DATA ---
  const employeesData = {
    'zolani-mpungutye': {
      name: 'Zolani Mpungutye',
      title: 'Chief Executive Officer',
      role: 'Executive Leadership',
      employeeId: 'ML-0001',
      branch: 'Head Office',
      initials: 'ZM',
      details: [
        { label: 'Department', val: 'Executive' },
        { label: 'Line Manager', val: 'N/A' },
        { label: 'Start Date', val: '01 Jan 2020' },
        { label: 'Email', val: 'zolani.m@matlalife.co.za' },
        { label: 'Phone', val: '+27 11 558 2001' },
      ]
    },
    'nomsa-dlamini': {
      name: 'Nomsa Dlamini',
      title: 'Chief Operations Officer',
      role: 'Executive Leadership',
      employeeId: 'ML-0002',
      branch: 'Head Office',
      initials: 'ND',
      details: [
        { label: 'Department', val: 'Operations' },
        { label: 'Line Manager', val: 'Zolani Mpungutye' },
        { label: 'Start Date', val: '15 Mar 2020' },
        { label: 'Email', val: 'nomsa.d@matlalife.co.za' },
        { label: 'Phone', val: '+27 11 558 2002' },
      ]
    },
    'kagiso-sithole': {
      name: 'Kagiso Sithole',
      title: 'Chief Financial Officer',
      role: 'Executive Leadership',
      employeeId: 'ML-0003',
      branch: 'Head Office',
      initials: 'KS',
      details: [
        { label: 'Department', val: 'Finance' },
        { label: 'Line Manager', val: 'Zolani Mpungutye' },
        { label: 'Start Date', val: '01 Feb 2021' },
        { label: 'Email', val: 'kagiso.s@matlalife.co.za' },
        { label: 'Phone', val: '+27 11 558 2003' },
      ]
    },
    'reamogetse-seageole': {
      name: 'Reaogetse Seageole',
      title: 'Head Of JFA',
      role: 'Executive Leadership',
      employeeId: 'ML-0002',
      branch: 'Head Office',
      initials: 'RS',
      details: [
        { label: 'Department', val: 'Operations' },
        { label: 'Line Manager', val: 'Zolani Mpungutye' },
        { label: 'Start Date', val: '15 Mar 2020' },
        { label: 'Email', val: 'reamogetse.s@matlalife.co.za' },
        { label: 'Phone', val: '+27 11 558 2002' },
      ]
    },
    'zanele-khumalo': {
      name: 'Zanele Khumalo',
      title: 'Head of Sales',
      role: 'Sales Leadership',
      employeeId: 'ML-0004',
      branch: 'Head Office',
      initials: 'ZK',
      details: [
        { label: 'Department', val: 'Sales' },
        { label: 'Line Manager', val: 'Zolani Mpungutye' },
        { label: 'Start Date', val: '01 Apr 2021' },
        { label: 'Email', val: 'zanele.k@matlalife.co.za' },
        { label: 'Phone', val: '+27 11 558 2004' },
      ]
    },
    'tshepang-mofomme': {
      name: 'Tshepang Mofomme',
      title: 'Head of L&D',
      role: 'Learning & Development',
      employeeId: 'ML-0004',
      branch: 'Head Office',
      initials: 'TM',
      details: [
        { label: 'Department', val: 'Learning & Development' },
        { label: 'Line Manager', val: 'Zolani Mpungutye' },
        { label: 'Start Date', val: '01 Apr 2021' },
        { label: 'Email', val: 'tshepang.m@matlalife.co.za' },
        { label: 'Phone', val: '+27 11 558 2004' },
      ]
    },
    'david-molete': {
      name: 'David Molete',
      title: 'Regional Manager – JHB',
      role: 'Sales Management',
      employeeId: 'ML-1001',
      branch: 'Johannesburg Branch',
      initials: 'DM',
      details: [
        { label: 'Department', val: 'Sales – JHB' },
        { label: 'Line Manager', val: 'Zanele Khumalo' },
        { label: 'Start Date', val: '01 Jul 2022' },
        { label: 'Email', val: 'david.m@matlalife.co.za' },
        { label: 'Phone', val: '+27 11 558 2101' },
      ]
    },
    'thandi-bosch': {
      name: 'Thandi Bosch',
      title: 'Regional Manager – CPT',
      role: 'Sales Management',
      employeeId: 'ML-1002',
      branch: 'Cape Town Branch',
      initials: 'TB',
      details: [
        { label: 'Department', val: 'Sales – CPT' },
        { label: 'Line Manager', val: 'Zanele Khumalo' },
        { label: 'Start Date', val: '10 Aug 2022' },
        { label: 'Email', val: 'thandi.b@matlalife.co.za' },
        { label: 'Phone', val: '+27 21 558 2102' },
      ]
    },
    'bongani-cele': {
      name: 'Bongani Cele',
      title: 'Regional Manager – DBN',
      role: 'Sales Management',
      employeeId: 'ML-1003',
      branch: 'Durban Branch',
      initials: 'BC',
      details: [
        { label: 'Department', val: 'Sales – DBN' },
        { label: 'Line Manager', val: 'Zanele Khumalo' },
        { label: 'Start Date', val: '05 Sep 2022' },
        { label: 'Email', val: 'bongani.c@matlalife.co.za' },
        { label: 'Phone', val: '+27 31 558 2103' },
      ]
    },
    'sarah-jenkins': {
      name: 'Sarah Jenkins',
      title: 'Branch Manager – Sandton',
      role: 'Branch Management',
      employeeId: 'ML-2001',
      branch: 'Sandton Branch',
      initials: 'SJ',
      details: [
        { label: 'Department', val: 'Sales – Sandton' },
        { label: 'Line Manager', val: 'David Molete' },
        { label: 'Start Date', val: '01 Jan 2023' },
        { label: 'Email', val: 'sarah.j@matlalife.co.za' },
        { label: 'Phone', val: '+27 11 558 2201' },
      ]
    },
    'mike-thompson': {
      name: 'Mike Thompson',
      title: 'Branch Manager – Bellville',
      role: 'Branch Management',
      employeeId: 'ML-2002',
      branch: 'Bellville Branch',
      initials: 'MT',
      details: [
        { label: 'Department', val: 'Sales – Bellville' },
        { label: 'Line Manager', val: 'Thandi Bosch' },
        { label: 'Start Date', val: '15 Feb 2023' },
        { label: 'Email', val: 'mike.t@matlalife.co.za' },
        { label: 'Phone', val: '+27 21 558 2202' },
      ]
    },
    'thabo-mokoena': {
      name: 'Thabo Mokoena',
      title: 'Senior Financial Adviser',
      role: 'Sales - JHB',
      employeeId: 'ML-2847',
      branch: 'Johannesburg Branch',
      initials: 'TM',
      details: [
        { label: 'Department', val: 'Sales – JHB' },
        { label: 'Line Manager', val: 'David Molete' },
        { label: 'Start Date', val: '12 Jan 2022' },
        { label: 'Leave Balance', val: '14 Days', class: 'green' },
        { label: 'RE Exam', val: '✓ Valid', class: 'green' },
        { label: 'CPD Points', val: '14 / 30', class: 'orange' },
        { label: 'Email', val: 'thabo.m@matlalife.co.za' },
        { label: 'Phone', val: '+27 11 558 2847' },
      ]
    },
    'sipho-khumalo': {
      name: 'Sipho Khumalo',
      title: 'Team Lead – Life & Risk',
      role: 'Team Leadership',
      employeeId: 'ML-3001',
      branch: 'Johannesburg Branch',
      initials: 'SK',
      details: [
        { label: 'Department', val: 'Life & Risk' },
        { label: 'Line Manager', val: 'Sarah Jenkins' },
        { label: 'Start Date', val: '01 Mar 2024' },
        { label: 'Email', val: 'sipho.k@matlalife.co.za' },
        { label: 'Phone', val: '+27 11 558 2301' },
      ]
    }
  };


  function animateProgressBars() {
    // Linear bars
    document.querySelectorAll('.progress-bar[data-w]').forEach(bar => {
      bar.style.width = bar.dataset.w + '%';
    });
    // Progress rings
    document.querySelectorAll('.progress-ring-circle[data-pct]').forEach(circle => {
      const circumference = 2 * Math.PI * circle.r.baseVal.value;
      const pct = circle.dataset.pct;
      const offset = circumference - (pct / 100) * circumference;
      circle.style.strokeDasharray = `${circumference} ${circumference}`;
      circle.style.strokeDashoffset = offset;
    });
  }

  // ── PROFILE ──
  function showEmployeeProfile(employeeId) {
    const employee = employeesData[employeeId];
    if (!employee) {
      console.error('Employee data not found for ID:', employeeId);
      return;
    }

    document.getElementById('pp-avatar').textContent = employee.initials;
    document.getElementById('pp-name').textContent = employee.name;
    document.getElementById('pp-role').textContent = employee.title;
    document.getElementById('pp-emp').textContent = `Employee #${employee.employeeId} · ${employee.branch}`;

    const detailsContainer = document.getElementById('pp-details-container');
    detailsContainer.innerHTML = ''; // Clear previous details

  // Enhanced visual: Add a summary progress bar at the top of the details
    employee.details.forEach(detail => {
      const row = document.createElement('div');
      row.className = 'pp-row';
    row.innerHTML = `<span class="label">${detail.label}</span><span class="val ${detail.class || ''}">${detail.val === '✓ Valid' ? '✅ ' + detail.val : detail.val}</span>`;
      detailsContainer.appendChild(row);
    });

    document.getElementById('profile-panel').classList.add('open');
    document.getElementById('side-overlay').classList.add('show');
  }

  function closeProfile() {
    document.getElementById('profile-panel').classList.remove('open');
    if (!document.getElementById('side-panel').classList.contains('open')) {
      document.getElementById('side-overlay').classList.remove('show');
    }
  }

  // Wrapper for current user's profile
  function openProfile() {
    showEmployeeProfile('thabo-mokoena');
  }

  // ── GREETING ──
  function updateGreeting() {
    const now = new Date();
    const h = now.getHours();
    const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const opts = { weekday:'long', year:'numeric', month:'long', day:'numeric' };
    const dateStr = now.toLocaleDateString('en-ZA', opts);
    const el = document.getElementById('hero-greeting');
    if (el) el.textContent = dateStr + ' · ' + greet + ',';
  }

  // Keyboard listeners for OTP and Modals
  document.addEventListener('keydown', e => {
    if (e.key === 'Backspace') {
      const active = document.activeElement;
      if (active && active.classList.contains('otp-digit') && !active.value) {
        const inputs = document.querySelectorAll('.otp-digit');
        const idx = Array.from(inputs).indexOf(active);
        if (idx > 0) { inputs[idx-1].focus(); inputs[idx-1].value = ''; }
      }
    }
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open').forEach(m => closeModal(m.id));
      closeProfile();
      closeSidebar();
    }
  });

  // Start clock for greeting
  setInterval(updateGreeting, 60000);

  // ── NEWS FETCHER ──
  async function updateNewsTicker() {
    try {
      // Using a public news aggregator API (No API key required for this endpoint)
      const response = await fetch('https://ok.surf/api/v1/cors/news-feed');
      if (!response.ok) throw new Error('Network response was not ok');
      
      const data = await response.json();
      
      // Extract news from 'Business' category for financial relevance
      const financialNews = data.Business || [];
      
      if (financialNews.length > 0) {
        // Format: Source: Title | Source: Title ...
        const newsString = financialNews.slice(0, 10).map(item => {
          return `<strong>${item.source}:</strong> ${item.title}`;
        }).join(' &nbsp;&nbsp;|&nbsp;&nbsp; ');

        // Update all ticker text elements to maintain the seamless loop animation
        document.querySelectorAll('.ticker-text').forEach(el => {
          el.innerHTML = newsString;
        });
      }
    } catch (error) {
      console.warn('News Fetcher: Unable to load live news. Using fallback headlines.', error);
    }
  }

  // Function to be called from hierarchy cards
  function openEmployeeDetails(employeeId) {
    showEmployeeProfile(employeeId);
  }
