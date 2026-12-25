/* Two more picture kinds, only for the two-week course. Loaded after engine.js.
   plan: the timetable of one day.   Lines:  read|do|say|break | page or empty | text | minutes | first (optional: part of the short day)
   days: the 14 days as cards.       Lines:  week 1 | text       day-1 | title | what is in it | time | class (optional) */
(() => {
  "use strict";
  const { KINDS, inl, esc, plain } = SDE;
  const clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  const long = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`);
  const TYPE = { read: "read", do: "try it yourself", say: "say it out loud", break: "break" };
  const SUM = { read: "reading", do: "trying", say: "speaking", break: "breaks" };

  KINDS.plan = (src) => {
    let at = 0; const tot = {}; let short = 0;
    const rows = src.map((l) => l.trim()).filter(Boolean).map((l) => {
      const [t, key, text, m, tag] = l.split("|").map((s) => s.trim()); if (!TYPE[t] || !(+m > 0) || !text) throw new Error("bad plan line " + l);
      const r = { t, key, text, m: +m, first: tag === "first", at }; at += r.m; tot[t] = (tot[t] || 0) + r.m; if (r.first) short += r.m; return r;
    });
    const mx = Math.max(...rows.map((r) => r.m)), sum = Object.keys(SUM).filter((t) => tot[t]).map((t) => `${SUM[t]} ${long(tot[t])}`).join(", ");
    const end = `Together ${long(at)}: ${sum}.`, few = short ? `Only about two hours today? Do the lines with the red mark: ${long(short)}.` : "";
    return {
      html: `<div class="planf">${rows.map((r) => `<div class="tt-row tt-${r.t}${r.first ? " first" : ""}"><span class="tt-at">${clock(r.at)}</span><div class="tt-name">${r.key ? `<a href="${esc(r.key)}.html">${inl(r.text)}</a>` : `<span>${inl(r.text)}</span>`}<small>${TYPE[r.t]}</small></div><div class="tt-bar"><i style="width:${((100 * r.m) / mx).toFixed(1)}%"></i></div><span class="tt-min">${r.m} min</span></div>`).join("")}<p class="tt-end"><b>${end}</b>${few ? ` ${few}` : ""}</p></div>`,
      words: `Timetable. ${rows.map((r) => `At ${clock(r.at)}: ${plain(r.text)} (${TYPE[r.t]}, ${r.m} minutes${r.first ? ", part of the short day" : ""})`).join("; ")}. ${end}${few ? " " + few : ""}`,
    };
  };

  KINDS.days = (src) => {
    const weeks = []; src.map((l) => l.trim()).filter(Boolean).forEach((l) => {
      const f = l.split("|").map((s) => s.trim());
      if (/^week\b/i.test(f[0])) weeks.push({ n: f[0], t: f[1] || "", d: [] });
      else { const m = f[0].match(/^day-(\d+)$/); if (!m || !weeks.length || f.length < 4) throw new Error("bad day line " + l); weeks[weeks.length - 1].d.push({ k: f[0], n: +m[1], t: f[1], w: f[2], h: f[3], c: f[4] || "" }); }
    });
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    return {
      html: `<div class="daysf">${weeks.map((w, i) => `<p class="dw">${esc(cap(w.n))}: ${inl(w.t)}</p><div class="dg w${i + 1}">${w.d.map((d) => `<a class="dc ${d.c}" href="${d.k}.html"><span class="dn">Day ${d.n}</span><b>${inl(d.t)}</b><span class="dd">${inl(d.w)}</span><span class="dh">${esc(d.h)}</span></a>`).join("")}</div>`).join("")}</div>`,
      words: weeks.map((w) => `${cap(w.n)}, ${plain(w.t)}: ${w.d.map((d) => `day ${d.n}, ${plain(d.t)} (${plain(d.w)}; ${d.h})`).join("; ")}`).join(". ") + ".",
    };
  };
})();
