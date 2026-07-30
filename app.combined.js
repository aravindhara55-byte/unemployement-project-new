/* ==========================================================================
   Combined Application Script: SkillBridge Local
   Concatenation order: data.js -> state.js -> map.js -> components.js -> app.js
   (import/export statements removed since this is now a single non-module script)
   ========================================================================== */


/* ---------------------------- data.js ---------------------------- */

/* Dataset configuration for SkillBridge Local */

// Reference user location center (e.g., Central City Center: 40.7128, -74.0060)
const DEFAULT_USER_LOCATION = {
  lat: 40.7128,
  lng: -74.0060,
  address: "Downtown Central Square"
};

const SKILL_CATEGORIES = [
  { id: 'all', label: 'All Skilled Help', icon: '⚡' },
  { id: 'electrical', label: 'Electrician & Wiring', icon: '🔌' },
  { id: 'plumbing', label: 'Plumbing & Pipefitting', icon: '🚰' },
  { id: 'tech', label: 'Web & Tech Support', icon: '💻' },
  { id: 'carpentry', label: 'Carpentry & Woodwork', icon: '🔨' },
  { id: 'gardening', label: 'Landscaping & Gardening', icon: '🌿' },
  { id: 'tutoring', label: 'Tutoring & Languages', icon: '📚' },
  { id: 'caretaking', label: 'Elder Care & Childcare', icon: '❤️' },
  { id: 'autocare', label: 'Auto Mechanics', icon: '🚗' },
  { id: 'events', label: 'Catering & Event Support', icon: '🎉' }
];

// No fake example profiles by default - only real users who register on the website
const INITIAL_WORKERS = [];

// No fake example requests by default - only real requests posted by users
const INITIAL_JOB_REQUESTS = [];


/* ---------------------------- state.js ---------------------------- */

/* State Management & Filter Module */

class AppState {
  constructor() {
    this.currentMode = 'seekers'; // 'seekers' | 'register' | 'requests'
    this.currentViewMode = 'grid'; // 'grid' | 'map'
    this.theme = localStorage.getItem('skillbridge_theme') || 'dark';

    // Filters
    this.searchQuery = '';
    this.selectedCategory = 'all';
    this.maxDistanceKm = 10;
    this.maxHourlyRate = 100;
    this.sortBy = 'distance'; // 'distance' | 'rating' | 'rate_asc' | 'experience'

    // Workers state (persisted in LocalStorage)
    const storedWorkers = localStorage.getItem('skillbridge_workers');
    if (storedWorkers) {
      try {
        this.workers = JSON.parse(storedWorkers);
      } catch (e) {
        this.workers = [...INITIAL_WORKERS];
      }
    } else {
      this.workers = [...INITIAL_WORKERS];
    }

    // Job requests state
    const storedRequests = localStorage.getItem('skillbridge_requests');
    if (storedRequests) {
      try {
        this.jobRequests = JSON.parse(storedRequests);
      } catch (e) {
        this.jobRequests = [...INITIAL_JOB_REQUESTS];
      }
    } else {
      this.jobRequests = [...INITIAL_JOB_REQUESTS];
    }

    this.selectedWorker = null;
    this.listeners = [];
  }

  subscribe(listener) {
    this.listeners.push(listener);
  }

  notify() {
    this.listeners.forEach(fn => fn(this));
  }

  setTheme(theme) {
    this.theme = theme;
    localStorage.setItem('skillbridge_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    this.notify();
  }

  toggleTheme() {
    const nextTheme = this.theme === 'dark' ? 'light' : 'dark';
    this.setTheme(nextTheme);
  }

  setMode(mode) {
    this.currentMode = mode;
    this.notify();
  }

  setViewMode(viewMode) {
    this.currentViewMode = viewMode;
    this.notify();
  }

  setFilters({ searchQuery, selectedCategory, maxDistanceKm, maxHourlyRate, sortBy }) {
    if (searchQuery !== undefined) this.searchQuery = searchQuery;
    if (selectedCategory !== undefined) this.selectedCategory = selectedCategory;
    if (maxDistanceKm !== undefined) this.maxDistanceKm = Number(maxDistanceKm);
    if (maxHourlyRate !== undefined) this.maxHourlyRate = Number(maxHourlyRate);
    if (sortBy !== undefined) this.sortBy = sortBy;
    this.notify();
  }

  setSelectedWorker(worker) {
    this.selectedWorker = worker;
    this.notify();
  }

  addWorker(newWorkerData) {
    const newWorker = {
      id: 'w-' + Date.now(),
      ...newWorkerData,
      avatar: newWorkerData.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
      rating: 5.0,
      reviewsCount: 1,
      verified: true,
      distanceKm: (Math.random() * 2 + 0.3).toFixed(1), // Simulating nearby distance
      lat: DEFAULT_USER_LOCATION.lat + (Math.random() - 0.5) * 0.02,
      lng: DEFAULT_USER_LOCATION.lng + (Math.random() - 0.5) * 0.02
    };

    this.workers.unshift(newWorker);
    localStorage.setItem('skillbridge_workers', JSON.stringify(this.workers));
    this.notify();
    return newWorker;
  }

  addJobRequest(newRequestData) {
    const newRequest = {
      id: 'req-' + Date.now(),
      ...newRequestData,
      distanceKm: (Math.random() * 2 + 0.2).toFixed(1),
      postedAgo: 'Just now'
    };

    this.jobRequests.unshift(newRequest);
    localStorage.setItem('skillbridge_requests', JSON.stringify(this.jobRequests));
    this.notify();
    return newRequest;
  }

  getFilteredWorkers() {
    return this.workers.filter(worker => {
      // Category filter
      if (this.selectedCategory !== 'all' && worker.category !== this.selectedCategory) {
        return false;
      }
      // Distance filter
      if (Number(worker.distanceKm) > this.maxDistanceKm) {
        return false;
      }
      // Rate filter
      if (worker.hourlyRate > this.maxHourlyRate) {
        return false;
      }
      // Search query filter
      if (this.searchQuery.trim() !== '') {
        const query = this.searchQuery.toLowerCase();
        const matchesName = worker.name.toLowerCase().includes(query);
        const matchesTitle = worker.title.toLowerCase().includes(query);
        const matchesSkills = worker.skills.some(s => s.toLowerCase().includes(query));
        const matchesBio = worker.bio.toLowerCase().includes(query);
        if (!matchesName && !matchesTitle && !matchesSkills && !matchesBio) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      if (this.sortBy === 'distance') {
        return Number(a.distanceKm) - Number(b.distanceKm);
      } else if (this.sortBy === 'rating') {
        return b.rating - a.rating;
      } else if (this.sortBy === 'rate_asc') {
        return a.hourlyRate - b.hourlyRate;
      } else if (this.sortBy === 'experience') {
        return (b.experienceYears || 0) - (a.experienceYears || 0);
      }
      return 0;
    });
  }
}

const state = new AppState();


/* ---------------------------- map.js ---------------------------- */

/* Interactive Map Module */

let mapInstance = null;
let markersGroup = null;
let radiusCircle = null;

function initMap(containerId, onMarkerClick) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (mapInstance) {
    mapInstance.remove();
    mapInstance = null;
  }

  // Initialize Leaflet Map
  mapInstance = L.map(containerId, {
    center: [DEFAULT_USER_LOCATION.lat, DEFAULT_USER_LOCATION.lng],
    zoom: 14,
    zoomControl: false
  });

  // Add zoom control at top right
  L.control.zoom({ position: 'topright' }).addTo(mapInstance);

  // CartoDB Dark/Light Tiles
  const tileUrl = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
  L.tileLayer(tileUrl, {
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap',
    maxZoom: 19
  }).addTo(mapInstance);

  // User location marker
  const userIcon = L.divIcon({
    className: 'user-home-pin',
    html: `<div style="background:#6366f1; width:18px; height:18px; border-radius:50%; border:3px solid white; box-shadow: 0 0 12px #6366f1;"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });

  L.marker([DEFAULT_USER_LOCATION.lat, DEFAULT_USER_LOCATION.lng], { icon: userIcon })
    .addTo(mapInstance)
    .bindTooltip("Your Location (Downtown Square)", { permanent: false, direction: 'top' });

  markersGroup = L.layerGroup().addTo(mapInstance);
}

function updateMapMarkers(workers, radiusKm, onWorkerSelect) {
  if (!mapInstance || !markersGroup) return;

  // Clear existing markers
  markersGroup.clearLayers();

  // Draw or update radius circle
  if (radiusCircle) {
    mapInstance.removeLayer(radiusCircle);
  }

  const radiusMeters = radiusKm * 1000;
  radiusCircle = L.circle([DEFAULT_USER_LOCATION.lat, DEFAULT_USER_LOCATION.lng], {
    color: '#6366f1',
    fillColor: '#6366f1',
    fillOpacity: 0.08,
    radius: radiusMeters,
    weight: 1.5,
    dashArray: '4, 8'
  }).addTo(mapInstance);

  workers.forEach(worker => {
    const customIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `
        <div class="pin-pulse-ring"></div>
        <div class="pin-avatar-circle">
          <img src="${worker.avatar}" alt="${worker.name}" />
        </div>
      `,
      iconSize: [44, 44],
      iconAnchor: [22, 22]
    });

    const marker = L.marker([worker.lat, worker.lng], { icon: customIcon });

    const popupContent = `
      <div class="map-popup-card">
        <div class="map-popup-title">${worker.name}</div>
        <div class="map-popup-sub">${worker.categoryLabel}</div>
        <div style="display:flex; justify-between; align-items:center; margin-top:0.4rem;">
          <span class="map-popup-badge">$${worker.hourlyRate}/hr</span>
          <span style="font-size:0.8rem; color:#9ca3af;">📍 ${worker.distanceKm} km</span>
        </div>
        <button id="pop-btn-${worker.id}" style="margin-top:0.6rem; width:100%; padding:0.4rem; background:#6366f1; color:white; border:none; border-radius:6px; font-weight:600; font-size:0.8rem; cursor:pointer;">
          View Full Resume & Profile
        </button>
      </div>
    `;

    marker.bindPopup(popupContent);
    marker.on('popupopen', () => {
      const btn = document.getElementById(`pop-btn-${worker.id}`);
      if (btn) {
        btn.addEventListener('click', () => {
          onWorkerSelect(worker);
        });
      }
    });

    markersGroup.addLayer(marker);
  });
}


/* ---------------------------- components.js ---------------------------- */

/* Component Generator Functions */

function renderCategoryPills(activeCategoryId) {
  return SKILL_CATEGORIES.map(cat => `
    <button class="cat-pill ${cat.id === activeCategoryId ? 'active' : ''}" data-category="${cat.id}">
      <span>${cat.icon}</span>
      <span>${cat.label}</span>
    </button>
  `).join('');
}

function renderWorkerCard(worker) {
  const skillsHtml = (worker.skills || []).slice(0, 3).map(s => `
    <span class="skill-chip">${s}</span>
  `).join('');

  const extraSkillsCount = (worker.skills || []).length > 3 ? worker.skills.length - 3 : 0;

  return `
    <div class="talent-card animate-fade-in" data-id="${worker.id}">
      <div class="talent-card-header">
        <div class="avatar-wrapper">
          <img class="avatar-img" src="${worker.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80'}" alt="${worker.name}" />
          <span class="status-dot ${worker.status}"></span>
        </div>
        <div class="talent-info">
          <div class="talent-name-row">
            <h3 class="talent-name">${worker.name}</h3>
            ${worker.verified ? `<span class="verified-badge" title="Verified Skill & ID">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
            </span>` : ''}
          </div>
          <div class="talent-category">${worker.categoryLabel || 'Skilled Help'}</div>
          <div class="talent-distance">
            <span>📍 ${worker.distanceKm || '0.5'} km away</span>
            <span>•</span>
            <span style="color: var(--accent-warning); font-weight:700;">★ ${worker.rating || '5.0'}</span>
          </div>
        </div>
      </div>

      <p class="talent-bio">${worker.bio}</p>

      <div class="skill-tags-list">
        ${skillsHtml}
        ${extraSkillsCount > 0 ? `<span class="skill-chip" style="background:var(--bg-glass-border); color:var(--text-muted);">+${extraSkillsCount} more</span>` : ''}
      </div>

      <div class="talent-card-footer">
        <div class="rate-box">
          <span class="rate-amount">$${worker.hourlyRate}<span class="rate-unit">/hr</span></span>
          <span style="font-size:0.75rem; color:var(--text-muted);">${worker.statusLabel || 'Available'}</span>
        </div>
        <button class="btn-primary btn-sm view-profile-btn" data-id="${worker.id}">
          View Resume & Contact
        </button>
      </div>
    </div>
  `;
}

function renderWorkerModalContent(worker) {
  if (!worker) return '';

  const workHistory = worker.resume?.workHistory || [
    { role: 'Independent Professional', company: 'Self-Employed / Freelance', duration: 'Recent', description: worker.bio }
  ];

  const workHistoryHtml = workHistory.map(item => `
    <div class="experience-item">
      <div class="exp-role">${item.role}</div>
      <div class="exp-company">${item.company}</div>
      <div class="exp-date">${item.duration}</div>
      <p style="font-size:0.88rem; color:var(--text-muted);">${item.description}</p>
    </div>
  `).join('');

  const skillsChipsHtml = (worker.skills || []).map(s => `
    <span class="skill-chip" style="font-size:0.85rem; padding:0.3rem 0.8rem; background:var(--bg-secondary); border-color:var(--accent-primary);">${s}</span>
  `).join('');

  return `
    <div class="modal-header">
      <div class="flex items-center gap-3">
        <img src="${worker.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80'}" style="width:56px; height:56px; border-radius:50%; object-fit:cover; border:2px solid var(--accent-primary);" />
        <div>
          <h2 style="font-size:1.3rem;">${worker.name}</h2>
          <div style="font-size:0.85rem; color:var(--accent-primary); font-weight:600;">${worker.title || worker.categoryLabel}</div>
        </div>
      </div>
      <button class="modal-close-btn" id="close-modal-x">&times;</button>
    </div>

    <div class="modal-body">
      <!-- Quick Info Bar -->
      <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:0.8rem; background:var(--bg-primary); padding:1rem; border-radius:var(--radius-md); border:1px solid var(--border-color); margin-bottom:1.5rem; text-align:center;">
        <div>
          <div style="font-size:0.75rem; color:var(--text-muted);">HOURLY RATE</div>
          <div style="font-size:1.2rem; font-weight:800; color:var(--accent-success);">$${worker.hourlyRate}/hr</div>
        </div>
        <div>
          <div style="font-size:0.75rem; color:var(--text-muted);">DISTANCE</div>
          <div style="font-size:1.1rem; font-weight:700;">📍 ${worker.distanceKm} km</div>
        </div>
        <div>
          <div style="font-size:0.75rem; color:var(--text-muted);">RATING</div>
          <div style="font-size:1.1rem; font-weight:700; color:var(--accent-warning);">★ ${worker.rating || '5.0'}</div>
        </div>
        <div>
          <div style="font-size:0.75rem; color:var(--text-muted);">STATUS</div>
          <div style="font-size:0.9rem; font-weight:700; color:var(--accent-success);">${worker.statusLabel || 'Available'}</div>
        </div>
      </div>

      <!-- Action buttons -->
      <div class="flex gap-3" style="margin-bottom:1.5rem;">
        <button class="btn-primary" id="open-hire-modal-btn" style="flex:1; justify-content:center;">
          🤝 Direct Hire / Offer Work
        </button>
        <button class="btn-secondary" id="call-worker-btn" style="gap:0.4rem;">
          📞 Call ${worker.phone}
        </button>
      </div>

      <!-- Resume Document Container -->
      <div class="resume-preview-box">
        <div style="display:flex; justify-between; align-items:center; margin-bottom:1rem; border-bottom:2px solid var(--accent-primary); padding-bottom:0.5rem;">
          <div>
            <h3 style="font-size:1.2rem; font-family:var(--font-display);">JOB RESUME</h3>
            <span style="font-size:0.8rem; color:var(--text-muted);">Registered Candidate Profile & Skills</span>
          </div>
          <button class="btn-secondary btn-sm" id="download-resume-btn">
            📄 Print / Save Resume
          </button>
        </div>

        <div style="margin-bottom:1.2rem;">
          <div class="resume-section-title">PROFESSIONAL SUMMARY</div>
          <p style="color:var(--text-muted); font-size:0.92rem; line-height:1.6;">${worker.resume?.summary || worker.bio}</p>
        </div>

        <div style="margin-bottom:1.2rem;">
          <div class="resume-section-title">WORK EXPERIENCE</div>
          ${workHistoryHtml}
        </div>

        <div style="margin-bottom:1.2rem;">
          <div class="resume-section-title">CONTACT INFORMATION</div>
          <div style="font-size:0.9rem; color:var(--text-muted);">
            📧 Email: <strong>${worker.email || 'Provided upon contact'}</strong><br/>
            📱 Phone: <strong>${worker.phone || 'Provided upon contact'}</strong>
          </div>
        </div>

        <div>
          <div class="resume-section-title">SKILLS & COMPETENCIES</div>
          <div class="flex gap-2" style="flex-wrap:wrap;">
            ${skillsChipsHtml}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderRegistrationWizard(currentStep, formData) {
  return `
    <div class="wizard-card animate-fade-in">
      <div class="section-header text-center">
        <h2 class="section-title">Create Your Job Seeker Profile</h2>
        <p class="section-subtitle">Register your skills and work experience so nearby people looking for help can find and hire you directly.</p>
      </div>

      <div class="wizard-steps">
        <div class="step-indicator ${currentStep >= 1 ? (currentStep > 1 ? 'completed' : 'active') : ''}">1</div>
        <div class="step-indicator ${currentStep >= 2 ? (currentStep > 2 ? 'completed' : 'active') : ''}">2</div>
        <div class="step-indicator ${currentStep >= 3 ? (currentStep > 3 ? 'completed' : 'active') : ''}">3</div>
        <div class="step-indicator ${currentStep >= 4 ? 'active' : ''}">4</div>
      </div>

      <form id="seeker-register-form">
        ${currentStep === 1 ? `
          <!-- Step 1: Personal Details -->
          <h3 style="margin-bottom:1rem; font-size:1.1rem;">Step 1: Your Name & Contact Details</h3>
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group">
              <label class="form-label">Full Name *</label>
              <input type="text" class="form-control form-control-no-icon" id="reg-name" required value="${formData.name || ''}" placeholder="e.g. Alex Morgan" />
            </div>
            <div class="form-group">
              <label class="form-label">Phone Number *</label>
              <input type="tel" class="form-control form-control-no-icon" id="reg-phone" required value="${formData.phone || ''}" placeholder="e.g. +1 (555) 019-2831" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Email Address *</label>
            <input type="email" class="form-control form-control-no-icon" id="reg-email" required value="${formData.email || ''}" placeholder="alex.morgan@email.com" />
          </div>
          <div class="form-group">
            <label class="form-label">Your Location / Neighborhood *</label>
            <input type="text" class="form-control form-control-no-icon" id="reg-location" required value="${formData.location || ''}" placeholder="e.g. Downtown, Central Avenue" />
          </div>
        ` : ''}

        ${currentStep === 2 ? `
          <!-- Step 2: Skills & Service Category -->
          <h3 style="margin-bottom:1rem; font-size:1.1rem;">Step 2: Select Skills & Hourly Rate</h3>
          <div class="form-group">
            <label class="form-label">Primary Category *</label>
            <select class="form-control form-control-no-icon" id="reg-category" required>
              <option value="electrical" ${formData.category === 'electrical' ? 'selected' : ''}>Electrician & Wiring</option>
              <option value="plumbing" ${formData.category === 'plumbing' ? 'selected' : ''}>Plumbing & Pipefitting</option>
              <option value="tech" ${formData.category === 'tech' ? 'selected' : ''}>Web & Tech Support</option>
              <option value="carpentry" ${formData.category === 'carpentry' ? 'selected' : ''}>Carpentry & Woodwork</option>
              <option value="gardening" ${formData.category === 'gardening' ? 'selected' : ''}>Landscaping & Gardening</option>
              <option value="tutoring" ${formData.category === 'tutoring' ? 'selected' : ''}>Tutoring & Languages</option>
              <option value="caretaking" ${formData.category === 'caretaking' ? 'selected' : ''}>Elder Care & Childcare</option>
              <option value="autocare" ${formData.category === 'autocare' ? 'selected' : ''}>Auto Mechanics</option>
              <option value="events" ${formData.category === 'events' ? 'selected' : ''}>Catering & Event Support</option>
            </select>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group">
              <label class="form-label">Hourly Rate ($/hr) *</label>
              <input type="number" min="5" max="200" class="form-control form-control-no-icon" id="reg-rate" required value="${formData.hourlyRate || 25}" />
            </div>
            <div class="form-group">
              <label class="form-label">Years of Experience</label>
              <input type="number" min="0" max="50" class="form-control form-control-no-icon" id="reg-exp" value="${formData.experienceYears || 2}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">List Your Specific Skills (comma separated) *</label>
            <input type="text" class="form-control form-control-no-icon" id="reg-skills" required value="${formData.skillsStr || ''}" placeholder="e.g. House Wiring, Appliance Repair, Circuit Inspection" />
          </div>
        ` : ''}

        ${currentStep === 3 ? `
          <!-- Step 3: Job Resume & Bio -->
          <h3 style="margin-bottom:1rem; font-size:1.1rem;">Step 3: Professional Bio & Resume Details</h3>
          <div class="form-group">
            <label class="form-label">About You / Professional Bio *</label>
            <textarea class="form-control form-control-no-icon" id="reg-bio" rows="3" required placeholder="Describe your background, work ethic, and services you provide...">${formData.bio || ''}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Resume / Work Experience Summary *</label>
            <textarea class="form-control form-control-no-icon" id="reg-summary" rows="3" required placeholder="Detail your previous jobs, projects, or training...">${formData.summary || ''}</textarea>
          </div>
        ` : ''}

        ${currentStep === 4 ? `
          <!-- Step 4: Availability & Confirmation -->
          <h3 style="margin-bottom:1rem; font-size:1.1rem;">Step 4: Availability & Publish Profile</h3>
          <div class="form-group">
            <label class="form-label">Current Work Availability *</label>
            <select class="form-control form-control-no-icon" id="reg-status">
              <option value="available" selected>🟢 Available Now (Full-Time or Immediate Hire)</option>
              <option value="part-time">🟡 Available Part-Time / Weekends</option>
            </select>
          </div>

          <div class="resume-preview-box" style="margin-bottom:1.5rem;">
            <h4 style="color:var(--accent-secondary); margin-bottom:0.5rem;">Ready to Publish</h4>
            <p style="font-size:0.88rem; color:var(--text-muted);">Your original profile will be published live so nearby employers searching for skilled help can discover and contact you directly.</p>
          </div>
        ` : ''}

        <!-- Wizard Navigation Buttons -->
        <div class="flex justify-between items-center" style="margin-top:1.5rem; border-top:1px solid var(--border-color); padding-top:1.2rem;">
          ${currentStep > 1 ? `
            <button type="button" class="btn-secondary" id="wiz-prev-btn">← Previous Step</button>
          ` : `<div></div>`}

          ${currentStep < 4 ? `
            <button type="button" class="btn-primary" id="wiz-next-btn">Next Step →</button>
          ` : `
            <button type="submit" class="btn-primary" style="background:var(--accent-success);">🚀 Publish My Profile Live</button>
          `}
        </div>
      </form>
    </div>
  `;
}

function renderJobRequestCard(request) {
  return `
    <div class="talent-card animate-fade-in">
      <div style="display:flex; justify-between; align-items:flex-start; margin-bottom:0.6rem;">
        <span class="cat-pill active" style="font-size:0.75rem; padding:0.2rem 0.6rem;">${(request.category || 'help').toUpperCase()}</span>
        <span style="font-size:0.8rem; color:var(--accent-danger); font-weight:700; background:rgba(239,68,68,0.1); padding:0.2rem 0.5rem; border-radius:4px;">${request.urgency || 'Urgent'}</span>
      </div>

      <h3 style="font-size:1.1rem; margin-bottom:0.4rem;">${request.title}</h3>
      <p style="font-size:0.88rem; color:var(--text-muted); margin-bottom:1rem;">${request.description}</p>

      <div style="margin-top:auto; padding-top:0.8rem; border-top:1px solid var(--border-color); display:flex; justify-between; align-items:center;">
        <div>
          <span style="font-weight:800; color:var(--accent-success); font-size:1.1rem;">${request.budget}</span>
          <div style="font-size:0.75rem; color:var(--text-muted);">Posted by ${request.clientName} • ${request.postedAgo || 'Recently'}</div>
        </div>
        <button class="btn-primary btn-sm apply-job-btn" data-id="${request.id}">
          Express Interest
        </button>
      </div>
    </div>
  `;
}


/* ---------------------------- app.js ---------------------------- */

/* Main Application Orchestrator */




let registrationStep = 1;
let registrationFormData = {};

document.addEventListener('DOMContentLoaded', () => {
  // Apply stored theme
  state.setTheme(state.theme);

  // Initial render
  renderApp();

  // Subscribe to state changes
  state.subscribe(() => {
    renderApp();
  });

  // Attach navbar & theme listeners
  setupNavListeners();
});

function setupNavListeners() {
  const themeToggle = document.getElementById('theme-toggle-btn');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      state.toggleTheme();
    });
  }

  const modeBtns = document.querySelectorAll('.nav-mode-btn');
  modeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const mode = e.currentTarget.getAttribute('data-mode');
      state.setMode(mode);
    });
  });

  const heroRegisterBtn = document.getElementById('hero-register-btn');
  if (heroRegisterBtn) {
    heroRegisterBtn.addEventListener('click', () => {
      state.setMode('register');
    });
  }
}

function renderApp() {
  const seekersSection = document.getElementById('seekers-section');
  const registerSection = document.getElementById('register-section');
  const requestsSection = document.getElementById('requests-section');

  // Update nav active mode button
  document.querySelectorAll('.nav-mode-btn').forEach(btn => {
    if (btn.getAttribute('data-mode') === state.currentMode) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Hide all sections first
  seekersSection.style.display = 'none';
  registerSection.style.display = 'none';
  requestsSection.style.display = 'none';

  if (state.currentMode === 'seekers') {
    seekersSection.style.display = 'block';
    renderSeekersView();
  } else if (state.currentMode === 'register') {
    registerSection.style.display = 'block';
    renderRegisterView();
  } else if (state.currentMode === 'requests') {
    requestsSection.style.display = 'block';
    renderRequestsView();
  }

  // Render modal if worker is selected
  renderModal();
}

function renderSeekersView() {
  const categoriesContainer = document.getElementById('category-pills-container');
  if (categoriesContainer) {
    categoriesContainer.innerHTML = renderCategoryPills(state.selectedCategory);
    categoriesContainer.querySelectorAll('.cat-pill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const cat = e.currentTarget.getAttribute('data-category');
        state.setFilters({ selectedCategory: cat });
      });
    });
  }

  // Setup search, distance radius, rate filter listeners
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.value = state.searchQuery;
    searchInput.oninput = (e) => {
      state.setFilters({ searchQuery: e.target.value });
    };
  }

  const radiusSlider = document.getElementById('radius-slider');
  const radiusValue = document.getElementById('radius-val');
  if (radiusSlider && radiusValue) {
    radiusSlider.value = state.maxDistanceKm;
    radiusValue.textContent = `${state.maxDistanceKm} km`;
    radiusSlider.oninput = (e) => {
      radiusValue.textContent = `${e.target.value} km`;
      state.setFilters({ maxDistanceKm: e.target.value });
    };
  }

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.value = state.sortBy;
    sortSelect.onchange = (e) => {
      state.setFilters({ sortBy: e.target.value });
    };
  }

  const gridViewBtn = document.getElementById('grid-view-btn');
  const mapViewBtn = document.getElementById('map-view-btn');
  const gridContainer = document.getElementById('workers-grid-container');
  const mapWrapper = document.getElementById('map-wrapper-container');

  if (gridViewBtn && mapViewBtn) {
    if (state.currentViewMode === 'grid') {
      gridViewBtn.classList.add('active');
      mapViewBtn.classList.remove('active');
      gridContainer.style.display = 'grid';
      mapWrapper.style.display = 'none';
    } else {
      mapViewBtn.classList.add('active');
      gridViewBtn.classList.remove('active');
      gridContainer.style.display = 'none';
      mapWrapper.style.display = 'block';
    }

    gridViewBtn.onclick = () => state.setViewMode('grid');
    mapViewBtn.onclick = () => {
      state.setViewMode('map');
      setTimeout(() => {
        initMap('map', (worker) => state.setSelectedWorker(worker));
        updateMapMarkers(state.getFilteredWorkers(), state.maxDistanceKm, (worker) => state.setSelectedWorker(worker));
      }, 50);
    };
  }

  // Filtered candidates
  const workers = state.getFilteredWorkers();
  const countBadge = document.getElementById('results-count');
  if (countBadge) {
    countBadge.textContent = `${workers.length} registered worker${workers.length !== 1 ? 's' : ''} active nearby`;
  }

  if (gridContainer) {
    if (workers.length === 0) {
      gridContainer.innerHTML = `
        <div class="empty-state-box">
          <div class="empty-state-icon">👤</div>
          <h3 class="empty-state-title">No Registered Profiles Yet</h3>
          <p class="empty-state-desc">There are currently no registered profiles matching your filter. Are you looking for work? Register your profile now so clients near you can hire you!</p>
          <button class="btn-primary" id="empty-state-reg-btn" style="padding: 0.8rem 1.6rem; font-size: 1rem;">
            ✍️ Register Profile Now
          </button>
        </div>
      `;
      const regBtn = document.getElementById('empty-state-reg-btn');
      if (regBtn) {
        regBtn.onclick = () => state.setMode('register');
      }
    } else {
      gridContainer.innerHTML = workers.map(renderWorkerCard).join('');
      gridContainer.querySelectorAll('.view-profile-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          const worker = state.workers.find(w => w.id === id);
          if (worker) state.setSelectedWorker(worker);
        });
      });
    }
  }

  if (state.currentViewMode === 'map' && mapWrapper.style.display !== 'none') {
    updateMapMarkers(workers, state.maxDistanceKm, (worker) => state.setSelectedWorker(worker));
  }
}

function renderRegisterView() {
  const container = document.getElementById('register-container');
  if (!container) return;

  container.innerHTML = renderRegistrationWizard(registrationStep, registrationFormData);

  // Attach step listeners
  const nextBtn = document.getElementById('wiz-next-btn');
  const prevBtn = document.getElementById('wiz-prev-btn');
  const form = document.getElementById('seeker-register-form');

  if (nextBtn) {
    nextBtn.onclick = () => {
      saveStepData(registrationStep);
      registrationStep = Math.min(4, registrationStep + 1);
      renderRegisterView();
    };
  }

  if (prevBtn) {
    prevBtn.onclick = () => {
      saveStepData(registrationStep);
      registrationStep = Math.max(1, registrationStep - 1);
      renderRegisterView();
    };
  }

  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      saveStepData(4);

      // Create new worker profile
      const categoryObj = SKILL_CATEGORIES.find(c => c.id === (registrationFormData.category || 'electrical'));
      const newWorkerData = {
        name: registrationFormData.name || 'Job Seeker',
        phone: registrationFormData.phone || '',
        email: registrationFormData.email || '',
        category: registrationFormData.category || 'electrical',
        categoryLabel: categoryObj ? categoryObj.label : 'General Help',
        title: `${categoryObj ? categoryObj.label : 'Skilled Help'} Specialist`,
        hourlyRate: Number(registrationFormData.hourlyRate) || 25,
        experienceYears: Number(registrationFormData.experienceYears) || 2,
        status: registrationFormData.status || 'available',
        statusLabel: registrationFormData.status === 'available' ? 'Available Today' : 'Available Part-Time',
        skills: (registrationFormData.skillsStr || 'General Support').split(',').map(s => s.trim()),
        bio: registrationFormData.bio || 'Registered job seeker ready to perform tasks.',
        resume: {
          summary: registrationFormData.summary || registrationFormData.bio,
          workHistory: [
            {
              role: 'Independent Skilled Tradesperson',
              company: 'Local Self-Employed Projects',
              duration: 'Active',
              description: 'Provided skilled services and task execution for local clients.'
            }
          ],
          education: 'Completed Vocational / High School Education',
          certifications: ['Registered SkillBridge Profile']
        }
      };

      const added = state.addWorker(newWorkerData);
      showToast(`🎉 Your profile is registered and published live!`);

      // Reset form & navigate to seekers view
      registrationStep = 1;
      registrationFormData = {};
      state.setSelectedWorker(added);
      state.setMode('seekers');
    };
  }
}

function saveStepData(step) {
  if (step === 1) {
    registrationFormData.name = document.getElementById('reg-name')?.value;
    registrationFormData.phone = document.getElementById('reg-phone')?.value;
    registrationFormData.email = document.getElementById('reg-email')?.value;
    registrationFormData.location = document.getElementById('reg-location')?.value;
  } else if (step === 2) {
    registrationFormData.category = document.getElementById('reg-category')?.value;
    registrationFormData.hourlyRate = document.getElementById('reg-rate')?.value;
    registrationFormData.experienceYears = document.getElementById('reg-exp')?.value;
    registrationFormData.skillsStr = document.getElementById('reg-skills')?.value;
  } else if (step === 3) {
    registrationFormData.bio = document.getElementById('reg-bio')?.value;
    registrationFormData.summary = document.getElementById('reg-summary')?.value;
  } else if (step === 4) {
    registrationFormData.status = document.getElementById('reg-status')?.value;
  }
}

function renderRequestsView() {
  const gridContainer = document.getElementById('requests-grid-container');
  const postBtn = document.getElementById('post-request-btn');

  if (gridContainer) {
    if (state.jobRequests.length === 0) {
      gridContainer.innerHTML = `
        <div class="empty-state-box">
          <div class="empty-state-icon">📢</div>
          <h3 class="empty-state-title">No Help Requests Posted Yet</h3>
          <p class="empty-state-desc">Are you looking for skilled help near you? Post a quick job request to notify registered workers in your area.</p>
          <button class="btn-primary" id="empty-state-post-btn" style="padding: 0.8rem 1.6rem; font-size: 1rem;">
            + Post a Help Request
          </button>
        </div>
      `;
      const emptyPostBtn = document.getElementById('empty-state-post-btn');
      if (emptyPostBtn) {
        emptyPostBtn.onclick = () => triggerPostRequestPrompt();
      }
    } else {
      gridContainer.innerHTML = state.jobRequests.map(renderJobRequestCard).join('');
      gridContainer.querySelectorAll('.apply-job-btn').forEach(btn => {
        btn.onclick = (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          const req = state.jobRequests.find(r => r.id === id);
          if (req) {
            showToast(`📩 Interest expressed to ${req.clientName}! They will contact you shortly.`);
          }
        };
      });
    }
  }

  if (postBtn) {
    postBtn.onclick = () => triggerPostRequestPrompt();
  }
}

function triggerPostRequestPrompt() {
  const title = prompt("Enter Micro-Job Title (e.g. Need Electrician for Repair):");
  if (title && title.trim() !== '') {
    const budget = prompt("Enter Budget (e.g. $40/hr or $100 fixed):", "$40/hr");
    const desc = prompt("Enter a short description of the job:", "Need reliable skilled help near my location.");
    state.addJobRequest({
      clientName: 'Local Employer',
      title: title.trim(),
      category: 'help',
      budget: budget || '$40/hr',
      urgency: 'Immediate',
      description: desc || 'Looking for nearby registered skilled help.'
    });
    showToast("🚀 Micro-job request published to local workers!");
  }
}

function renderModal() {
  const modalOverlay = document.getElementById('worker-modal-overlay');
  const modalContainer = document.getElementById('worker-modal-container');

  if (!modalOverlay || !modalContainer) return;

  if (state.selectedWorker) {
    modalContainer.innerHTML = renderWorkerModalContent(state.selectedWorker);
    modalOverlay.classList.add('active');

    const closeBtn = document.getElementById('close-modal-x');
    if (closeBtn) closeBtn.onclick = () => state.setSelectedWorker(null);

    modalOverlay.onclick = (e) => {
      if (e.target === modalOverlay) state.setSelectedWorker(null);
    };

    const hireBtn = document.getElementById('open-hire-modal-btn');
    if (hireBtn) {
      hireBtn.onclick = () => {
        const msg = prompt(`Enter job offer details for ${state.selectedWorker.name}:`, "Hi, I would like to offer you a project nearby.");
        if (msg) {
          showToast(`✅ Direct Hire offer sent to ${state.selectedWorker.name}!`);
          state.setSelectedWorker(null);
        }
      };
    }

    const callBtn = document.getElementById('call-worker-btn');
    if (callBtn) {
      callBtn.onclick = () => {
        if (state.selectedWorker.phone) {
          showToast(`📞 Contacting ${state.selectedWorker.phone}...`);
        } else {
          showToast(`📞 Phone number requested.`);
        }
      };
    }

    const downloadBtn = document.getElementById('download-resume-btn');
    if (downloadBtn) {
      downloadBtn.onclick = () => {
        window.print();
      };
    }
  } else {
    modalOverlay.classList.remove('active');
  }
}

function showToast(message) {
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${message}</span>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 4000);
}
