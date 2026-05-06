// ====== BOOSIE CONVERSATION ENGINE ======
const Boosie = (() => {
  const state = {
    step: 'welcome',
    answers: {},
    transcript: []
  };

  const $fab = document.getElementById('boosie-fab');
  const $panel = document.getElementById('boosie-panel');
  const $close = document.getElementById('boosie-close');
  const $messages = document.getElementById('boosie-messages');
  const $options = document.getElementById('boosie-options');
  const $inputWrap = document.getElementById('boosie-input-wrap');
  const $input = document.getElementById('boosie-input');
  const $send = document.getElementById('boosie-send');
  const $badge = $fab.querySelector('.boosie-badge');

  // Conversation tree
  const tree = {
    welcome: {
      msg: "Hey there! 👋 I'm Boosie — Wortley Construction's helper. What can I get you a hand with today?",
      options: [
        { text: "I need a free estimate", next: 'service_pick' },
        { text: "Just have a question", next: 'question' },
        { text: "Want to see your work", next: 'gallery_redirect' }
      ]
    },
    service_pick: {
      msg: "Solid choice. What kind of concrete work are you looking at?",
      options: [
        { text: "🚗 Driveway or slab", next: 'timeline', save: { service: 'Driveway / Slab' } },
        { text: "🧱 Retaining wall", next: 'timeline', save: { service: 'Retaining Wall' } },
        { text: "🚶 Sidewalk or flatwork", next: 'timeline', save: { service: 'Sidewalk / Flatwork' } },
        { text: "🌳 Patio or aggregate", next: 'timeline', save: { service: 'Patio / Aggregate' } },
        { text: "Not sure / multiple", next: 'timeline', save: { service: 'Multiple / Unsure' } }
      ]
    },
    timeline: {
      msg: "Got it. When are you hoping to get this done?",
      options: [
        { text: "ASAP — emergency", next: 'name', save: { timeline: 'ASAP' } },
        { text: "Within the next month", next: 'name', save: { timeline: '1 Month' } },
        { text: "This season (next 1-3 mo)", next: 'name', save: { timeline: '1-3 Months' } },
        { text: "Just exploring for now", next: 'name', save: { timeline: 'Exploring' } }
      ]
    },
    name: {
      msg: "Cool. What's your name?",
      input: 'text',
      saveAs: 'name',
      next: 'phone'
    },
    phone: {
      msg: (s) => `Nice to meet you, ${s.answers.name}! What's the best phone number to reach you?`,
      input: 'tel',
      saveAs: 'phone',
      next: 'zip'
    },
    zip: {
      msg: "Perfect. What's the zip code where the work would be done?",
      input: 'text',
      saveAs: 'zip',
      next: 'submit'
    },
    submit: {
      msg: (s) => `Awesome ${s.answers.name}, you're all set! 🛠️\n\nI'm sending your info over to the Wortley crew right now. Expect a call from (563) 495-5379 — usually same-day, Monday through Saturday.\n\nIn the meantime, feel free to text us at that same number if anything comes up.`,
      submit: true,
      options: [
        { text: "Sounds good — thanks Boosie!", next: 'done' },
        { text: "Actually, change my answer", next: 'welcome', reset: true }
      ]
    },
    done: {
      msg: "You got it. Talk soon! 👊",
      options: [
        { text: "Close chat", action: 'close' }
      ]
    },
    question: {
      msg: "What's your question? I can help with pricing, timing, service area, or anything else about Wortley Construction.",
      options: [
        { text: "💰 How much does it cost?", next: 'q_pricing' },
        { text: "📍 What areas do you serve?", next: 'q_area' },
        { text: "📅 How fast can you start?", next: 'q_timing' },
        { text: "🏗️ Are you licensed/insured?", next: 'q_license' },
        { text: "Something else", next: 'q_other' }
      ]
    },
    q_pricing: {
      msg: "Every job is priced custom — depends on size, prep, and finish. Best move: get a free on-site estimate. No pressure, no obligation. Want me to set that up?",
      options: [
        { text: "Yes, let's do it", next: 'service_pick' },
        { text: "Maybe later", next: 'done' }
      ]
    },
    q_area: {
      msg: "We're based in Dubuque, IA and serve all of Dubuque County plus surrounding areas. Not sure if you're in range? Drop your zip and I'll let you know.",
      options: [
        { text: "Check my zip", next: 'zip_check' },
        { text: "Get an estimate instead", next: 'service_pick' }
      ]
    },
    zip_check: {
      msg: "What's your zip code?",
      input: 'text',
      saveAs: 'zip_inquiry',
      next: 'zip_response'
    },
    zip_response: {
      msg: (s) => `Thanks! ${s.answers.zip_inquiry} should be in range — but the Wortley crew will confirm exact service area when they reach out. Want to get a free estimate started?`,
      options: [
        { text: "Yes, let's do it", next: 'service_pick' },
        { text: "Maybe later", next: 'done' }
      ]
    },
    q_timing: {
      msg: "Busy season is here, but we move fast. Most estimates happen within 24-48 hours of you reaching out, and once approved, we slot you in based on weather and prep work needed. ASAP requests get priority.",
      options: [
        { text: "I need it ASAP", next: 'service_pick' },
        { text: "Got more questions", next: 'question' }
      ]
    },
    q_license: {
      msg: "Yes — Wortley Construction LLC is a fully licensed, insured Iowa contractor based right here in Dubuque. Any questions about credentials, the crew can answer when they call.",
      options: [
        { text: "Got it — let's get an estimate", next: 'service_pick' },
        { text: "Got more questions", next: 'question' }
      ]
    },
    q_other: {
      msg: "Type your question and I'll pass it along to the Wortley crew with your contact info. They'll get back to you same-day.",
      input: 'text',
      saveAs: 'custom_question',
      next: 'name'
    },
    gallery_redirect: {
      msg: "You can scroll up to the 'Recent Work' section to check out projects, or follow Wortley on Facebook for fresh job site posts. Want me to help with anything else?",
      options: [
        { text: "Get a free estimate", next: 'service_pick' },
        { text: "Ask a question", next: 'question' },
        { text: "I'm good — thanks!", next: 'done' }
      ]
    }
  };

  function addMsg(text, who = 'bot') {
    const div = document.createElement('div');
    div.className = `boosie-msg ${who}`;
    div.textContent = text;
    $messages.appendChild(div);
    $messages.scrollTop = $messages.scrollHeight;
    state.transcript.push(`${who.toUpperCase()}: ${text}`);
  }

  function showTyping() {
    const div = document.createElement('div');
    div.className = 'boosie-typing';
    div.id = 'boosie-typing';
    div.innerHTML = '<span></span><span></span><span></span>';
    $messages.appendChild(div);
    $messages.scrollTop = $messages.scrollHeight;
  }

  function hideTyping() {
    const t = document.getElementById('boosie-typing');
    if (t) t.remove();
  }

  function clearOptions() {
    $options.innerHTML = '';
    $inputWrap.style.display = 'none';
  }

  function renderOptions(options) {
    clearOptions();
    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'boosie-option';
      btn.textContent = opt.text;
      btn.onclick = () => handleOption(opt);
      $options.appendChild(btn);
    });
  }

  function showInput() {
    clearOptions();
    $inputWrap.style.display = 'block';
    setTimeout(() => $input.focus(), 100);
  }

  function goTo(stepKey) {
    const step = tree[stepKey];
    if (!step) return;
    state.step = stepKey;

    showTyping();
    setTimeout(() => {
      hideTyping();
      const msg = typeof step.msg === 'function' ? step.msg(state) : step.msg;
      addMsg(msg, 'bot');

      if (step.input) {
        $input.type = step.input;
        $input.value = '';
        showInput();
      } else if (step.options) {
        renderOptions(step.options);
      }

      if (step.submit) {
        submitLead();
      }
    }, 600);
  }

  function handleOption(opt) {
    addMsg(opt.text, 'user');
    if (opt.save) Object.assign(state.answers, opt.save);
    if (opt.reset) state.answers = {};
    if (opt.action === 'close') return closePanel();
    if (opt.next) goTo(opt.next);
  }

  function handleInput() {
    const val = $input.value.trim();
    if (!val) return;
    const step = tree[state.step];
    if (!step.input) return;

    addMsg(val, 'user');
    state.answers[step.saveAs] = val;
    $input.value = '';
    if (step.next) goTo(step.next);
  }

  function submitLead() {
    const formData = new FormData();
    formData.append('form-name', 'boosie-lead');
    formData.append('name', state.answers.name || '');
    formData.append('phone', state.answers.phone || '');
    formData.append('email', state.answers.email || '');
    formData.append('service', state.answers.service || '');
    formData.append('timeline', state.answers.timeline || '');
    formData.append('zip', state.answers.zip || state.answers.zip_inquiry || '');
    formData.append('conversation', state.transcript.join('\n'));

    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(formData).toString()
    }).catch(err => console.error('Boosie submission error:', err));
  }

  function openPanel() {
    $panel.classList.add('open');
    $fab.classList.add('open');
    $badge.style.display = 'none';
    if (state.transcript.length === 0) {
      goTo('welcome');
    }
  }

  function closePanel() {
    $panel.classList.remove('open');
    $fab.classList.remove('open');
  }

  // Event listeners
  $fab.addEventListener('click', () => {
    $panel.classList.contains('open') ? closePanel() : openPanel();
  });

  $close.addEventListener('click', closePanel);

  $send.addEventListener('click', handleInput);

  $input.addEventListener('keypress', e => {
    if (e.key === 'Enter') handleInput();
  });

  // Auto-prompt after 8 seconds if user hasn't engaged
  setTimeout(() => {
    if (!$panel.classList.contains('open') && state.transcript.length === 0) {
      $badge.style.background = '#ef4444';
    }
  }, 8000);

  return { open: openPanel, close: closePanel };
})();
