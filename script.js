const b = document.body,
  m = document.querySelector(".menu");
const set = (o) => {
  b.classList.toggle("open", o);
  m.setAttribute("aria-expanded", o);
};
m.onclick = () => set(true);
document.querySelector(".scrim").onclick = () => set(false);
addEventListener("keydown", (e) => e.key === "Escape" && set(false));
document
  .querySelectorAll(".seg button")
  .forEach(
    (x) =>
      (x.onclick = () =>
        x.parentNode
          .querySelectorAll("button")
          .forEach((y) => y.setAttribute("aria-pressed", y === x))),
  );

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
let timer;
const toast = (t) => {
  const e = $(".toast");
  e.textContent = t;
  e.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (e.hidden = true), 2500);
};
const info = (t, d) => {
  const x = $("#info");
  x.querySelector("h2").textContent = t;
  x.querySelector("p").textContent = d;
  x.showModal();
};
/* sign in */
const pw = $("#pw"),
  eye = $("#eye");
eye.onclick = () => {
  const s = pw.type === "password";
  pw.type = s ? "text" : "password";
  eye.setAttribute("aria-pressed", s);
  eye.setAttribute("aria-label", s ? "Hide password" : "Show password");
  eye.firstChild.textContent = s ? "visibility_off" : "visibility";
};
function count() {
  $$(".metric strong").forEach((el) => {
    const t = el.dataset.v || (el.dataset.v = el.textContent),
      n = parseFloat(t.replace(/,/g, "")),
      d = t.includes(".") ? 1 : 0,
      s = performance.now();
    const step = (now) => {
      const k = Math.min((now - s) / 900, 1);
      el.textContent =
        (n * k).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) +
        (t.includes("%") ? "%" : "");
      k < 1 ? requestAnimationFrame(step) : (el.textContent = t);
    };
    requestAnimationFrame(step);
  });
}
$("#login form").onsubmit = (e) => {
  e.preventDefault();
  const em = $("#em"),
    err = $(".err"),
    f = e.target,
    go = $(".full");
  const bad = (m) => {
    err.textContent = m;
    f.classList.remove("shake");
    f.offsetWidth;
    f.classList.add("shake");
  };
  if (!em.value || !em.checkValidity()) return bad("Enter a valid email address.");
  if (pw.value.length < 6) return bad("Password must be at least 6 characters.");
  err.textContent = "";
  go.classList.add("busy");
  go.querySelector(".t").textContent = "Signing in...";
  go.querySelector(".i").textContent = "progress_activity";
  setTimeout(() => {
    go.classList.remove("busy");
    go.querySelector(".t").textContent = "Sign in";
    go.querySelector(".i").textContent = "arrow_forward";
    try {
      $("#rm").checked
        ? localStorage.setItem("tiq-email", em.value)
        : localStorage.removeItem("tiq-email");
    } catch {}
    f.reset();
    $(".caps").hidden = true;
    recall();
    pw.type = "password";
    eye.setAttribute("aria-pressed", false);
    eye.firstChild.textContent = "visibility";
    $("#login").hidden = true;
    $(".app").inert = false;
    $$("main>*,.bar i,.chart path").forEach((x) => {
      x.style.animationName = "none";
      x.offsetWidth;
      x.style.animationName = "";
    });
    count();
  }, 900);
};
pw.addEventListener("keydown", (e) => ($(".caps").hidden = !e.getModifierState?.("CapsLock")));
$("#forgot").onclick = () =>
  info(
    "Reset password",
    "Password reset is not available here. Please contact your administrator.",
  );
function recall() {
  try {
    const v = localStorage.getItem("tiq-email");
    if (v) {
      $("#em").value = v;
      $("#rm").checked = true;
    }
  } catch {}
}
recall();
/* dialogs */
$$("[data-open]").forEach((x) => (x.onclick = () => $("#" + x.dataset.open).showModal()));
$$("[data-close]").forEach((x) => (x.onclick = () => x.closest("dialog").close()));
const help = {
  help: [
    "Help center",
    "Search, sort the jobs table, switch timeframes, create a job or try the resume parser.",
  ],
  all: ["Active jobs", "The design shows 4 of the 18 openings, so only those are listed."],
  audit: ["Audit criteria", "The design does not include the criteria details."],
};
$$("[data-info]").forEach((x) => (x.onclick = () => info(...help[x.dataset.info])));
/* jobs: add, search, sort */
const tbody = $("tbody"),
  q = $(".search input");
function filter() {
  const v = q.value.trim().toLowerCase();
  let n = 0;
  [...tbody.rows].forEach((r) => {
    r.hidden = !r.textContent.toLowerCase().includes(v);
    if (!r.hidden) n++;
  });
  $(".empty").hidden = n > 0;
  $$(".activity li").forEach((l) => (l.hidden = !l.textContent.toLowerCase().includes(v)));
}
q.oninput = filter;
$("#job").onclose = function () {
  const f = this.querySelector("form");
  if (this.returnValue === "ok") {
    const r = tbody.insertRow();
    [f.role.value.trim() || "Untitled role", f.dept.value, "0", "Draft"].forEach((t, i) => {
      const c = r.insertCell();
      if (i === 1) c.dataset.l = "Department";
      if (i === 2) {
        c.dataset.l = "Applicants";
        c.className = "num";
      }
      if (i === 3) {
        c.dataset.l = "Status";
        const s = document.createElement("span");
        s.className = "badge plain";
        s.textContent = t;
        c.append(s);
      } else c.textContent = t;
    });
    filter();
    addJob(r.cells[0].textContent, r.cells[1].textContent);
    toast("Draft job added.");
  }
  this.returnValue = "";
  f.reset();
};
$$("#home th button").forEach((h, i) => {
  let dir = 1;
  h.onclick = () => {
    [...tbody.rows]
      .sort(
        (a, b) =>
          dir *
          a.cells[i].textContent.localeCompare(b.cells[i].textContent, "en", { numeric: true }),
      )
      .forEach((r) => tbody.append(r));
    dir = -dir;
  };
});
/* resume demo */
const file = $("#parse input"),
  bar = $(".progress i"),
  st = $("#parse [role=status]");
let pt;
file.onchange = () => {
  if (!file.files[0]) return;
  clearTimeout(pt);
  bar.style.transition = "none";
  bar.style.width = 0;
  bar.offsetWidth;
  bar.style.transition = "";
  bar.style.width = "100%";
  st.textContent = "Processing...";
  pt = setTimeout(() => (st.textContent = file.files[0].name + " attached."), 1700);
};
$("#parse").onclose = () => {
  clearTimeout(pt);
  file.value = "";
  st.textContent = "";
  bar.style.width = 0;
};
/* candidates */
$$(".activity li").forEach(
  (l) =>
    (l.onclick = (e) => {
      e.preventDefault();
      info(l.querySelector("a").textContent, l.querySelector("p").textContent);
    }),
);
/* navigation */
const links = $$("nav a");
links.forEach(
  (a, i) =>
    (a.onclick = (e) => {
      e.preventDefault();
      links.forEach((x) => {
        x.classList.toggle("on", x === a);
        x.removeAttribute("aria-current");
      });
      a.setAttribute("aria-current", "page");
      show(VIEWS[i]);
      set(false);
    }),
);
/* timeframe chart */
const DATA = {
  "30D": [
    ["Nov 18", "Nov 22", "Nov 25", "Nov 29", "Dec 02", "Dec 06", "Dec 09", "Dec 13", "Dec 16"],
    [170, 215, 285, 250, 290, 355, 330, 395, 385],
    [120, 135, 162, 150, 158, 196, 188, 224, 215],
  ],
  "90D": [
    [
      "Sep 18",
      "Sep 28",
      "Oct 08",
      "Oct 18",
      "Oct 28",
      "Nov 07",
      "Nov 17",
      "Nov 27",
      "Dec 07",
      "Dec 16",
    ],
    [310, 190, 260, 150, 330, 240, 400, 280, 450, 370],
    [140, 90, 120, 75, 170, 115, 215, 140, 250, 190],
  ],
  YTD: [
    ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    [120, 240, 180, 330, 290, 420, 210, 300, 460, 350, 480, 260],
    [60, 110, 80, 170, 140, 230, 95, 150, 250, 180, 270, 120],
  ],
};
const svg = $(".chart"),
  tipb = $(".tipbox");
function chart(k) {
  const [lab, a, b] = DATA[k],
    X = (i) => 34 + (i * 474) / (lab.length - 1),
    Y = (v) => 160 - v * 0.3;
  const path = (d) =>
    d
      .map((v, i) =>
        i
          ? `C${X(i - 0.5)} ${Y(d[i - 1])} ${X(i - 0.5)} ${Y(v)} ${X(i)} ${Y(v)}`
          : `M${X(0)} ${Y(v)}`,
      )
      .join("");
  const dots = (d, c) =>
    d
      .map(
        (v, i) =>
          `<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="#fff" stroke="${c}" stroke-width="2"/>`,
      )
      .join("");
  tipb.hidden = true;
  svg.setAttribute(
    "aria-label",
    `Applications, ${k}: from ${a[0]} to ${a.at(-1)}, peak ${Math.max(...a)}`,
  );
  svg.innerHTML =
    [0, 100, 200, 300, 400, 500]
      .map(
        (v) =>
          `<line x1="34" x2="508" y1="${Y(v)}" y2="${Y(v)}" stroke="#e3eae4" stroke-dasharray="3 3"/><text x="6" y="${Y(v) + 3}">${v}</text>`,
      )
      .join("") +
    lab
      .map((t, i) =>
        i % 2 && lab.length > 9
          ? ""
          : `<text x="${X(i)}" y="178" text-anchor="${i === lab.length - 1 ? "end" : "middle"}">${t}</text>`,
      )
      .join("") +
    `<path class="draw" d="${path(a)}V160H34Z" fill="#145c4322"/><path class="draw" d="${path(a)}" fill="none" stroke="#145c43" stroke-width="2.5"/><path class="draw" d="${path(b)}" fill="none" stroke="#7fb89c" stroke-width="2" stroke-dasharray="5 4"/>` +
    dots(a, "#145c43") +
    dots(b, "#7fb89c") +
    lab
      .map(
        (t, i) =>
          `<rect data-i="${i}" x="${X(i) - 237 / (lab.length - 1)}" y="0" width="${474 / (lab.length - 1)}" height="165" fill="transparent"/>`,
      )
      .join("");
  const pick = (e) => {
    const r = e.target.closest("rect");
    if (!r) return;
    const i = +r.dataset.i;
    tipb.hidden = false;
    tipb.textContent = `${lab[i]}: ${a[i]} applications, ${b[i]} shortlisted`;
    tipb.style.left = Math.min(Math.max((X(i) / 520) * 100, 22), 78) + "%";
  };
  svg.onpointermove = svg.onclick = pick;
  svg.onpointerleave = () => (tipb.hidden = true);
  const lg = $$("#home .legend span");
  lg[0].textContent = "Applications";
  lg[1].textContent = "Shortlisted";
}
$$(".seg button").forEach((x) => x.addEventListener("click", () => chart(x.textContent)));
chart("30D");
/* job management */
const jb = $("#jb"),
  PER = 50;
let page = 1;
function jobs() {
  const v = $("#jq").value.trim().toLowerCase(),
    d = $("#fd").value,
    s = $("#fs").value,
    k = $("#so").value;
  const all = [...jb.rows];
  all
    .sort((a, b) =>
      k === "n"
        ? b.dataset.n - a.dataset.n
        : k === "date"
          ? b.dataset.date.localeCompare(a.dataset.date)
          : a.cells[0].textContent.localeCompare(b.cells[0].textContent),
    )
    .forEach((r) => jb.append(r));
  const hit = all.filter(
    (r) =>
      (r.cells[0].textContent + " " + r.cells[2].textContent).toLowerCase().includes(v) &&
      (!d || r.dataset.dept === d) &&
      (!s || r.dataset.status === s),
  );
  const pages = Math.max(1, Math.ceil(hit.length / PER));
  page = Math.min(page, pages);
  const show = hit.slice((page - 1) * PER, page * PER);
  all.forEach((r) => (r.hidden = !show.includes(r)));
  $("#je").hidden = hit.length > 0;
  $("#jc").textContent = `Showing ${show.length} of ${hit.length} requisitions`;
  $("#pg").textContent = page;
  $("#prev").disabled = page === 1;
  $("#next").disabled = page === pages;
}
["#jq", "#fd", "#fs", "#so"].forEach((x) =>
  $(x).addEventListener("input", () => {
    page = 1;
    jobs();
  }),
);
$("#prev").onclick = () => {
  page--;
  jobs();
};
$("#next").onclick = () => {
  page++;
  jobs();
};
jb.onclick = (e) => {
  const b = e.target.closest(".act");
  if (!b) return;
  const r = b.closest("tr");
  if (r.dataset.status === "Draft") {
    r.dataset.status = "Active";
    const g = r.cells[5].firstChild;
    g.textContent = "Active";
    g.className = "badge";
    b.textContent = "Rank Candidates";
    jobs();
    toast("Job published.");
  } else links[4].click();
};
function addJob(title, dept) {
  const r = jb.insertRow();
  Object.assign(r.dataset, { dept, status: "Draft", n: 0, date: "2026-12-27" });
  [
    [title],
    [dept, "Department"],
    ["Not set", "Location"],
    ["Full-Time", "Employment Type"],
    ["0", "Applicants"],
    ["Draft", "Status"],
    ["Dec 27, 2026", "Published Date"],
  ].forEach(([t, l], i) => {
    const c = r.insertCell();
    if (l) c.dataset.l = l;
    if (i === 4) c.className = "num";
    if (i === 5) {
      const g = document.createElement("span");
      g.className = "badge plain";
      g.textContent = t;
      c.append(g);
    } else c.textContent = t;
  });
  const c = r.insertCell();
  c.className = "num";
  c.innerHTML = '<button class="link act">Publish</button>';
  jobs();
}
$(".search input").addEventListener("input", (e) => {
  $("#jq").value = e.target.value;
  page = 1;
  jobs();
});
jobs();

/* screens */
const VIEWS = [
  "home",
  "jobs",
  "candidates",
  "resume",
  "ranking",
  "interviews",
  "analytics",
  "fairness",
  "settings",
];
const NAV = { profile: 2, compare: 4 };
function show(v) {
  $("#home").hidden = v !== "home";
  $("#jobs").hidden = v !== "jobs";
  $$('.view[id^="v-"]').forEach((x) => (x.hidden = x.id !== "v-" + v));
  const k = v in NAV ? NAV[v] : VIEWS.indexOf(v);
  links.forEach((x, i) => {
    x.classList.toggle("on", i === k);
    i === k ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current");
  });
  if (v === "jobs") {
    $("#jq").value = $("#fd").value = $("#fs").value = "";
    $(".search input").value = "";
    filter();
    page = 1;
    jobs();
  }
  set(false);
  scrollTo(0, 0);
}
document.addEventListener("click", (e) => {
  const g = e.target.closest("[data-go]"),
    t = e.target.closest("[data-toast]"),
    s = e.target.closest("[data-sum]"),
    v = e.target.closest("[data-ev]");
  if (g) show(g.dataset.go);
  if (t) toast(t.dataset.toast);
  if (s) {
    const r = s.closest("tr");
    info(
      r.querySelector(".nm").textContent,
      r.cells[1].textContent + " · " + r.cells[2].textContent + " match",
    );
  }
  if (v)
    info(
      v.querySelector("b").textContent,
      v.querySelector("span").textContent + " at " + v.querySelector("small").textContent,
    );
});
$(".search input").addEventListener("input", (e) => {
  const q = e.target.value.toLowerCase();
  $$("[data-f]").forEach((r) => (r.hidden = !r.textContent.toLowerCase().includes(q)));
});
/* ranking */
const rk = $("#rk"),
  DET = [
    [
      "Elena Rostova",
      "CND-4081",
      "Direct experience with distributed PyTorch + H100 scheduling.",
      ["PyTorch", "Kubernetes", "GPU Scheduling", "Distributed Systems"],
    ],
    [
      "Marcus Vance",
      "CND-4092",
      "Strongest systems latency profile; lighter on PyTorch training.",
      ["Rust", "Latency Tuning", "Kubernetes", "C++"],
    ],
    [
      "Priya Nair",
      "CND-4105",
      "Strong data pipelines; less experience with bare-metal GPU clusters.",
      ["Spark", "Data Pipelines", "Arrow", "Python"],
    ],
    [
      "David Kim",
      "CND-4118",
      "Strong portfolio with design-system experience.",
      ["Design Systems", "Figma", "Research"],
    ],
  ];
function rank() {
  const q = $("#rq").value.toLowerCase(),
    r = $("#rr").value,
    s = $("#rs").value;
  [...rk.rows]
    .sort((a, b) =>
      s === "n" ? b.dataset.n - a.dataset.n : a.dataset.name.localeCompare(b.dataset.name),
    )
    .forEach((x) => {
      rk.append(x);
      x.hidden = !(x.textContent.toLowerCase().includes(q) && (!r || x.cells[2].textContent === r));
    });
}
["#rq", "#rr", "#rs"].forEach((x) => $(x).addEventListener("input", rank));
function explain(k) {
  const d = DET[k],
    x = $("#xp");
  x.querySelector("h2").textContent = $("#blind")?.checked ? "Candidate " + d[1] : d[0];
  x.querySelector(".sub").textContent = k ? d[2] : x.dataset.first;
  const c = x.querySelector(".chips");
  c.textContent = "";
  d[3].forEach((t) => {
    const s = document.createElement("span");
    s.className = "badge";
    s.textContent = t;
    c.append(s);
  });
  x.querySelector("[data-go]").hidden = k > 0;
  x.dataset.k = k;
}
$("#xp").dataset.first = $("#xp .sub").textContent;
explain(0);
rk.onclick = (e) => {
  if (e.target.closest(".link")) explain(+e.target.closest("tr").dataset.k);
};
/* blind screening */
$("#blind").onchange = (e) => {
  const on = e.target.checked;
  $$(".view .nm").forEach((n) => {
    n.dataset.n = n.dataset.n || n.textContent;
    const i = DET.findIndex((d) => d[0] === n.dataset.n);
    n.textContent = on ? "Candidate " + (i + 1) : n.dataset.n;
  });
  $$(".view .who>.avatar").forEach((a) => (a.style.visibility = on ? "hidden" : ""));
  explain(+$("#xp").dataset.k);
  toast(on ? "Names hidden on candidate screens." : "Names shown again.");
};
/* resume */
let pg = 1;
const turn = (n) => {
  pg = n;
  $$(".doc").forEach((d) => (d.hidden = +d.dataset.page !== n));
  $("#pn").textContent = n + " / 2";
  $("#pp").disabled = n === 1;
  $("#nx").disabled = n === 2;
};
turn(1);
$("#pp").onclick = () => turn(1);
$("#nx").onclick = () => turn(2);
const drop = $("#drop"),
  take = (f) => {
    if (!f) return;
    const b = $("#rb");
    b.style.transition = "none";
    b.style.width = 0;
    b.offsetWidth;
    b.style.transition = "width 1.5s";
    b.style.width = "100%";
    $("#dn").textContent = f.name + " attached.";
  };
$("#rf").onchange = (e) => take(e.target.files[0]);
drop.ondragover = (e) => {
  e.preventDefault();
  drop.classList.add("over");
};
drop.ondragleave = () => drop.classList.remove("over");
drop.ondrop = (e) => {
  e.preventDefault();
  drop.classList.remove("over");
  take(e.dataTransfer.files[0]);
};
$("#verify").onsubmit = (e) => {
  e.preventDefault();
  toast("Profile verified.");
};
/* interviews */
let week = 0;
const cal = $("#cal"),
  base = cal.innerHTML;
let saved = base;
function setWeek(n) {
  if (week === 0) saved = cal.innerHTML;
  week = n;
  const s = new Date(2026, 11, 28 + 7 * n),
    f = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    e = new Date(s);
  e.setDate(s.getDate() + 4);
  $("#wk").textContent = f(s) + " – " + f(e);
  cal.innerHTML =
    n === 0
      ? saved
      : [0, 1, 2, 3, 4]
          .map((i) => {
            const d = new Date(s);
            d.setDate(s.getDate() + i);
            return `<div class="day"><h3>${d.toLocaleDateString("en-US", { weekday: "short", day: "numeric" })}</h3></div>`;
          })
          .join("");
}
$("#wp").onclick = () => setWeek(week - 1);
$("#wn").onclick = () => setWeek(week + 1);
$("#wt").onclick = () => setWeek(0);
$("#iv").onclose = function () {
  const f = this.querySelector("form");
  if (this.returnValue === "ok") {
    setWeek(0);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ev";
    b.dataset.ev = "";
    [
      ["small", f.h.value],
      ["b", f.c.value],
      ["span", f.t.value],
    ].forEach(([g, t]) => {
      const x = document.createElement(g);
      x.textContent = t;
      b.append(x);
    });
    cal.children[4].append(b);
    const d = document.createElement("div");
    d.className = "item";
    d.textContent = f.c.value + " · " + f.t.value + " · Fri " + f.h.value;
    $("#up").append(d);
    toast("Interview scheduled.");
  }
  this.returnValue = "";
};
/* analytics */
$("#ar").onchange = (e) =>
  $$(".am").forEach((x) => (x.textContent = x.getAttribute("data-" + e.target.value)));
/* settings */
$("#inv").onclose = function () {
  const f = this.querySelector("form");
  if (this.returnValue === "ok") {
    const r = $("#users").insertRow();
    r.dataset.f = "";
    [f.e.value, "Recruiter", "Invited"].forEach((t, i) => {
      const c = r.insertCell();
      c.textContent = t;
      if (i) c.dataset.l = i === 1 ? "Role" : "Access";
    });
  }
  this.returnValue = "";
  f.reset();
};
$("#save").onclick = () => {
  const n = $("#org").value.trim() || "Meridian Global Tech";
  $(".org span:nth-child(2)").textContent = n;
  menus.org = [n];
  toast("Settings saved.");
};

/* ===== candidates, routing, search, saving ===== */
const P = [
    {
      k: "ER",
      n: "Elena Rostova",
      id: "CND-4081",
      role: "Staff ML Infrastructure Engineer",
      loc: "San Francisco, CA",
      mail: "elena.rostova@mail.dev",
      m: 96,
      sum: "Infrastructure engineer focused on distributed ML training and GPU cluster scheduling.",
      why: "Direct experience with distributed PyTorch + H100 scheduling.",
      sk: ["PyTorch", "Kubernetes", "GPU Scheduling", "Distributed Systems", "CUDA", "Python"],
      ex: [
        [
          "Staff ML Infrastructure Engineer \u00b7 VectorScale Inc.",
          "2022 \u2013 Present",
          "Architected distributed PyTorch training pipelines serving 40M+ daily embeddings with 99.95% SLA across 128 H100 nodes.",
        ],
        [
          "Senior Distributed Systems Engineer \u00b7 CloudLattice",
          "2019 \u2013 2022",
          "Led Kubernetes scheduler optimization reducing cluster tail latency by 34% across multi-region workloads.",
        ],
      ],
      ed: ["M.S. Computer Science", "Stanford University \u00b7 2017 \u2013 2019"],
      cert: [
        "AWS Certified Machine Learning \u2013 Specialty",
        "Certified Kubernetes Administrator (CKA)",
      ],
      pr: [
        [
          "OpenTensor Scheduler (OSS Maintainer)",
          "Open-source GPU-aware Kubernetes job scheduler with 2.4k GitHub stars and 40+ contributors.",
        ],
        [
          "Zero-Copy Feature Store",
          "Designed shared-memory Arrow IPC pipeline cutting inference serialization overhead by 62%.",
        ],
      ],
      iv: [
        ["System Design Interview", "Dr. Aris Thorne \u00b7 Dec 22, 2026"],
        ["Recruiter Screen", "Clara Vance \u00b7 Dec 15, 2026"],
      ],
      note: "Exceptional depth on GPU cluster scheduling. Recommended for Principal ML panel with VP of AI.",
    },
    {
      k: "MV",
      n: "Marcus Vance",
      id: "CND-4092",
      role: "Senior Systems Engineer",
      loc: "Austin, TX",
      mail: "marcus.vance@mail.dev",
      m: 90,
      sum: "Systems engineer who specialises in low-latency services and performance tuning.",
      why: "Strongest systems latency profile; lighter on PyTorch training.",
      sk: ["Rust", "C++", "Latency Tuning", "Kubernetes", "Linux"],
      ex: [
        [
          "Senior Systems Engineer \u00b7 Northbeam",
          "2021 \u2013 Present",
          "Cut request tail latency for a high-traffic serving platform.",
        ],
        [
          "Software Engineer \u00b7 Helio Labs",
          "2018 \u2013 2021",
          "Built internal services in C++ and Rust.",
        ],
      ],
      ed: ["B.S. Computer Engineering", "University of Texas \u00b7 2014 \u2013 2018"],
      cert: ["Certified Kubernetes Administrator (CKA)"],
      pr: [["Latency Lens", "Tracing toolkit for finding slow request paths."]],
      iv: [["Recruiter Screen", "Clara Vance \u00b7 Dec 18, 2026"]],
      note: "Good systems fundamentals. Check ML training depth in the panel.",
    },
    {
      k: "PN",
      n: "Priya Nair",
      id: "CND-4105",
      role: "Data Platform Engineer",
      loc: "London, UK",
      mail: "priya.nair@mail.dev",
      m: 89,
      sum: "Data platform engineer with a track record in reliable large-scale pipelines.",
      why: "Strong data pipelines; less experience with bare-metal GPU clusters.",
      sk: ["Spark", "Data Pipelines", "Arrow", "Python", "SQL"],
      ex: [
        [
          "Data Platform Engineer \u00b7 Quanta Grid",
          "2020 \u2013 Present",
          "Owns batch and streaming pipelines used across analytics teams.",
        ],
        ["Data Engineer \u00b7 Brightwell", "2017 \u2013 2020", "Migrated nightly jobs to Spark."],
      ],
      ed: ["M.Sc. Data Science", "Imperial College London \u00b7 2016 \u2013 2017"],
      cert: ["Databricks Data Engineer Professional"],
      pr: [["Schema Guard", "Automated data contract checks for pipelines."]],
      iv: [["Recruiter Screen", "Clara Vance \u00b7 Dec 21, 2026"]],
      note: "Shortlisted for the data architecture round.",
    },
    {
      k: "DK",
      n: "David Kim",
      id: "CND-4118",
      role: "Product Designer",
      loc: "New York, NY",
      mail: "david.kim@mail.dev",
      m: 84,
      sum: "Product designer focused on design systems and research-led interfaces.",
      why: "Strong portfolio with design-system experience.",
      sk: ["Design Systems", "Figma", "Research", "Prototyping"],
      ex: [
        [
          "Product Designer \u00b7 Lumen Studio",
          "2021 \u2013 Present",
          "Maintains a shared component library across web products.",
        ],
        [
          "UX Designer \u00b7 Parcel",
          "2019 \u2013 2021",
          "Ran usability research and redesigned onboarding.",
        ],
      ],
      ed: ["B.F.A. Interaction Design", "School of Visual Arts \u00b7 2015 \u2013 2019"],
      cert: ["Accessibility Core Competencies (CPACC)"],
      pr: [["Atlas UI", "Accessible component library with usage guidance."]],
      iv: [["Portfolio Screen", "Clara Vance \u00b7 Dec 19, 2026"]],
      note: "Ask about collaboration with engineering.",
    },
  ],
  STAGES = ["Screening", "Shortlisted", "Interview", "Final Panel", "Offer"];
const KEY = "tiq-state";
let S = {
  stage: ["Shortlisted", "Screening", "Shortlisted", "Interview"],
  notes: {},
  photo: {},
  pick: [0, 1, 2],
};
try {
  S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}"));
} catch {}
const el = (t, c, x) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (x != null) e.textContent = x;
  return e;
};
const ava = (i, c = "") =>
  `<span class="avatar ${c} ph-${P[i].k}" data-p="${i}" aria-hidden="true"></span>`;
const esc = (s) =>
  s.replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]);
const who = (i) =>
  `<span class="who">${ava(i, "sm")}<span><b class="nm">${P[i].n}</b><small>${P[i].id}</small></span></span>`;
const chip = (a) =>
  `<div class="chips">${a.map((x) => `<span class="badge">${x}</span>`).join("")}</div>`;
const item = (t, m, d = "") =>
  `<div class="item"><b>${t}</b><p class="sub">${m}</p>${d ? `<p>${d}</p>` : ""}</div>`;
const card = (t, b) => `<section class="card pad"><h2>${t}</h2>${b}</section>`;
let cur = 0;
function paint() {
  $$("[data-p]").forEach((a) => {
    const u = S.photo[a.dataset.p];
    a.style.backgroundImage = u ? `url("${u}")` : "";
  });
  $$("#v-candidates tbody tr").forEach((r, i) => {
    r.cells[3].firstElementChild.textContent = S.stage[i];
  });
  const on = $("#blind").checked;
  document.body.classList.toggle("blind", on);
  $$(".view .nm").forEach((n) => {
    n.dataset.n = n.dataset.n || n.textContent;
    const i = P.findIndex((c) => c.n === n.dataset.n);
    if (i >= 0) n.textContent = on ? "Candidate " + (i + 1) : n.dataset.n;
  });
  $$(".contact").forEach((c) => (c.hidden = on));
}
function profile(i) {
  cur = i;
  const c = P[i],
    notes = [[c.note, "Clara Vance · Dec 23, 2026"], ...(S.notes[i] || [])];
  $("#v-profile").innerHTML =
    `<nav class="crumb"><button type="button" class="btn" data-go="candidates">Candidates</button><span>/</span><b class="nm">${c.n}</b></nav>
 <div class="card hero-p"><div class="ph-wrap">${ava(i, "xl")}<label class="cam" title="Change photo"><span class="i">photo_camera</span><input type="file" accept="image/*" id="photo" aria-label="Change photo" hidden></label></div>
 <div class="grow"><h1 class="nm">${c.n}</h1><p>${c.role} · ${c.loc}</p><p class="sub contact">${c.mail}</p><div class="chips"><span class="badge">${c.m}% Match</span><span class="badge" id="sb">${S.stage[i]}</span></div></div>
 <div class="actions">${i === 0 ? '<button type="button" class="btn" data-go="resume">View resume</button>' : ""}<a class="btn" href="mailto:${c.mail}">Email</a><button type="button" class="btn primary" id="sch">Schedule interview</button></div></div>
 <div class="row split8"><div class="stack">${card("Professional Summary", `<p>${c.sum}</p>`)}${card("Skills &amp; Competencies", chip(c.sk))}
 ${card("Work Experience Timeline", `<div class="line">${c.ex.map((x) => item(...x)).join("")}</div>`)}
 ${card("Education &amp; Certifications", item(...c.ed) + `<h4>Certifications</h4><ul class="dots">${c.cert.map((x) => `<li>${x}</li>`).join("")}</ul>`)}${card("Key Projects", c.pr.map((x) => item(...x)).join(""))}</div>
 <div class="stack">${card("Application Status", `<label class="f">Stage<div class="field"><select id="stage">${STAGES.map((s) => `<option ${s === S.stage[i] ? "selected" : ""}>${s}</option>`).join("")}</select></div></label>`)}
 ${card("Interview History", c.iv.map((x) => item(x[0], "Interviewer: " + x[1])).join(""))}
 ${card("Recruiter Notes", `<div id="notes">${notes.map((n) => `<div class="item tipn">${esc(n[0])}<p class="sub">${n[1]}</p></div>`).join("")}</div><form id="nf"><textarea placeholder="Add a private hiring team note..." aria-label="New note" required></textarea><button class="btn primary">Add note</button></form>`)}</div></div>`;
  $("#sch").onclick = () => {
    const d = $("#iv");
    d.querySelector("select").value = c.n;
    d.showModal();
  };
  $("#stage").onchange = (e) => {
    S.stage[i] = e.target.value;
    $("#sb").textContent = S.stage[i];
    save();
    paint();
    toast("Stage set to " + S.stage[i]);
  };
  $("#nf").onsubmit = (e) => {
    e.preventDefault();
    const v = e.target.querySelector("textarea").value.trim();
    if (!v) return;
    (S.notes[i] = S.notes[i] || []).push([v, "Clara Vance · just now"]);
    save();
    profile(i);
    toast("Note added.");
  };
  $("#photo").onchange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const img = new Image(),
      u = URL.createObjectURL(f);
    img.onload = () => {
      const k = document.createElement("canvas"),
        m = Math.min(img.width, img.height);
      k.width = k.height = 240;
      k.getContext("2d").drawImage(
        img,
        (img.width - m) / 2,
        (img.height - m) / 2,
        m,
        m,
        0,
        0,
        240,
        240,
      );
      S.photo[i] = k.toDataURL("image/jpeg", 0.85);
      save();
      paint();
      URL.revokeObjectURL(u);
      toast("Photo updated.");
    };
    img.onerror = () => toast("That file is not a readable image.");
    img.src = u;
  };
  paint();
}
function compare() {
  const L = S.pick;
  const row = (t, f) => `<tr><td>${t}</td>${L.map((i) => `<td>${f(i)}</td>`).join("")}</tr>`;
  $("#v-compare").innerHTML =
    `<div class="title"><div><h1>Candidate Comparison</h1><p>Side-by-side view of selected candidates.</p></div><div class="actions"><button type="button" class="btn" data-go="ranking">Back to ranking</button></div></div>
 <section class="card scroll"><table class="cm"><thead><tr><th>Criteria</th>${L.map((i) => `<th><button type="button" class="plainbtn" data-go="profile/${i}">${who(i)}</button></th>`).join("")}</tr></thead><tbody>
 ${row("Match score", (i) => `<b class="big-n">${P[i].m}% Match</b>`)}${row("AI assessment", (i) => P[i].why)}${row("Key skills", (i) => chip(P[i].sk.slice(0, 4)))}${row("Current role", (i) => P[i].role)}${row("Stage", (i) => `<span class="badge">${S.stage[i]}</span>`)}
 ${row("Decision", (i) => `<button type="button" class="btn primary" data-adv="${i}" ${S.stage[i] === "Offer" ? "disabled" : ""}>Advance</button>`)}</tbody></table></section>`;
  paint();
}

/* rows and avatars */
$$("#v-candidates tbody tr").forEach((r, i) => {
  r.cells[4].innerHTML = `<button type="button" class="btn" data-go="profile/${i}">View profile</button>`;
});
$$(".view .who>.avatar").forEach((a) => {
  const i = P.findIndex((c) => a.className.includes("ph-" + c.k));
  if (i >= 0) a.dataset.p = i;
});
$$(".activity li").forEach((l, i) => {
  l.tabIndex = 0;
  l.onclick = (e) => {
    e.preventDefault();
    show("profile/" + i);
  };
  l.onkeydown = (e) => e.key === "Enter" && l.onclick(e);
});
const oldExplain = explain;
explain = (k) => {
  oldExplain(k);
  const b = $("#xp [data-go], #xp [data-full]");
  b.hidden = false;
  b.dataset.go = "profile/" + k;
};
explain(0);
$("#cmp").onclick = () => {
  const L = [...rk.querySelectorAll("input:checked")].map((x) => +x.closest("tr").dataset.k);
  if (L.length < 2 || L.length > 3) return toast("Select 2 or 3 candidates to compare.");
  S.pick = L;
  save();
  show("compare");
};
$('#v-candidates [data-go="compare"]').addEventListener(
  "click",
  () => {
    S.pick = [0, 1, 2];
    save();
  },
  true,
);
$("#blind").onchange = (e) => {
  paint();
  explain(+$("#xp").dataset.k);
  toast(e.target.checked ? "Names and photos hidden." : "Names and photos shown.");
  save();
};
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-adv]");
  if (!a) return;
  const i = +a.dataset.adv;
  S.stage[i] = STAGES[STAGES.indexOf(S.stage[i]) + 1] || "Offer";
  save();
  compare();
  toast(P[i].n + " moved to " + S.stage[i] + ".");
});

/* routing: back button and refresh keep your place */
const view_ = show;
function route() {
  const [v, i] = location.hash.slice(1).split("/");
  const name = VIEWS.includes(v) || v in NAV ? v : "home";
  if (name === "profile") profile(P[+i] ? +i : 0);
  if (name === "compare") compare();
  view_(name);
  $$("dialog[open]").forEach((d) => d.close());
  $(".pop").hidden = $(".results").hidden = true;
  paint();
  document.title =
    "TalentIQ · " +
    ($$("main:not([hidden]) h1, .view:not([hidden]) h1")[0]?.textContent || "Dashboard");
}
show = (v) => {
  if (location.hash.slice(1) === v || (!location.hash && v === "home")) route();
  else location.hash = v;
  set(false);
};
addEventListener("hashchange", route);

/* dashboard shortcuts */
$('[data-info="all"]').onclick = () => show("jobs");
$('[data-info="audit"]').onclick = () => show("fairness");

/* menus */
const menus = {
  bell: [
    ["3 high-alignment candidates ready for review", "ranking"],
    ["Panel bottleneck in Core Infrastructure", "interviews"],
    ["Elena Rostova completed System Design Interview", "profile/0"],
  ],
  org: [["Meridian Global Tech", "settings"]],
  me: [
    ["Settings", "settings"],
    ["Sign out", "out"],
  ],
};
const pop = $(".pop");
let open = null;
const shut = () => {
  pop.hidden = true;
  open = null;
};
$$("[data-pop]").forEach(
  (x) =>
    (x.onclick = (e) => {
      e.stopPropagation();
      const k = x.dataset.pop;
      if (open === k && !pop.hidden) return shut();
      open = k;
      pop.textContent = "";
      menus[k].forEach(([t, to]) => {
        const b = el("button", "", t);
        b.onclick = () => {
          shut();
          to === "out" ? signOut() : show(to);
        };
        pop.append(b);
      });
      pop.hidden = false;
      const r = x.getBoundingClientRect();
      pop.style.left = Math.max(12, Math.min(r.left, innerWidth - pop.offsetWidth - 12)) + "px";
      if (k === "bell") {
        x.querySelector(".count")?.remove();
        x.setAttribute("aria-label", "Notifications");
        S.read = true;
        save();
      }
    }),
);
document.addEventListener("click", shut);
addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    shut();
    $(".results").hidden = true;
  }
});
if (S.read) $('[data-pop="bell"] .count')?.remove();

/* global search */
const old = $(".top .search input"),
  sin = old.cloneNode();
old.replaceWith(sin);
const res = $(".results");
function find() {
  const v = sin.value.trim().toLowerCase();
  res.textContent = "";
  if (!v) {
    res.hidden = true;
    return;
  }
  const hits = [
    ...P.map((c, i) => ({
      t: $("#blind").checked ? "Candidate " + (i + 1) : c.n,
      s: c.role,
      key: c.n + " " + c.role + " " + c.sk.join(" "),
      go: "profile/" + i,
    })),
    ...[...$("#jb").rows].map((r) => ({
      t: r.cells[0].textContent,
      s: "Job · " + r.cells[1].textContent,
      key: r.cells[0].textContent + " " + r.cells[1].textContent,
      go: "jobs",
      job: true,
    })),
  ]
    .filter((x) => x.key.toLowerCase().includes(v))
    .slice(0, 7);
  hits.forEach((x) => {
    const b = el("button");
    b.type = "button";
    b.append(el("b", "", x.t), el("small", "", x.s));
    b.onclick = () => {
      res.hidden = true;
      sin.value = "";
      show(x.go);
      if (x.job) {
        $("#jq").value = x.t;
        page = 1;
        jobs();
      }
    };
    res.append(b);
  });
  if (!hits.length) res.append(el("p", "empty", 'No results for "' + sin.value + '"'));
  const r = sin.closest("label").getBoundingClientRect(),
    w = Math.min(Math.max(r.width, 280), innerWidth - 24);
  res.style.width = w + "px";
  res.style.left = Math.max(12, Math.min(r.left, innerWidth - w - 12)) + "px";
  res.hidden = false;
}
sin.addEventListener("input", find);
sin.addEventListener("keydown", (e) => {
  if (e.key === "Enter") res.querySelector("button")?.click();
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".results,.top .search")) res.hidden = true;
});

/* sign in and out */
const enter = () => {
  $("#login").hidden = true;
  $(".app").inert = false;
};
function signOut() {
  try {
    sessionStorage.removeItem("tiq-in");
  } catch {}
  $("#login").hidden = false;
  $(".app").inert = true;
  $("#em").focus();
}
new MutationObserver(() => {
  if ($("#login").hidden)
    try {
      sessionStorage.setItem("tiq-in", "1");
    } catch {}
}).observe($("#login"), { attributes: true, attributeFilter: ["hidden"] });

/* export */
$("#export").onclick = () => {
  const t = [...$$("#verify input, #verify textarea")]
    .map((x) => (x.closest("label")?.firstChild.textContent || "Field").trim() + ": " + x.value)
    .join("\n");
  const a = el("a");
  a.href = URL.createObjectURL(new Blob([t], { type: "text/plain" }));
  a.download = "candidate-profile.txt";
  document.body.append(a);
  a.click();
  a.remove();
  toast("Profile downloaded.");
};

/* calendar: say when a week is empty */
const sw = setWeek;
setWeek = (n) => {
  sw(n);
  if (n !== 0) $$("#cal .day").forEach((d) => d.append(el("p", "sub", "No interviews")));
};

/* saving */
const fields = () =>
  $$(
    "#v-settings input:not([type=file]), #v-settings select, #v-fairness input, #verify input, #verify textarea",
  ).filter((x) => !x.closest("dialog"));
function save() {
  S.html = {
    jb: $("#jb").innerHTML,
    home: $("#home tbody").innerHTML,
    users: $("#users").innerHTML,
    up: $("#up").innerHTML,
    cal: week === 0 ? $("#cal").innerHTML : saved,
  };
  S.val = fields().map((x) => (x.type === "checkbox" ? x.checked : x.value));
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {}
}
if (S.html) {
  $("#jb").innerHTML = S.html.jb;
  $("#home tbody").innerHTML = S.html.home;
  $("#users").innerHTML = S.html.users;
  $("#up").innerHTML = S.html.up;
  $("#cal").innerHTML = S.html.cal;
}
if (S.val)
  fields().forEach((x, i) => {
    if (S.val[i] !== undefined)
      x.type === "checkbox" ? (x.checked = S.val[i]) : (x.value = S.val[i]);
  });
{
  const n = $("#org").value;
  $(".org span:nth-child(2)").textContent = n;
  menus.org = [[n, "settings"]];
}
let saveT;
const later = () => {
  clearTimeout(saveT);
  saveT = setTimeout(save, 150);
};
const mo = new MutationObserver(later);
["#jb", "#home tbody", "#users", "#up", "#cal"].forEach((x) =>
  mo.observe($(x), { childList: true, subtree: true, characterData: true, attributes: true }),
);
document.addEventListener("change", later);
addEventListener("pagehide", save);
$("#save").onclick = () => {
  const n = $("#org").value.trim() || "Meridian Global Tech";
  $("#org").value = n;
  $(".org span:nth-child(2)").textContent = n;
  menus.org = [[n, "settings"]];
  save();
  toast("Settings saved.");
};
$("#reset").onclick = () => {
  if (!confirm("Clear all saved changes and start again?")) return;
  removeEventListener("pagehide", save);
  mo.disconnect();
  clearTimeout(saveT);
  try {
    localStorage.removeItem(KEY);
  } catch {}
  location.reload();
};
jobs();
paint();
try {
  if (sessionStorage.getItem("tiq-in")) enter();
} catch {}
if (location.hash) route();
