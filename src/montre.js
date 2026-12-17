  /* Galaxy Watch via les notifications du téléphone. La page web reste une simulation. */
  var CAN_REST = NATIVE && typeof window.GrotteAndroid.restSet === "function";
  var CAN_RELAY = CAN_REST && typeof window.GrotteAndroid.restInfo === "function";
  var ALERT_KEY = LS_KEY + ".alerte", alertLink = null, lastPhonePoll = 0, previewEnd = 0;
  var nextSetDirty = false;

  function restToken() { return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12); }
  function bindAlert(link) {
    alertLink = link;
    try {
      if (link) journalStore().setItem(ALERT_KEY, JSON.stringify(link));
      else journalStore().removeItem(ALERT_KEY);
    } catch (e) {}
  }
  function cancelNativeRest() {
    if (!CAN_REST) return;
    if (alertLink || state.timer) native("restSet", JSON.stringify({ at: 0 }));
    bindAlert(null);
  }
  function nextSetText(s, t) {
    if (!s || !s.ex.length) return "Développé couché · Série 2/4 · 8-12 reps";
    var from = t ? s.ex.findIndex(function (e) { return e.id === t.id; }) : exercisePosition(s);
    if (from < 0) from = 0;
    for (var k = 0; k < s.ex.length; k++) {
      var e = s.ex[(from + k) % s.ex.length], X = getEx(e.id, e), j = e.sets.findIndex(function (x) { return !x.ok; });
      if (j < 0) continue;
      var x = e.sets[j], kind = x.t === "w" ? "Échauffement" : x.t === "d" ? "Dégressive" : "Série";
      return X.s + " · " + kind + " " + (j + 1) + "/" + e.sets.length +
        (!x.t && X.hi > 0 ? " · " + repRange(X) + " reps" + (X.per ? " " + X.per : "") : "") +
        (x.kg && !X.bw ? " · " + fmtKg(x.kg) + " kg" + (X.mult === 2 ? " / haltère" : "") : "");
    }
    return "Séries terminées";
  }
  function restSync() {
    if (!CAN_REST) return;
    var t = state.timer;
    if (!state.settings.restNotif) { if (alertLink) cancelNativeRest(); return; }
    if (!t || t.go || t.end <= Date.now()) return;
    var same = alertLink && alertLink.at === t.end && alertLink.token === t.token;
    if (same && !nextSetDirty) return;
    var next = nextSetText(activeSession(), t);
    nextSetDirty = false;
    if (same && alertLink.next === next) return;
    if (native("restSet", JSON.stringify({ at: t.end, token: t.token, label: t.label, next: next }))) {
      bindAlert({ token: t.token, at: t.end, sid: t.sid, id: t.id, j: t.j, kind: t.x.t || "", next: next });
    }
  }
  function phoneInfo() {
    try { return CAN_RELAY ? JSON.parse(window.GrotteAndroid.restInfo()) : null; } catch (e) { return null; }
  }
  function syncFromPhone(force) {
    var now = Date.now(), panel = $("#watch-status"), link = alertLink;
    if ((!force && (document.hidden || now - lastPhonePoll < 750)) || (!panel && !link)) return;
    lastPhonePoll = now;
    if (panel && !CAN_RELAY) { updateWatchPreview(); return; }
    if (!CAN_RELAY || (!panel && link.at > now && !force)) return;
    var info = phoneInfo(), live = info && info.live;
    if (panel) watchStatus(info && info.test);
    if (!link || !state.settings.restNotif) return;
    var s = activeSession(), e = s && s.ex.find(function (entry) { return entry.id === link.id; });
    var x = e && e.sets[link.j], t = state.timer;
    if (!s || link.sid !== s.id || !x || !x.ok || (x.t || "") !== link.kind || (t && t.token !== link.token)) {
      cancelNativeRest(); return;
    }
    if (live && live.token === link.token && live.extended && live.status === "scheduled" &&
        live.at > link.at && live.at > now && live.at <= now + 30000) {
      // Même séance et même série. Ne jamais valider de répétition depuis la notification.
      link.at = live.at;
      bindAlert(link);
      state.timer = { token: link.token, sid: s.id, id: e.id, x: x, j: link.j, end: live.at, total: 30,
        label: getEx(e.id, e).s, go: false, ask: false, extended: true };
      rememberRest(); renderTimer();
    } else if (now > link.at + 125000 && !t) bindAlert(null);
  }
  function restoreAlert() {
    if (!CAN_RELAY) return;
    var old;
    try { old = JSON.parse(journalStore().getItem(ALERT_KEY)); } catch (e) {}
    if (!old || !old.token || !num(old.at)) return;
    alertLink = old;
    syncFromPhone(true);
    // Après redémarrage, reprogrammer un repos encore actif, sans décaler son échéance.
    if (state.timer && !state.timer.go) alertLink = null;
  }
  function notifDiag() {
    if (!CAN_RELAY || typeof window.GrotteAndroid.notifInfo !== "function") return "";
    var o;
    try { o = JSON.parse(window.GrotteAndroid.notifInfo()); } catch (e) { return ""; }
    if (!o) return "";
    var bad = [], blocked = o.perm === false || o.on === false;
    if (blocked) bad.push("Les notifications sont bloquées sur le téléphone.");
    else if (o.ch === 0) bad.push("Le canal « Fin du repos » est désactivé.");
    else if (o.ch === 1 || o.ch === 2) bad.push("Le canal « Fin du repos » est en silencieux.");
    else if (o.vibrate === false) bad.push("La vibration du canal « Fin du repos » est désactivée.");
    if (o.dnd) bad.push("Le mode Ne pas déranger peut couper les vibrations.");
    if (o.exact === false) bad.push("Android peut retarder l’alerte, surtout quand l’écran est éteint.");
    return (bad.length ? '<ul class="diag">' + bad.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" :
      '<p class="diag ok">Notifications autorisées sur le téléphone.</p>') +
      (blocked || o.ch >= 0 && o.ch < 3 || o.vibrate === false ? '<button class="btn wide" data-act="notif-open">Réglages Android</button>' : "");
  }
  function watchStatus(p) {
    var box = $("#watch-status"), btn = $("#watch-test");
    if (!box || !btn) return;
    var wait = p && p.status === "scheduled", left = wait ? Math.ceil((p.at - Date.now()) / 1000) : 0;
    var msg = "Le test est indépendant du repos en cours.";
    if (wait && left < -90) { wait = false; msg = "Test expiré. Tu peux réessayer."; }
    else if (wait) msg = left > 0 ? "Test dans " + left + " s. Verrouille le téléphone." : "En attente d’Android…";
    else if (p && p.status === "posted") msg = "Test envoyé au téléphone à " + hhmm(p.posted) + ". " +
      (Date.now() - p.posted <= 30000 ? "Touche « Bien reçu » sur la montre si l’action apparaît." : "Aucune confirmation reçue.");
    else if (p && p.status === "ack") msg = "« Bien reçu » confirmé à " + hhmm(p.ack) + ". L’appareil utilisé est inconnu.";
    else if (p && p.status === "blocked") msg = "Envoi bloqué. Vérifie les réglages Android.";
    else if (p && p.status === "expired") msg = "Test expiré. Tu peux réessayer.";
    else if (p && p.status === "error") msg = "Échec du test. Vérifie les réglages Android.";
    if (box.textContent !== msg) box.textContent = msg;
    btn.setAttribute("data-act", wait ? "watch-cancel" : "rest-test");
    var label = wait ? "Annuler le test" : "Tester dans 15 s";
    if (btn.textContent !== label) btn.textContent = label;
  }
  function restTest(cancel) {
    if (!CAN_RELAY) return;
    var req = { at: cancel ? 0 : Date.now() + 15000, token: restToken(), test: true, ask: !cancel };
    native("restSet", JSON.stringify(req));
    watchStatus(cancel ? null : { status: "scheduled", at: req.at });
  }
  function updateWatchPreview() {
    var box = $("#watch-status"), button = $("#watch-sim");
    if (!box || !button) return;
    var left = Math.max(0, Math.ceil((previewEnd - Date.now()) / 1000));
    var msg = left ? "Repos simulé · " + mmss(left) : "Repos fini";
    if (box.textContent !== msg) box.textContent = msg;
    button.textContent = left ? "Réinitialiser" : "+30 s";
  }
  function openWatch() {
    var demo = !CAN_RELAY, next = nextSetText(activeSession(), state.timer);
    previewEnd = 0;
    openSheet('<h2 class="sh-t">Galaxy Watch</h2>' +
      (demo ? '<p class="small">Simulation locale. Seule l’appli Android envoie les notifications. Ce test laisse ton vrai repos intact.</p>' : "") +
      '<div class="watch-card"><small>' + (demo ? "Aperçu de la notification" : "Prochaine alerte · aperçu") + '</small><strong' +
      (demo ? ' id="watch-status"' : "") + '>Repos fini</strong><span>' + esc(next) + '</span>' +
      (demo ? '<button id="watch-sim" data-act="watch-sim">+30 s</button>' : '<b>+30 s</b>') + '</div>' +
      (!demo ? '<p class="small">À la fin du repos, touche <b>+30 s</b> sur la notification du téléphone ou de la montre si elle propose l’action. Le chrono se recale à la réouverture.</p>' +
        (!state.settings.restNotif ? '<p class="small">Les alertes de repos sont désactivées dans Règles. Le test reste disponible.</p>' : "") +
        '<div id="watch-diag">' + notifDiag() + '</div><p id="watch-status" class="small" role="status"></p>' +
        '<button class="btn solid wide" id="watch-test" data-act="rest-test">Tester dans 15 s</button>' : "") +
      '<p class="st">Recevoir les alertes au poignet</p><ol class="cues">' +
      '<li><span>Dans <b>Galaxy Wearable</b>, ouvre les paramètres de la montre, puis <b>Notifications</b>.</span></li>' +
      '<li><span>Dans les notifications des applications, autorise <b>La Grotte</b> ou <b>La Grotte Essai</b>, selon ta version.</span></li>' +
      '<li><span>Si le réglage existe, autorise aussi les alertes quand tu utilises le téléphone.</span></li></ol>' +
      '<p class="small">Le téléphone relaie les notifications. L’app ne détecte pas si la montre les a affichées. Les actions dépendent du modèle et des réglages.</p>' +
      (!demo && typeof window.GrotteAndroid.openApp === "function" ? '<button class="btn wide" data-act="open-gw">Ouvrir Galaxy Wearable</button>' : "") +
      '<button class="btn wide" data-act="close">Fermer</button>', "Galaxy Watch");
    syncFromPhone(true);
  }
  window.__restResume = function () {
    syncFromPhone(true);
    var diag = $("#watch-diag");
    if (diag) diag.innerHTML = notifDiag();
  };
  window.__notifPerm = function (ok) {
    toast(ok ? "Notifications autorisées." : "Notifications refusées. Vérifie les réglages Android.");
    window.__restResume();
  };
