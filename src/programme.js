  /* Les séances Push et Pull utilisent les listes et volumes de la 2.14.
     Les deux fiches de machines ci-dessous sont accessibles à la demande. */
  EX.g_leg_press = { n: "Presse à cuisses", s: "Presse jambes", sets: 3, lo: 10, hi: 15, rest: 120, unit: "kg", mult: 1, gym: "machine", step: 5,
    pm: ["quadris"], sm: ["ischios"], mus: "Quadriceps · fessiers",
    cues: ["Règle le siège pour garder le dos et le bassin en appui.", "Descends en contrôle, pieds à plat, genoux dans l’axe des pieds.", "Pousse sans verrouiller brutalement les genoux. Note le poids affiché sur cette machine."] };
  EX.g_leg_curl = { n: "Leg curl assis", s: "Leg curl", sets: 2, lo: 10, hi: 15, rest: 90, unit: "kg", mult: 1, gym: "machine", step: 5,
    pm: ["ischios"], sm: [], mus: "Ischio-jambiers",
    cues: ["Aligne les genoux avec le pivot. Place le rouleau au-dessus des talons.", "Garde le bassin posé et ramène les talons vers toi.", "Accompagne le retour sans laisser retomber les poids."] };
  LIB_G.legs = ["g_leg_press", "g_leg_curl"];
  // Ancien essai local : garder ses entrées dans le carnet, sans les reprogrammer.
  var PREVIOUS_TYPES = { hautA: "Haut A", basA: "Bas A", hautB: "Haut B", basB: "Bas B" };
  Object.keys(PREVIOUS_TYPES).forEach(function (type) {
    TYPE_LAB[type] = PREVIOUS_TYPES[type];
    PLAN[type] = { name: PREVIOUS_TYPES[type].toUpperCase() };
  });
  function previousType(t) { return typeof t === "string" && owns(PREVIOUS_TYPES, t); }
  function previousPlan(p) {
    return Array.isArray(p) && p.length === 7 && p.some(previousType) &&
      p.every(function (t) { return previousType(t) || isTrain(t) || t === "rest"; });
  }

  function owns(map, key) { return Object.prototype.hasOwnProperty.call(map, key); }
  // Le bloc d'origine reste le point de départ tant que l’utilisateur ne relance rien.
  var FIRST_START = START;
  function applyCycle() {
    START = state.settings.cycleStart ? parseYmd(state.settings.cycleStart) : FIRST_START;
    TECH_END = addDays(START, 14);
    BULK_END = addDays(START, TOTAL_WEEKS * 7);
  }
  function restartCycle(confirmed) {
    if (activeSession()) { toast("Termine la séance avant de changer de cycle."); return; }
    var start = monday(new Date());
    if (!confirmed) {
      openSheet('<h2 class="sh-t">Nouveau cycle</h2><p>Départ le ' + fmtDate(start) + ', pour 10 semaines dont 2 de technique.</p>' +
        '<p class="small">Tu gardes ton planning, tes séances, tes charges et ton objectif alimentaire. Seul le calendrier du cycle change.</p>' +
        '<div class="btns"><button class="btn solid" data-act="cycle-confirm">Démarrer le cycle</button><button class="btn" data-act="close">Annuler</button></div>', "Nouveau cycle");
      return;
    }
    state.settings.cycleStart = ymd(start);
    applyCycle(); saveSettings(); closeSheet(true); go("seance", true); window.scrollTo(0, 0);
  }
  function isTrain(t) { return t === "push" || t === "pull" || t === "legs"; }
  function isPlan(p) {
    return Array.isArray(p) && p.length === 7 && p.every(function (t) { return t === "rest" || isTrain(t); });
  }
  function planName(p) {
    return p.some(isTrain) && p.indexOf("legs") < 0 ? "Push / Pull" : "Sur mesure";
  }
  function planSummary(p) {
    return ["push", "pull", "legs", "rest"].map(function (type) {
      var n = p.filter(function (t) { return t === type; }).length;
      return !n ? "" : type === "rest" ? plural(n, "jour") + " de repos" : n + " " + TYPE_LAB[type];
    }).filter(Boolean).join(" · ");
  }
  function exList(type, where) {
    if (type === "legs") {
      var last = doneSessions().find(function (s) { return s.type === "legs" && !s.short && s.ex.length; });
      if (last) return last.ex.map(function (e) { return e.id; });
    }
    if (where === "salle" && PLAN_G[type]) return PLAN_G[type].slice();
    return PLAN[type].ex.map(function (id) { return EX[id].ez && !state.settings.hasEZ ? EX[id].alt : id; });
  }

  function normalSets(e) { return e.sets.filter(function (x) { return x.t !== "w" && x.t !== "d"; }); }
  function targetCount(id, type, where, shortDay) {
    var n = getEx(id).sets;
    // Le nombre de lignes d'une séance normale mémorise les ajouts/retraits volontaires,
    // même si toutes les lignes n'ont pas été cochées. Chaque variante garde son volume.
    var last = state.sessions.find(function (s) {
      return s.done && !s.short && s.type === type && atGym(s) === (where === "salle") &&
        s.ex.some(function (e) { return e.id === id && normalSets(e).length; });
    });
    if (last) n = Math.min(10, normalSets(last.ex.find(function (e) { return e.id === id; })).length);
    return shortDay ? Math.ceil(n / 2) : n;
  }
  function sessionOutline(type, where, shortDay) {
    var ids = exList(type, where), total = 0;
    var rows = ids.map(function (id) {
      var n = targetCount(id, type, where, shortDay);
      total += n;
      return { id: id, n: n };
    });
    return { rows: rows, sets: total };
  }
  function weeklyOutline(plan, where) {
    var total = 0, direct = {};
    plan.filter(isTrain).forEach(function (t) {
      var o = sessionOutline(t, where);
      total += o.sets;
      o.rows.forEach(function (row) {
        getEx(row.id).pm.forEach(function (m) { direct[m] = (direct[m] || 0) + row.n; });
      });
    });
    return { sets: total, direct: direct };
  }

  // Les séries dégressives et les séances courtes restent dans les statistiques.
  // Une séance courte ou du matériel différent ne décide pas d'une hausse de charge.
  function recentWork(id, s) {
    var prev = [];
    for (var k = 0; k < state.sessions.length && prev.length < 3; k++) {
      var old = state.sessions[k];
      if (!old.done || old.short || previousType(old.type) || old.id === s.id || atGym(old) !== atGym(s)) continue;
      var e = old.ex.find(function (item) { return item.id === id && normalSets(item).length; });
      if (!e) continue;
      var planned = normalSets(e), valid = okSets(e).filter(function (x) { return !x.t; });
      if (valid.length) prev.push({ s: old, e: e, valid: valid, complete: valid.length === planned.length });
    }
    return prev;
  }
  function advise(id, sid, context) {
    var s = findSession(sid) || { type: context.type, where: context.where, start: Date.now() };
    var X = getEx(id), hist = recentWork(id, s), lp = hist[0] || null;
    function tip(kg, kind, msg) { return { kg: kg, kind: kind, msg: msg, last: lp }; }
    if (!lp) return tip(null, "new", X.bw ? "Arrête-toi avant de perdre la forme." : "Choisis une charge que tu contrôles sur toute la série.");
    var norm = lp.valid, w = norm[0].kg;
    if (X.bw) return tip(null, "same", "Dernier total de travail · " + norm.reduce(function (a, x) { return a + x.reps; }, 0) + " reps. Garde de la marge.");
    if (!w || !norm.every(function (x) { return x.kg === w; })) return tip(null, "same", "Vérifie la colonne Avant et choisis ta charge de travail.");
    var cap = atGym(s) ? null : capKg(X);
    if (cap && w > cap) return tip(null, "cap", "Ta dernière charge dépasse ton maximum actuel. Vérifie ton matériel.");
    if (s.short) return tip(w, "same", "Format court. Garde de la marge, sans chercher de record.");
    if (!lp.complete) return tip(w, "same", "Dernière séance incomplète. Termine tes séries à cette charge avant de monter.");
    var tech = new Date(s.start) < TECH_END, minRir = tech ? 2 : 1;
    if (norm.some(function (x) { return x.rir != null && x.rir < minRir; }))
      return tip(w, "same", "Peu de marge la dernière fois. Garde la charge ou allège pour soigner tes reps.");
    var expected = targetCount(id, s.type, s.where, false);
    if (norm.length >= Math.max(expected, Math.min(2, X.sets)) && norm.every(function (x) { return x.reps >= X.hi; })) {
      if (tech) return tip(w, "same", "Priorité à la technique. Garde 2 à 3 reps en réserve.");
      if (state.settings.rir && norm[norm.length - 1].rir == null)
        return tip(w, "same", "Reps atteintes. Note ta marge sur la dernière série avant de monter.");
      var inc = X.step || state.settings.inc;
      var ceiling = Math.min(cap || 400, w + inc, 400), next = ceiling;
      if (!atGym(s) && (X.cap || X.ez)) {
        var list = plateInfo(id).list.filter(function (p) { return p.w > w && p.w <= ceiling + 0.0001; });
        if (!list.length) return tip(w, "cap", "Pas de palier compatible. Vérifie les disques et le maximum dans Règles.");
        next = list[0].w;
      }
      // Garde-fou du préremplissage. L'utilisateur garde le choix de la charge.
      if (next > w * 1.10 + 0.0001)
        return tip(w, "same", "Le prochain palier est important. Garde la charge ou choisis un plus petit incrément.");
      if (next > w) return tip(next, "up", "Toutes les séries sont passées. Essaie " + fmtKg(next) + " kg si tu gardes une bonne technique.");
    }
    if (hist.length === 3 && !tech && hist.every(function (h) {
      return h.complete && h.valid.length === norm.length && h.valid.every(function (x) { return x.kg === w; });
    })) {
      var reps = hist.map(function (h) { return h.valid.reduce(function (a, x) { return a + x.reps; }, 0); });
      if (reps[0] <= reps[1] && reps[1] <= reps[2]) return tip(w, "stall", "Trois séances sans gain de reps. Vérifie repos et technique avant d’ajuster.");
    }
    return tip(w, "same", "Même charge. Ajoute une rep si tu gardes de la marge.");
  }
  function makeEntry(id, sid) {
    var s = findSession(sid), X = getEx(id), a = advise(id, sid), sets = [];
    var n = targetCount(id, s.type, s.where, s.short);
    for (var k = 0; k < n; k++) sets.push({ kg: X.bw ? null : a.kg, reps: null, ok: false });
    var o = { id: id, sets: sets };
    if (X.custom) o.n = X.n;
    return o;
  }

  // Une séance ne couvre qu'un créneau du même type. D'abord le bon jour,
  // puis le premier créneau disponible. Les autres restent dans le journal.
  function weekCoverage(ws) {
    var days = [], slots = [], extra = [], past = weekSessions(ws);
    for (var k = 0; k < 7; k++) {
      var d = addDays(ws, k), t = planType(d);
      if (!isTrain(t)) continue;
      var slot = { type: t, date: ymd(d), session: null };
      days[k] = slot;
      slots.push(slot);
    }
    past.filter(function (s) {
      var exact = slots.find(function (x) { return !x.session && x.date === s.date && x.type === s.type; });
      if (exact) exact.session = s;
      return !exact;
    }).forEach(function (s) {
      var available = slots.find(function (x) { return !x.session && x.type === s.type; });
      if (available) available.session = s;
      else extra.push(s);
    });
    var missing = slots.filter(function (x) { return !x.session; });
    return { days: days, slots: slots, past: past, extra: extra, missing: missing,
      completed: slots.length - missing.length, full: slots.length > 0 && !missing.length };
  }
  function weekNote(coverage, today, canOpen) {
    if (!coverage.past.length && !state.sessions.some(function (s) { return s.done; })) return "";
    var missed = coverage.missing.filter(function (slot) { return slot.date < ymd(today); });
    var extra = coverage.extra.length, lines = [];
    if (!extra && !missed.length) return "";
    if (extra) lines.push(plural(extra, "séance") + " en plus");
    ["push", "pull", "legs"].forEach(function (type) {
      var n = missed.filter(function (slot) { return slot.type === type; }).length;
      if (!n) return;
      var name = n + " " + TYPE_LAB[type] + " en attente";
      lines.push(canOpen ? '<button data-act="preview" data-type="' + type + '" class="' + type +
        '" aria-label="Voir la séance · ' + name + '">' + name + ' ↗</button>' : name);
    });
    return '<div class="week-note">' + lines.map(function (s) { return "<span>" + s + "</span>"; }).join("") + "</div>";
  }
