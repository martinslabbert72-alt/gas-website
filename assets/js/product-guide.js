/* ============================================================
   GAS — product-guide.js — "Tell me what event, I'll tell you
   what you need" interactive wizard. Target: Lane B marketing
   managers at corporates (GAS_MASTER_BRIEF §4).

   State persists to localStorage — refresh mid-wizard doesn't
   wipe progress. Recommendation engine is pure data-driven so
   Carel's team can edit category mappings later (see
   PRODUCT_MATRIX below).
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'gas_product_guide_v1';

  // -----------------------------------------------------------
  //  Step definitions
  // -----------------------------------------------------------
  const STEPS = [
    {
      id: 'event',
      title: "What are you planning?",
      sub: "Pick the closest match — we'll tune the rest from here.",
      type: 'cards',
      options: [
        { id: 'product_launch',   title: 'Product launch',       icon: '🚀', sub: 'New product, new reveal moment.' },
        { id: 'trade_show',       title: 'Trade show / expo',    icon: '🏛️', sub: 'Booth, stand, exhibition.' },
        { id: 'corporate_event',  title: 'Corporate event',      icon: '🎯', sub: 'Conference, gala, year-end.' },
        { id: 'retail_rollout',   title: 'Retail rollout',       icon: '🏪', sub: 'New store, refurb, window campaign.' },
        { id: 'fleet_rebrand',    title: 'Fleet rebrand',        icon: '🚚', sub: '1 vehicle to 100 — same process.' },
        { id: 'sponsorship',      title: 'Sponsorship activation', icon: '🏆', sub: 'Sports, community, branded moments.' },
        { id: 'brand_refresh',    title: 'Brand refresh',        icon: '✨', sub: 'New logo, new signage, new wrap.' },
        { id: 'other',            title: 'Something else',       icon: '💬', sub: 'Tell us in one line.' },
      ],
    },
    // Step 2 is dynamic — built from event selection
    {
      id: 'detail',
      title: "A few specifics.",
      type: 'dynamic',
    },
    {
      id: 'timeline',
      title: "When do you need it?",
      sub: "Rush jobs are possible — they just cost more.",
      type: 'cards',
      options: [
        { id: 'rush',      title: 'This week',   icon: '⚡', sub: 'Rush fee applies.' },
        { id: 'two_weeks', title: '2 weeks',     icon: '📅', sub: 'Comfortable turnaround.' },
        { id: 'month',     title: '1 month',     icon: '🗓️', sub: 'Standard lead time.' },
        { id: 'quarter',   title: '1–3 months',  icon: '📆', sub: 'Strategic planning.' },
        { id: 'flexible',  title: 'Flexible',    icon: '🤝', sub: 'Work out the best window together.' },
      ],
    },
    {
      id: 'budget',
      title: "Ballpark budget?",
      sub: "Not a quote — just so we recommend inside the right tier.",
      type: 'cards',
      options: [
        { id: 'small',     title: 'Under R20k',       icon: '💰', sub: 'Starter / small activation' },
        { id: 'medium',    title: 'R20k – R50k',      icon: '💰💰', sub: 'Event + core signage' },
        { id: 'large',     title: 'R50k – R150k',     icon: '💰💰💰', sub: 'Full activation' },
        { id: 'xlarge',    title: 'R150k+',           icon: '💰💰💰💰', sub: 'Flagship / multi-vehicle / rollout' },
        { id: 'discuss',   title: "Let's discuss",    icon: '💬', sub: "Budget unclear — talk it through" },
      ],
    },
  ];

  // -----------------------------------------------------------
  //  Dynamic Step 2 — follow-ups per event type
  //  Each entry returns a set of mini-questions as a form.
  // -----------------------------------------------------------
  const DETAIL_QUESTIONS = {
    product_launch: [
      { id: 'venue',      label: 'Venue type',       type: 'radio',
        options: ['Indoor', 'Outdoor', 'Hybrid'] },
      { id: 'attendance', label: 'Expected attendance', type: 'radio',
        options: ['< 50', '50–200', '200–1000', '1000+'] },
      { id: 'reveal',     label: 'Brand reveal moment?', type: 'radio',
        options: ['Yes — big moment', 'No — supporting brand only'] },
    ],
    trade_show: [
      { id: 'stand',      label: 'Stand type',       type: 'radio',
        options: ['Shell scheme', 'Custom-built', 'Walk-on strip'] },
      { id: 'size',       label: 'Stand size',       type: 'radio',
        options: ['3×3 m', '3×6 m', '6×6 m', '9 m+'] },
      { id: 'days',       label: 'Days on show',     type: 'radio',
        options: ['1', '2–3', '4+'] },
    ],
    corporate_event: [
      { id: 'venue',      label: 'Venue',            type: 'radio',
        options: ['Hotel / conference', 'Company site', 'Outdoor venue'] },
      { id: 'signage',    label: 'What role does signage play?', type: 'radio',
        options: ['Wayfinding only', 'Brand presence', 'Full environmental brand'] },
      { id: 'attendance', label: 'Guests',           type: 'radio',
        options: ['< 100', '100–500', '500+'] },
    ],
    retail_rollout: [
      { id: 'count',      label: 'How many stores?', type: 'radio',
        options: ['1', '2–5', '6–20', '20+'] },
      { id: 'scope',      label: 'What needs signage?', type: 'radio',
        options: ['Shopfront only', 'Interior + exterior', 'Full fit-out'] },
      { id: 'illum',      label: 'Illuminated?',     type: 'radio',
        options: ['Yes', 'No', 'Not sure'] },
    ],
    fleet_rebrand: [
      { id: 'vehicles',   label: 'Vehicle count',    type: 'radio',
        options: ['1–2', '3–10', '11–50', '50+'] },
      { id: 'types',      label: 'Vehicle mix',      type: 'radio',
        options: ['Bakkies / LDVs', 'Trucks', 'Cars', 'Mixed'] },
      { id: 'ppf',        label: 'PPF as well?',     type: 'radio',
        options: ['Yes, protect the wrap', 'Just the wrap for now', 'Not sure'] },
    ],
    sponsorship: [
      { id: 'where',      label: 'Where is activation?', type: 'radio',
        options: ['Stadium / pitch', 'Community event', 'Retail activation', 'Pop-up'] },
      { id: 'duration',   label: 'How long?',        type: 'radio',
        options: ['One day', 'One week', 'One season'] },
    ],
    brand_refresh: [
      { id: 'scope',      label: 'What needs updating?', type: 'radio',
        options: ['Vehicle wrap', 'Signage', 'Both', 'Full identity (logos, vehicles, signage, interiors)'] },
      { id: 'urgency',    label: 'New brand already finalised?', type: 'radio',
        options: ['Yes — ready to install', 'Still in design', 'Need help with design too'] },
    ],
    other: [
      { id: 'freeform',   label: 'Tell us in one line', type: 'text',
        placeholder: 'e.g. "We need 40 pull-up banners for a national roadshow"' },
    ],
  };

  // -----------------------------------------------------------
  //  PRODUCT MATRIX — recommendation rules.
  //  Carel / GAS team can edit these mappings to tune outputs.
  //  Each product has a scoring function; higher score = more
  //  prominent in the result.
  // -----------------------------------------------------------
  const PRODUCTS = [
    {
      id: 'vehicle_wrap_full',
      name: 'Full vehicle wrap',
      blurb: '3M IJ180 cast vinyl, 5–7 year life, full colour bay install.',
      price: 'R11,500 – R28,000 per vehicle',
      triggers: { events: ['fleet_rebrand', 'brand_refresh', 'sponsorship'], weight: 5 },
    },
    {
      id: 'vehicle_wrap_partial',
      name: 'Partial wrap / decals',
      blurb: 'Doors, tailgate, side panels — brand presence on a budget.',
      price: 'R2,500 – R7,500 per vehicle',
      triggers: { events: ['fleet_rebrand', 'sponsorship'], weight: 3, budgets: ['small', 'medium'] },
    },
    {
      id: 'ppf_tier_2',
      name: 'PPF Tier 2 — Daily Driver',
      blurb: 'Protects the wrap. 10-year manufacturer warranty.',
      price: 'R14,000 – R22,000 per vehicle',
      triggers: { events: ['fleet_rebrand', 'brand_refresh'], weight: 4,
                  detail: { ppf: ['Yes, protect the wrap'] } },
    },
    {
      id: 'booth_graphics',
      name: 'Expo booth graphics kit',
      blurb: 'Back-wall print, side panels, header, kick panels, carpet decals.',
      price: 'R8,500 – R24,000 per stand',
      triggers: { events: ['trade_show'], weight: 5 },
    },
    {
      id: 'pullups',
      name: 'Pull-up banners',
      blurb: '2m roll-up with carry case. Full colour, replaceable cartridge.',
      price: 'R950 – R1,650 each',
      triggers: { events: ['trade_show', 'corporate_event', 'product_launch'], weight: 4 },
    },
    {
      id: 'event_banners',
      name: 'Event banners & flags',
      blurb: 'Horizontal banners, teardrop flags, rail banners.',
      price: 'R350 – R1,200 per m²',
      triggers: { events: ['sponsorship', 'trade_show', 'corporate_event', 'product_launch'], weight: 3 },
    },
    {
      id: 'wayfinding',
      name: 'Wayfinding signs (A-frame + foamex)',
      blurb: 'Directional signs so 500 people don\'t get lost.',
      price: 'R280 – R850 per sign',
      triggers: { events: ['corporate_event', 'trade_show', 'product_launch'], weight: 3 },
    },
    {
      id: 'brand_wall',
      name: 'Step-and-repeat brand wall',
      blurb: 'Photo backdrop with repeated logo — the shot everyone posts.',
      price: 'R4,500 – R9,800 per wall',
      triggers: { events: ['product_launch', 'corporate_event', 'sponsorship'], weight: 5 },
    },
    {
      id: 'window_graphics',
      name: 'Shopfront window graphics',
      blurb: 'Frosted, one-way vision, full colour — turns glass into real estate.',
      price: 'R450 – R950 per m²',
      triggers: { events: ['retail_rollout', 'brand_refresh'], weight: 5 },
    },
    {
      id: 'lightbox',
      name: 'Illuminated shopfront / lightbox',
      blurb: 'Aluminium frame, LED-backed, energy-efficient.',
      price: 'R6,500 – R28,000 per sign',
      triggers: { events: ['retail_rollout'], weight: 5, detail: { illum: ['Yes'] } },
    },
    {
      id: 'fascia_sign',
      name: 'Fascia sign (printed / cut / fabricated)',
      blurb: 'The sign above the door. 5 spec tiers, 10+ year life.',
      price: 'R4,800 – R18,000',
      triggers: { events: ['retail_rollout', 'brand_refresh'], weight: 4 },
    },
    {
      id: 'pylon',
      name: 'Pylon / monolith sign',
      blurb: 'Free-standing brand marker — the one you see from the N1.',
      price: 'R22,000 – R95,000',
      triggers: { events: ['retail_rollout', 'brand_refresh'], weight: 3,
                  budgets: ['large', 'xlarge'] },
    },
    {
      id: 'stadium_signage',
      name: 'Pitch-side + stadium signage',
      blurb: 'Boards, flags, gantry graphics — TV-visible brand moments.',
      price: 'On quote',
      triggers: { events: ['sponsorship'], weight: 5,
                  detail: { where: ['Stadium / pitch'] } },
    },
    {
      id: 'interior_brand_env',
      name: 'Interior brand environment',
      blurb: 'Wall vinyl, meeting-room graphics, reception feature.',
      price: 'R650 – R1,400 per m²',
      triggers: { events: ['corporate_event', 'brand_refresh', 'retail_rollout'], weight: 3 },
    },
    {
      id: 'rush_pack',
      name: 'Rush production pack',
      blurb: 'We drop other jobs, print overnight, install next-day. 25% premium.',
      price: '+25% on selected items',
      triggers: { timelines: ['rush'], weight: 2 },
    },
  ];

  // -----------------------------------------------------------
  //  State
  // -----------------------------------------------------------
  let state = loadState() || { stepIndex: 0, event: null, detail: {}, timeline: null, budget: null };

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function loadState() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch (e) { return null; }
  }
  function resetState() {
    state = { stepIndex: 0, event: null, detail: {}, timeline: null, budget: null };
    saveState();
  }

  // -----------------------------------------------------------
  //  Render
  // -----------------------------------------------------------
  const root = document.getElementById('wizard-root');
  if (!root) return;

  function render() {
    const step = STEPS[state.stepIndex];
    if (!step) { renderResults(); return; }

    root.innerHTML = `
      <div class="wizard__progress" aria-hidden="true">
        ${STEPS.concat([{ id: 'result' }]).map((_, i) => `
          <span class="wizard__dot ${i === state.stepIndex ? 'is-active' : i < state.stepIndex ? 'is-done' : ''}"></span>
        `).join('')}
      </div>
      <div class="wizard__step" role="group" aria-labelledby="wizard-title">
        <p class="micro">Step ${state.stepIndex + 1} of ${STEPS.length}</p>
        <h2 id="wizard-title">${step.title}</h2>
        ${step.sub ? `<p class="lead">${step.sub}</p>` : ''}
        <div class="wizard__body">${renderBody(step)}</div>
        <div class="wizard__nav">
          ${state.stepIndex > 0 ? `<button class="btn btn--secondary" data-action="back">← Back</button>` : `<span></span>`}
          ${canAdvance(step) ? `<button class="btn btn--primary" data-action="next">${state.stepIndex === STEPS.length - 1 ? 'See my recommendation →' : 'Next →'}</button>` : ''}
        </div>
      </div>
    `;
    root.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (btn.dataset.action === 'next') advance();
        if (btn.dataset.action === 'back') goBack();
      });
    });
    attachStepHandlers(step);
  }

  function renderBody(step) {
    if (step.id === 'event' || step.id === 'timeline' || step.id === 'budget') {
      const key = step.id;
      return `
        <div class="wizard__options" role="radiogroup">
          ${step.options.map((opt) => `
            <button type="button" class="wizard__option ${state[key] === opt.id ? 'is-selected' : ''}"
                    data-pick="${opt.id}" data-key="${key}"
                    role="radio" aria-checked="${state[key] === opt.id}">
              <span class="wizard__option-icon" aria-hidden="true">${opt.icon}</span>
              <strong class="wizard__option-title">${opt.title}</strong>
              <p class="wizard__option-sub">${opt.sub}</p>
            </button>
          `).join('')}
        </div>
      `;
    }
    if (step.id === 'detail') {
      const questions = DETAIL_QUESTIONS[state.event] || [];
      if (questions.length === 0) return '<p class="lead">No follow-ups for that one — press Next.</p>';
      return `
        <div class="detail-grid">
          ${questions.map((q) => renderDetailQuestion(q)).join('')}
        </div>
      `;
    }
    return '';
  }

  function renderDetailQuestion(q) {
    const current = state.detail[q.id];
    if (q.type === 'radio') {
      return `
        <div class="form-group">
          <label class="form-label">${q.label}</label>
          <div class="wizard__options" role="radiogroup">
            ${q.options.map((o) => `
              <button type="button"
                class="wizard__option ${current === o ? 'is-selected' : ''}"
                data-detail="${q.id}" data-value="${o}"
                role="radio" aria-checked="${current === o}">
                <strong class="wizard__option-title">${o}</strong>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }
    if (q.type === 'text') {
      return `
        <div class="form-group">
          <label class="form-label" for="detail-${q.id}">${q.label}</label>
          <input type="text" class="form-control" id="detail-${q.id}"
                 data-detail-text="${q.id}"
                 placeholder="${q.placeholder || ''}"
                 value="${current || ''}">
        </div>
      `;
    }
    return '';
  }

  function attachStepHandlers(step) {
    // card picks for event / timeline / budget
    root.querySelectorAll('[data-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.key;
        state[key] = btn.dataset.pick;
        saveState();
        render();
      });
    });
    // dynamic detail picks
    root.querySelectorAll('[data-detail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.detail[btn.dataset.detail] = btn.dataset.value;
        saveState();
        render();
      });
    });
    root.querySelectorAll('[data-detail-text]').forEach((input) => {
      input.addEventListener('input', () => {
        state.detail[input.dataset.detailText] = input.value;
        saveState();
      });
    });
  }

  function canAdvance(step) {
    if (step.id === 'event')    return !!state.event;
    if (step.id === 'timeline') return !!state.timeline;
    if (step.id === 'budget')   return !!state.budget;
    if (step.id === 'detail') {
      const q = DETAIL_QUESTIONS[state.event] || [];
      if (!q.length) return true;
      return q.every((qq) => state.detail[qq.id] && String(state.detail[qq.id]).trim().length > 0);
    }
    return true;
  }

  function advance() {
    if (state.stepIndex < STEPS.length - 1) {
      state.stepIndex += 1;
      saveState();
      render();
    } else {
      state.stepIndex = STEPS.length;
      saveState();
      renderResults();
    }
  }
  function goBack() {
    if (state.stepIndex === 0) return;
    state.stepIndex -= 1;
    saveState();
    render();
  }

  // -----------------------------------------------------------
  //  Recommendation engine
  // -----------------------------------------------------------
  function scoreProduct(p) {
    let s = 0;
    const t = p.triggers || {};
    if (t.events && t.events.includes(state.event)) s += t.weight || 1;
    if (t.timelines && t.timelines.includes(state.timeline)) s += 2;
    if (t.budgets && t.budgets.includes(state.budget)) s += 2;
    if (t.detail) {
      Object.keys(t.detail).forEach((k) => {
        if (t.detail[k].includes(state.detail[k])) s += 2;
      });
    }
    return s;
  }

  function getRecommendations() {
    return PRODUCTS
      .map((p) => ({ p, s: scoreProduct(p) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 5)
      .map((x) => x.p);
  }

  function priceRangeEstimate() {
    // crude mapping off budget bucket — only shown as range, never a quote
    const map = {
      small:   'R5,000 – R20,000',
      medium:  'R20,000 – R50,000',
      large:   'R50,000 – R150,000',
      xlarge:  'R150,000+',
      discuss: 'Let\'s work it out together',
    };
    return map[state.budget] || 'We\'ll price it after a 10-min call';
  }

  function caseStudyFor(eventId) {
    const map = {
      product_launch: { title: 'Dealership launch activation — 400 guests, Bloemfontein', tag: 'Brand wall + 12 pull-ups + branded valet parking signage.' },
      trade_show:     { title: '6×3 m NAMPO stand — 4-day run', tag: 'Full stand graphics, header, kick panels, pull-ups.' },
      corporate_event:{ title: 'Annual conference — Southern Sun Bloemfontein', tag: 'Wayfinding, brand wall, stage backdrop, pull-ups.' },
      retail_rollout: { title: 'New shopfront — Waterfront Mall', tag: 'Illuminated fascia, shopfront window graphics, interior feature wall.' },
      fleet_rebrand:  { title: '14-vehicle fleet rebrand — food logistics', tag: 'Full wraps + PPF Tier 2 on cabs, 3-week install.' },
      sponsorship:    { title: 'Cheetahs home ground — sponsor boards', tag: 'Pitchside boards + team bus partial wrap.' },
      brand_refresh:  { title: 'Law-firm brand refresh', tag: 'Fascia sign, 2 internal walls, 3 vehicle partial wraps.' },
    };
    return map[eventId] || { title: 'We\'ve done one like this before.', tag: 'Ask Carel — he\'ll find the job file.' };
  }

  function renderResults() {
    const recs = getRecommendations();
    const est = priceRangeEstimate();
    const study = caseStudyFor(state.event);
    root.innerHTML = `
      <div class="wizard__progress" aria-hidden="true">
        ${Array(STEPS.length).fill(0).map(() => `<span class="wizard__dot is-done"></span>`).join('')}
        <span class="wizard__dot is-active"></span>
      </div>
      <div class="wizard__step">
        <p class="micro">Your recommendation</p>
        <h2>Here's what we'd put together.</h2>
        <p class="lead">Based on your brief, this is the line-up. It's a starting point — we'll tighten the spec when you request a proper quote.</p>

        <div class="result-stack" style="margin-top: 32px">
          ${recs.length === 0 ? `
            <div class="result-item"><div class="result-item__icon">?</div>
              <div><strong>We don't auto-recommend for this combo yet.</strong>
              <div class="result-item__meta">Tap "Email me a proper quote" below — Carel will come back with a tailored option within 24 hours.</div></div>
              <div></div></div>
          ` : recs.map((p, i) => `
            <div class="result-item">
              <div class="result-item__icon">${i + 1}</div>
              <div>
                <strong>${p.name}</strong>
                <div class="result-item__meta">${p.blurb}</div>
              </div>
              <div class="result-item__price">${p.price}</div>
            </div>
          `).join('')}
        </div>

        <div class="card" style="margin-top: 32px">
          <h3 style="margin-bottom: 4px">Estimated ballpark</h3>
          <p class="lead" style="margin-bottom: 8px"><strong>${est}</strong></p>
          <p class="micro" style="color: var(--gas-grey-600); margin: 0">Not a quote. Real pricing depends on final spec, materials, and install access.</p>
        </div>

        <div class="card" style="margin-top: 16px; border-left: 4px solid var(--gas-orange)">
          <p class="micro">Similar job we've done</p>
          <h3 style="margin-bottom: 4px">${study.title}</h3>
          <p style="margin: 0; color: var(--gas-grey-600)">${study.tag}</p>
        </div>

        <hr>

        <h3 style="margin-top: 0">Email me a proper quote</h3>
        <form id="quote-form" novalidate>
          <div class="grid grid--2">
            <div class="form-group">
              <label class="form-label" for="qf-name">Your name</label>
              <input class="form-control" id="qf-name" name="name" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="qf-company">Company</label>
              <input class="form-control" id="qf-company" name="company" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="qf-email">Email</label>
              <input type="email" class="form-control" id="qf-email" name="email" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="qf-phone">WhatsApp / phone</label>
              <input class="form-control" id="qf-phone" name="phone">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="qf-notes">Anything else we should know? <span style="color: var(--gas-grey-400)">(optional)</span></label>
            <textarea class="form-control" id="qf-notes" name="notes" rows="4"></textarea>
          </div>
          <button type="submit" class="btn btn--primary btn--lg">Send my brief to Carel</button>
          <p class="micro" style="margin-top: 16px">We reply within 1 working day. Bloemfontein local, proper quote, no spam.</p>
        </form>

        <div class="wizard__nav" style="margin-top: 32px">
          <button class="btn btn--secondary" data-action="restart">← Start over</button>
          <a href="services/vehicle-wraps.html" class="btn btn--ghost">Read more about our services</a>
        </div>
      </div>
    `;

    const restart = root.querySelector('[data-action="restart"]');
    if (restart) restart.addEventListener('click', () => { resetState(); render(); });

    const form = root.querySelector('#quote-form');
    if (form) form.addEventListener('submit', handleSubmit);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const payload = {
      ts: new Date().toISOString(),
      wizard: state,
      contact: {
        name:    form.name.value.trim(),
        company: form.company.value.trim(),
        email:   form.email.value.trim(),
        phone:   form.phone.value.trim(),
        notes:   form.notes.value.trim(),
      },
    };
    // PLACEHOLDER: real Formspree/Netlify wiring lives under GAS-FORMS-01.
    // For now, log locally + show confirmation. Every submit also gets
    // persisted so Carel can dump them once the real endpoint is wired.
    try {
      const queue = JSON.parse(localStorage.getItem('gas_quote_queue') || '[]');
      queue.push(payload);
      localStorage.setItem('gas_quote_queue', JSON.stringify(queue));
    } catch (err) {}
    // eslint-disable-next-line no-console
    console.info('[GAS product-guide] lead captured (pending GAS-FORMS-01 endpoint):', payload);

    root.innerHTML = `
      <div class="wizard__step" style="text-align: center; padding: 48px 16px">
        <div style="font-size: 3rem; margin-bottom: 16px" aria-hidden="true">✓</div>
        <h2>Got it — Carel will be in touch.</h2>
        <p class="lead" style="max-width: 48ch; margin: 0 auto 32px">
          Your brief is queued for the GAS team. We'll reply within one working day —
          most quotes we turn around in half a day.
        </p>
        <div style="display: flex; gap: 16px; justify-content: center; flex-wrap: wrap">
          <a class="btn btn--whatsapp" href="https://wa.me/27000000000?text=Hi%20Carel%2C%20I%20sent%20a%20Product%20Guide%20brief" rel="noopener">WhatsApp Carel now</a>
          <button class="btn btn--secondary" data-action="restart">Start another brief</button>
        </div>
      </div>
    `;
    const restart = root.querySelector('[data-action="restart"]');
    if (restart) restart.addEventListener('click', () => { resetState(); render(); });
  }

  // -----------------------------------------------------------
  //  Boot
  // -----------------------------------------------------------
  if (state.stepIndex >= STEPS.length) renderResults();
  else render();
})();
