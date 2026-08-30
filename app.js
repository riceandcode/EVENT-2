/* ============================================================
   Fest Desk — Campus Event Management & Registration Portal
   Pure client-side demo (localStorage as the data layer) so it
   runs entirely static on GitHub Pages. Swap the DB.* functions
   for real API calls if you wire up a backend later.
   ============================================================ */

const DB_KEYS = {
  events: "fd_events_v1",
  regs: "fd_registrations_v1",
};

const ADMIN_PASSCODE = "campus2026"; // demo-only gate, not real auth

/* ---------------- Seed data ----------------
   Themes pulled from major categories covered on LPU's own
   happenings/news portal (tech summits, conferences, cultural
   induction nights, wellness/sports days, startup meets). That
   site is a news blog, not a live registration calendar, so
   dates/venues/seat limits below are demo values built around
   those real event *categories* — not scraped registration data. */
const SEED_EVENTS = [
  {
    id: "aisummit26",
    title: "Academia–Industry AI Summit",
    category: "Tech & Conference",
    date: "2026-09-18",
    time: "10:00 AM – 4:00 PM",
    venue: "Auditorium, Block 34",
    eligibility: "Open to all B.Tech & M.Tech students",
    seatLimit: 180,
    seatsTaken: 152,
    deadline: "2026-09-16",
    description: "Industry leaders and AI researchers discuss where applied AI is headed, with live demo booths from campus research labs and a Q&A panel."
  },
  {
    id: "spaceday26",
    title: "National Space Day Innovation Meet",
    category: "Science & Innovation",
    date: "2026-09-22",
    time: "11:00 AM – 2:00 PM",
    venue: "Innovation Hall, Block 38",
    eligibility: "Open to all students",
    seatLimit: 120,
    seatsTaken: 41,
    deadline: "2026-09-20",
    description: "Student-built satellite models, a talk from the aerospace club, and a stargazing session (weather permitting) after sunset."
  },
  {
    id: "icics26",
    title: "ICICS 2026 — Intelligent Circuits & Systems",
    category: "Tech & Conference",
    date: "2026-10-02",
    time: "9:30 AM – 5:00 PM",
    venue: "Conference Centre, Block 32",
    eligibility: "ECE / CSE / Electronics students, faculty",
    seatLimit: 90,
    seatsTaken: 90,
    deadline: "2026-09-28",
    description: "A one-day technical conference on intelligent circuit design, with paper presentations and a poster session for undergrad research."
  },
  {
    id: "innochallenge26",
    title: "Bharat Innovation Challenge — Pitch Day",
    category: "Entrepreneurship",
    date: "2026-10-10",
    time: "1:00 PM – 6:00 PM",
    venue: "Startup Hub, Block 55",
    eligibility: "Open to all students with a registered team",
    seatLimit: 60,
    seatsTaken: 22,
    deadline: "2026-10-07",
    description: "Student startup teams pitch to a panel of investors and alumni founders. Open seating for spectators, limited stage slots for pitching teams."
  },
  {
    id: "inductionnight26",
    title: "Freshman Induction — Welcome Cultural Night",
    category: "Cultural Fest",
    date: "2026-09-05",
    time: "6:00 PM – 10:00 PM",
    venue: "Open Air Theatre",
    eligibility: "First-year students (all schools)",
    seatLimit: 2000,
    seatsTaken: 1680,
    deadline: "2026-09-04",
    description: "Live performances, campus club showcases, and a welcome address kick off the semester for incoming students."
  },
  {
    id: "yogaday26",
    title: "International Yoga Day Mass Session",
    category: "Wellness & Sports",
    date: "2026-10-14",
    time: "6:30 AM – 8:00 AM",
    venue: "Sports Ground",
    eligibility: "Open to all students & staff",
    seatLimit: 500,
    seatsTaken: 210,
    deadline: "2026-10-13",
    description: "A guided mass yoga session led by certified instructors, followed by a light campus health-and-fitness expo."
  },
  {
    id: "agrimeet26",
    title: "Agri-Startup Stakeholders Meet",
    category: "Conference & Workshop",
    date: "2026-10-20",
    time: "10:00 AM – 3:00 PM",
    venue: "Seminar Hall, Block 28",
    eligibility: "Agriculture, Biotech & Business students",
    seatLimit: 150,
    seatsTaken: 96,
    deadline: "2026-10-17",
    description: "Panel discussions with agri-startup founders and policy stakeholders on building a future-ready rural economy."
  },
  {
    id: "sharevision26",
    title: "Share the Vision — Annual Cultural Fest",
    category: "Cultural Fest",
    date: "2026-11-06",
    time: "12:00 PM – 11:00 PM",
    venue: "Main Grounds",
    eligibility: "Open to all students",
    seatLimit: 3000,
    seatsTaken: 2940,
    deadline: "2026-11-04",
    description: "The university's flagship three-day fest closer: competitions, food stalls, and a headline concert on the main stage."
  }
];

/* ---------------- Storage helpers ---------------- */
const DB = {
  getEvents(){
    let data = JSON.parse(localStorage.getItem(DB_KEYS.events) || "null");
    if(!data){
      data = SEED_EVENTS;
      localStorage.setItem(DB_KEYS.events, JSON.stringify(data));
    }
    return data;
  },
  saveEvents(events){
    localStorage.setItem(DB_KEYS.events, JSON.stringify(events));
  },
  getRegs(){
    return JSON.parse(localStorage.getItem(DB_KEYS.regs) || "[]");
  },
  saveRegs(regs){
    localStorage.setItem(DB_KEYS.regs, JSON.stringify(regs));
  },
  getEvent(id){
    return this.getEvents().find(e => e.id === id);
  },
  /* Atomic-ish registration: re-reads latest state right before
     writing, and re-validates the seat count, so two near-simultaneous
     submissions (e.g. two tabs) can't both slip through over capacity. */
  register({eventId, name, regNo, program, email, phone}){
    const events = this.getEvents();
    const ev = events.find(e => e.id === eventId);
    if(!ev) return {ok:false, error:"This event no longer exists."};

    const regs = this.getRegs();
    const already = regs.find(r => r.eventId === eventId && r.regNo.toLowerCase() === regNo.toLowerCase());
    if(already){
      return {ok:false, error:"This registration number is already registered for this event.", existing: already};
    }

    if(ev.seatsTaken >= ev.seatLimit){
      return {ok:false, error:"Sorry — this event just filled up. No seats remain."};
    }

    const today = new Date().toISOString().slice(0,10);
    if(ev.deadline && today > ev.deadline){
      return {ok:false, error:"Registration for this event has closed."};
    }

    // Re-validate + commit in one step to minimize the race window.
    ev.seatsTaken += 1;
    this.saveEvents(events);

    const reg = {
      id: cryptoRandomId(),
      eventId, name, regNo, program, email, phone,
      ticketCode: makeTicketCode(eventId),
      timestamp: new Date().toISOString()
    };
    regs.push(reg);
    this.saveRegs(regs);
    return {ok:true, registration: reg, event: ev};
  },
  cancelRegistration(regId){
    const regs = this.getRegs();
    const idx = regs.findIndex(r => r.id === regId);
    if(idx === -1) return false;
    const [removed] = regs.splice(idx,1);
    this.saveRegs(regs);
    const events = this.getEvents();
    const ev = events.find(e => e.id === removed.eventId);
    if(ev && ev.seatsTaken > 0){ ev.seatsTaken -= 1; this.saveEvents(events); }
    return true;
  }
};

function cryptoRandomId(){
  return Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-4);
}
function makeTicketCode(eventId){
  const prefix = eventId.slice(0,3).toUpperCase();
  const num = Math.floor(1000 + Math.random()*9000);
  return `${prefix}-${num}`;
}
function fmtDate(iso){
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", {day:"numeric", month:"short", year:"numeric"});
}
function esc(str=""){
  return String(str).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function toast(msg, type="ok"){
  const root = document.getElementById("toast-root");
  const el = document.createElement("div");
  el.className = "toast" + (type === "error" ? " error" : "");
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/* ---------------- Router ---------------- */
function currentRoute(){
  const hash = location.hash.replace(/^#\//,"") || "browse";
  const parts = hash.split("/");
  return {name: parts[0], param: parts[1]};
}

function render(){
  const {name, param} = currentRoute();
  document.querySelectorAll(".topnav a").forEach(a=>{
    a.classList.toggle("active", a.dataset.route === name || (name==="event" && a.dataset.route==="browse"));
  });
  renderTicker();
  const app = document.getElementById("app");
  if(name === "browse") app.innerHTML = viewBrowse();
  else if(name === "event") app.innerHTML = viewEventDetail(param);
  else if(name === "my-registrations") app.innerHTML = viewMyRegistrations();
  else if(name === "admin") app.innerHTML = viewAdmin();
  else app.innerHTML = viewBrowse();
  attachHandlers(name, param);
  window.scrollTo({top:0});
}

function renderTicker(){
  const events = DB.getEvents();
  const totalRemaining = events.reduce((s,e)=> s + Math.max(e.seatLimit - e.seatsTaken,0), 0);
  const soonest = [...events].sort((a,b)=>a.date.localeCompare(b.date))[0];
  const items = [
    `🎟 ${totalRemaining} seats open across ${events.length} live events`,
    soonest ? `⏭ Next up: ${soonest.title} — ${fmtDate(soonest.date)}` : "",
    `📌 Registration slips are generated instantly — no waiting on approval`,
  ].filter(Boolean).join("    •    ");
  document.getElementById("ticker").innerHTML = `<div class="ticker-inner">${esc(items)}    •    ${esc(items)}</div>`;
}

/* ---------------- View: Browse ---------------- */
let browseFilter = {cat:"All", q:""};

function viewBrowse(){
  const events = DB.getEvents();
  const cats = ["All", ...new Set(events.map(e=>e.category))];
  const filtered = events.filter(e=>{
    const matchCat = browseFilter.cat === "All" || e.category === browseFilter.cat;
    const matchQ = !browseFilter.q || (e.title + e.venue + e.category).toLowerCase().includes(browseFilter.q.toLowerCase());
    return matchCat && matchQ;
  }).sort((a,b)=>a.date.localeCompare(b.date));

  return `
    <div class="page-head">
      <span class="eyebrow">Discover</span>
      <h1>What's on campus</h1>
      <p>Browse fests, workshops, and competitions, and grab a seat before it fills up. Seat counts update the moment someone registers.</p>
    </div>

    <div class="filters">
      <input type="search" id="search-input" placeholder="Search events, venues…" value="${esc(browseFilter.q)}">
      ${cats.map(c => `<button class="chip ${c===browseFilter.cat?'active':''}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
    </div>

    ${filtered.length === 0 ? `<div class="empty-state">No events match that search. Try a different keyword or category.</div>` : `
    <div class="grid">
      ${filtered.map(cardHtml).join("")}
    </div>`}
  `;
}

function cardHtml(e){
  const remaining = Math.max(e.seatLimit - e.seatsTaken, 0);
  const pct = Math.min(100, Math.round((e.seatsTaken / e.seatLimit) * 100));
  const isFull = remaining <= 0;
  const hot = !isFull && pct >= 85;
  return `
  <div class="card">
    <div class="card-top">
      <div class="card-cat">
        <span class="pill marigold">${esc(e.category)}</span>
        ${isFull ? `<span class="pill crimson">Full</span>` : hot ? `<span class="pill crimson">Filling fast</span>` : `<span class="pill sage">Open</span>`}
      </div>
      <h3>${esc(e.title)}</h3>
      <div class="card-meta">
        <span>📅 ${fmtDate(e.date)} · ${esc(e.time)}</span>
        <span>📍 ${esc(e.venue)}</span>
      </div>
    </div>
    <p class="card-desc">${esc(e.description)}</p>
    <div class="seat-wrap">
      <div class="seat-row">
        <span>SEATS</span>
        <span class="seat-count">${remaining} left of ${e.seatLimit}</span>
      </div>
      <div class="seat-bar"><div class="seat-fill ${hot||isFull?'hot':''}" style="width:${pct}%"></div></div>
    </div>
    <a href="#/event/${e.id}" class="card-cta ${isFull?'full':''}">${isFull ? "Seats full" : "View & Register →"}</a>
  </div>`;
}

/* ---------------- View: Event detail + registration ---------------- */
function viewEventDetail(id){
  const e = DB.getEvent(id);
  if(!e){
    return `<a href="#/browse" class="back-link">← Back to all events</a><div class="empty-state">Event not found.</div>`;
  }
  const remaining = Math.max(e.seatLimit - e.seatsTaken, 0);
  const pct = Math.min(100, Math.round((e.seatsTaken / e.seatLimit) * 100));
  const isFull = remaining <= 0;
  const today = new Date().toISOString().slice(0,10);
  const closed = e.deadline && today > e.deadline;

  return `
  <a href="#/browse" class="back-link">← Back to all events</a>
  <div class="detail-wrap">
    <div>
      <span class="pill marigold">${esc(e.category)}</span>
      <h1 style="margin-top:10px">${esc(e.title)}</h1>
      <p class="desc-block">${esc(e.description)}</p>
      <div class="detail-card">
        <div class="detail-info-row"><span class="label">Date &amp; time</span><span>${fmtDate(e.date)} · ${esc(e.time)}</span></div>
        <div class="detail-info-row"><span class="label">Venue</span><span>${esc(e.venue)}</span></div>
        <div class="detail-info-row"><span class="label">Eligibility</span><span>${esc(e.eligibility)}</span></div>
        <div class="detail-info-row"><span class="label">Registration closes</span><span>${fmtDate(e.deadline)}</span></div>
        <div class="detail-info-row"><span class="label">Seats</span><span>${remaining} remaining of ${e.seatLimit} (${pct}% filled)</span></div>
      </div>
    </div>

    <div class="form-panel" id="reg-panel">
      ${isFull ? `
        <div class="sold-out-box">
          <div class="big">Seats full</div>
          <p style="color:#b7c0d1">Every seat for this event has been claimed. Check back — organizers sometimes free up seats from cancellations.</p>
        </div>
      ` : closed ? `
        <div class="sold-out-box">
          <div class="big">Registration closed</div>
          <p style="color:#b7c0d1">The registration window for this event has ended.</p>
        </div>
      ` : `
        <h2>Reserve your seat</h2>
        <div class="sub">${remaining} seat${remaining===1?"":"s"} left — slips are issued instantly.</div>
        <div id="form-error-slot"></div>
        <form id="reg-form">
          <div class="field"><label>Full name</label><input required name="name" placeholder="As per college ID"></div>
          <div class="field"><label>Registration number</label><input required name="regNo" placeholder="e.g. 12345678"></div>
          <div class="field"><label>Program / course</label><input required name="program" placeholder="e.g. B.Tech CSE - AI & DS"></div>
          <div class="field"><label>Email</label><input required type="email" name="email" placeholder="you@university.edu"></div>
          <div class="field"><label>Phone</label><input required type="tel" name="phone" placeholder="10-digit mobile"></div>
          <button class="btn" type="submit">Confirm registration</button>
          <p class="form-note">One registration per registration number. A downloadable/printable confirmation slip is generated immediately after you submit.</p>
        </form>
      `}
    </div>
  </div>`;
}

/* ---------------- View: confirmation slip (rendered in place of the form) ---------------- */
function ticketHtml(reg, ev){
  return `
  <div class="ticket" id="ticket-block">
    <div class="ticket-main">
      <span class="ticket-eyebrow">Confirmed registration</span>
      <div class="ticket-title">${esc(ev.title)}</div>
      <div class="ticket-grid">
        <div><div class="k">Name</div><div class="v">${esc(reg.name)}</div></div>
        <div><div class="k">Reg. No.</div><div class="v">${esc(reg.regNo)}</div></div>
        <div><div class="k">Program</div><div class="v">${esc(reg.program)}</div></div>
        <div><div class="k">Date</div><div class="v">${fmtDate(ev.date)}</div></div>
        <div><div class="k">Time</div><div class="v">${esc(ev.time)}</div></div>
        <div><div class="k">Venue</div><div class="v">${esc(ev.venue)}</div></div>
      </div>
    </div>
    <div class="ticket-notch top"></div>
    <div class="ticket-notch bottom"></div>
    <div class="ticket-stub">
      <span class="stub-label">Fest Desk</span>
      <span class="code">${esc(reg.ticketCode)}</span>
    </div>
  </div>
  <div class="confirm-actions">
    <button class="btn secondary" id="print-ticket">🖨 Print / Save as PDF</button>
    <a class="btn secondary" href="#/browse" style="text-decoration:none; display:inline-flex; align-items:center; justify-content:center">Browse more events</a>
  </div>`;
}

/* ---------------- View: My registrations ---------------- */
function viewMyRegistrations(){
  const stored = localStorage.getItem("fd_last_regno") || "";
  return `
    <div class="page-head">
      <span class="eyebrow">Lookup</span>
      <h1>My registration slips</h1>
      <p>Enter the registration number you used at sign-up to see every event you've registered for.</p>
    </div>
    <div class="lookup-box">
      <div class="field"><label>Registration number</label><input id="lookup-regno" placeholder="e.g. 12345678" value="${esc(stored)}"></div>
      <button class="btn" id="lookup-btn">Find my slips</button>
    </div>
    <div id="lookup-results"></div>
  `;
}

function renderLookupResults(regNo){
  const regs = DB.getRegs().filter(r => r.regNo.toLowerCase() === regNo.toLowerCase());
  const slot = document.getElementById("lookup-results");
  if(!regNo){ slot.innerHTML = ""; return; }
  if(regs.length === 0){
    slot.innerHTML = `<div class="empty-state">No registrations found for that number yet.</div>`;
    return;
  }
  slot.innerHTML = `<div class="reg-list">${regs.map(r=>{
    const ev = DB.getEvent(r.eventId);
    return `<div class="reg-item">
      <div>
        <div class="r-title">${esc(ev ? ev.title : "(event removed)")}</div>
        <div class="r-meta">${esc(r.ticketCode)} · ${ev ? fmtDate(ev.date) : ""}</div>
      </div>
      <div class="row-actions">
        <button class="mini-btn view-ticket" data-reg="${r.id}">View slip</button>
        <button class="mini-btn danger cancel-reg" data-reg="${r.id}">Cancel</button>
      </div>
    </div>`;
  }).join("")}</div>`;

  slot.querySelectorAll(".view-ticket").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const r = DB.getRegs().find(x=>x.id===btn.dataset.reg);
      const ev = DB.getEvent(r.eventId);
      slot.insertAdjacentHTML("beforeend", `<div style="margin-top:22px">${ticketHtml(r, ev)}</div>`);
      document.getElementById("print-ticket")?.addEventListener("click", ()=>window.print());
    });
  });
  slot.querySelectorAll(".cancel-reg").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      if(confirm("Cancel this registration and free up the seat?")){
        DB.cancelRegistration(btn.dataset.reg);
        toast("Registration cancelled — seat released back to the pool.");
        renderLookupResults(regNo);
        renderTicker();
      }
    });
  });
}

/* ---------------- View: Admin ---------------- */
function isAdminAuthed(){
  return sessionStorage.getItem("fd_admin_ok") === "1";
}

function viewAdmin(){
  if(!isAdminAuthed()){
    return `
    <div class="admin-lock">
      <span class="eyebrow">Organizer access</span>
      <h1 style="font-size:22px">Enter passcode</h1>
      <p style="color:var(--ink-soft); font-size:13.5px; margin-bottom:18px">This gates the demo dashboard only — swap in real auth for production use.</p>
      <div id="admin-error"></div>
      <div class="field"><input type="password" id="admin-pass" placeholder="Passcode"></div>
      <button class="btn" id="admin-login">Enter organizer desk</button>
      <p class="form-note" style="text-align:left">Demo passcode: <code>${ADMIN_PASSCODE}</code></p>
    </div>`;
  }

  const events = DB.getEvents();
  const regs = DB.getRegs();
  const totalSeats = events.reduce((s,e)=>s+e.seatLimit,0);
  const totalTaken = events.reduce((s,e)=>s+e.seatsTaken,0);

  return `
    <div class="page-head">
      <span class="eyebrow">Organizer desk</span>
      <h1>Event &amp; seat control</h1>
      <p>Create events, adjust seat limits, and review who's registered — all from one place.</p>
    </div>

    <div class="stat-row" style="margin-bottom:26px">
      <div class="stat-box"><div class="num">${events.length}</div><div class="lbl">Live events</div></div>
      <div class="stat-box"><div class="num">${regs.length}</div><div class="lbl">Total registrations</div></div>
      <div class="stat-box"><div class="num">${totalTaken}/${totalSeats}</div><div class="lbl">Seats filled</div></div>
      <div class="stat-box"><div class="num">${totalSeats-totalTaken}</div><div class="lbl">Seats remaining</div></div>
    </div>

    <div class="admin-grid">
      <div class="admin-section">
        <h2>Create a new event</h2>
        <div id="create-error"></div>
        <form id="create-event-form">
          <div class="two-col">
            <div class="field"><label>Title</label><input required name="title"></div>
            <div class="field"><label>Category</label><input required name="category" placeholder="e.g. Tech & Conference"></div>
          </div>
          <div class="two-col">
            <div class="field"><label>Date</label><input required type="date" name="date"></div>
            <div class="field"><label>Time</label><input required name="time" placeholder="e.g. 4:00 PM – 7:00 PM"></div>
          </div>
          <div class="two-col">
            <div class="field"><label>Venue</label><input required name="venue"></div>
            <div class="field"><label>Registration deadline</label><input required type="date" name="deadline"></div>
          </div>
          <div class="two-col">
            <div class="field"><label>Eligibility</label><input required name="eligibility" placeholder="e.g. Open to all students"></div>
            <div class="field"><label>Seat limit</label><input required type="number" min="1" name="seatLimit"></div>
          </div>
          <div class="field"><label>Description</label><textarea required name="description"></textarea></div>
          <button class="btn" type="submit">Publish event</button>
        </form>
      </div>

      <div class="admin-section">
        <h2>Manage events</h2>
        <table>
          <thead><tr><th>Event</th><th>Seats</th><th>Deadline</th><th>Actions</th></tr></thead>
          <tbody>
            ${events.map(e=>`
              <tr>
                <td>${esc(e.title)}<br><span style="color:var(--ink-soft); font-size:12px">${fmtDate(e.date)}</span></td>
                <td>
                  <div style="display:flex; align-items:center; gap:6px">
                    <span>${e.seatsTaken}/</span>
                    <input class="mini-btn" style="width:64px; text-align:center" type="number" min="${e.seatsTaken}" value="${e.seatLimit}" data-limit-for="${e.id}">
                  </div>
                </td>
                <td>${fmtDate(e.deadline)}</td>
                <td class="row-actions">
                  <button class="mini-btn save-limit" data-id="${e.id}">Save</button>
                  <button class="mini-btn danger delete-event" data-id="${e.id}">Delete</button>
                </td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="admin-section">
        <h2>Registrations <button class="btn" id="export-csv">⬇ Export CSV</button></h2>
        <table>
          <thead><tr><th>Event</th><th>Name</th><th>Reg. No.</th><th>Program</th><th>Ticket</th><th></th></tr></thead>
          <tbody>
            ${regs.length === 0 ? `<tr><td colspan="6" style="color:var(--ink-soft)">No registrations yet.</td></tr>` :
              regs.slice().reverse().map(r=>{
                const ev = DB.getEvent(r.eventId);
                return `<tr>
                  <td>${esc(ev ? ev.title : "(removed)")}</td>
                  <td>${esc(r.name)}</td>
                  <td>${esc(r.regNo)}</td>
                  <td>${esc(r.program)}</td>
                  <td style="font-family:var(--mono)">${esc(r.ticketCode)}</td>
                  <td><button class="mini-btn danger cancel-admin" data-reg="${r.id}">Remove</button></td>
                </tr>`;
              }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function eventsToCsv(){
  const regs = DB.getRegs();
  const header = ["Event","Name","RegNo","Program","Email","Phone","TicketCode","Timestamp"];
  const rows = regs.map(r=>{
    const ev = DB.getEvent(r.eventId);
    return [ev?ev.title:"", r.name, r.regNo, r.program, r.email, r.phone, r.ticketCode, r.timestamp]
      .map(v => `"${String(v||"").replace(/"/g,'""')}"`).join(",");
  });
  return [header.join(","), ...rows].join("\n");
}

/* ---------------- Event handlers per view ---------------- */
function attachHandlers(routeName, param){
  if(routeName === "browse"){
    document.getElementById("search-input")?.addEventListener("input", (e)=>{
      browseFilter.q = e.target.value;
      render();
      document.getElementById("search-input")?.focus();
      const val = document.getElementById("search-input");
      if(val) val.selectionStart = val.selectionEnd = val.value.length;
    });
    document.querySelectorAll(".chip").forEach(chip=>{
      chip.addEventListener("click", ()=>{ browseFilter.cat = chip.dataset.cat; render(); });
    });
  }

  if(routeName === "event"){
    const form = document.getElementById("reg-form");
    form?.addEventListener("submit", (ev)=>{
      ev.preventDefault();
      const fd = new FormData(form);
      const payload = Object.fromEntries(fd.entries());
      payload.eventId = param;
      const result = DB.register(payload);
      const errSlot = document.getElementById("form-error-slot");
      if(!result.ok){
        errSlot.innerHTML = `<div class="form-error">${esc(result.error)}</div>`;
        return;
      }
      localStorage.setItem("fd_last_regno", payload.regNo);
      const panel = document.getElementById("reg-panel");
      panel.innerHTML = ticketHtml(result.registration, result.event);
      document.getElementById("print-ticket")?.addEventListener("click", ()=>window.print());
      toast("Registration confirmed — slip generated below.");
      renderTicker();
    });
  }

  if(routeName === "my-registrations"){
    document.getElementById("lookup-btn")?.addEventListener("click", ()=>{
      const v = document.getElementById("lookup-regno").value.trim();
      localStorage.setItem("fd_last_regno", v);
      renderLookupResults(v);
    });
    document.getElementById("lookup-regno")?.addEventListener("keydown", (e)=>{
      if(e.key === "Enter"){ document.getElementById("lookup-btn").click(); }
    });
    const pre = localStorage.getItem("fd_last_regno");
    if(pre) renderLookupResults(pre);
  }

  if(routeName === "admin"){
    if(!isAdminAuthed()){
      document.getElementById("admin-login")?.addEventListener("click", tryAdminLogin);
      document.getElementById("admin-pass")?.addEventListener("keydown", (e)=>{
        if(e.key === "Enter") tryAdminLogin();
      });
      return;
    }
    document.getElementById("create-event-form")?.addEventListener("submit", (ev)=>{
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const payload = Object.fromEntries(fd.entries());
      const errSlot = document.getElementById("create-error");
      if(new Date(payload.deadline) > new Date(payload.date)){
        errSlot.innerHTML = `<div class="form-error">Registration deadline should be on or before the event date.</div>`;
        return;
      }
      const events = DB.getEvents();
      const id = payload.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,30) + "-" + Date.now().toString(36).slice(-4);
      events.push({
        id, title: payload.title, category: payload.category, date: payload.date,
        time: payload.time, venue: payload.venue, eligibility: payload.eligibility,
        seatLimit: parseInt(payload.seatLimit,10), seatsTaken: 0,
        deadline: payload.deadline, description: payload.description
      });
      DB.saveEvents(events);
      toast(`"${payload.title}" published.`);
      render();
    });

    document.querySelectorAll(".save-limit").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        const input = document.querySelector(`input[data-limit-for="${btn.dataset.id}"]`);
        const newLimit = parseInt(input.value,10);
        const events = DB.getEvents();
        const ev = events.find(e=>e.id===btn.dataset.id);
        if(newLimit < ev.seatsTaken){
          toast("Seat limit can't be lower than seats already taken.", "error");
          return;
        }
        ev.seatLimit = newLimit;
        DB.saveEvents(events);
        toast("Seat limit updated.");
        render();
      });
    });

    document.querySelectorAll(".delete-event").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        if(!confirm("Delete this event and all its registrations?")) return;
        let events = DB.getEvents().filter(e=>e.id!==btn.dataset.id);
        DB.saveEvents(events);
        let regs = DB.getRegs().filter(r=>r.eventId!==btn.dataset.id);
        DB.saveRegs(regs);
        toast("Event deleted.");
        render();
      });
    });

    document.querySelectorAll(".cancel-admin").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        DB.cancelRegistration(btn.dataset.reg);
        toast("Registration removed, seat released.");
        render();
      });
    });

    document.getElementById("export-csv")?.addEventListener("click", ()=>{
      const blob = new Blob([eventsToCsv()], {type:"text/csv"});
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "registrations.csv"; a.click();
      URL.revokeObjectURL(url);
    });
  }
}

function tryAdminLogin(){
  const val = document.getElementById("admin-pass").value;
  if(val === ADMIN_PASSCODE){
    sessionStorage.setItem("fd_admin_ok","1");
    render();
  } else {
    document.getElementById("admin-error").innerHTML = `<div class="form-error">Incorrect passcode.</div>`;
  }
}

/* ---------------- Cross-tab live sync ---------------- */
window.addEventListener("storage", (e)=>{
  if(e.key === DB_KEYS.events || e.key === DB_KEYS.regs){
    render();
  }
});

window.addEventListener("hashchange", render);
window.addEventListener("DOMContentLoaded", render);
