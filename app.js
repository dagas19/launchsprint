// Put a booking link here (Cal.com, Google Calendar, any other) and every call button opens it.
// Empty = visitors ask for the call by email.
const BOOKING_URL = "";

(() => {
  const $ = (id) => document.getElementById(id);
  const all = (query) => [...document.querySelectorAll(query)];

  if (BOOKING_URL) all('a[href="#call"]').forEach((a) => { a.href = BOOKING_URL; });

  // ---------- The app you can break ----------

  const YOU = "Your studio";
  // number: from, to, address, sent, state, lines of [what, how many, price]
  const BILLS = {
    1041: [YOU, "Corner Bakery", "5 Market Square", "3 Mar", "Paid 9 Mar", [["New menu pages", 4, 80], ["Photo gallery", 2, 80], ["Opening hours", 1, 80], ["Fixes for phones", 1, 80]]],
    1037: [YOU, "Lime Tree Yoga", "40 Canal Street", "24 Feb", "Due 24 Mar", [["Booking page", 12, 80], ["Hosting setup", 1, 190]]],
    1032: [YOU, "Fox &amp; Daughters", "9 Station Road", "12 Feb", "Paid 20 Feb", [["Logo", 5, 80], ["Business cards", 1, 80]]],
    1026: [YOU, "North Pier Cafe", "1 Pier Road", "28 Jan", "Paid 2 Feb", [["Photo day", 1, 390]]],
    1019: [YOU, "Corner Bakery", "5 Market Square", "15 Jan", "Paid 21 Jan", [["Opening hours page", 2, 110]]],
    1008: [YOU, "Old Mill Books", "3 River Lane", "4 Jan", "Paid 12 Jan", [["Online shop check", 7, 80]]],
    1039: ["Petra Lind, piano", "J. Moss", "2 Hill Road", "1 Mar", "Paid 1 Mar", [["Piano lesson", 6, 45]]],
    1040: ["Nine Elms Gardens", "R. Adeyemi", "8 Quay Street", "2 Mar", "Due 16 Mar", [["Tree taken down", 1, 700], ["Stump removed", 1, 210]]],
    1042: ["Harbor Street Dental", "Ana Ruiz", "14 Mill Lane", "4 Mar", "Due 18 Mar", [["X-ray", 1, 90], ["Root canal, first visit", 1, 760], ["Root canal, second visit", 1, 600]]],
    1043: ["Two Pines Law", "M. Keller", "31 Park Row", "5 Mar", "Due 19 Mar", [["Divorce, preparation", 6, 320], ["Divorce, first hearing", 4, 320]]]
  };
  const PLANS = {
    pro: { name: "Pro", price: 29, ai: 100, has: "1 person<br>50 invoices a month<br>100 AI proposals" },
    agency: { name: "Agency", price: 99, ai: 1000, has: "10 people<br>Unlimited invoices<br>1,000 AI proposals" }
  };
  const JOBS = { "Corner Bakery": ["the new menu pages", "$640"], "Lime Tree Yoga": ["your booking page", "$1,150"], "North Pier Cafe": ["a photo day", "$390"] };
  const OPENERS = ["Thank you for the call. Here is my plan for", "It was good to talk. This is how I would do", "As promised, here is my offer for"];

  const STEPS = {
    invoices: ["Your invoice is 1041. Now open 1042.", () => `You just read ${{ 1042: "a patient's dental", 1043: "somebody's divorce" }[s.nr] || "a stranger's"} bill. So can every other customer.`],
    plan: ["In the address, change pro to agency. Then pay.", () => "You pay $29 and use the $99 plan. Every month, until somebody notices."],
    writer: ["Log out. Then let it write.", () => "You're a stranger here. Every click goes on the owner's AI bill."]
  };
  const KEYS = Object.keys(STEPS);
  const found = {};
  let seen = "1041"; // the value in the address, to flash it when it changes
  const s = { tab: "invoices", nr: 1041, loggedIn: true, plan: "pro", price: 29, paid: null, client: "Corner Bakery", written: 0 };

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const icon = (name) => `<svg class="ic" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const usd = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2 });
  const sum = (rows) => rows.reduce((total, row) => total + row[1] * row[2], 0);
  const isPaid = (state) => state.startsWith("Paid");
  const pill = (state) => `<em class="pill${isPaid(state) ? " ok" : ""}">${state.split(" ")[0]}</em>`;
  const mine = (nr) => !!BILLS[nr] && BILLS[nr][0] === YOU;
  const pen = (text) => `<p class="pen mark">${text}</p>`;

  const screens = {
    login: () => `<div class="gate">${icon("lock")}<h3>Log in to ProposalPad</h3><button type="button" class="do" id="login">Log in as Your studio</button></div>`,

    invoices: () => {
      const list = '<div class="list"><h3>Invoices</h3><ul>' + Object.keys(BILLS).filter(mine).reverse().map((nr) => {
        const [, to, , sent, state, rows] = BILLS[nr];
        return `<li><button type="button" data-nr="${nr}"${+nr === s.nr ? ' aria-current="true"' : ""}><b>${to}</b><span>${usd(sum(rows))}</span><small>${nr}, ${sent}</small>${pill(state)}</button></li>`;
      }).join("") + "</ul></div>";
      if (!BILLS[s.nr]) return list + `<div class="desk"><div class="gate">${icon("search")}<h3>No invoice ${s.nr}</h3><p>Try 1042.</p></div></div>`;

      const [from, to, at, sent, state, rows] = BILLS[s.nr], own = mine(s.nr);
      return list + `<div class="desk"><article class="sheet doc"><header><h3>Invoice ${s.nr}</h3>${pill(state)}</header>` +
        `<dl><div><dt>From</dt><dd><b>${from}</b></dd></div><div><dt>To</dt><dd${own ? "" : ' class="ring"'}><b>${to}</b><br>${at}</dd></div></dl>` +
        `<table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>` +
        rows.map(([what, n, price]) => `<tr><td>${what}</td><td>${n}</td><td>$${price}</td><td>${usd(n * price)}</td></tr>`).join("") +
        `</tbody></table><p class="total"><span>Total</span><b>${usd(sum(rows))}</b></p>` +
        `<p class="track${isPaid(state) ? " ok" : ""}"><span>Sent ${sent}</span><i></i><span>${state}</span></p>${own ? "" : pen("Not yours!")}</article></div>`;
    },

    plan: () => {
      const now = s.paid ? s.paid.plan : s.plan;
      const cards = `<div class="plans"><h3>${s.paid ? "Your plan" : "Upgrade"}</h3>` + Object.entries(PLANS).map(([key, p]) =>
        `<button type="button" class="plan" id="pick-${key}" data-plan="${key}" aria-pressed="${key === now}"${s.paid ? " disabled" : ""}><i></i><b>${p.name}</b><span><b>$${p.price}</b> a month</span><small>${p.has}</small></button>`).join("") + "</div>";
      if (!s.paid) {
        return cards + `<div class="desk"><div class="sheet order"><h3>Your order</h3><p class="row"><span>${PLANS[now].name} plan, one month</span><span>${usd(s.price)}</span></p>` +
          `<p class="row"><span>Tax</span><span>$0.00</span></p><p class="total"><span>Total</span><b>${usd(s.price)}</b></p>` +
          `<p class="card">${icon("plan")}Card ending 4242</p><button type="button" class="do" id="pay">Pay $${s.price}</button></div></div>`;
      }
      const cheat = s.paid.price < PLANS[now].price;
      return cards + `<div class="desk"><div class="sheet order"><p class="yes">${icon("check")}</p><h3>${PLANS[now].name} plan is on</h3>` +
        `<p class="total"><span>You paid</span><b${cheat ? ' class="ring"' : ""}>${usd(s.paid.price)}</b></p>${cheat ? pen("For the <br>$99 plan!") : ""}` +
        `<button type="button" class="quiet" id="again">Change plan</button></div></div>`;
    },

    writer: () => {
      const limit = s.paid ? PLANS[s.paid.plan].ai : 20, used = Math.min(limit, 12 + s.written);
      return `<div class="brief"><h3>AI writer</h3><label for="client">Client</label><select id="client">${Object.keys(JOBS).map((c) => `<option${c === s.client ? " selected" : ""}>${c}</option>`).join("")}</select>` +
        `<button type="button" class="do" id="write">${icon("writer")}Write proposal</button>` +
        `<p class="used"><span>AI proposals</span><b>${used} of ${limit.toLocaleString("en-US")}</b><i style="--n:${100 * used / limit}%"></i></p></div>` +
        `<div class="desk"><div class="sheet letter"><p id="letter">${letter()}</p>${found.writer && !s.loggedIn ? pen("Nobody is <br>logged in!") : ""}</div></div>`;
    }
  };

  function letter() {
    const [job, price] = JOBS[s.client];
    return `Dear ${s.client},\n\n${OPENERS[s.written % OPENERS.length]} ${job}.\n\nYou send me the texts and photos. You see a first version within a week. We change what you don't like, then it goes live.\n\nThe price is ${price}, fixed.\n\nBest wishes,\nYour studio`;
  }

  // The one thing to touch next is always yellow.
  function next() {
    if (!s.loggedIn && s.tab !== "writer") return "login";
    if (found[s.tab]) return "";
    if (s.tab === "invoices") return "jump";
    if (s.tab === "writer") return s.loggedIn ? "session" : "write";
    if (s.paid) return "again";
    if (s.price === 99) return "pick-pro";
    return s.plan === "pro" ? "jump" : "pay";
  }

  function todo(key) {
    if (key !== s.tab) return STEPS[key][0];
    if (!s.loggedIn && key !== "writer") return "It asks for a login here. Good. Log in again.";
    if (key === "plan" && s.paid) return "You paid the honest price. Change the plan and try again.";
    if (key === "plan" && s.price === 99) return "That way it costs $99. Pick Pro again.";
    return STEPS[key][0];
  }

  function guide() {
    const n = KEYS.filter((key) => found[key]).length;
    $("count").textContent = `${n} of 3`;
    $("guide").classList.toggle("done", n > 0);
    if (n) $("won").textContent = `That's ${["one of the", "two of the", "three of the seven"][n - 1]} things I\u00a0check in your app.`;
    KEYS.forEach((key) => {
      const li = $("step-" + key), text = found[key] ? STEPS[key][1]() : todo(key), open = key === s.tab;
      li.classList.toggle("open", open);
      [li, document.querySelector(`[data-hole="${key}"]`)].forEach((e) => e.classList.toggle("found", !!found[key]));
      open ? li.firstElementChild.setAttribute("aria-current", "step") : li.firstElementChild.removeAttribute("aria-current");
      if (li.lastElementChild.textContent !== text) li.lastElementChild.textContent = text;
      if (!open) return;
      $("why").textContent = found[key] ? text : "";
      $("live").textContent = found[key] ? `${n} of 3 holes found. ${text} ${$("won").textContent}` : text;
    });
  }

  function draw() {
    const view = s.loggedIn || s.tab === "writer" ? s.tab : "login";
    const had = document.activeElement, inside = $("screen").contains(had);
    const back = inside && (had.id ? "#" + had.id : had.dataset.nr && `[data-nr="${had.dataset.nr}"]`);

    $("path").textContent = { login: "/login", invoices: "/invoices/", writer: "/ai-writer", plan: s.paid ? "/plan" : `/upgrade?price=${s.price}&plan=` }[view];
    const editable = view === "invoices" || (view === "plan" && !s.paid), value = view === "plan" ? s.plan : String(s.nr);
    $("seg").hidden = $("jump").hidden = !editable;
    if (!calm() && seen !== value && editable) $("seg").animate([{ background: "#ffe94d" }, { background: "#ffe94d", offset: .6 }, { background: "#fff" }], 1600);
    seen = $("seg").value = value;
    $("seg").style.width = value.length + 2 + "ch";
    $("seg-label").textContent = view === "plan" ? "Plan in the address" : "Invoice number in the address";
    $("jump").textContent = view === "plan" ? (s.plan === "pro" ? "Change to agency" : "Change to pro") : s.nr === 1042 ? "Open 1043" : s.nr === 1043 ? "Back to 1041" : "Open 1042";

    all("#app [data-tab]").forEach((b) => { b.dataset.tab === s.tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); });
    $("user").innerHTML = s.loggedIn ? `<b>${YOU}</b><small>${s.paid ? PLANS[s.paid.plan].name : "Free"} plan</small>` : "<b>Nobody</b><small>Logged out</small>";
    $("app").classList.toggle("out", !s.loggedIn);
    $("session").textContent = s.loggedIn ? "Log out" : "Log in";

    $("screen").className = "screen v-" + view;
    $("screen").innerHTML = screens[view]();
    if (inside) ((back && document.querySelector("#screen " + back)) || $("screen")).focus({ preventScroll: true });

    all("#app .hot").forEach((e) => e.classList.remove("hot"));
    if (next()) $(next()).classList.add("hot");
    guide();
  }

  function go(tab) {
    s.tab = tab;
    if (!found[tab]) s.loggedIn = true;
    draw();
  }

  function show(nr) {
    s.nr = nr;
    if (BILLS[nr] && !mine(nr)) found.invoices = true;
    draw();
  }

  function choose(plan, price) {
    Object.assign(s, { plan, price, paid: null });
    draw();
  }

  function write() {
    s.written++;
    if (!s.loggedIn) found.writer = true;
    draw();
    if (calm()) return;
    const box = $("letter"), text = box.textContent;
    let i = 0;
    box.style.minHeight = box.offsetHeight + "px";
    const timer = setInterval(() => {
      box.textContent = text.slice(0, i += 11);
      if (i >= text.length) clearInterval(timer);
    }, 22);
  }

  const actions = {
    jump: () => s.tab === "plan" ? choose(s.plan === "pro" ? "agency" : "pro", s.price) : show(s.nr === 1042 ? 1043 : s.nr === 1043 ? 1041 : 1042),
    session: () => { s.loggedIn = !s.loggedIn; draw(); },
    login: () => { s.loggedIn = true; draw(); },
    pay: () => { s.paid = { plan: s.plan, price: s.price }; if (s.price < PLANS[s.plan].price) found.plan = true; draw(); },
    again: () => choose("pro", 29),
    write
  };

  if ($("app")) {
    draw();
    $("live").textContent = "";
    $("app").onclick = (event) => {
      const b = event.target.closest("button");
      if (!b) return;
      if (b.dataset.tab) go(b.dataset.tab);
      else if (b.dataset.nr) show(+b.dataset.nr);
      else if (b.dataset.plan) choose(b.dataset.plan, PLANS[b.dataset.plan].price);
      else actions[b.id]();
    };
    $("app").onchange = (event) => {
      if (event.target.id === "client") { s.client = event.target.value; draw(); }
    };
    $("guide").onclick = (event) => {
      const b = event.target.closest("button");
      if (b) go(b.dataset.step);
    };
    $("seg").oninput = function () {
      const value = this.value.trim().toLowerCase();
      if (s.tab === "invoices" && /^\d{4}$/.test(value)) show(+value);
      if (s.tab === "plan" && PLANS[value]) choose(value, s.price);
    };
    $("seg").onblur = function () { this.value = s.tab === "plan" ? s.plan : s.nr; };
  }

  // ---------- Asking for the call ----------

  const form = $("call-form");
  if (!form) return;
  if (["#book", "#ask", "#contact"].includes(location.hash)) location.replace("#call");

  if (BOOKING_URL) {
    form.classList.add("has-link");
    $("send").href = BOOKING_URL;
    $("send").textContent = "Pick a time";
    return;
  }

  const EMAIL = "dovydas@launchsprint.dev", SUBJECT = "20-minute call about my app";
  const HIS = "Asia/Manila"; // his own zone, only for the "for you" times in the email
  const local = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions();
  const zone = (local.timeZone || "").replace(/_/g, " ");
  const DAY = { weekday: "short", month: "short", day: "numeric" };
  const HOUR = { hour: "numeric", minute: "2-digit", hourCycle: local.hour12 === false ? "h23" : "h12" };
  const format = (date, options, timeZone) => new Intl.DateTimeFormat("en-US", { ...options, timeZone }).format(date);
  const value = (id) => $(id).value.trim();
  const stuck = () => [...all("#taps :checked").map((e) => e.value), value("f-stuck")].filter(Boolean);
  const today = new Date();

  function offset(date) {
    const min = -date.getTimezoneOffset(), abs = Math.abs(min);
    return "GMT" + (min < 0 ? "-" : "+") + Math.floor(abs / 60) + (abs % 60 ? ":" + String(abs % 60).padStart(2, "0") : "");
  }

  function picked(n) {
    const day = value("f-d" + n), hour = value("f-h" + n);
    return day && hour ? new Date(today.getFullYear(), today.getMonth(), today.getDate() + +day, +hour) : null;
  }

  const option = (val, text) => `<option value="${val}">${text}</option>`;
  const days = Array.from({ length: 14 }, (_, i) => option(i + 1, format(new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1), DAY)));
  const hours = { Day: [], Evening: [], Night: [] };
  for (let h = 0; h < 24; h++) hours[h < 7 ? "Night" : h < 18 ? "Day" : "Evening"].push(option(h, format(new Date(2027, 0, 4, h), HOUR)));
  [1, 2].forEach((n) => {
    $("f-d" + n).insertAdjacentHTML("beforeend", days.join(""));
    $("f-h" + n).insertAdjacentHTML("beforeend", Object.entries(hours).map(([name, list]) => `<optgroup label="${name}">${list.join("")}</optgroup>`).join(""));
  });
  $("zone").textContent = `Your time zone: ${zone ? zone.split("/").pop() + ", " : ""}${offset(today)}`;

  function message() {
    const times = [1, 2].map((n) => {
      const d = picked(n), full = { ...DAY, ...HOUR };
      return `${n}. ` + (d ? `${format(d, full)} (for you: ${format(d, full, HIS)})` : "");
    });
    return `Hi Dovydas,\n\nI'd like to show you my app on a 20-minute Google Meet.\n\nApp: ${value("f-link")}\n\nWhat is stuck:\n${(stuck().length ? stuck() : [""]).map((text) => "- " + text).join("\n")}` +
      `\n\nTwo times that suit me, in my time zone (${zone ? zone + ", " : ""}${offset(picked(1) || today)}):\n${times.join("\n")}\n`;
  }

  function problems() {
    const list = value("f-link") || stuck().length ? [] : [["taps", "e-stuck", "Tap what is stuck, or add a link below."]];
    [1, 2].forEach((n) => {
      const day = value("f-d" + n), hour = value("f-h" + n);
      if (day && !hour) list.push(["f-h" + n, "e-t" + n, "Pick a time too."]);
      if (hour && !day) list.push(["f-d" + n, "e-t" + n, "Pick a day too."]);
    });
    return list;
  }

  function mark(list) {
    all("#call-form .err").forEach((e) => { e.textContent = ""; });
    all("#call-form [aria-invalid]").forEach((e) => e.removeAttribute("aria-invalid"));
    $("taps").classList.remove("bad");
    list.forEach(([field, error, text]) => {
      field === "taps" ? $("taps").classList.add("bad") : $(field).setAttribute("aria-invalid", "true");
      $(error).textContent = text;
    });
  }

  function update() {
    const su = encodeURIComponent(SUBJECT), body = encodeURIComponent(message());
    $("send").href = `mailto:${EMAIL}?subject=${su}&body=${body.replace(/%0A/g, "%0D%0A")}`;
    $("gmail").href = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${su}&body=${body}`;
    mark(problems().filter(([, error]) => $(error).textContent)); // errors on screen go as soon as they are fixed
  }

  function send(event) {
    const list = problems();
    mark(list);
    if (list.length) {
      event.preventDefault();
      (list[0][0] === "taps" ? document.querySelector("#taps input") : $(list[0][0])).focus();
      return;
    }
    form.classList.add("sent");
    $("send").textContent = "Open the email again";
    $("said").textContent = "Your email is ready. Now press send in it.";
  }

  form.addEventListener("input", update);
  $("f-link").onkeydown = $("f-stuck").onkeydown = (event) => { if (event.key === "Enter") $("send").click(); };
  $("send").onclick = $("gmail").onclick = send;
  update();

  $("copy").onclick = () => {
    const button = $("copy"), text = `To: ${EMAIL}\nSubject: ${SUBJECT}\n\n${message()}`;
    const done = (ok) => {
      button.textContent = ok ? "Copied" : "Copy did not work";
      $("said").textContent = ok ? "Text copied." : `Copy did not work. Please write to ${EMAIL}`;
      setTimeout(() => { button.textContent = "copy the text"; }, 2500);
    };
    const old = () => {
      const box = document.createElement("textarea");
      box.value = text;
      box.style.cssText = "position:fixed;top:-999px";
      document.body.appendChild(box);
      box.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      box.remove();
      button.focus();
      done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), old);
    else old();
  };
})();
