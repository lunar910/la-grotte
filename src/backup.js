  /* Copie v3. Les photos et identifiants sont dans des stockages distincts.
     Les sessions v2 sont aussi acceptées. L’import fusionne dans une copie,
     puis écrit en une fois avant de modifier l’écran ou le compte. */
  function backupSheet() {
    openSheet('<h2 class="sh-t">Sauvegarder</h2><p class="small">Séances, y compris celle en cours, planning, réglages, pas, poids, mensurations, notes et exercices perso.</p>' +
      '<label class="backup-opt"><input type="checkbox" id="includeFood" checked> Inclure mes repas, aliments et profil</label>' +
      '<p class="small">Copie en clair, sans les photos ni la clé Gemini. Garde-la dans un endroit privé.</p>' +
      '<div class="btns">' + (SOLO ? '<button class="btn solid" data-act="export-file">Télécharger le fichier</button>' : "") +
      '<button class="btn" data-act="export-copy">Copier le texte</button><button class="btn" data-act="close">Annuler</button></div>', "Sauvegarder");
  }
  function exportData(withFood) {
    var data = snapshot();
    if (!withFood) delete data.food;
    data.app = "la-grotte";
    data.v = 3;
    data.sessions = data.sessions.map(cleanSession);
    data.created = new Date().toISOString();
    return JSON.stringify(data);
  }
  function exportBackup(file) {
    var txt = exportData($("#includeFood").checked);
    if (!file) {
      if (NATIVE && txt.length > 300000) {
        openSheet('<h2 class="sh-t">Copie manuelle</h2><p class="small">Sauvegarde volumineuse. Sélectionne tout le texte pour le copier.</p><textarea class="ta" readonly>' + esc(txt) + '</textarea><button class="btn wide" data-act="close">Fermer</button>', "Copie manuelle");
      } else copyText(txt, "Copie prête. Garde-la en lieu sûr.");
      return;
    }
    var a = document.createElement("a");
    var url = URL.createObjectURL(new Blob([txt], { type: "application/json" }));
    a.href = url; a.download = "La-Grotte-" + ymd(new Date()) + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
    closeSheet();
  }
  function importSheet() {
    openSheet('<h2 class="sh-t">Importer une copie</h2><p class="small">Les séances déjà présentes et les journées de repas déjà remplies sont conservées. Une seule séance en cours peut être reprise.</p>' +
      (SOLO ? '<label class="btn filebtn">Choisir un fichier JSON<input class="sr" type="file" id="backupFile" accept=".json,application/json"></label>' : "") +
      '<label class="sr" for="impTa">Texte de la copie</label><textarea class="ta" id="impTa" placeholder="Colle ta sauvegarde ici" spellcheck="false"></textarea>' +
      '<label class="backup-opt"><input type="checkbox" id="restoreFood" checked> Ajouter les repas et aliments manquants</label>' +
      '<label class="backup-opt"><input type="checkbox" id="restoreSettings"> Remplacer mon planning, mes réglages et mon profil si disponibles</label>' +
      '<p class="small">Les rappels Android restent réglés sur cet appareil. Tes données de santé sont privées.' +
      (state.mode === "db" ? " Les ajouts seront aussi synchronisés avec ton compte Claude." : "") + '</p>' +
      '<div class="btns"><button class="btn solid" data-act="import-do">Importer</button><button class="btn" data-act="close">Annuler</button></div>', "Importer une copie");
  }
  function backupFile(ev) {
    if (ev.target.id !== "backupFile") return;
    var file = ev.target.files[0], ta = $("#impTa");
    if (!file || !ta) return;
    ta.value = "";
    if (file.size > 12000000) { toast("Fichier trop volumineux."); return; }
    var reader = new FileReader();
    reader.onload = function () { ta.value = reader.result; };
    reader.onerror = function () { toast("Lecture impossible."); };
    reader.readAsText(file);
  }
  function mergedRows(local, incoming, key, max) {
    var out = local.slice(), seen = Object.create(null);
    local.forEach(function (item) { seen[key(item)] = true; });
    incoming.forEach(function (item) {
      var k = key(item);
      if (!seen[k] && (!max || out.length < max)) { out.push(item); seen[k] = true; }
    });
    return out;
  }
  function importData() {
    var d, ta = $("#impTa");
    try { d = JSON.parse(ta.value); } catch (e) { d = null; }
    if (!d || d.app !== "la-grotte" || [1, 2, 3].indexOf(d.v) < 0 || !Array.isArray(d.sessions) ||
        !d.sessions.every(validSession)) {
      toast("Copie de La Grotte invalide ou incompatible."); return;
    }
    // L'import ajoute et trie les séances sans modifier celles qui existent.
    // Conserver leurs objets maintient la série du minuteur et les écritures différées.
    var next = JSON.parse(JSON.stringify(Object.assign(snapshot(), { sessions: [] })));
    next.sessions = state.sessions.slice();
    var added = [], hasActive = !!activeSession();
    var seen = Object.create(null), skipped = 0, meals = 0;
    state.sessions.forEach(function (s) { seen[s.id] = true; });
    d.sessions.map(cleanSession).forEach(function (s) {
      if (d.v < 3) s.done = true;
      if (seen[s.id] || (!s.done && hasActive)) { skipped++; return; }
      if (!s.done) hasActive = true;
      seen[s.id] = true; next.sessions.push(s); added.push(s);
    });
    next.sessions.sort(function (a, b) { return b.start - a.start; });
    var settings = $("#restoreSettings").checked;
    if (settings && d.settings && (isPlan(d.settings.plan) || previousPlan(d.settings.plan))) {
      next.settings = sanitizeSettings(d.settings);
      next.settings.remind = state.settings.remind;
    }
    next.body = sanitizeBody(mergedRows(next.body, sanitizeBody(d.body), function (e) { return e.d; }));
    next.measures = sanitizeMeasures(mergedRows(next.measures, sanitizeMeasures(d.measures), function (e) { return e.d + e.k; }, 600));
    next.custom = mergedRows(next.custom, sanitizeCustom(d.custom), function (e) { return e.id; }, 60);
    function fillMissing(dest, incoming, max) {
      var count = Object.keys(dest).length;
      Object.keys(incoming).sort().reverse().forEach(function (k) {
        if (count < max && !owns(dest, k)) { dest[k] = incoming[k]; count++; }
      });
    }
    fillMissing(next.notes, sanitizeNotes(d.notes), 80);
    fillMissing(next.steps, sanitizeSteps(d.steps), 400);
    if (d.food && typeof d.food === "object" && !Array.isArray(d.food)) {
      var f = sanitizeFood(d.food);
      if (settings && d.food.prof && typeof d.food.prof === "object") {
        next.food.prof = f.prof; next.food.adj = f.adj; next.food.adjAt = f.adjAt; next.food.adjWhy = f.adjWhy;
      }
      if ($("#restoreFood").checked) {
        var before = Object.keys(next.food.days).length;
        fillMissing(next.food.days, f.days, 120);
        meals = Object.keys(next.food.days).length - before;
        next.food.my = mergedRows(next.food.my, f.my, function (x) { return JSON.stringify(fdItem(x)); }, 300);
      }
    }
    if (!persist(next)) { toast("Import annulé. Stockage local indisponible."); return; }
    var previous = snapshot();
    Object.assign(state, next);
    applyCycle();
    added.forEach(function (s) { dbWrite("sessions/" + s.id, s); });
    var meta = { settings: next.settings, custom: { list: next.custom }, notes: { map: next.notes },
      body: { entries: next.body }, measures: { entries: next.measures }, steps: { days: next.steps }, food: next.food };
    Object.keys(meta).forEach(function (key) {
      if (JSON.stringify(previous[key]) !== JSON.stringify(next[key])) dbWrite("meta/" + key, meta[key]);
    });
    syncRemind(false); widgetSync();
    closeSheet(true); render();
    openSheet('<h2 class="sh-t">Import terminé</h2><p>' + plural(added.length, "séance") + " et " + plural(meals, "jour") + " de repas ajoutés.</p>" +
      (skipped ? '<p class="small">Séances déjà présentes ou en cours ignorées · ' + skipped + '</p>' : "") +
      '<p class="small">Les entrées locales ont priorité pour chaque date. Le journal alimentaire conserve au maximum 120 jours.</p><button class="btn solid wide" data-act="close">Fermer</button>', "Import terminé");
  }
