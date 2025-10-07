// MentorPK SPA Scripts
// - Smooth scrolling, sticky nav toggle
// - Dummy dataset + render + filter
// - Modal contact and form validation
// - CSS-only reveal toggled via IntersectionObserver

(function () {
  const $ = (sel, parent = document) => parent.querySelector(sel);
  const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

  // Year in footer
  $('#year').textContent = new Date().getFullYear();

  // Mobile nav toggle
  const navToggle = $('.nav-toggle');
  const navLinks = $('.nav-links');
  navToggle.addEventListener('click', () => {
    const willOpen = !navLinks.classList.contains('show');
    navLinks.classList.toggle('show', willOpen);
    navToggle.setAttribute('aria-expanded', String(willOpen));
  });
  // Close menu on link click (mobile)
  $$('.nav-links a').forEach((a) => a.addEventListener('click', () => navLinks.classList.remove('show')));

  // Smooth scroll is via CSS; ensure focus management for accessibility
  $$('.nav-links a, .hero-cta .btn').forEach((link) => {
    link.addEventListener('click', (e) => {
      const hash = link.getAttribute('href');
      if (hash && hash.startsWith('#')) {
        const target = document.querySelector(hash);
        if (target) {
          // Delay focus until after scroll
          setTimeout(() => target.setAttribute('tabindex', '-1'), 0);
          setTimeout(() => target.focus({ preventScroll: true }), 300);
        }
      }
    });
  });

  // Reveal on scroll (CSS classes only)
  const revealItems = $$('.reveal');
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    },
    { threshold: 0.12 }
  );
  revealItems.forEach((el) => io.observe(el));

  // Dummy mentors dataset
  const mentors = [
    {
      id: 'm1',
      name: 'Ayesha Khan',
      title: 'Senior Product Manager',
      industry: 'Product',
      skills: ['Roadmapping', 'Discovery', 'Metrics'],
      years: 8,
      rate: 60,
      rating: 4.8,
      initials: 'AK',
    },
    {
      id: 'm2',
      name: 'Ali Raza',
      title: 'Staff Software Engineer',
      industry: 'Engineering',
      skills: ['JavaScript', 'React', 'System Design'],
      years: 10,
      rate: 75,
      rating: 4.9,
      initials: 'AR',
    },
    {
      id: 'm3',
      name: 'Sara Ahmed',
      title: 'UX Designer',
      industry: 'Design',
      skills: ['UX Research', 'Wireframing', 'Prototyping'],
      years: 6,
      rate: 55,
      rating: 4.7,
      initials: 'SA',
    },
    {
      id: 'm4',
      name: 'Bilal Malik',
      title: 'Data Scientist',
      industry: 'Data',
      skills: ['Python', 'ML', 'MLOps'],
      years: 7,
      rate: 70,
      rating: 4.6,
      initials: 'BM',
    },
    {
      id: 'm5',
      name: 'Noor Fatima',
      title: 'Marketing Strategist',
      industry: 'Marketing',
      skills: ['SEO', 'Content', 'Brand'],
      years: 9,
      rate: 50,
      rating: 4.5,
      initials: 'NF',
    },
    {
      id: 'm6',
      name: 'Hamza Siddiqui',
      title: 'Cloud Architect',
      industry: 'Engineering',
      skills: ['AWS', 'DevOps', 'Kubernetes'],
      years: 11,
      rate: 85,
      rating: 5.0,
      initials: 'HS',
    },
  ];

  // Populate industry select
  const industrySelect = $('#industrySelect');
  const industries = Array.from(new Set(mentors.map((m) => m.industry))).sort();
  industries.forEach((ind) => {
    const opt = document.createElement('option');
    opt.value = ind;
    opt.textContent = ind;
    industrySelect.appendChild(opt);
  });

  // Render mentors
  const grid = $('#mentorsGrid');
  function createMentorCard(m) {
    const card = document.createElement('article');
    card.className = 'mentor-card';
    card.innerHTML = `
      <div class="mentor-media">${m.initials}</div>
      <div class="mentor-body">
        <h3 class="mentor-name">${m.name}</h3>
        <p class="mentor-title">${m.title} • ${m.industry}</p>
        <div class="mentor-meta">
          ${m.skills.slice(0,3).map((s)=>`<span class="badge">${s}</span>`).join('')}
          <span class="rate">$${m.rate}/hr</span>
        </div>
        <div class="mentor-meta">
          <span>${m.years} yrs exp</span>
          <span class="stars">${'★'.repeat(Math.round(m.rating))}</span>
        </div>
      </div>
      <div class="mentor-actions">
        <button class="btn btn-primary" data-contact-mentor data-id="${m.id}">Contact Mentor</button>
      </div>
    `;
    return card;
  }

  function renderMentors(list) {
    grid.innerHTML = '';
    if (!list.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No mentors match your search.';
      empty.style.color = '#475569';
      grid.appendChild(empty);
      return;
    }
    list.forEach((m) => grid.appendChild(createMentorCard(m)));
  }

  // Filtering
  const searchInput = $('#searchInput');
  function applyFilters() {
    const q = searchInput.value.trim().toLowerCase();
    const ind = industrySelect.value;
    const filtered = mentors.filter((m) => {
      const matchesIndustry = !ind || m.industry === ind;
      const inName = m.name.toLowerCase().includes(q);
      const inSkills = m.skills.some((s) => s.toLowerCase().includes(q));
      return matchesIndustry && (q ? inName || inSkills : true);
    });
    renderMentors(filtered);
  }
  searchInput.addEventListener('input', applyFilters);
  industrySelect.addEventListener('change', applyFilters);

  // Initial render
  renderMentors(mentors);

  // Modal logic
  const modal = $('#mentorModal');
  const mentorContactForm = $('#mentorContactForm');

  function openModal(mentorId) {
    $('#mentorId').value = mentorId;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#mc_name').focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-contact-mentor]');
    if (btn) {
      const id = btn.getAttribute('data-id');
      openModal(id);
    }
    if (e.target.matches('[data-close-modal]')) {
      closeModal();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  // Form validation helpers
  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }
  function setError(id, message) {
    const el = document.getElementById(id);
    el.textContent = message || '';
  }

  // Contact page form
  $('#contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#name').value.trim();
    const email = $('#email').value.trim();
    const message = $('#message').value.trim();

    let ok = true;
    if (!name) { setError('nameError', 'Please enter your name'); ok = false; } else setError('nameError');
    if (!email || !validateEmail(email)) { setError('emailError', 'Enter a valid email'); ok = false; } else setError('emailError');
    if (!message) { setError('messageError', 'Please enter a message'); ok = false; } else setError('messageError');

    if (!ok) return;
    // Simulate success
    $('#contactSuccess').hidden = false;
    e.target.reset();
  });

  // Mentor modal form
  mentorContactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#mc_name').value.trim();
    const email = $('#mc_email').value.trim();
    const message = $('#mc_message').value.trim();

    let ok = true;
    if (!name) { setError('mc_nameError', 'Please enter your name'); ok = false; } else setError('mc_nameError');
    if (!email || !validateEmail(email)) { setError('mc_emailError', 'Enter a valid email'); ok = false; } else setError('mc_emailError');
    if (!message) { setError('mc_messageError', 'Please enter a message'); ok = false; } else setError('mc_messageError');

    if (!ok) return;
    $('#mentorSuccess').hidden = false;
    setTimeout(() => { closeModal(); mentorContactForm.reset(); $('#mentorSuccess').hidden = true; }, 800);
  });
})();

