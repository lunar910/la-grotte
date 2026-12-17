  /* Séance guidée et durée restante. Le planning et les exercices restent communs aux deux vues. */
  function exercisePosition(s) {
    return Math.max(0, Math.min(s.ex.length - 1, s.position || 0));
  }
  function incompleteIndex(s, start) {
    for (var k = 0; k < s.ex.length; k++) {
      var i = (start + k) % s.ex.length;
      if (s.ex[i].sets.some(function (x) { return !x.ok; })) return i;
    }
    return -1;
  }
  function guideControls(s) {
    var i = exercisePosition(s), entry = s.ex[i], c = setCounts(s);
    var list = '<button class="jump-ex" data-act="jump-list">Exercice ' + (i + 1) + ' / ' + s.ex.length + ' <span aria-hidden="true">⌄</span></button>';
    var next = i + 1 < s.ex.length ? i + 1 : incompleteIndex(s, 0);
    var title = next >= 0 && next !== i ? getEx(s.ex[next].id, s.ex[next]).s : "";
    var complete = entry.sets.length && entry.sets.every(function (x) { return x.ok; });
    var forward = c.done === c.total
      ? '<button data-act="finish" class="guide-next">Terminer la séance ✓</button>'
      : title ? '<button class="guide-next" data-act="jump-ex" data-i="' + next + '"><small>' +
        (next < i ? "À compléter" : "Suivant") + '</small><b>' + esc(title) + ' →</b></button>'
      : '<button data-act="jump-list" class="guide-next">Voir les exercices</button>';
    return '<div class="guide-index">' + list + '<span>' + (complete ? "Exercice terminé" :
      entry.sets.filter(function (x) { return x.ok; }).length + ' / ' + plural(entry.sets.length, "série")) + '</span></div>' +
      '<div class="guide-track">' + s.ex.map(function (e, k) {
        var done = e.sets.length && e.sets.every(function (x) { return x.ok; });
        return '<i class="' + (done ? "checked" : "") + (k === i ? " here" : "") + '"></i>';
      }).join("") + '</div>' +
      '<div class="guide-buttons"><button data-act="jump-ex" data-i="' + (i - 1) + '"' + (!i ? " disabled" : "") +
      ' aria-label="Exercice précédent">←</button>' + forward + '</div>';
  }
  function updateGuide(s) {
    var bar = $("#guide");
    if (bar && s.ex.length) bar.innerHTML = guideControls(s);
    var finish = $(".guide-finish");
    if (finish) finish.hidden = !!$("#guide [data-act=finish]");
  }
  function showExercise(i) {
    var s = activeSession();
    if (!s || !s.ex[i]) return;
    closeSheet(true);
    s.position = i;
    saveSession(s, true);
    render(); window.scrollTo(0, 0);
  }
  function setWorkoutView(single) {
    var s = activeSession();
    if (!s) return;
    state.settings.single = !!single;
    if (single && s.position == null) {
      var next = incompleteIndex(s, 0);
      s.position = next >= 0 ? next : Math.max(0, s.ex.length - 1);
      saveSession(s, true);
    }
    saveSettings(); render(); window.scrollTo(0, 0);
  }
  function jumpSheet() {
    var s = activeSession();
    if (!s) return;
    openSheet('<h2 class="sh-t">Les exercices</h2><div class="jump-list ' + s.type + '">' +
      s.ex.map(function (e, k) {
        var n = e.sets.filter(function (x) { return x.ok; }).length;
        return '<button data-act="jump-ex" data-i="' + k + '"' + (k === exercisePosition(s) ? ' aria-current="step"' : "") + '><span>' +
          (k + 1) + '</span><b>' + esc(getEx(e.id, e).n) + '</b><span>' + n + " / " + e.sets.length +
          (n && n === e.sets.length ? " ✓" : "") + "</span></button>";
      }).join("") + '</div><div class="btns"><button class="btn" data-act="addex">Ajouter un exo</button>' +
      '<button class="btn" data-act="close">Retour</button></div>', "Choix de l’exercice");
  }

  // Les temps d'exécution servent uniquement au calcul, jamais de consigne.
  function timeParts(s, pendingOnly) {
    var effort = 0, rest = 0, lastPause = 0, count = 0;
    s.ex.forEach(function (e) {
      var X = getEx(e.id, e);
      e.sets.forEach(function (x) {
        if (pendingOnly && x.ok) return;
        count++;
        effort += x.t === "w" || x.t === "d" ? 30 : X.per ? 70 : 40;
        lastPause = x.t === "w" ? Math.min(60, X.rest) : X.rest;
        rest += lastPause;
      });
    });
    return { effort: effort, rest: rest - lastPause, count: count };
  }
  function typicalPace(s) {
    var values = [];
    for (var k = 0; k < state.sessions.length && values.length < 5; k++) {
      var p = state.sessions[k];
      if (!p.done || p.type !== s.type || atGym(p) !== atGym(s) || !!p.short !== !!s.short ||
          !p.end || p.end <= p.start || (s.start && p.start >= s.start)) continue;
      var c = setCounts(p);
      if (c.done !== c.total || c.total < 4) continue;
      var ref = timeParts(p, false);
      var factor = ((p.end - p.start) / 1000 - ref.rest) / ref.effort;
      if (factor >= 0.5 && factor <= 2.5) values.push(factor);
    }
    values.sort(function (a,b) { return a - b; });
    var n = values.length;
    return { n: n >= 2 ? n : 0, factor: n < 2 ? 1 : (values[Math.floor((n - 1) / 2)] + values[Math.floor(n / 2)]) / 2 };
  }
  function forecast(s) {
    var parts = timeParts(s, true), pace = typicalPace(s);
    return { count: parts.count, exercise: Math.round(parts.effort * pace.factor), rest: parts.rest, history: pace.n };
  }
  function restRemaining(s) {
    var t = state.timer;
    return t && t.sid === s.id && !t.go ? Math.max(0, Math.ceil((t.end - Date.now()) / 1000)) : 0;
  }
  function durationLabel(seconds) {
    if (seconds <= 0) return "0 min";
    var min = Math.max(1, Math.ceil(seconds / 60));
    return min < 60 ? min + " min" : Math.floor(min / 60) + " h" + (min % 60 ? " " + pad2(min % 60) : "");
  }
  function finishTime(seconds) {
    // Arrondi à la minute supérieure, comme la durée indiquée près de l'horloge.
    return hhmm(Math.ceil((Date.now() + seconds * 1000) / 60000) * 60000);
  }
  function previewDuration(type, where, shortDay, outline) {
    var s = { type: type, where: where, short: shortDay, ex: outline.rows.map(function (row) {
      return { id: row.id, sets: Array.from({ length: row.n }, function () { return {}; }) };
    }) };
    var f = forecast(s);
    return f.count ? "≈ " + durationLabel(f.exercise + f.rest) : "";
  }
  var liveEstimate = null;
  function refreshEta(s, recalc) {
    var button = $("#time-left");
    if (!s || !button) return;
    if (recalc || !liveEstimate || liveEstimate.sid !== s.id) {
      liveEstimate = forecast(s);
      liveEstimate.sid = s.id;
    }
    var eta = liveEstimate, wait = eta.count ? restRemaining(s) : 0;
    var t = eta.count ? eta.exercise + eta.rest + wait : 0;
    var str = t ? "Reste ≈ " + durationLabel(t) + " · " + finishTime(t) : s.ex.length ? "Séries terminées" : "Séance vide";
    if (button.textContent !== str) {
      button.textContent = str;
      button.setAttribute("aria-label", str + ". Voir le calcul de la durée");
    }
    var total = $(".sheet .eta-total"), clock = $("#eta-pause");
    if (total && clock) {
      total.textContent = "≈ " + durationLabel(t) + " · fin vers " + finishTime(t);
      clock.textContent = mmss(wait);
    }
  }
  function showEta() {
    var s = activeSession();
    if (!s) return;
    var f = forecast(s), wait = f.count ? restRemaining(s) : 0, sec = f.exercise + f.rest + wait;
    openSheet('<h2 class="sh-t">Temps restant</h2>' +
      (sec ? '<p class="eta-total">≈ ' + durationLabel(sec) + ' · fin vers ' + finishTime(sec) + '</p>' +
        '<ul class="plist"><li><span>Exécution de ' + plural(f.count, "série") + '</span><b>' + mmss(f.exercise) +
        '</b></li><li><span>Repos entre les séries</span><b>' + mmss(f.rest) + '</b></li><li><span>Repos en cours</span><b id="eta-pause">' + mmss(wait) + '</b></li></ul>' +
        '<p class="small">' + (f.history ? "Rythme médian de " + f.history + " séances terminées du même type, au même endroit et au même format." :
          "Estimation de départ, avec 40 s par série, 70 s si tu alternes les côtés et 30 s pour un échauffement ou une dégressive.") +
        ' Les temps de repos viennent des exercices. Le dernier repos est exclu. Seuls les échauffements saisis sont comptés.</p>' +
        '<p class="small">Le calcul se met à jour à chaque série et pendant le repos. Les pauses libres peuvent décaler la fin de la séance.</p>' :
        (s.ex.length ? '<p>Tu as validé toutes les séries.</p>' : '<p>Ajoute un exercice pour estimer la durée.</p>')) +
      '<button class="btn wide" data-act="close">Fermer</button>', "Détail du temps restant");
  }
