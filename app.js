/* MyHR · the app.
   One page, one screen per Figma frame. The address after # says which screen is open
   (for example #/leave/dates), so the browser Back button works too.
   Nothing is saved: reloading the page starts again from a clean state. */

(function () {
  'use strict';

  // ---------- Data (the same numbers as the Figma screens) ----------
  const TODAY = 11;                       // Wed 11 Nov 2026, as in the Figma calendar
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const FULL_DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const LEAVE = {
    annual: { title: 'Annual leave', detail: '14 days left this year', left: 14, bubble: 'bubble-annual.svg' },
    sick: { title: 'Sick leave', detail: '10 days left this year', left: 10, bubble: 'bubble-sick.svg' },
    unpaid: { title: 'Unpaid leave', detail: 'No limit · needs manager approval', left: null, bubble: 'bubble-unpaid.svg' }
  };
  const ASK_HR_MESSAGE = 'Hi HR, could you check the late-arrival deduction on my October payslip? Thank you, Karwan';

  // ---------- State (kept in memory only) ----------
  const state = {
    leaveType: 'annual',
    first: null,          // first day off (day of November)
    last: null,           // last day off
    error: null,          // { type, day } when a wrong day is tapped
    note: '',
    leaveSent: false,
    year: 2026,
    reasons: { client: true, clock: false, other: false },
    hrMessage: ASK_HR_MESSAGE,
    hrSent: false
  };

  // ---------- Small helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const icon = (name) => ICONS[name] || '';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const weekday = (d) => (d - 1) % 7;            // 1 Nov 2026 is a Sunday
  const isWeekend = (d) => weekday(d) === 5 || weekday(d) === 6;   // Friday and Saturday are off
  const dayLabel = (d) => `${DAY_NAMES[weekday(d)]} ${d}`;
  const nbsp = (s) => s.replace(/ /g, ' ');

  function workDays(a, b) {
    let n = 0;
    for (let d = a; d <= b; d++) if (!isWeekend(d)) n++;
    return n;
  }
  function nextWorkDay(d) {
    let x = d + 1;
    while (x <= 30 && isWeekend(x)) x++;
    return x;
  }
  function prevWorkDay(d) {
    let x = d - 1;
    while (x >= 1 && isWeekend(x)) x--;
    return x;
  }
  function backAtWork(last) {
    const n = nextWorkDay(last);
    return n > 30 ? 'Tue 1 Dec' : `${dayLabel(n)} Nov`;
  }
  function rangeText(a, b) {
    return `${dayLabel(a)} – ${dayLabel(b)} Nov`;
  }

  // ---------- Shared pieces of screens ----------
  function topBar(title, backTo) {
    return `
      <div class="topbar">
        <button class="back-btn hit" data-go="${backTo}" aria-label="Back">${icon('chevron-left')}</button>
        <h1 class="topbar-title t-heading">${title}</h1>
      </div>`;
  }
  function navBar(active) {
    const tab = (id, label, ic, to) => `
      <button class="tab ${active === id ? 'active' : ''}" ${active === id ? 'aria-current="page"' : `data-go="${to}"`}>
        ${icon(ic)}<span>${label}</span>
      </button>`;
    return `<nav class="navbar" aria-label="Main">
      ${tab('home', 'Home', 'house', 'home')}
      ${tab('leave', 'Leave', 'calendar-days', 'leave')}
      ${tab('payslips', 'Payslips', 'file-text', 'payslips')}
    </nav>`;
  }
  function stepHead(step, title, sub) {
    const bars = [1, 2, 3].map((i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('');
    return `<div class="step-head">
      <div class="progress" aria-hidden="true">${bars}</div>
      <p class="t-overline c-primary">Step ${step} of 3</p>
      <h2 class="t-title">${title}</h2>
      ${sub ? `<p class="t-body c-2">${sub}</p>` : ''}
    </div>`;
  }
  function gauge(fraction, color, ic) {
    // An open ring: 270 degrees, starting bottom-left, like the Figma tiles.
    const cx = 48, cy = 48, r = 43.5;
    const pt = (deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)];
    const arc = (from, sweep) => {
      const [x1, y1] = pt(from), [x2, y2] = pt(from + sweep);
      return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
    };
    return `<div class="gauge" aria-hidden="true">
      <svg class="ring" width="96" height="84" viewBox="0 0 96 84" fill="none">
        <path d="${arc(135, 270)}" stroke="#ECEEEB" stroke-width="9" stroke-linecap="round"/>
        <path d="${arc(135, 270 * fraction)}" stroke="${color}" stroke-width="9" stroke-linecap="round"/>
      </svg>
      <span class="g-icon" style="color:${color}">${icon(ic)}</span>
    </div>`;
  }
  const successTick = `
    <svg class="tick" viewBox="0 0 72 72" aria-hidden="true">
      <circle cx="36" cy="36" r="36" fill="#0A7461"/>
      <path d="M24 37 l8 8 l16 -18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  // ---------- Screens ----------
  const WELCOME = [
    {
      title: 'Time off in two taps',
      body: 'Pick your days and Dilshad approves. No paper forms, no queue at the HR office.',
      art: [['w1-main', 47, 94, 326], ['w1-clock', 270, 118, 93], ['w1-tick', 26, 380, 81]]
    },
    {
      title: 'Your pay, explained',
      body: 'See your payslip every month, and exactly why it changed.',
      art: [['w2-main', 15, 125, 326], ['w2-dollar-a', 268, 164, 102], ['w2-dollar-b', 28, 422, 73]]
    },
    {
      title: 'Ask HR in one tap',
      body: 'Ask HR about any payslip line. The dates and amounts are already filled in.',
      art: [['w3-main', 47, 94, 326], ['w3-mail', 12, 152, 90], ['w3-tick', 40, 368, 78], ['w3-thumb', 300, 332, 70]]
    }
  ];

  function welcome(n) {
    const w = WELCOME[n - 1];
    const art = w.art.map(([src, x, y, size]) =>
      `<img class="art" src="assets/img/${src}.png" alt="" style="left:${x}px;top:${y}px;width:${size}px;height:${size}px">`).join('');
    const dots = [1, 2, 3].map((i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('');
    const next = n < 3 ? `welcome/${n + 1}` : 'home';
    return `<div class="welcome">
      <button class="skip hit" data-go="home">Skip</button>
      <div class="shadow" aria-hidden="true"></div>
      ${art}
      <h1 class="w-title">${w.title}</h1>
      <p class="w-body t-body">${w.body}</p>
      <div class="panel"></div>
      <div class="dots" aria-label="Page ${n} of 3">${dots}</div>
      <div class="controls">
        <button class="w-back" ${n === 1 ? 'disabled' : `data-go="welcome/${n - 1}"`} aria-label="Back">${icon('chevron-left')}</button>
        <button class="btn btn-primary" data-go="${next}">${n < 3 ? 'Continue' : 'Get started'}</button>
      </div>
    </div>`;
  }

  function home() {
    return `
      <div class="home-header">
        <img src="assets/img/avatar.svg" alt="">
        <div><p class="t-small c-muted">Good morning</p><p class="t-heading">Karwan Aziz</p></div>
      </div>
      <h1 class="headline">You have <em>14 days</em><br>of leave left</h1>

      <section class="hero" aria-label="Plan your time off">
        <div class="glow" aria-hidden="true"></div>
        <div class="cal-art" aria-hidden="true">
          <span class="t-overline">Nov</span><span class="t-display">15</span><span class="t-caption c-muted">Sun</span>
        </div>
        <div class="hero-chip t-caption">${icon('clock')}Annual leave · resets 1 Jan</div>
        <h2>Plan your time off</h2>
        <p class="t-small">Two taps, then Dilshad approves.</p>
        <div class="pills">
          <button class="pill pill-primary" data-go="leave">Request leave</button>
          <button class="pill pill-white" data-go="payslips">My payslips</button>
        </div>
      </section>

      <div class="tiles">
        <button class="tile" data-go="leave" aria-label="7 of 21 leave days used this year. Request leave">
          ${gauge(7 / 21, '#0A7461', 'calendar-days')}
          <span class="big">7 of 21</span><span class="t-small c-muted">days used this year</span>
        </button>
        <button class="tile" data-go="payslips" aria-label="20 days to payday, Tuesday 1 December. My payslips">
          ${gauge(1 / 3, '#C27420', 'wallet')}
          <span class="big">20 days</span><span class="t-small c-muted">to payday, Tue 1 Dec</span>
        </button>
      </div>

      <button class="latest" data-go="payslips/oct">
        <img src="assets/img/bubble-payslip.svg" alt="" width="44" height="44">
        <span class="txt">
          <span class="t-body-strong">October payslip · 857,500 IQD</span>
          <span class="chip chip-amber">50,000 IQD less than September</span>
        </span>
        ${icon('chevron-right')}
      </button>
      ${navBar('home')}`;
  }

  function leaveType() {
    const opt = (key) => {
      const l = LEAVE[key];
      return `<button class="option" data-action="pick-leave" data-type="${key}">
        <img src="assets/img/${l.bubble}" alt="">
        <span class="txt"><span class="t-heading">${l.title}</span><span class="t-small c-muted">${l.detail}</span></span>
        ${icon('chevron-right')}
      </button>`;
    };
    return `${topBar('Request leave', 'home')}
      <div class="content has-nav"><div class="stack" style="gap:16px">
        ${stepHead(1, 'What kind of leave?', 'Days left are counted for you.')}
        ${opt('annual')}${opt('sick')}${opt('unpaid')}
        <div class="approver t-small">${icon('user-round')}Dilshad, your manager, approves every request.</div>
      </div></div>
      ${navBar('leave')}`;
  }

  function calendarHTML() {
    const wd = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<span class="wd" aria-hidden="true">${d}</span>`).join('');
    let cells = '';
    for (let d = 1; d <= 30; d++) {
      const cls = ['day'];
      if (d < TODAY) cls.push('past');
      if (d === TODAY) cls.push('today');
      if (isWeekend(d)) cls.push('weekend');
      const inRange = state.first && (d === state.first || (state.last && d >= state.first && d <= state.last && !isWeekend(d)));
      if (inRange) cls.push('selected');
      if (state.error && state.error.day === d) cls.push('error');
      const label = `${FULL_DAY[weekday(d)]} ${d} November${isWeekend(d) ? ', weekend' : ''}${d < TODAY ? ', passed' : ''}${inRange ? ', selected' : ''}`;
      cells += `<button class="${cls.join(' ')}" data-action="day" data-day="${d}" aria-label="${label}">${d}</button>`;
    }
    return `<div class="calendar">
      <div class="cal-month"><h3 class="t-heading">November 2026</h3><span class="legend t-caption"><i></i>Weekend</span></div>
      <div class="cal-grid">${wd}${cells}</div>
    </div>`;
  }

  function summaryHTML(animate) {
    const a = animate ? (state.error ? ' shake' : ' pop') : '';
    if (state.error) {
      const e = state.error;
      let head, body;
      if (e.type === 'weekend') {
        head = `${e.day} Nov is a ${FULL_DAY[weekday(e.day)]}`;
        if (state.first) {
          const p = prevWorkDay(e.day);
          body = `Fridays and Saturdays are already off. End on a work day, like ${nbsp(dayLabel(p >= state.first ? p : nextWorkDay(e.day)) + ' Nov')}.`;
        } else {
          body = `Fridays and Saturdays are already off. Start on a work day, like ${nbsp(dayLabel(nextWorkDay(e.day)) + ' Nov')}.`;
        }
      } else if (e.type === 'past') {
        head = `${e.day} Nov has already passed`;
        body = `Pick a day from today, ${nbsp('Wed 11 Nov')}, onwards.`;
      } else {
        const l = LEAVE[state.leaveType];
        head = `That is ${e.days} work days`;
        body = `You have ${l.left} days of ${l.title.toLowerCase()} left. Pick an earlier last day.`;
      }
      return `<div class="summary error${a}" role="alert">${icon('circle-alert')}
        <div class="msg"><p class="t-small-strong">${head}</p><p class="t-small">${body}</p></div></div>`;
    }
    if (state.first && state.last) {
      const n = workDays(state.first, state.last);
      const l = LEAVE[state.leaveType];
      const left = l.left === null ? 'unpaid' : `${l.left - n} days left after this`;
      return `<div class="summary range${a}" aria-live="polite">
        <p class="t-heading">${rangeText(state.first, state.last)}</p>
        <p class="t-body">${n} work day${n > 1 ? 's' : ''} · ${left}</p>
        <p class="t-small">Back at work ${backAtWork(state.last)}</p></div>`;
    }
    if (state.first) {
      const like = nextWorkDay(state.first);
      return `<div class="summary plain${a}" aria-live="polite">${icon('calendar-days')}
        <p class="t-body">${dayLabel(state.first)} Nov picked. Now tap your last day${like <= 30 ? `, like ${nbsp(dayLabel(like))}` : ''}.</p></div>`;
    }
    return `<div class="summary plain${a}">${icon('info')}<p class="t-body">Pick your first day off, like ${nbsp('Sun 15 Nov')}.</p></div>`;
  }

  function chooseDates() {
    const ready = state.first && state.last && !state.error;
    return `${topBar('Choose dates', 'leave')}
      <div class="content has-bottom"><div class="stack" style="gap:16px">
        ${stepHead(2, 'When are you off?', 'Tap your first day, then your last day.')}
        ${calendarHTML()}
        <div id="summary">${summaryHTML(false)}</div>
      </div></div>
      <div class="bottombar">
        <button class="btn btn-primary" id="nextBtn" data-go="leave/review" ${ready ? '' : 'disabled'}>Next</button>
      </div>`;
  }

  function review() {
    const l = LEAVE[state.leaveType];
    const n = workDays(state.first, state.last);
    const left = l.left === null ? 'unpaid' : `${l.left - n} left after this`;
    const bubble = state.leaveType === 'annual' ? 'bubble-review.svg' : l.bubble;
    return `${topBar('Check and send', 'leave/dates')}
      <div class="content has-bottom"><div class="stack" style="gap:16px">
        ${stepHead(3, 'Check your request')}
        <div class="card review-card">
          <div class="head"><img src="assets/img/${bubble}" alt="">
            <div class="txt"><p class="t-heading">${l.title}</p><p class="t-small c-muted">${n} work day${n > 1 ? 's' : ''} · ${left}</p></div></div>
          <div class="divider"></div>
          <div class="row">${icon('calendar-days')}<span class="label t-body">Dates</span><span class="value t-body-strong">${rangeText(state.first, state.last)}</span></div>
          <div class="row">${icon('briefcase')}<span class="label t-body">Back at work</span><span class="value t-body-strong">${backAtWork(state.last)}</span></div>
          <div class="row">${icon('user-round')}<span class="label t-body">Approver</span><span class="value t-body-strong">Dilshad (manager)</span></div>
        </div>
        <label class="field">
          <span class="t-small-strong">Note for Dilshad (optional)</span>
          <span class="box ${state.note ? 'filled' : ''}"><textarea id="note" rows="1" maxlength="140" placeholder="Add a short note, e.g. family wedding">${esc(state.note)}</textarea></span>
        </label>
        <div class="note note-mint">${icon('bell')}<p class="t-body">We will notify you as soon as Dilshad replies.</p></div>
      </div></div>
      <div class="bottombar"><button class="btn btn-primary" data-action="send-leave">Send request</button></div>`;
  }

  function sending() {
    return `<div class="center-stack" style="top:300px;gap:20px" role="status" aria-live="polite">
      <div class="halo"><img class="spinner" src="assets/img/spinner.svg" alt=""></div>
      <h1 class="t-title" style="margin-top:0">Sending your request…</h1>
      <p class="t-body c-2" style="width:300px;margin-top:-4px">We are passing it to Dilshad. This takes a few seconds.</p>
    </div>`;
  }

  function doneScreen(o) {
    return `<div class="center-stack" style="top:130px;gap:16px">
        ${successTick}
        <h1 class="t-title" style="width:100%">${o.title}</h1>
        <p class="t-body c-2" style="width:${o.bodyWidth}px">${o.body}</p>
        <div class="card done-card">
          <div class="head"><p class="t-heading">${o.cardTitle}</p><span class="chip ${o.chipClass}">${o.chip}</span></div>
          <div class="divider"></div>
          ${o.rows.map(([ic, k, v]) => `<div class="row">${icon(ic)}<span class="label t-body">${k}</span><span class="value t-body-strong">${v}</span></div>`).join('')}
        </div>
      </div>
      <div class="bottombar"><button class="btn btn-primary" data-go="home">Done</button></div>`;
  }

  function requestSent() {
    const n = workDays(state.first, state.last);
    return doneScreen({
      title: 'Request sent',
      body: 'Dilshad usually replies within 1–2 working days. We will notify you when he does.',
      bodyWidth: 358,
      cardTitle: LEAVE[state.leaveType].title,
      chip: 'Waiting for Dilshad', chipClass: 'chip-amber',
      rows: [['calendar-days', 'Dates', rangeText(state.first, state.last)], ['clock', 'Days', `${n} work day${n > 1 ? 's' : ''}`], ['send', 'Sent', 'Today, 9:41']]
    });
  }

  function payslips() {
    const is2025 = state.year === 2025;
    const row = (m, amount, tappable) => tappable
      ? `<button class="month-row card-row" data-go="payslips/oct">
          <img src="assets/img/bubble-month.svg" alt="">
          <span class="txt"><span class="t-body-strong">${m}</span><span class="chip chip-amber">Lower than usual</span></span>
          <span class="amt t-body-strong">${amount}</span><span class="chev">${icon('chevron-right')}</span></button>`
      : `<div class="month-row">
          <img src="assets/img/bubble-month.svg" alt="">
          <span class="txt"><span class="t-body-strong">${m}</span></span>
          <span class="amt t-body-strong">${amount}</span><span class="chev"></span></div>`;
    const list = is2025
      ? `<div class="empty">
          <div class="halo">${icon('inbox')}</div>
          <h2 class="t-heading">No payslips in 2025</h2>
          <p class="t-body c-2" style="width:300px">You joined in June 2026, so your first payslip is from June 2026.</p>
          <button class="btn btn-secondary" data-action="year" data-year="2026">See 2026 payslips</button>
        </div>`
      : `<div class="stack">
          ${row('October 2026', '857,500 IQD', true)}
          ${row('September 2026', '907,500 IQD')}
          ${row('August 2026', '907,500 IQD')}
          ${row('July 2026', '907,500 IQD')}
          ${row('June 2026', '907,500 IQD')}
        </div>`;
    return `${topBar('My payslips', 'home')}
      <div class="content has-nav"><div class="stack" style="gap:12px">
        <p class="t-body c-2">Net pay each month, newest first.</p>
        <div class="segmented ${is2025 ? 'y2025' : ''}" role="group" aria-label="Year">
          <span class="pillbg" aria-hidden="true"></span>
          <button data-action="year" data-year="2026" aria-pressed="${!is2025}">2026</button>
          <button data-action="year" data-year="2025" aria-pressed="${is2025}">2025</button>
        </div>
        ${list}
      </div></div>
      ${navBar('payslips')}`;
  }

  function octoberPayslip() {
    const line = (k, v, strong) => `<div class="row"><span class="label t-body">${k}</span><span class="value ${strong ? 't-body-strong' : 't-body'}">${v}</span></div>`;
    return `${topBar('October payslip', 'payslips')}
      <div class="content" style="top:111px"><div class="stack" style="gap:14px">
        <div class="card net-card">
          <p class="t-overline c-muted">Net pay · paid Sun 1 Nov</p>
          <p class="t-display">857,500 IQD</p>
          <span class="chip chip-amber">50,000 IQD less than September</span>
          <div class="split" aria-hidden="true"><i style="width:286px;background:#0A7461"></i><i style="width:28px;background:#F2A541"></i></div>
          <div class="legend2">
            <div><span class="k t-small"><i style="background:#0A7461"></i>Net pay</span><span class="t-body-strong">857,500 IQD</span></div>
            <div><span class="k t-small"><i style="background:#F2A541"></i>Deducted</span><span class="t-body-strong">92,500 IQD</span></div>
          </div>
        </div>
        <div class="card lines-card">
          <p class="t-overline">Earnings</p>
          ${line('Basic salary', '850,000 IQD')}
          ${line('Transport allowance', '100,000 IQD')}
          <div class="divider"></div>
          ${line('Total earnings', '950,000 IQD', true)}
        </div>
        <div class="card lines-card">
          <p class="t-overline">Deductions</p>
          ${line('Social security', '−42,500 IQD')}
          <button class="late-row" data-go="payslips/oct/late">
            <span class="t-body-strong">Late arrival</span><span class="chip chip-amber">New</span>
            <span style="flex:1"></span><span class="t-body-strong">−50,000 IQD</span>${icon('chevron-right')}
          </button>
          <div class="divider" style="margin-top:0"></div>
          ${line('Total deductions', '−92,500 IQD', true)}
        </div>
        <p class="t-small c-muted" style="text-align:center">Tap a deduction to see why it was taken.</p>
      </div></div>`;
  }

  function deduction() {
    const day = (d, v) => `<div class="row">${icon('calendar-x')}<span class="label t-body">${d}</span><span class="value t-body-strong">${v}</span></div>`;
    return `${topBar('Deduction', 'payslips/oct')}
      <div class="content" style="top:111px;bottom:150px"><div class="stack" style="gap:14px">
        <div class="ded-head"><img src="assets/img/bubble-late.svg" alt="">
          <div class="txt"><h2 class="t-title">Late arrival · 2 days</h2><p class="t-small c-muted">October 2026 payslip</p></div></div>
        <div class="note note-mint">${icon('info')}<p class="t-body">Work starts at 8:30 and you have until 8:45. Each later clock-in costs ${nbsp('25,000 IQD')}.</p></div>
        <div class="card days-card">
          ${day('Mon 5 Oct · in at 8:52', '−25,000 IQD')}
          ${day('Wed 14 Oct · in at 9:10', '−25,000 IQD')}
          <div class="divider"></div>
          <div class="row"><span class="label t-body">Total taken off</span><span class="value t-body-strong">−50,000 IQD</span></div>
        </div>
        <p class="t-small c-muted">Think this is wrong? Ask HR: your message will already include these two dates.</p>
      </div></div>
      <div class="bottombar" style="height:150px">
        <button class="btn btn-primary" data-go="home">Done</button>
        <button class="btn btn-text" data-action="open-ask">Ask HR about this</button>
      </div>`;
  }

  function sentToHR() {
    return doneScreen({
      title: 'Sent to HR',
      body: 'Shilan in HR usually replies within 1–3 working days. We will notify you in MyHR.',
      bodyWidth: 340,
      cardTitle: 'Late arrival · October',
      chip: 'Sent', chipClass: 'chip-success',
      rows: [['calendar-x', 'Dates', 'Mon 5 &amp; Wed 14 Oct'], ['coins', 'Amount', '−50,000 IQD'], ['send', 'Sent', 'Today, 9:41']]
    });
  }

  // ---------- Routes ----------
  // order = how deep a screen is, used to slide forward or back
  const ROUTES = {
    'welcome/1': { order: 0, render: () => welcome(1) },
    'welcome/2': { order: 1, render: () => welcome(2) },
    'welcome/3': { order: 2, render: () => welcome(3) },
    'home': { order: 3, render: home },
    'leave': { order: 4, render: leaveType },
    'leave/dates': { order: 5, render: chooseDates },
    'leave/review': { order: 6, render: review, needs: () => state.first && state.last && !state.error, fallback: 'leave/dates' },
    'leave/sending': { order: 7, render: sending, needs: () => state.leaveSent, fallback: 'home' },
    'leave/sent': { order: 8, render: requestSent, needs: () => state.leaveSent, fallback: 'home', confetti: true },
    'payslips': { order: 4, render: payslips },
    'payslips/oct': { order: 5, render: octoberPayslip },
    'payslips/oct/late': { order: 6, render: deduction },
    'payslips/oct/late/sent': { order: 8, render: sentToHR, needs: () => state.hrSent, fallback: 'home', confetti: true }
  };

  const app = $('#app');
  let current = null;
  let sendingTimer = null;

  function go(path, replace) {
    const url = '#/' + path;
    if (replace) location.replace(url); else location.hash = url;
  }

  function render() {
    let path = location.hash.replace(/^#\/?/, '');
    if (!ROUTES[path]) path = 'welcome/1';
    let route = ROUTES[path];
    if (route.needs && !route.needs()) { go(route.fallback, true); return; }

    closeSheet(true);
    clearTimeout(sendingTimer);

    // Back on Home after finishing a task: start the next try clean
    if (path === 'home' && (state.leaveSent || state.hrSent)) {
      Object.assign(state, { first: null, last: null, error: null, note: '', leaveSent: false, hrSent: false,
        reasons: { client: true, clock: false, other: false }, hrMessage: ASK_HR_MESSAGE });
    }

    const back = current && ROUTES[current] && ROUTES[current].order > route.order;
    const old = app.querySelector('.screen:not(.leave)');
    const el = document.createElement('div');
    el.className = 'screen' + (current ? ' enter' + (back ? ' back' : '') : '');
    el.innerHTML = route.render();
    app.appendChild(el);
    if (old) {
      old.classList.add('leave');
      setTimeout(() => old.remove(), 360);
    }
    current = path;

    // focus the main heading so screen readers hear the new screen
    const h = el.querySelector('h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }

    if (path === 'leave/sending' && !(SHOT && params.get('state') === 'sending')) {
      sendingTimer = setTimeout(() => go('leave/sent', true), 1400);
    }
    if (route.confetti) setTimeout(burstConfetti, 250);
    if (path === 'leave/review') bindNote(el);
  }

  // ---------- Taps ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-go], [data-action]');
    if (!t || t.disabled) return;
    if (t.dataset.go) { go(t.dataset.go); return; }

    const a = t.dataset.action;
    if (a === 'pick-leave') {
      if (state.leaveType !== t.dataset.type) { state.first = null; state.last = null; state.error = null; }
      state.leaveType = t.dataset.type;
      go('leave/dates');
    } else if (a === 'day') {
      tapDay(Number(t.dataset.day));
    } else if (a === 'send-leave') {
      state.leaveSent = true;
      go('leave/sending', false);
    } else if (a === 'year') {
      state.year = Number(t.dataset.year);
      refreshScreen();
    } else if (a === 'open-ask') {
      openSheet();
    } else if (a === 'close-ask') {
      closeSheet();
    } else if (a === 'reason') {
      const k = t.dataset.reason;
      state.reasons[k] = !state.reasons[k];
      t.setAttribute('aria-pressed', state.reasons[k]);
    } else if (a === 'send-hr') {
      state.hrSent = true;
      closeSheet(true);
      go('payslips/oct/late/sent', true);
    }
  });

  function tapDay(d) {
    if (d < TODAY) {
      state.error = { type: 'past', day: d };
    } else if (isWeekend(d)) {
      state.error = { type: 'weekend', day: d };
      state.last = null;
    } else if (!state.first || (state.first && state.last)) {
      state.first = d; state.last = null; state.error = null;
    } else if (d === state.first) {
      state.first = null; state.error = null;
    } else if (d < state.first) {
      state.first = d; state.error = null;
    } else {
      const n = workDays(state.first, d);
      const left = LEAVE[state.leaveType].left;
      if (left !== null && n > left) {
        state.error = { type: 'too-many', day: d, days: n };
        state.last = null;
      } else {
        state.last = d; state.error = null;
      }
    }
    // redraw only the calendar, the message and the Next button
    const screen = app.querySelector('.screen:not(.leave)');
    $('.calendar', screen).outerHTML = calendarHTML();
    $('#summary', screen).innerHTML = summaryHTML(true);
    $('#nextBtn', screen).disabled = !(state.first && state.last && !state.error);
    const again = screen.querySelector(`[data-day="${d}"]`);
    if (again) again.focus({ preventScroll: true });
  }

  function refreshScreen() {
    const screen = app.querySelector('.screen:not(.leave)');
    screen.innerHTML = ROUTES[current].render();
  }

  function bindNote(el) {
    const ta = $('#note', el);
    ta.addEventListener('input', () => {
      state.note = ta.value;
      ta.parentElement.classList.toggle('filled', ta.value.trim().length > 0);
    });
  }

  // ---------- Ask HR sheet ----------
  const scrim = $('#scrim');
  const sheet = $('#sheet');

  function openSheet() {
    const chip = (k, label) => `<button class="reason" data-action="reason" data-reason="${k}" aria-pressed="${state.reasons[k]}">
      <svg viewBox="0 0 14 14" fill="none"><path d="M3 7.2l2.6 2.6L11 4.4" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>${label}</button>`;
    sheet.innerHTML = `
      <div class="handle-zone" id="handle" aria-hidden="true"><div class="handle"></div></div>
      <div class="s-head"><h2 class="t-heading" id="sheetTitle">Ask HR about this deduction</h2>
        <button class="close hit" data-action="close-ask" aria-label="Close">${icon('x')}</button></div>
      <div class="attached t-small">${icon('file-text')}<span>Added for you: October payslip · ${nbsp('Mon 5 Oct')} and ${nbsp('Wed 14 Oct')} · ${nbsp('−50,000 IQD')}</span></div>
      <p class="s-label t-small-strong">What happened? (tap all that apply)</p>
      <div class="reasons">${chip('client', 'I was with a client')}${chip('clock', 'Clock-in did not work')}${chip('other', 'Something else')}</div>
      <label class="field"><span class="t-small-strong">Your message</span>
        <span class="box filled"><textarea id="hrMsg" maxlength="300">${esc(state.hrMessage)}</textarea></span></label>
      <div class="reply-time t-small">${icon('clock')}HR usually replies within 1–3 working days.</div>
      <button class="btn btn-primary" id="sendHr" data-action="send-hr">Send to HR</button>`;
    scrim.hidden = false; sheet.hidden = false;
    sheet.style.transform = '';
    requestAnimationFrame(() => requestAnimationFrame(() => { scrim.classList.add('open'); sheet.classList.add('open'); }));
    const msg = $('#hrMsg');
    msg.addEventListener('input', () => {
      state.hrMessage = msg.value;
      const empty = msg.value.trim() === '';
      msg.parentElement.classList.toggle('filled', !empty);
      $('#sendHr').disabled = empty;
    });
    setTimeout(() => $('.close', sheet).focus({ preventScroll: true }), 360);
    bindDrag();
  }

  function closeSheet(instant) {
    if (sheet.hidden) return;
    scrim.classList.remove('open'); sheet.classList.remove('open');
    sheet.style.transform = '';
    const hide = () => { scrim.hidden = true; sheet.hidden = true; sheet.innerHTML = ''; };
    if (instant) hide(); else setTimeout(hide, 350);
    const ask = document.querySelector('[data-action="open-ask"]');
    if (ask && !instant) ask.focus({ preventScroll: true });
  }

  scrim.addEventListener('click', () => closeSheet());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  // drag the sheet down to close it
  function bindDrag() {
    const zone = $('#handle');
    const headZone = $('.s-head', sheet);
    let startY = null, dy = 0;
    const down = (e) => {
      if (e.target.closest('button')) return;
      startY = e.clientY; dy = 0;
      sheet.style.transition = 'none';
      e.currentTarget.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (startY === null) return;
      const scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s')) || 1;
      dy = Math.max(0, (e.clientY - startY) / scale);
      sheet.style.transform = `translateY(${dy}px)`;
    };
    const up = () => {
      if (startY === null) return;
      startY = null;
      sheet.style.transition = '';
      if (dy > 90) closeSheet(); else sheet.style.transform = '';
    };
    [zone, headZone].forEach((z) => {
      z.addEventListener('pointerdown', down);
      z.addEventListener('pointermove', move);
      z.addEventListener('pointerup', up);
      z.addEventListener('pointercancel', up);
    });
  }

  // ---------- Confetti: a short burst of paper pieces, only when something worked ----------
  function burstConfetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layer = $('#confetti');
    const colors = ['#0A7461', '#F2A541', '#C27420', '#DCE9FF', '#DDF3EC', '#2FB592'];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('i');
      const w = 6 + Math.random() * 5, h = 9 + Math.random() * 6;
      p.style.width = w + 'px'; p.style.height = h + 'px';
      p.style.background = colors[i % colors.length];
      layer.appendChild(p);
      const x0 = 195 + (Math.random() - 0.5) * 60, y0 = 160;
      const x1 = x0 + (Math.random() - 0.5) * 360;
      const yPeak = 40 + Math.random() * 90;
      const y1 = 420 + Math.random() * 180;
      const r = (Math.random() - 0.5) * 720;
      const dur = 1100 + Math.random() * 500;
      p.animate([
        { transform: `translate(${x0}px, ${y0}px) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${(x0 + x1) / 2}px, ${yPeak}px) rotate(${r / 2}deg)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${x1}px, ${y1}px) rotate(${r}deg)`, opacity: 0 }
      ], { duration: dur, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
      setTimeout(() => p.remove(), dur + 50);
    }
  }

  // ---------- Fit the phone to the window (classroom projectors are short) ----------
  function fit() {
    if (SHOT) { document.documentElement.style.setProperty('--s', '1'); return; }
    const phone = window.innerWidth <= 500;
    const s = phone ? window.innerWidth / 390 : Math.min(1, (window.innerHeight - 64) / 844, (window.innerWidth - 48) / 390);
    document.documentElement.style.setProperty('--s', s.toFixed(4));
    document.body.style.overflow = phone ? 'auto' : 'hidden';
  }

  // ---------- Screenshot mode for the report: ?shot&state=… opens a screen in a given state ----------
  const params = new URLSearchParams(location.search);
  const SHOT = params.has('shot');
  if (SHOT) {
    document.documentElement.classList.add('shot');
    const preset = params.get('state');
    const range = { first: 15, last: 16 };
    if (preset === 'first') Object.assign(state, { first: 15 });
    if (preset === 'range' || preset === 'review') Object.assign(state, range);
    if (preset === 'error') Object.assign(state, { error: { type: 'weekend', day: 13 } });
    if (preset === 'sending' || preset === 'sent') Object.assign(state, range, { leaveSent: true });
    if (preset === 'empty') state.year = 2025;
    if (preset === 'hrsent') state.hrSent = true;
    if (preset === 'ask') setTimeout(openSheet, 1500);
  }

  // ---------- Start ----------
  $('.sb-wifi').innerHTML = icon('wifi');
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('hashchange', render);
  if (!location.hash) history.replaceState(null, '', '#/welcome/1');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render); else render();
})();
