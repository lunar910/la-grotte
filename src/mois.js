  /* Bilan par mois civil. Les graphiques utilisent les dates locales du carnet. */
  function monthStart(d, move) { return new Date(d.getFullYear(), d.getMonth() + (move || 0), 1); }
  function monthName(d) { return MOIS_L[d.getMonth()] + " " + d.getFullYear(); }
  function monthWindow() {
    var current = monthStart(new Date()), first = current;
    doneSessions().forEach(function (s) {
      var date = parseYmd(s.date);
      if (date < first && date.getFullYear() >= 2000) first = monthStart(date);
    });
    var date = state.reportMonth ? parseYmd(state.reportMonth) : current;
    return { current: current, first: first, shown: date > current ? current : date < first ? first : date };
  }
  function shiftMonth(move) {
    var w = monthWindow();
    state.reportMonth = ymd(move ? monthStart(w.shown, move) : w.current);
    softRender(true); window.scrollTo(0, 0);
  }
  function entriesForMonth(date) {
    var first = ymd(date), end = ymd(monthStart(date, 1)), today = ymd(new Date());
    return doneSessions().filter(function (s) { return s.date >= first && s.date < end && s.date <= today; })
      .sort(function (a, b) { return a.date.localeCompare(b.date) || a.start - b.start; });
  }
  function groupMonth(list) {
    var days = Object.create(null), types = { push: 0, pull: 0, other: 0 }, stats = { sets: 0, ton: 0 };
    list.forEach(function (s) {
      var st = sessionStats(s);
      (days[s.date] || (days[s.date] = [])).push(s);
      types[isPP(s) ? s.type : "other"]++;
      stats.sets += st.sets;
      stats.ton += st.ton;
    });
    return { days: days, types: types, stats: stats };
  }
  function sampleForReport(s, e) {
    var X = getEx(e.id, e), rows = normalSets(e);
    if (!rows.length || X.gone || !rows.every(function (x) { return x.ok && x.reps > 0 &&
      (X.bw || (x.kg > 0 && x.kg === rows[0].kg)); })) return null;
    return { day: s.date, n: rows.length, load: X.bw ? 0 : rows[0].kg, rir: rows[rows.length - 1].rir,
      reps: rows.reduce(function (a, x) { return a + x.reps; }, 0) };
  }
  function monthInsights(list) {
    var groups = Object.create(null), wins = [], stalls = [];
    list.filter(isPP).forEach(function (s) {
      s.ex.forEach(function (e) {
        var key = [e.id, s.type, placeOf(s), !!s.short].join("|");
        var g = groups[key] || (groups[key] = { id: e.id, type: s.type, where: placeOf(s), short: !!s.short, rows: [] });
        var x = sampleForReport(s, e);
        if (!x || (g.rows.length && g.rows[g.rows.length - 1].n !== x.n)) g.rows = [];
        if (!x) return;
        // Deux passages le même jour ne constituent pas deux dates de progression.
        if (g.rows.length && g.rows[g.rows.length - 1].day === s.date) g.rows.pop();
        g.rows.push(x);
      });
    });
    Object.keys(groups).forEach(function (key) {
      var g = groups[key], rows = g.rows;
      if (rows.length < 2) return;
      var a = rows[0], b = rows[rows.length - 1], last3 = rows.slice(-3);
      if (last3.length === 3 && last3.every(function (x) { return x.load === b.load; }) &&
          last3[0].reps >= last3[1].reps && last3[1].reps >= b.reps &&
          !(b.rir != null && last3[0].rir != null && b.rir > last3[0].rir)) {
        g.items = last3;
        g.badge = b.reps === last3[0].reps ? "Stable" : "En baisse";
        stalls.push(g);
      } else if (b.load >= a.load && b.reps >= a.reps && (b.load > a.load || b.reps > a.reps)) {
        g.items = [a, b];
        g.badge = b.load > a.load ? deltaTxt(b.load - a.load, "kg") : deltaTxt(b.reps - a.reps, b.reps - a.reps === 1 ? "rep" : "reps");
        wins.push(g);
      }
    });
    return { wins: wins, stalls: stalls };
  }
  function monthTrend(g) {
    var X = getEx(g.id), a = g.items[0], b = g.items[g.items.length - 1];
    var load = a.load === b.load ? (a.load ? fmtKg(a.load) + " kg" : "poids du corps") : fmtKg(a.load) + " → " + fmtKg(b.load) + " kg";
    var days = g.items.map(function (x) { return dayNum(parseYmd(x.day)); });
    var reps = g.items.map(function (x) { return x.reps; }).join(" → ") + " reps" + (X.per ? " " + esc(X.per) : "");
    return '<button class="trend ' + g.type + '" data-act="month-ex" data-id="' + g.id + '" data-v="' + g.where + '">' +
      '<span class="trend-name"><b>' + esc(X.n) + '</b><strong>' + g.badge + '</strong></span>' +
      '<span class="trend-data">' + reps + " · " + load + '</span><small>' + TYPE_LAB[g.type] + (g.short ? " court" : "") +
      " · " + g.where + " · " + plural(b.n, "série") + ' · les ' + days.slice(0, -1).join(", ") + " et " + days[days.length - 1] + " " + MOIS[parseYmd(b.day).getMonth()] + '</small></button>';
  }
  function trendSection(kind, title, rows, empty) {
    return '<section class="tile insight ' + kind + '"><h3 class="tt">' + title + '<span>' + rows.length + '</span></h3>' +
      (rows.length ? rows.slice(0, 2).map(monthTrend).join("") +
        (rows.length > 2 ? '<details><summary>Voir ' + (rows.length === 3 ? "un autre exercice" : (rows.length - 2) + " autres exercices") + '</summary>' + rows.slice(2).map(monthTrend).join("") + '</details>' : "")
        : '<p class="small">' + empty + '</p>') + '</section>';
  }
  function monthReport() {
    var w = monthWindow(), d = w.shown, sessions = entriesForMonth(d), group = groupMonth(sessions);
    var report = monthInsights(sessions), t = group.types, stats = group.stats, today = ymd(new Date());
    var header = '<div class="month-nav"><button data-act="month-move" data-v="-1" aria-label="Mois précédent"' +
      (d <= w.first ? " disabled" : "") + '>‹</button><h2>' + monthName(d) + '</h2><button data-act="month-move" data-v="1" aria-label="Mois suivant"' +
      (d >= w.current ? " disabled" : "") + '>›</button></div>';
    var calendar = '<div class="month-grid">' + ["L","M","M","J","V","S","D"].map(function (l) { return "<small>" + l + "</small>"; }).join("");
    for (var pad = 0; pad < dowIdx(d); pad++) calendar += '<span></span>';
    for (var date = d; date.getMonth() === d.getMonth(); date = addDays(date, 1)) {
      var day = ymd(date), rows = group.days[day], label = day === today ? ' aria-current="date"' : "";
      if (!rows) calendar += '<span' + label + (day > today ? ' class="later"' : "") + '>' + date.getDate() + "</span>";
      else calendar += '<button data-act="month-day" data-v="' + day + '" aria-label="' + longDate(date) + " · " +
        rows.map(function (s) { return TYPE_LAB[s.type]; }).join(", ") + '"' + label + '>' + date.getDate() +
        '<span class="month-marks">' + rows.slice(0, 3).map(function (s) { return '<i class="' + s.type + '"></i>'; }).join("") + '</span></button>';
    }
    calendar += "</div>";
    return '<div class="month">' + header +
      '<section class="tile month-total"><div class="month-figures"><div><b>' + sessions.length + '</b><small>' + (sessions.length > 1 ? "séances" : "séance") +
      '</small></div><div><b>' + stats.sets + '</b><small>' + (stats.sets > 1 ? "séries" : "série") + '</small></div><div><b>' + fmtTon(stats.ton) + '</b><small>soulevés</small></div></div>' +
      '<div class="month-key"><span class="push">' + t.push + ' Push</span><span class="pull">' + t.pull + ' Pull</span>' +
      (t.other ? '<span class="legs">' + t.other + ' autre' + (t.other > 1 ? "s" : "") + '</span>' : "") +
      '<span>' + plural(Object.keys(group.days).length, "jour") + " actif" + (Object.keys(group.days).length > 1 ? "s" : "") + '</span></div>' +
      calendar + (d < w.current ? '<button data-act="month-move" data-v="0" class="link month-now">Revenir au mois en cours</button>' : "") + '</section>' +
      (!sessions.length ? '<section class="tile"><h3 class="tt">Aucune séance terminée ce mois-ci</h3><p class="small">Tes résultats apparaîtront ici après ta première séance. Tu peux aussi consulter un mois passé si tu as déjà des entraînements.</p></section>' :
        trendSection("wins", "Points forts", report.wins, "Il faut au moins deux dates comparables et une hausse de charge ou de répétitions pour afficher un progrès.") +
        trendSection("stalls", "Plateaux possibles", report.stalls, "Aucune stagnation repérée sur trois dates comparables.") +
        '<details class="month-info tile"><summary>Comment lire ton bilan</summary>' +
        '<p class="small">Les totaux couvrent toutes les séances terminées du mois, y compris les séances courtes. Touche un jour coloré pour le détail.</p>' +
        '<p class="small">Pour les tendances, l’exercice, le lieu, le type et le format doivent correspondre. Les séries normales doivent être complètes, en nombre identique et à charge constante dans chaque séance. Un changement de nombre de séries ou une séance incomplète coupe la comparaison pour cet exercice.</p>' +
        '<p class="small">Un progrès signifie plus de répétitions à charge égale ou une charge plus élevée avec au moins autant de répétitions. Un plateau possible correspond aux trois dernières dates à même charge, sans hausse des répétitions ni amélioration connue de la marge finale. Ce repère ne modifie jamais tes séances.</p></details>') +
      '</div>';
  }
  function openMonthDay(key) {
    var items = entriesForMonth(monthWindow().shown).filter(function (s) { return s.date === key; });
    if (!items.length) return;
    openSheet('<h2 class="sh-t">' + longDate(parseYmd(key)) + '</h2>' + items.map(function (s) {
      var st = sessionStats(s);
      return '<section class="day-recap ' + s.type + '"><h3>' + TYPE_LAB[s.type] + (s.short ? " court" : "") + " · " + placeOf(s) + '</h3>' +
        '<p class="small">' + plural(st.sets, "série") + " · " + fmtTon(st.ton) + (st.mins ? " · " + st.mins + " min" : "") +
        '</p><ul class="plist">' + s.ex.map(function (e) {
          var text = perfText(e.id, e);
          return text ? '<li><span>' + esc(getEx(e.id, e).s) + '</span><b>' + text + '</b></li>' : "";
        }).join("") + '</ul><button class="btn wide" data-act="month-history" data-id="' + s.id + '">Ouvrir dans l’historique</button></section>';
    }).join("") + '<button class="btn solid wide" data-act="close">Fermer</button>', "Séances du jour");
  }
  function openMonthHistory(id) {
    if (!findSession(id)) return;
    closeSheet(true); state.progTab = "histo"; state.histOpen[id] = true; render();
    var b = document.querySelector('[data-act="hist-toggle"][data-id="' + id + '"]');
    if (b) { b.focus({preventScroll:true}); b.scrollIntoView({block:"start"}); }
  }
