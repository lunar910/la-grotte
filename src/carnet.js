  /* Carnet : seules les séances réellement comparables servent à l'écart de reps. */
  function placeOf(s) { return atGym(s) ? "salle" : "maison"; }
  function repComparison(s, filterId) {
    if (!isPP(s) || !s.done) return null;
    var old = state.sessions.find(function (p) {
      return p.done && p.start < s.start && p.type === s.type && atGym(p) === atGym(s) && !!p.short === !!s.short;
    });
    if (!old) return null;
    var rows = [];
    s.ex.forEach(function (e) {
      if (filterId && e.id !== filterId) return;
      var prev = old.ex.find(function (p) { return p.id === e.id; });
      if (!prev) return;
      var now = normalSets(e), before = normalSets(prev), X = getEx(e.id, e);
      if (!now.length || now.length !== before.length || X.gone) return;
      var load = now[0].kg, a = 0, b = 0;
      for (var i = 0; i < now.length; i++) {
        var x = now[i], y = before[i];
        if (!x.ok || !y.ok || !(x.reps > 0) || !(y.reps > 0)) return;
        if (!X.bw && (!(load > 0) || x.kg !== load || y.kg !== load)) return;
        a += y.reps; b += x.reps;
      }
      rows.push({ name: X.s, n: now.length, kg: X.bw ? null : load, from: a, to: b, diff: b - a, per: X.per });
    });
    return rows.length ? { date: old.date, rows: rows } : null;
  }
  function comparisonHtml(s, id) {
    var cmp = repComparison(s, id);
    if (!cmp) return "";
    return '<div class="rep-compare ' + s.type + '"><h3>Par rapport au ' + TYPE_LAB[s.type] +
      (s.short ? " court" : "") + " du " + fmtShort(parseYmd(cmp.date)) + " · " + placeOf(s) + "</h3>" +
      cmp.rows.map(function (row) {
        var label = row.diff ? deltaTxt(row.diff, Math.abs(row.diff) === 1 ? "rep" : "reps") : "Identique";
        return '<div><span>' + (id ? "" : esc(row.name) + " · ") + plural(row.n, "série") +
          (row.kg ? " à " + fmtKg(row.kg) + " kg" : "") + '<small>' + row.from + " → " + row.to + " reps" +
          (row.per ? " " + esc(row.per) : "") + '</small></span><b' + (row.diff > 0 ? ' class="gain"' : "") + '>' + label + "</b></div>";
      }).join("") + '<small>Séries normales complètes, même charge et même format.</small></div>';
  }

  // Accepter la virgule, sans transformer une faute de frappe en record.
  function setValue(value, kg) {
    var raw = String(value).trim().replace(",", ".");
    if (!(kg ? /^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/ : /^\d+$/).test(raw)) return null;
    var n = Number(raw);
    return n > 0 && n <= (kg ? 400 : 200) ? n : null;
  }
  var lastCorrection = null;
  function editHistory(id, i) {
    var s = findSession(id), e = s && s.ex[i];
    if (!s || !s.done || !e || !okSets(e).length) return;
    var X = getEx(e.id, e), n = 0;
    var rows = e.sets.map(function (x, j) {
      var num = x.t === "w" ? "É" : x.t === "d" ? "D" : ++n;
      if (!x.ok || !x.reps) return "";
      var label = "Série " + (j + 1);
      return '<div class="fix-row" data-j="' + j + '"><b>' + num + "</b>" +
        (X.bw ? '<span>–</span>' : '<input data-f="kg" inputmode="decimal" aria-label="' + label + ', kg" value="' + fmtKg(x.kg) + '">') +
        '<input data-f="reps" inputmode="numeric" aria-label="' + label + ', répétitions" value="' + fmtKg(x.reps) + '">' +
        '<select data-f="rir" aria-label="' + label + ', reps en réserve">' +
        ["",0,1,2,3].map(function (v) {
          var selected = v === (x.rir == null ? "" : Math.min(x.rir, 3));
          return '<option value="' + v + '"' + (selected ? " selected" : "") + ">" + (v === "" ? "–" : v === 3 ? "3+" : v) + "</option>";
        }).join("") + "</select></div>";
    }).join("");
    openSheet('<p class="lbl">Corriger · ' + TYPE_LAB[s.type] + " · " + fmtShort(parseYmd(s.date)) + " · " + placeOf(s) + '</p>' +
      '<h2 class="sh-t">' + esc(X.n) + '</h2><form data-form="fix" autocomplete="off">' +
      '<div class="fix-row fix-head"><span>Série</span><span>kg</span><span>Reps</span><span>Marge</span></div>' + rows +
      '<p class="small">' + (X.bw ? "Au poids du corps." : X.mult === 2 && !X.per ? "Poids par haltère." : "Poids en kg.") +
      (X.per ? " Répétitions " + esc(X.per) + "." : "") + ' La marge indique les répétitions encore possibles. Les courbes et les records seront recalculés.</p>' +
      '<p class="fix-error" role="alert"></p><div class="btns"><button class="btn solid" type="submit">Enregistrer</button>' +
      '<button class="btn" type="button" data-act="close">Annuler</button></div></form>', "Corriger les séries");
    var form = sheetBg.querySelector('[data-form="fix"]');
    form.original = cleanSession(s);
    form.index = i;
  }

  // Ne publier la correction à l'écran ou à la synchronisation qu'après
  // l'écriture locale. Si l'entrée a changé entre-temps, la garder intacte.
  function writeCorrection(before, after) {
    var current = findSession(before.id), disk = lsLoad();
    var saved = disk && Array.isArray(disk.sessions) && disk.sessions.find(function (s) { return s.id === before.id; });
    var same = function (s) { return s && s.done && JSON.stringify(cleanSession(s)) === JSON.stringify(before); };
    if (!same(current) || !same(saved)) return "La séance a changé ou n’est plus disponible. Recharge le carnet avant de réessayer.";
    disk.sessions[disk.sessions.indexOf(saved)] = after;
    if (!persist(disk)) return "Écriture impossible. La séance d’origine est restée intacte.";
    state.sessions[state.sessions.indexOf(current)] = after;
    clearTimeout(saveTimers[after.id]);
    dbWrite("sessions/" + after.id, cleanSession(after));
    return "";
  }
  function saveCorrection(form) {
    var before = form.original, after = cleanSession(before);
    var e = after.ex[form.index], X = getEx(e.id, e);
    var error = form.querySelector(".fix-error");
    function invalid(field, message) {
      field.focus(); field.setAttribute("aria-invalid", "true");
      error.textContent = message;
    }
    var rows = form.querySelectorAll("[data-j]");
    form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i], x = e.sets[+row.getAttribute("data-j")];
      var kg = row.querySelector('[data-f="kg"]'), reps = row.querySelector('[data-f="reps"]');
      if (!X.bw) {
        x.kg = setValue(kg.value, true);
        if (!x.kg) return invalid(kg, "Entre une charge supérieure à 0 et jusqu’à 400 kg, avec deux décimales au maximum.");
      }
      x.reps = setValue(reps.value, false);
      if (!x.reps) return invalid(reps, "Entre un nombre entier de 1 à 200 répétitions.");
      var margin = row.querySelector('[data-f="rir"]').value;
      if (margin === "") delete x.rir;
      else if (margin !== "3" || !(x.rir >= 3)) x.rir = +margin;
    }
    if (JSON.stringify(before) === JSON.stringify(after)) { closeSheet(); return; }
    var msg = writeCorrection(before, after);
    if (msg) { error.textContent = msg; return; }
    lastCorrection = { before: before, after: after };
    closeSheet(true); softRender(true); toast("Séries corrigées.");
  }
  function undoCorrection(id) {
    if (!lastCorrection || lastCorrection.after.id !== id) return;
    var msg = writeCorrection(lastCorrection.after, lastCorrection.before);
    if (msg) { toast(msg); return; }
    lastCorrection = null;
    softRender(true); toast("Correction annulée.");
  }
  function historyBody(s, st) {
    return '<div class="hi-b"><p class="small edit-intro">Touche un exercice pour corriger ses séries.</p>' +
      s.ex.map(function (e, i) {
        var t = setsDetail(e.id, e), X = getEx(e.id, e);
        if (!t) return "";
        var sets = okSets(e);
        if (sets.every(function (x) { return !x.t && x.kg === sets[0].kg; })) {
          t = perfText(e.id, e);
          if (sets.some(function (x) { return x.rir != null; })) {
            t += '<small>' + sets.map(function (x) {
              return x.rir == null ? "–" : "R" + (x.rir >= 3 ? "3+" : x.rir);
            }).join(" · ") + '</small>';
          }
        }
        return '<button class="edit-ex" data-act="hist-edit" data-id="' + s.id + '" data-i="' + i + '" aria-label="Corriger ' +
          esc(X.n) + '"><span>' + esc(X.s) + "</span><b>" + t + '</b><i aria-hidden="true">›</i></button>';
      }).join("") +
      '<p class="small">' + st.reps + " reps · " + fmtTon(st.ton) + " soulevés. É = échauffement, D = dégressive, R = reps en réserve.</p>" +
      (lastCorrection && lastCorrection.after.id === s.id ? '<button data-act="hist-undo" data-id="' + s.id + '" class="link undo-fix">Annuler la dernière correction</button>' : "") +
      comparisonHtml(s) + '<div class="btns"><button class="btn" data-act="share" data-id="' + s.id + '">' +
      (CAN_SHARE ? "Partager" : "Copier le résumé") + '</button><button class="btn" data-act="hist-del" data-id="' + s.id + '">Supprimer</button></div></div>';
  }
