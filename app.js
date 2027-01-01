// Put a booking link here (Cal.com, Google Calendar, any other) and every call button opens it.
// Empty = visitors ask for the call by email.
var BOOKING_URL = "";

(function () {
  var $ = function (id) { return document.getElementById(id); };

  // ---------- The app you can break ----------

  var INVOICES = {
    1039: ["Petra Lind, piano lessons", "J. Moss, 2 Hill Road", "Six lessons", "$270"],
    1040: ["Nine Elms Garden Care", "R. Adeyemi, 8 Quay Street", "Tree taken down", "$910"],
    1041: ["You", "Corner Bakery", "Website update", "$640"],
    1042: ["Harbor Street Dental", "Ana Ruiz, 14 Mill Lane", "Root canal, two visits", "$1,450"],
    1043: ["Two Pines Law Office", "M. Keller, 31 Park Row", "Divorce, first hearing", "$3,200"]
  };
  var ORDER = ["invoices", "plans", "writer"];
  var tab = "invoices", number = 1041, loggedIn = true, fixed = false, plan = "pro", written = 0;
  var found = { invoices: false, plans: false, writer: false };
  var screen = $("screen"), remark = $("remark");

  function row(label, value) { return "<dt>" + label + "</dt><dd>" + value + "</dd>"; }

  function say(text) { remark.textContent = text; }

  function hole(name, text) {
    found[name] = true;
    say(text);
    progress();
  }

  function progress() {
    var n = ORDER.filter(function (k) { return found[k]; }).length;
    var marks = $("tally").children;
    for (var i = 0; i < marks.length; i++) marks[i].classList.toggle("on", i < n);
    $("tally").setAttribute("aria-label", n + " of 3");
    $("switch").hidden = n === 0;
    $("another").hidden = !(found[tab] && n < 3);
    if (n === 3 && !$("yours")) {
      var a = document.createElement("a");
      a.id = "yours";
      a.className = "go";
      a.href = BOOKING_URL || "#call";
      a.textContent = "Now show me yours";
      $("another").parentNode.insertBefore(a, $("switch"));
    }
  }

  function drawInvoices() {
    var bill = INVOICES[number], own = number === 1041;
    if (!loggedIn) {
      screen.innerHTML = "<h3>Please log in</h3><p>Log in to see your invoices.</p>";
      say("Good, it asks for a login here. Log in again and change the number.");
    } else if (!bill) {
      screen.innerHTML = "<h3>Not found</h3><p>There is no invoice with this number.</p>";
      say("Empty. Try 1042.");
    } else if (fixed && !own) {
      screen.innerHTML = "<h3>Not found</h3><p>You have no invoice with this number.</p>";
      say("Fixed. Now it checks who is asking.");
    } else {
      screen.innerHTML = "<h3>Invoice " + number + " <em>Paid</em></h3><dl>" +
        row("From", bill[0]) + row("To", own ? bill[1] : '<span class="ring">' + bill[1] + "</span>") + row("For", bill[2]) + row("Total", bill[3]) + "</dl>";
      if (own) say("Change the number in the address.");
      else hole("invoices", "That's a stranger's invoice. The app never asked who you are.");
    }
  }

  function drawPlans() {
    screen.innerHTML = "<h3>Pro, $29 a month</h3>" +
      "<p>What your browser tells the server when you pay:</p>" +
      '<p class="wire">paid: $29, plan: <label><span class="vh">Plan</span><select id="plan"><option value="pro">Pro</option><option value="agency">Agency ($99)</option></select></label></p>' +
      '<p><button type="button" class="do" id="pay">Pay $29</button></p><p class="result" id="result" role="status"></p>';
    $("plan").value = plan;
    $("plan").onchange = function () { plan = this.value; $("result").textContent = ""; };
    $("pay").onclick = function () {
      var agency = plan === "agency";
      $("result").innerHTML = agency && !fixed ? '<span class="ring">Agency plan. You paid $29.</span>' : "Pro plan. You paid $29.";
      if (!agency) say("Honest. Now change Pro to Agency and pay again.");
      else if (fixed) say("Fixed. Now the server looks at what was really paid.");
      else hole("plans", "Paid $29, got the $99 plan. The server believed your browser.");
    };
    say("Change Pro to Agency, then pay.");
  }

  function drawWriter() {
    screen.innerHTML = "<h3>AI writer</h3><p>Write a proposal for: Corner Bakery, website update</p>" +
      '<p><button type="button" class="do" id="write">Write it</button></p><p class="result" id="result" role="status"></p>';
    $("write").onclick = function () {
      if (!loggedIn && fixed) {
        $("result").textContent = "Please log in first.";
        say("Fixed. No login, no AI.");
        return;
      }
      written++;
      var count = "AI requests so far: " + written;
      $("result").innerHTML = "Dear Corner Bakery, here is my plan for your new website...<br><br>" + (loggedIn ? count : '<span class="ring">' + count + "</span>");
      if (loggedIn) say("It works. Now log out and press it again.");
      else hole("writer", "You're logged out and it still writes. The owner pays for every click.");
    };
    say(loggedIn ? "Log out, then let it write." : "You're logged out. Press it.");
  }

  function draw() {
    $("path").textContent = "proposalpad.example/" + { invoices: "invoices/", plans: "plan", writer: "ai-writer" }[tab];
    $("nr").hidden = $("next").hidden = tab !== "invoices";
    $("nr").value = number;
    $("session").textContent = loggedIn ? "Log out" : "Log in";
    document.querySelectorAll("[data-tab]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-tab") === tab));
    });
    ({ invoices: drawInvoices, plans: drawPlans, writer: drawWriter })[tab]();
    progress();
  }

  if ($("app")) {
    document.querySelectorAll("[data-tab]").forEach(function (b) {
      b.onclick = function () { tab = b.getAttribute("data-tab"); draw(); };
    });
    $("nr").oninput = function () {
      if (!/^\d{4,5}$/.test(this.value)) return;
      number = +this.value;
      drawInvoices();
      progress();
    };
    $("next").onclick = function () { number = number >= 1043 ? 1039 : number + 1; draw(); };
    $("session").onclick = function () { loggedIn = !loggedIn; draw(); };
    $("fixed").onchange = function () { fixed = this.checked; draw(); };
    $("another").onclick = function () {
      tab = ORDER.filter(function (k) { return !found[k]; })[0];
      if (tab !== "writer") loggedIn = true;
      draw();
    };
  }

  // ---------- Asking for the call ----------

  if (!$("call")) return;
  var EMAIL = "dovydas@launchsprint.dev", SUBJECT = "20-minute call about my app", HIS = "Asia/Manila";

  if (["#book", "#ask", "#contact"].indexOf(location.hash) > -1) location.replace("#call");

  function format(date, options, zone) {
    if (zone) options.timeZone = zone;
    return new Intl.DateTimeFormat("en-US", options).format(date);
  }

  function clock() {
    $("clock").textContent = "It's " + format(new Date(), { weekday: "long", hour: "numeric", minute: "2-digit" }, HIS).replace(" at ", ", ") + " for me in Las Piñas, Philippines (UTC+8).";
  }
  clock();
  setInterval(clock, 20000);

  if (BOOKING_URL) {
    document.querySelectorAll('a[href="#call"]').forEach(function (a) { a.href = BOOKING_URL; });
    $("call-form").classList.add("has-link");
    $("send").href = BOOKING_URL;
    $("send").textContent = "Pick a time";
    return;
  }

  function time(id) {
    var value = $(id).value;
    return value ? new Date(value) : null;
  }

  function message() {
    var zone = "";
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* old browser: no zone name */ }
    var times = [time("f-t1"), time("f-t2")].map(function (d, i) {
      if (!d) return (i + 1) + ". ";
      var full = { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" };
      return (i + 1) + ". " + format(d, full) + " (for you: " + format(d, full, HIS) + ")";
    });
    return "Hi Dovydas,\n\nI'd like to show you my app on a 20-minute Google Meet.\n\nApp: " + $("f-link").value.trim() +
      "\nWhat is stuck: " + $("f-stuck").value.trim() +
      "\n\nTwo times that suit me" + (zone ? " (" + zone.replace(/_/g, " ") + ")" : "") + ":\n" + times.join("\n") + "\n";
  }

  function update() {
    var su = encodeURIComponent(SUBJECT), body = encodeURIComponent(message());
    $("send").href = "mailto:" + EMAIL + "?subject=" + su + "&body=" + body.replace(/%0A/g, "%0D%0A");
    $("gmail").href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + EMAIL + "&su=" + su + "&body=" + body;
    ["t1", "t2"].forEach(function (k) {
      var d = time("f-" + k), hint = "";
      if (d) {
        var hour = +format(d, { hour: "numeric", hourCycle: "h23" }, HIS);
        hint = format(d, { weekday: "short", hour: "numeric", minute: "2-digit" }, HIS) + " for me." + (hour < 7 ? " That's my night, so maybe pick one more." : "");
      }
      $("h-" + k).textContent = hint;
    });
  }
  ["f-link", "f-stuck", "f-t1", "f-t2"].forEach(function (id) { $(id).addEventListener("input", update); });
  update();

  $("copy").onclick = function () {
    var button = this, text = "To: " + EMAIL + "\nSubject: " + SUBJECT + "\n\n" + message();
    function done(ok) {
      button.textContent = ok ? "copied" : "copy did not work";
      $("said").textContent = ok ? "Text copied." : "Copy did not work. Please write to " + EMAIL;
      setTimeout(function () { button.textContent = "copy the text"; }, 2500);
    }
    function old() {
      var box = document.createElement("textarea");
      box.value = text;
      box.style.cssText = "position:fixed;top:-999px";
      document.body.appendChild(box);
      box.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      box.remove();
      button.focus();
      done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, old);
    else old();
  };
})();
