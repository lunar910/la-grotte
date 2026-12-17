(function () {
  "use strict";

  /* ================= Programme ================= */
  /* Tout ce qui se règle est dans ce bloc : les dates, les exercices (EX) et les séances (PLAN).
     Dates : new Date(année, mois, jour), et les mois commencent à 0 (0 = janvier, 10 = novembre, 11 = décembre).
     START doit être un lundi. Chaque « fin » est le lendemain du dernier jour. Le reste de l'appli suit ces dates. */
  var DAY = 86400000;
  var START = new Date(2026, 10, 23);       // début du programme : lundi 23 nov. 2026 (décalé d'une semaine le 16 nov., à la demande de Killian)
  var TECH_END = new Date(2026, 11, 7);     // phase technique jusqu'au 6 déc. inclus (2 semaines)
  var FETES_START = new Date(2026, 11, 21); // fêtes : à partir du lun. 21 déc.
  var FETES_END = new Date(2027, 0, 4);     // fêtes : jusqu'au dim. 3 janv. inclus
  var BULK_END = new Date(2027, 1, 1);      // fin du premier bloc, sans changement automatique d’objectif
  var TOTAL_WEEKS = Math.ceil(daysBetween(monday(START), BULK_END) / 7); // 10 semaines, du 23 nov. au 31 janv.

  var MUS = [["pecs", "Pecs"], ["dos", "Dos"], ["epaules", "Épaules"], ["biceps", "Biceps"], ["triceps", "Triceps"], ["quadris", "Quadris"], ["ischios", "Ischios · fessiers"], ["mollets", "Mollets"], ["abdos", "Abdos"]];
  var MUS_NAME = {};
  MUS.forEach(function (m) { MUS_NAME[m[0]] = m[1]; });
  var MEAS = [["bras", "Bras"], ["poitrine", "Poitrine"], ["epaules", "Épaules"], ["taille", "Taille"], ["cuisse", "Cuisse"], ["mollet", "Mollet"]];
  var MEAS_NAME = {};
  MEAS.forEach(function (m) { MEAS_NAME[m[0]] = m[1]; });
  var PLATE_SIZES = [10, 5, 2.5, 2, 1.25, 1, 0.5];
  var PLAN_DEFAULT = ["push", "pull", "rest", "push", "pull", "rest", "rest"]; // lundi → dimanche
  var TYPE_LAB = { push: "Push", pull: "Pull", legs: "Jambes", rest: "Repos" };
  var JOURS_2 = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
  var JOURS_FULL = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  var JOURS_L = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var MOIS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  /* Exercices. n : nom, s : nom court, sets : séries, lo-hi : fourchette de reps, rest : repos en secondes,
     mult : 2 si on tient 2 haltères, cap : exo limité par la charge max des haltères (réglage de l'appli, 30 kg au départ), ez : demande la barre EZ,
     alt : exo de remplacement sans barre EZ, pm / sm : muscles principaux / secondaires, cues : consignes.
     Le nom à gauche (db_bench…) est aussi celui de l'animation dans scenes.js ; sans animation, l'appli met une case « Exo perso ». */
  var EX = {
    db_bench: { n: "Développé couché haltères", s: "Couché", sets: 4, lo: 8, hi: 12, rest: 120, unit: "kg / haltère", mult: 2, cap: true, pm: ["pecs"], sm: ["triceps", "epaules"],
      mus: "Pecs · triceps · avant d'épaule",
      cues: ["Omoplates serrées, pieds bien à plat au sol.", "Descends les haltères au niveau des pecs, coudes à 45° du corps.", "Pousse vers le haut sans claquer les haltères."] },
    db_incline: { n: "Développé incliné haltères", s: "Incliné", sets: 3, lo: 8, hi: 12, rest: 120, unit: "kg / haltère", mult: 2, cap: true, pm: ["pecs"], sm: ["epaules", "triceps"],
      mus: "Haut des pecs · avant d'épaule",
      cues: ["Banc à 30° environ, pas plus.", "Descends les haltères vers le haut des pecs.", "Pousse droit au-dessus des épaules."] },
    db_ohp: { n: "Développé militaire assis", s: "Militaire", sets: 3, lo: 8, hi: 12, rest: 120, unit: "kg / haltère", mult: 2, cap: true, pm: ["epaules"], sm: ["triceps"],
      mus: "Épaules · triceps",
      cues: ["Dossier droit, dos collé, abdos serrés.", "En bas, haltères à hauteur des oreilles.", "Pousse au-dessus de la tête sans cambrer."] },
    lat_raise: { n: "Élévations latérales", s: "Latérales", sets: 4, lo: 12, hi: 20, rest: 90, unit: "kg / haltère", mult: 2, cap: true, pm: ["epaules"], sm: [],
      mus: "Côté des épaules",
      cues: ["Coudes légèrement fléchis.", "Monte sur les côtés jusqu'à l'horizontale, pas plus haut.", "Zéro élan, descente lente."] },
    skull_ez: { n: "Barre au front (EZ)", s: "Barre front", sets: 3, lo: 10, hi: 12, rest: 90, unit: "kg barre", mult: 1, ez: true, alt: "ext_nuque", noFail: true, pm: ["triceps"], sm: [],
      mus: "Triceps",
      cues: ["Coudes fixes, pointés vers le plafond.", "Descends la barre vers le front ou juste derrière la tête.", "Garde toujours 1 rep en réserve : pas d'échec sur cet exo."] },
    ext_nuque: { n: "Extension nuque, 1 haltère", s: "Ext. nuque", sets: 3, lo: 10, hi: 12, rest: 90, unit: "kg", mult: 1, cap: true, pm: ["triceps"], sm: [],
      mus: "Triceps",
      cues: ["Assis, dos droit, haltère tenu à deux mains.", "Descends derrière la tête, coudes vers le haut.", "Remonte bras tendus sans écarter les coudes."] },
    pushup: { n: "Pompes", s: "Pompes", sets: 2, lo: 0, hi: 0, rest: 90, unit: "", mult: 1, bw: true, pm: ["pecs"], sm: ["triceps", "epaules"],
      mus: "Pecs · triceps",
      cues: ["Corps gainé, droit comme une planche.", "Mains un peu plus larges que les épaules, poitrine près du sol.", "Arrête-toi avant que le bassin s’affaisse. Garde une à deux reps possibles."] },
    db_row: { n: "Rowing 1 bras appui banc", s: "Rowing 1 bras", sets: 4, lo: 8, hi: 12, rest: 120, unit: "kg / haltère", mult: 2, cap: true, per: "par bras", pm: ["dos"], sm: ["biceps"],
      mus: "Dorsaux · haut du dos · biceps",
      cues: ["Genou et main sur le banc, dos plat.", "Coude collé au corps, tire vers la hanche : ça vise les dorsaux.", "Descends lentement, bras tendu en bas."] },
    ez_row: { n: "Rowing barre EZ paumes vers le haut", s: "Rowing EZ", sets: 3, lo: 8, hi: 12, rest: 120, unit: "kg barre", mult: 1, ez: true, alt: "bo_row", pm: ["dos"], sm: ["biceps"],
      mus: "Dorsaux · haut du dos · biceps",
      cues: ["Buste penché vers l'avant, dos plat, genoux un peu fléchis.", "Paumes vers le haut, tire la barre vers le nombril.", "Serre le dos 1 seconde en haut."] },
    // v2.10 : Killian n'arrive pas à faire le rowing ventre sur banc incliné → remplacé (sans barre EZ) par le rowing 2 haltères buste penché, mêmes muscles. Il reste dans la liste des exos.
    bo_row: { n: "Rowing 2 haltères buste penché", s: "Rowing penché", sets: 3, lo: 8, hi: 12, rest: 120, unit: "kg / haltère", mult: 2, cap: true, altOf: "ez_row", pm: ["dos"], sm: ["biceps"],
      mus: "Dorsaux · milieu du dos · biceps",
      cues: ["Debout, genoux un peu fléchis, buste penché vers l'avant, dos plat.", "Tire les deux haltères vers le nombril, coudes près du corps.", "Serre les omoplates 1 seconde, descends lentement sans arrondir le dos."] },
    chest_row: { n: "Rowing 2 haltères ventre sur banc", s: "Rowing banc", sets: 3, lo: 8, hi: 12, rest: 120, unit: "kg / haltère", mult: 2, cap: true, pm: ["dos"], sm: ["biceps"],
      mus: "Haut du dos · dorsaux",
      cues: ["Banc incliné à 30°, ventre collé au dossier.", "Tire les coudes vers l'arrière, près du corps.", "Serre 1 seconde en haut, descends lentement."] },
    pullover: { n: "Pull-over haltère", s: "Pull-over", sets: 3, lo: 10, hi: 15, rest: 120, unit: "kg", mult: 1, cap: true, pm: ["dos"], sm: ["pecs"],
      mus: "Dorsaux · pecs",
      cues: ["Allongé, haltère tenu à deux mains, bras presque tendus.", "Descends derrière la tête jusqu'à sentir l'étirement.", "Ramène au-dessus de la poitrine, bassin bas."] },
    rear_fly: { n: "Oiseau", s: "Oiseau", sets: 3, lo: 12, hi: 20, rest: 90, unit: "kg / haltère", mult: 2, cap: true, pm: ["epaules"], sm: ["dos"],
      mus: "Arrière des épaules · haut du dos",
      cues: ["Buste penché vers l'avant, dos plat.", "Bras légèrement fléchis, ouvre sur les côtés.", "Léger et contrôlé : l'arrière des épaules bosse, pas l'élan."] },
    ez_curl: { n: "Curl barre EZ", s: "Curl EZ", sets: 3, lo: 8, hi: 12, rest: 90, unit: "kg barre", mult: 1, ez: true, alt: "db_curl", pm: ["biceps"], sm: [],
      mus: "Biceps",
      cues: ["Coudes collés au corps, ils ne bougent pas.", "Monte sans balancer le buste.", "Descends en contrôlant jusqu'aux bras presque tendus."] },
    db_curl: { n: "Curl haltères", s: "Curl", sets: 3, lo: 8, hi: 12, rest: 90, unit: "kg / haltère", mult: 2, cap: true, altOf: "ez_curl", pm: ["biceps"], sm: [],
      mus: "Biceps",
      cues: ["Paumes vers le haut, coudes collés au corps.", "Monte sans balancer le buste.", "Descente lente, bras presque tendus en bas."] },
    hammer: { n: "Curl marteau", s: "Marteau", sets: 3, lo: 10, hi: 15, rest: 90, unit: "kg / haltère", mult: 2, cap: true, pm: ["biceps"], sm: [],
      mus: "Biceps · avant-bras",
      cues: ["Pouces vers le haut, paumes face à face.", "Coudes collés au corps.", "Pas d'élan, descente lente."] },
    goblet: { n: "Squat goblet", s: "Squat goblet", sets: 3, lo: 10, hi: 15, rest: 120, unit: "kg", mult: 1, cap: true, pm: ["quadris"], sm: ["ischios"],
      mus: "Quadriceps · fessiers",
      cues: ["Haltère tenu à deux mains contre la poitrine.", "Descends les fesses en arrière, dos droit, talons au sol.", "Remonte en poussant dans les talons."] },
    bulgare: { n: "Fente bulgare", s: "Fente bulgare", sets: 3, lo: 8, hi: 12, rest: 120, unit: "kg / haltère", mult: 2, cap: true, per: "par jambe", pm: ["quadris"], sm: ["ischios"],
      mus: "Quadriceps · fessiers",
      cues: ["Pied arrière posé sur le banc, haltères le long du corps.", "Descends droit, genou avant au-dessus du pied.", "Pousse sur la jambe avant pour remonter."] },
    rdl: { n: "Soulevé de terre roumain haltères", s: "SDT roumain", sets: 3, lo: 8, hi: 12, rest: 120, unit: "kg / haltère", mult: 2, cap: true, pm: ["ischios"], sm: [],
      mus: "Ischios · fessiers · bas du dos",
      cues: ["Jambes presque tendues, dos plat.", "Recule les fesses, les haltères glissent le long des jambes.", "Stop quand ça tire derrière les cuisses, puis remonte en serrant les fesses."] },
    hip_thrust: { n: "Hip thrust sur banc", s: "Hip thrust", sets: 3, lo: 10, hi: 15, rest: 90, unit: "kg", mult: 1, cap: true, pm: ["ischios"], sm: ["quadris"],
      mus: "Fessiers · ischios",
      cues: ["Haut du dos sur le banc, haltère posé sur les hanches.", "Monte le bassin jusqu'à aligner épaules, hanches et genoux.", "Serre les fesses 1 seconde en haut, descends lentement."] },
    calf: { n: "Mollets debout", s: "Mollets", sets: 4, lo: 12, hi: 20, rest: 90, unit: "kg / haltère", mult: 2, cap: true, pm: ["mollets"], sm: [],
      mus: "Mollets",
      cues: ["Debout, haltères le long du corps.", "Monte sur la pointe des pieds le plus haut possible.", "Pause 1 seconde en haut, descente lente."] },
    /* À la salle (v2.9) : machines et poulie. gym : « machine » ou « poulie » (pas de disques ni de charge max des haltères),
       step : cran de la machine pour monter (5 kg, valeur courante ; la charge proposée se corrige à la main). Pas d'animation : une case « Machine » ou « Poulie ». */
    g_chest_press: { n: "Presse à pecs (machine)", s: "Presse pecs", sets: 3, lo: 8, hi: 12, rest: 120, unit: "kg", mult: 1, gym: "machine", step: 5, pm: ["pecs"], sm: ["triceps", "epaules"],
      mus: "Pecs · triceps · avant d'épaule",
      cues: ["Règle le siège : poignées à hauteur du milieu des pecs.", "Dos et omoplates collés au dossier.", "Pousse sans claquer en fin de mouvement, reviens lentement jusqu'à l'étirement."] },
    g_cable_lat: { n: "Élévation latérale à la poulie", s: "Latérale poulie", sets: 3, lo: 12, hi: 20, rest: 90, unit: "kg", mult: 1, gym: "poulie", step: 2.5, per: "par bras", pm: ["epaules"], sm: [],
      mus: "Côté des épaules",
      cues: ["Poulie en bas, poignée dans la main du côté opposé à la machine.", "Monte le bras sur le côté jusqu'à l'horizontale, coude un peu fléchi.", "Descente lente : la poulie garde la tension jusqu'en bas."] },
    g_ovh_ext: { n: "Extension triceps à la poulie, au-dessus de la tête", s: "Ext. poulie", sets: 3, lo: 10, hi: 12, rest: 90, unit: "kg", mult: 1, gym: "poulie", step: 2.5, pm: ["triceps"], sm: [],
      mus: "Triceps",
      cues: ["Dos à la poulie, corde tenue derrière la tête, buste un peu penché.", "Coudes fixes près de la tête.", "Tends les bras vers l'avant et le haut, reviens jusqu'à bien sentir l'étirement."] },
    g_cable_fly: { n: "Écarté à la poulie", s: "Écarté poulie", sets: 2, lo: 12, hi: 15, rest: 90, unit: "kg", mult: 1, gym: "poulie", step: 2.5, pm: ["pecs"], sm: ["epaules"],
      mus: "Pecs",
      cues: ["Deux poulies : un bras de chaque côté. Une seule : un bras à la fois.", "Bras presque tendus, ramène les mains devant la poitrine.", "Ouvre lentement jusqu'à l'étirement des pecs."] },
    g_lat_pd: { n: "Tirage vertical", s: "Tirage vert.", sets: 3, lo: 8, hi: 12, rest: 120, unit: "kg", mult: 1, gym: "machine", step: 5, pm: ["dos"], sm: ["biceps"],
      mus: "Dorsaux · biceps",
      cues: ["Cuisses calées sous les boudins, prise un peu plus large que les épaules.", "Tire la barre vers le haut de la poitrine, coudes vers les hanches, sans te jeter en arrière.", "Remonte lentement jusqu'aux bras tendus."] },
    g_cable_row: { n: "Tirage horizontal à la poulie basse", s: "Tirage horiz.", sets: 3, lo: 8, hi: 12, rest: 120, unit: "kg", mult: 1, gym: "poulie", step: 5, pm: ["dos"], sm: ["biceps"],
      mus: "Dorsaux · haut du dos · biceps",
      cues: ["Assis, pieds calés, dos droit.", "Tire la poignée vers le nombril, coudes près du corps.", "Serre le dos 1 seconde, reviens bras tendus sans arrondir le dos."] },
    g_straight_pd: { n: "Pull-over à la poulie, bras tendus", s: "Pull-over poulie", sets: 3, lo: 12, hi: 15, rest: 90, unit: "kg", mult: 1, gym: "poulie", step: 2.5, pm: ["dos"], sm: [],
      mus: "Dorsaux",
      cues: ["Debout face à la poulie haute, barre droite ou corde.", "Bras presque tendus, ramène la barre jusqu'aux cuisses en serrant les dorsaux.", "Remonte lentement, sans plier les coudes."] },
    g_face_pull: { n: "Face pull à la poulie", s: "Face pull", sets: 3, lo: 12, hi: 20, rest: 90, unit: "kg", mult: 1, gym: "poulie", step: 2.5, pm: ["epaules"], sm: ["dos"],
      mus: "Arrière des épaules · haut du dos",
      cues: ["Poulie à hauteur du visage, corde.", "Tire vers le front en écartant les mains, coudes hauts.", "Pause 1 seconde, reviens lentement."] },
    g_cable_curl: { n: "Curl à la poulie basse", s: "Curl poulie", sets: 3, lo: 8, hi: 12, rest: 90, unit: "kg", mult: 1, gym: "poulie", step: 2.5, pm: ["biceps"], sm: [],
      mus: "Biceps",
      cues: ["Face à la poulie basse, barre ou corde.", "Coudes collés au corps, monte sans balancer le buste.", "Descente lente jusqu'aux bras presque tendus."] }
  };
  /* Séances : la liste ex donne les exercices dans l'ordre. LIB = les exos proposés quand on en ajoute ou remplace un. */
  var PLAN = {
    push: { name: "PUSH", mus: "Pecs · épaules · triceps", ex: ["db_bench", "db_incline", "db_ohp", "lat_raise", "ext_nuque", "pushup"] },
    pull: { name: "PULL", mus: "Dos · biceps · arrière d'épaule", ex: ["db_row", "ez_row", "pullover", "rear_fly", "ez_curl", "hammer"] },
    legs: { name: "JAMBES", mus: "Quadris · ischios · fessiers · mollets", ex: ["goblet", "rdl", "bulgare", "calf"], lib: ["goblet", "bulgare", "rdl", "hip_thrust", "calf"] }
  };
  var LIB = { push: PLAN.push.ex.concat(["skull_ez"]), pull: PLAN.pull.ex.concat(["bo_row", "chest_row", "db_curl"]), legs: PLAN.legs.lib };
  /* À la salle (v2.9, demande de Killian) : même Push / Pull, avec presse à pecs, poulie et tirage vertical. Haltères et banc : ceux de la salle. */
  var PLAN_G = {
    push: ["g_chest_press", "db_incline", "db_ohp", "g_cable_lat", "g_ovh_ext", "g_cable_fly"],
    pull: ["g_lat_pd", "g_cable_row", "g_straight_pd", "g_face_pull", "g_cable_curl", "hammer"]
  };
  var LIB_G = { push: PLAN_G.push.concat(["db_bench", "lat_raise"]), pull: PLAN_G.pull.concat(["db_row", "rear_fly", "db_curl"]) };
/*PROGRAMME*/
  function atGym(s) { return !!s && s.where === "salle"; }
  function whereOf(type) { return !!PLAN_G[type] && state.settings.where === "salle" ? "salle" : "maison"; }
/*MUSCLES*/

  /* ================= Appli Android (APK) ================= */
  var NATIVE = (function () { try { return !!(window.GrotteAndroid && window.GrotteAndroid.copy); } catch (e) { return false; } })();
  function native(fn, arg) { try { if (NATIVE && window.GrotteAndroid[fn]) { window.GrotteAndroid[fn](arg); return true; } } catch (e) {} return false; }
  var SOLO = !NATIVE && !!window.GROTTE_STANDALONE; // page mise en ligne telle quelle (iPhone, ordinateur)
  var CAN_SHARE = NATIVE || (SOLO && typeof navigator.share === "function");
  var awake = null, wakeLock = null;
  function webAwake(on) {
    try {
      if (on) {
        if (!wakeLock && navigator.wakeLock && navigator.wakeLock.request) {
          navigator.wakeLock.request("screen").then(function (l) {
            wakeLock = l;
            l.addEventListener("release", function () { if (wakeLock === l) wakeLock = null; });
          }, function () {});
        }
      } else if (wakeLock) { wakeLock.release(); wakeLock = null; }
    } catch (e) {}
  }
  function syncAwake() {
    // v2.9 : pendant le repos, si la montre doit vibrer, le téléphone peut s'éteindre (allumé, la plupart des montres ne reçoivent rien)
    var t = state.timer, resting = !!(t && !t.go && CAN_REST && state.settings.restNotif);
    var on = !!(activeSession() && state.inWorkout) && !resting;
    if (on === awake) return;
    awake = on;
    if (NATIVE) native("keepAwake", on); else webAwake(on);
  }

  /* ================= Outils ================= */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function parseYmd(s) { var p = String(s).split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function dayStart(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function daysBetween(a, b) { return Math.round((dayStart(b) - dayStart(a)) / DAY); }
  function monday(d) { var x = dayStart(d); var k = (x.getDay() + 6) % 7; return new Date(x.getFullYear(), x.getMonth(), x.getDate() - k); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  var MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  var JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
  function fmtDate(d) { return JOURS[d.getDay()] + " " + d.getDate() + " " + MOIS[d.getMonth()]; }
  function fmtShort(d) { return d.getDate() + " " + MOIS[d.getMonth()]; }
  function fmtKg(n) { if (n == null || isNaN(n)) return ""; return String(Math.round(n * 100) / 100).replace(".", ","); }
  function fmtInt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function fmtTon(kg) { return kg >= 1000 ? fmtKg(Math.round(kg / 100) / 10) + " t" : fmtInt(kg) + " kg"; }
  function hhmm(ms) { var d = new Date(ms); return pad2(d.getHours()) + ":" + pad2(d.getMinutes()); }
  function parseNum(v) { if (v == null) return null; v = String(v).trim().replace(",", "."); if (v === "") return null; var n = parseFloat(v); return isFinite(n) ? n : null; }
  function clampInt(v, lo, hi, def) { v = parseInt(v, 10); if (!isFinite(v)) return def; return Math.max(lo, Math.min(hi, v)); }
  function num(v) { return typeof v === "number" && isFinite(v) ? v : null; }
  function e1rm(kg, reps) { return kg * (1 + reps / 30); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function other(t) { return t === "push" ? "pull" : "push"; }
  function sessColor(t) { return t === "push" ? "var(--red)" : t === "pull" ? "var(--ochre)" : "var(--bone)"; }
  function isPP(s) { return s.type === "push" || s.type === "pull"; }
  function okSets(e) { return (e.sets || []).filter(function (x) { return x.ok && x.reps != null && x.reps > 0; }); }
  function workSets(e) { return okSets(e).filter(function (x) { return x.t !== "w"; }); }
  function short(n) { return n.length > 15 ? n.slice(0, 14) + "…" : n; }
  function restTxt(sec) { return sec === 90 ? "1 min 30" : Math.round(sec / 60) + " min"; }
  function plural(n, w) { return n + " " + w + (n > 1 ? "s" : ""); }

  var ICON = {
    check: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    more: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="5" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="19" cy="12" r="1.9" fill="currentColor"/></svg>'
  };

  /* ================= État ================= */
  function defaultPlates() { return [{ kg: 5, n: 8 }, { kg: 2.5, n: 4 }, { kg: 1.25, n: 4 }]; }
  var state = {
    view: "seance",
    sessions: [],
    settings: sanitizeSettings(null),
    body: [],
    custom: [],
    notes: {},
    measures: [],
    photos: null,
    photosLoading: false,
    photosErr: false,
    inWorkout: false,
    timer: null,
    mode: "loading",
    progTab: "bilan",
    reportMonth: "",
    progEx: "db_bench",
    progMetric: "e1",
    progWhere: "",
    measKey: "bras",
    histOpen: {},
    pick: null,
    planDraft: null,
    shortDay: false,
    steps: {},
    stepsAt: 0,
    stepsErr: ""
  };

  function activeSession() {
    for (var k = 0; k < state.sessions.length; k++) if (!state.sessions[k].done) return state.sessions[k];
    return null;
  }
  function doneSessions() { return state.sessions.filter(function (s) { return s.done; }); }
  function findSession(id) { for (var k = 0; k < state.sessions.length; k++) if (state.sessions[k].id === id) return state.sessions[k]; return null; }

  function customDef(c) {
    return { n: c.n, s: short(c.n), sets: c.sets, lo: c.lo, hi: c.hi, rest: c.rest, unit: c.load === "pair" ? "kg / haltère" : c.load === "one" ? "kg" : "",
      mult: c.load === "pair" ? 2 : 1, bw: c.load === "bw", pm: c.mg ? [c.mg] : [], sm: [], mus: c.mg ? MUS_NAME[c.mg] : "Exo perso", cues: [], custom: true };
  }
  function getEx(id, e) {
    if (owns(EX, id)) return EX[id];
    for (var k = 0; k < state.custom.length; k++) if (state.custom[k].id === id) return customDef(state.custom[k]);
    var n = e && e.n;
    if (!n) {
      for (var a = 0; a < state.sessions.length && !n; a++) {
        var ex = state.sessions[a].ex;
        for (var b = 0; b < ex.length; b++) if (ex[b].id === id && ex[b].n) { n = ex[b].n; break; }
      }
    }
    n = n || "Exo perso";
    return { n: n, s: short(n), sets: 3, lo: 8, hi: 12, rest: 90, unit: "kg", mult: 1, pm: [], sm: [], mus: "Exo perso", cues: [], custom: true, gone: true };
  }

  function validSession(s) {
    if (!s || typeof s !== "object") return false;
    if (typeof s.id !== "string" || !/^s\d{6,16}$/.test(s.id)) return false;
    if (!isTrain(s.type) && !previousType(s.type)) return false;
    if (num(s.start) === null || isNaN(new Date(s.start).getTime()) || !Array.isArray(s.ex)) return false;
    return true;
  }
  function cleanSession(s) {
    var ex = s.ex.filter(function (e) { return e && typeof e.id === "string" && /^[a-z0-9_]{2,24}$/.test(e.id) && !(e.id in Object.prototype) && Array.isArray(e.sets); }).slice(0, 20).map(function (e) {
      var o = { id: e.id, sets: e.sets.slice(0, 12).map(function (x) {
        x = x || {};
        var r = { kg: num(x.kg), reps: num(x.reps), ok: !!x.ok };
        if (x.t === "w" || x.t === "d") r.t = x.t;
        if (typeof x.rir === "number" && x.rir >= 0 && x.rir <= 5) r.rir = Math.round(x.rir);
        return r;
      }) };
      if (!EX[e.id] && typeof e.n === "string" && e.n) o.n = e.n.slice(0, 40);
      return o;
    });
    var o = { id: s.id, type: s.type, start: s.start, end: typeof s.end === "number" ? s.end : null,
      date: typeof s.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s.date) ? s.date : ymd(new Date(s.start)),
      done: !!s.done, ex: ex };
    if (s.where === "salle" && (PLAN_G[s.type] || previousType(s.type))) o.where = "salle";
    if (s.short === true) o.short = true;
    if (!o.done && Number.isInteger(s.position) && s.position >= 0 && s.position < ex.length) o.position = s.position;
    return o;
  }
  function sortSessions() { state.sessions.sort(function (a, b) { return b.start - a.start; }); }

  function sanitizeSettings(o) {
    var s = { plan: PLAN_DEFAULT.slice(), hasEZ: false, inc: 2.5, rir: true, stepGoal: 8000, handle: 2.5, ezBar: 6, plates: defaultPlates(), dbMax: 30, remind: { on: false, h: 18, m: 0 }, restNotif: true, rn: 29, where: "maison" };
    if (!o || typeof o !== "object") return s;
    if (isPlan(o.plan)) s.plan = o.plan.slice();
    if (o.single === true) s.single = true;
    if (typeof o.cycleStart === "string" && /^20\d\d-\d\d-\d\d$/.test(o.cycleStart)) {
      var start = parseYmd(o.cycleStart);
      if (ymd(start) === o.cycleStart && start.getDay() === 1 && start <= new Date()) s.cycleStart = o.cycleStart;
    }
    if (typeof o.hasEZ === "boolean") s.hasEZ = o.hasEZ;
    if ([1, 2, 2.5].indexOf(o.inc) >= 0) s.inc = o.inc;
    if (typeof o.rir === "boolean") s.rir = o.rir;
    if ([6000, 8000, 10000, 12000].indexOf(o.stepGoal) >= 0) s.stepGoal = o.stepGoal;
    if (typeof o.handle === "number" && o.handle >= 0 && o.handle <= 15) s.handle = Math.round(o.handle * 100) / 100;
    if (typeof o.ezBar === "number" && o.ezBar >= 0 && o.ezBar <= 25) s.ezBar = Math.round(o.ezBar * 100) / 100;
    if (typeof o.dbMax === "number" && o.dbMax >= 5 && o.dbMax <= 100) s.dbMax = Math.round(o.dbMax * 100) / 100;
    // Fin du repos sur la montre : activée d'office en 2.9. Un « Non » d'avant la 2.9 n'était que le réglage de départ : on le remet à Oui une fois.
    if (typeof o.restNotif === "boolean" && o.rn === 29) s.restNotif = o.restNotif;
    if (o.where === "salle") s.where = "salle";
    if (o.remind && typeof o.remind === "object") s.remind = { on: !!o.remind.on, h: clampInt(o.remind.h, 0, 23, 18), m: clampInt(o.remind.m, 0, 59, 0) };
    if (Array.isArray(o.plates)) {
      var pl = [];
      o.plates.forEach(function (p) { if (p && PLATE_SIZES.indexOf(p.kg) >= 0 && !pl.some(function (q) { return q.kg === p.kg; }) && typeof p.n === "number" && p.n >= 0 && p.n <= 40) pl.push({ kg: p.kg, n: Math.round(p.n) }); });
      if (pl.length) s.plates = pl;
    }
    return s;
  }
  function sanitizeBody(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (e) { return e && typeof e.d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.d) && typeof e.kg === "number" && e.kg >= 30 && e.kg <= 250; })
      .map(function (e) { return { d: e.d, kg: Math.round(e.kg * 10) / 10 }; })
      .sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
  }
  function sanitizeCustom(list) {
    if (!Array.isArray(list)) return [];
    var out = [], seen = {};
    list.forEach(function (c) {
      if (!c || typeof c.id !== "string" || !/^c\d{6,16}$/.test(c.id) || seen[c.id]) return;
      var n = typeof c.n === "string" ? c.n.trim().slice(0, 40) : "";
      if (!n) return;
      seen[c.id] = 1;
      var lo = clampInt(c.lo, 1, 50, 8);
      out.push({ id: c.id, n: n, sets: clampInt(c.sets, 1, 8, 3), lo: lo, hi: clampInt(c.hi, lo, 60, Math.max(lo, 12)),
        rest: [60, 90, 120, 180].indexOf(c.rest) >= 0 ? c.rest : 90,
        load: c.load === "bw" || c.load === "one" ? c.load : "pair", mg: MUS_NAME[c.mg] ? c.mg : "" });
    });
    return out.slice(0, 60);
  }
  function sanitizeNotes(m) {
    var out = {}, n = 0;
    if (!m || typeof m !== "object") return out;
    Object.keys(m).forEach(function (k) {
      if (n >= 80 || !/^[a-z0-9_]{2,24}$/.test(k) || typeof m[k] !== "string") return;
      var v = m[k].trim().slice(0, 200);
      if (v) { out[k] = v; n++; }
    });
    return out;
  }
  function sanitizeMeasures(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (e) { return e && typeof e.d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.d) && MEAS_NAME[e.k] && typeof e.v === "number" && e.v >= 10 && e.v <= 250; })
      .map(function (e) { return { d: e.d, k: e.k, v: Math.round(e.v * 10) / 10 }; })
      .sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }).slice(-600);
  }
  function sanitizeSteps(m) {
    var out = {};
    if (!m || typeof m !== "object") return out;
    Object.keys(m).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k) && typeof m[k] === "number" && m[k] >= 0 && m[k] <= 200000; })
      .sort().slice(-400).forEach(function (k) { out[k] = Math.round(m[k]); });
    return out;
  }
  function sanitizePhotos(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (p) { return p && typeof p.id === "string" && /^p\d{6,16}$/.test(p.id) && typeof p.d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(p.d) && typeof p.img === "string" && p.img.indexOf("data:image/jpeg;base64,") === 0 && p.img.length < 260000; })
      .map(function (p) { return { id: p.id, d: p.d, img: p.img }; })
      .sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : a.id < b.id ? -1 : 1; });
  }

  /* ================= Stockage ================= */
  var EXAMPLE = !!window.GROTTE_PREVIEW && !!window.GROTTE_EXAMPLE;
  var LS_KEY = EXAMPLE ? "la-grotte.exemple.v1" : window.GROTTE_PREVIEW ? "la-grotte.plus.v1" : "la-grotte.v1";
  function journalStore() { return EXAMPLE ? sessionStorage : localStorage; }
  function lsLoad() {
    try { var r = journalStore().getItem(LS_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; }
  }
  function snapshot() {
    return { sessions: state.sessions, settings: state.settings, body: state.body, custom: state.custom,
      notes: state.notes, measures: state.measures, steps: state.steps, food: state.food };
  }
  function persist(data) {
    var message = document.getElementById("saveAlert");
    try {
      journalStore().setItem(LS_KEY, JSON.stringify(data));
      if (message) message.hidden = true;
      return true;
    } catch (e) {
      if (message) message.hidden = false;
      return false;
    }
  }
  function lsSave() {
    var saved = persist(snapshot());
    widgetSync();
    return saved;
  }

  var db = null;
  var queues = {};
  var saveTimers = {};
  var warned = {};
  function enqueue(key, fn) {
    var p = (queues[key] || Promise.resolve()).then(fn, fn);
    queues[key] = p.catch(function () {});
    return p;
  }
  function writeErr(e) {
    var code = e && e.code;
    if (code === "invalid_argument" || code === "not_granted") {
      if (!warned.rights) { warned.rights = true; toast("Pas le droit d'écrire ici : tes saisies restent sur cet appareil."); }
      state.mode = "local";
    } else if (code === "quota_exceeded") {
      toast("Stockage plein : supprime de vieilles séances.");
    } else if (code === "revoked") {
      state.mode = "local"; db = null;
    } else if (!warned.net) {
      warned.net = true; toast("Sauvegarde en ligne ratée : gardé sur cet appareil.");
    }
  }
  function dbWrite(path, data, del) {
    if (!db || state.mode !== "db") return Promise.resolve();
    return enqueue(path, function () {
      var run = function () { return del ? db.doc(path).delete() : db.doc(path).set(data); };
      return run().catch(function (e) {
        if (e && e.code === "unavailable") return sleep(400 + Math.random() * 700).then(run);
        throw e;
      }).catch(writeErr);
    });
  }
  function saveSession(s, now) {
    if (state.timer && state.timer.sid === s.id) nextSetDirty = true;
    lsSave();
    clearTimeout(saveTimers[s.id]);
    var go = function () { dbWrite("sessions/" + s.id, cleanSession(s)); };
    if (now) go(); else saveTimers[s.id] = setTimeout(go, 900);
  }
  function deleteSession(id) {
    clearTimeout(saveTimers[id]);
    state.sessions = state.sessions.filter(function (s) { return s.id !== id; });
    lsSave();
    dbWrite("sessions/" + id, null, true);
  }
  function saveSettings() { lsSave(); dbWrite("meta/settings", JSON.parse(JSON.stringify(state.settings))); syncRemind(false); }
  function saveBody() { lsSave(); dbWrite("meta/body", { entries: state.body.slice() }); }
  function saveCustom() { lsSave(); dbWrite("meta/custom", { list: JSON.parse(JSON.stringify(state.custom)) }); }
  function saveNotes() { lsSave(); dbWrite("meta/notes", { map: JSON.parse(JSON.stringify(state.notes)) }); }
  function saveMeasures() { lsSave(); dbWrite("meta/measures", { entries: state.measures.slice() }); }
  function saveSteps() { lsSave(); dbWrite("meta/steps", { days: JSON.parse(JSON.stringify(state.steps)) }); }

  var firstSync = true;
  function onRemoteSessions(docs, definitive) {
    var remote = docs.filter(validSession).map(cleanSession);
    var byId = {};
    remote.forEach(function (s) { byId[s.id] = s; });
    if (definitive && firstSync) {
      firstSync = false;
      state.sessions.forEach(function (s) {
        if (!byId[s.id]) { byId[s.id] = s; dbWrite("sessions/" + s.id, cleanSession(s)); }
      });
    }
    var act = activeSession();
    if (act) {
      var r = byId[act.id];
      if (!r || !r.done) byId[act.id] = act;
    }
    state.sessions = Object.keys(byId).map(function (k) { return byId[k]; });
    sortSessions();
    lsSave();
    softRender();
  }

  function initDb() {
    var use = window.claude && typeof window.claude.use === "function" ? window.claude.use : null;
    if (!use) { state.mode = "local"; softRender(true); return; }
    var timeout = sleep(10000).then(function () { return null; });
    Promise.race([Promise.resolve(window.claude.use("db")).catch(function () { return null; }), timeout]).then(function (cap) {
      if (!cap) { state.mode = "local"; softRender(true); return; }
      db = cap;
      Promise.race([Promise.resolve(window.claude.use("user")).catch(function () { return null; }), sleep(4000).then(function () { return null; })]).then(function (u) {
        if (!u || typeof u.isOwner !== "function") return true;
        return Promise.resolve(u.isOwner()).catch(function () { return true; });
      }).then(function (own) {
        if (own === false) { state.mode = "local"; db = null; softRender(true); toast("Carnet perso du propriétaire : tes saisies restent sur ton appareil."); return; }
        state.mode = "db";
        subscribe();
      });
    });
  }

  function subErr(e) {
    if (e && (e.code === "revoked" || e.code === "invalid_argument" || e.code === "not_granted")) { state.mode = "local"; db = null; softRender(true); }
    else if (!warned.sub) { warned.sub = true; toast("Données en ligne injoignables pour l'instant."); }
  }
  function subMeta(name, has, apply, push) {
    var seen = false;
    db.doc("meta/" + name).onSnapshot(function (d) {
      if (d.exists) { seen = true; apply(d.data() || {}); lsSave(); softRender(); }
      else if (!d.metadata.fromCache && !seen) { seen = true; if (has()) push(); }
    }, subErr);
  }
  function subscribe() {
    var got = false;
    var slow = setTimeout(function () { if (!got) toast("Connexion lente : tes séances en ligne arrivent…"); }, 10000);
    db.collection("sessions").orderBy("start", "desc").limit(600).onSnapshot(function (snap) {
      if (!snap.metadata.fromCache && !got) { got = true; clearTimeout(slow); }
      onRemoteSessions(snap.docs.map(function (d) { return d.data(); }), !snap.metadata.fromCache);
    }, function (e) { clearTimeout(slow); subErr(e); });
    subMeta("settings", function () { return true; }, function (d) { state.settings = sanitizeSettings(d); applyCycle(); }, saveSettings);
    subMeta("body", function () { return state.body.length > 0; }, function (d) {
      var remote = sanitizeBody(d.entries), map = {};
      remote.forEach(function (e) { map[e.d] = e; });
      var missing = state.body.filter(function (e) { return !map[e.d]; });
      state.body = sanitizeBody(remote.concat(missing));
      if (missing.length) saveBody();
    }, saveBody);
    subMeta("custom", function () { return state.custom.length > 0; }, function (d) { state.custom = sanitizeCustom(d.list); }, saveCustom);
    subMeta("notes", function () { return Object.keys(state.notes).length > 0; }, function (d) { state.notes = sanitizeNotes(d.map); }, saveNotes);
    subMeta("measures", function () { return state.measures.length > 0; }, function (d) { state.measures = sanitizeMeasures(d.entries); }, saveMeasures);
    subMeta("steps", function () { return Object.keys(state.steps).length > 0; }, function (d) { state.steps = sanitizeSteps(Object.assign({}, state.steps, sanitizeSteps(d.days))); }, saveSteps);
    subMeta("food", function () { return foodHasData(); }, function (d) { state.food = sanitizeFood(d); }, saveFood);
  }

  /* ---- photos : compte Claude si connecté, sinon sur l'appareil ---- */
  function idbOpen() {
    return new Promise(function (res, rej) {
      try {
        var r = indexedDB.open(EXAMPLE ? "la-grotte.exemple" : window.GROTTE_PREVIEW ? "la-grotte.plus" : "la-grotte", 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("photos", { keyPath: "id" }); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      } catch (e) { rej(e); }
    });
  }
  function idbRun(mode, fn) {
    return idbOpen().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("photos", mode), rq = fn(tx.objectStore("photos"));
        tx.oncomplete = function () { d.close(); res(rq ? rq.result : null); };
        tx.onerror = tx.onabort = function () { d.close(); rej(tx.error); };
      });
    });
  }
  function loadPhotos() {
    if (state.photosLoading) return;
    state.photosLoading = true;
    var p = state.mode === "db" && db
      ? Promise.race([db.collection("photos").limit(80).get().then(function (snap) { return snap.docs.map(function (d) { return d.data(); }); }), sleep(12000).then(function () { throw new Error("lent"); })])
      : idbRun("readonly", function (st) { return st.getAll(); });
    p.then(function (list) { state.photos = sanitizePhotos(list); state.photosErr = false; }, function () { state.photos = []; state.photosErr = true; })
      .then(function () { state.photosLoading = false; if (state.view === "progres" && state.progTab === "corps") softRender(true); });
  }
  function storePhoto(p) {
    if (state.mode === "db" && db) return enqueue("photos/" + p.id, function () { return db.doc("photos/" + p.id).set(p); });
    return idbRun("readwrite", function (st) { return st.put(p); });
  }
  function removePhoto(id) {
    if (state.mode === "db" && db) return enqueue("photos/" + id, function () { return db.doc("photos/" + id).delete(); });
    return idbRun("readwrite", function (st) { return st.delete(id); });
  }
  function shrink(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        try {
          var out = null, tries = [[900, 0.72], [760, 0.62], [620, 0.52]];
          for (var k = 0; k < tries.length; k++) {
            var sc = Math.min(1, tries[k][0] / Math.max(im.naturalWidth, im.naturalHeight));
            var c = document.createElement("canvas");
            c.width = Math.max(1, Math.round(im.naturalWidth * sc));
            c.height = Math.max(1, Math.round(im.naturalHeight * sc));
            c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
            out = c.toDataURL("image/jpeg", tries[k][1]);
            if (out.length < 230000) break;
          }
          URL.revokeObjectURL(url);
          if (!out || out.length >= 250000 || out.indexOf("data:image/jpeg") !== 0) rej(new Error("taille")); else res(out);
        } catch (e) { rej(e); }
      };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error("image")); };
      im.src = url;
    });
  }

  /* ================= Logique du programme ================= */
  function startTxt() { return JOURS_L[START.getDay()] + " " + dayNum(START) + " " + MOIS_L[START.getMonth()]; }
  function phaseOf(d) {
    var t = dayStart(d);
    if (t < START) return { key: "avant", name: "Avant le départ", rule: "Le programme démarre " + startTxt() + ". D'ici là : règle tes disques dans Règles et regarde les exos.", wk: "Séance d'essai : charges légères, apprends les mouvements." };
    if (t >= BULK_END) return { key: "suite", name: "Bilan", rule: "Regarde tes dernières séances et ajuste le planning si besoin. Ton objectif dans Bouffe reste celui que tu as choisi." };
    var fetes = t >= FETES_START && t < FETES_END;
    if (t < TECH_END) return { key: "tech", name: "Technique", rule: "Stop à 2-3 reps de l'échec. Tu apprends les mouvements.", fetes: fetes };
    return { key: "fond", name: "Progression", rule: "Garde 1 à 2 répétitions en réserve. Arrête la série si le mouvement se dégrade.", fetes: fetes };
  }
  function weekNum(d) { return Math.floor(daysBetween(monday(START), d) / 7) + 1; }
  function weekLabel(d) {
    if (dayStart(d) < START) return "Départ " + startTxt();
    if (dayStart(d) >= BULK_END) return "Cycle terminé";
    return "Semaine " + weekNum(d) + " sur " + TOTAL_WEEKS;
  }
  function daysLeft(d) { return Math.max(0, daysBetween(d, BULK_END)); }
  /* ---- planning : un type par jour, lundi → dimanche ---- */
  function dowIdx(d) { return (d.getDay() + 6) % 7; }
  function planType(d) { return dayStart(d) < START ? null : state.settings.plan[dowIdx(d)]; }
  function nextPlanned(from) {
    for (var k = 0; k < 21; k++) {
      var d = addDays(from, k), t = planType(d);
      if (isTrain(t)) return { d: d, type: t };
    }
    return null;
  }
  function dayNum(d) { return d.getDate() === 1 ? "1er" : String(d.getDate()); }
  function dayMonth(d) { return dayNum(d) + " " + MOIS_L[d.getMonth()]; }
  function whenTxt(d) {
    var n = daysBetween(new Date(), d);
    return n === 0 ? "aujourd'hui" : n === 1 ? "demain" : JOURS_L[d.getDay()] + " " + dayNum(d);
  }
  function longDate(d) {
    var s = JOURS_L[d.getDay()] + " " + dayNum(d) + " " + MOIS_L[d.getMonth()];
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function weekSessions(ws) {
    var we = addDays(ws, 7);
    return doneSessions().filter(function (s) { var d = parseYmd(s.date); return d >= ws && d < we; }).sort(function (a, b) { return a.start - b.start; });
  }

  function exHistory(id, excludeId, n) {
    var out = [];
    for (var k = 0; k < state.sessions.length && out.length < n; k++) {
      var s = state.sessions[k];
      if (!s.done || s.id === excludeId) continue;
      for (var m = 0; m < s.ex.length; m++) {
        var e = s.ex[m];
        if (e.id === id && workSets(e).length) { out.push({ s: s, e: e }); break; }
      }
    }
    return out;
  }
  function repRange(X) { return X.lo === X.hi ? String(X.lo) : X.lo + "-" + X.hi; }
  function targetTxt(X, n) {
    var count = n == null ? X.sets : n;
    return (X.bw && !X.hi ? plural(count, "série") + (count > 1 ? " propres" : " propre") : count + " × " + repRange(X)) + (X.per ? " " + X.per : "");
  }
  function perfText(id, e) {
    var X = getEx(id, e), ok = workSets(e);
    if (!ok.length) return "";
    if (X.bw || !ok.some(function (x) { return x.kg; })) return ok.map(function (x) { return x.reps; }).join(" · ") + " reps";
    var same = ok.every(function (x) { return x.kg === ok[0].kg; });
    if (same) return fmtKg(ok[0].kg) + " kg × " + ok.map(function (x) { return x.reps; }).join(" · ");
    return ok.map(function (x) { return fmtKg(x.kg) + "×" + x.reps; }).join(" · ");
  }
  function setsDetail(id, e) {
    var X = getEx(id, e);
    return okSets(e).map(function (x) {
      return (x.t === "w" ? "É " : x.t === "d" ? "D " : "") + (X.bw || !x.kg ? x.reps : fmtKg(x.kg) + "×" + x.reps) + (x.rir != null ? " (R" + (x.rir >= 3 ? "3+" : x.rir) + ")" : "");
    }).join(" · ");
  }
  function bestSet(id, e) {
    var X = getEx(id, e), best = null;
    workSets(e).forEach(function (x) {
      var sc = X.bw || !x.kg ? x.reps : e1rm(x.kg, x.reps);
      if (!best || sc > best.sc) best = { sc: sc, kg: x.kg, reps: x.reps };
    });
    return best;
  }
  // Charge la plus lourde possible sur un haltère (réglage « Charge max par haltère »), pour les exos qui en dépendent.
  function capKg(X) { return X.cap ? state.settings.dbMax : null; }
  function newSession(type, where, shortDay) {
    var now = Date.now();
    while (findSession("s" + now)) now++;
    var s = { id: "s" + now, type: type, start: now, end: null, date: ymd(new Date(now)), done: false, ex: [] };
    if (where === "salle" && PLAN_G[type]) s.where = "salle";
    if (shortDay) s.short = true;
    state.sessions.unshift(s); // déjà dans la liste : les conseils savent où se passe la séance
    s.ex = exList(type, s.where).map(function (id) { return makeEntry(id, s.id); });
    state.sessions.shift();
    return s;
  }
  // Charge saisie par haltère (ou machine), répétitions saisies par côté.
  // Le rowing à un bras utilise déjà un facteur 2 pour les deux bras.
  function volumeFactor(X) {
    return X.mult * (X.per && X !== EX.db_row ? 2 : 1);
  }
  function sessionStats(s) {
    var sets = 0, reps = 0, ton = 0;
    s.ex.forEach(function (e) {
      var X = getEx(e.id, e);
      workSets(e).forEach(function (x) { sets++; reps += x.reps; if (!X.bw && x.kg) ton += x.kg * x.reps * volumeFactor(X); });
    });
    var mins = s.end ? Math.max(1, Math.round((s.end - s.start) / 60000)) : null;
    return { sets: sets, reps: reps, ton: ton, mins: mins };
  }

  /* ---- records ---- */
  function accRec(r, X, x, date) {
    if (!X.bw && x.kg) {
      if (!r.kg || x.kg > r.kg.v || (x.kg === r.kg.v && x.reps > r.kg.reps)) r.kg = { v: x.kg, reps: x.reps, date: date };
      var e1 = e1rm(x.kg, x.reps);
      if (!r.e1 || e1 > r.e1.v) r.e1 = { v: e1, kg: x.kg, reps: x.reps, date: date };
      var vol = x.kg * x.reps;
      if (!r.vol || vol > r.vol.v) r.vol = { v: vol, kg: x.kg, reps: x.reps, date: date };
    }
    if (!r.reps || x.reps > r.reps.v) r.reps = { v: x.reps, kg: x.kg, date: date };
  }
  function recordsOf(id, beforeStart, where) {
    var X = getEx(id), r = { kg: null, e1: null, vol: null, reps: null };
    state.sessions.forEach(function (s) {
      if (!s.done || placeOf(s) !== where || (beforeStart != null && s.start >= beforeStart)) return;
      s.ex.forEach(function (e) { if (e.id === id) workSets(e).forEach(function (x) { accRec(r, X, x, s.date); }); });
    });
    return r;
  }
  function recordTxt(id, where) {
    var X = getEx(id), r = recordsOf(id, null, where);
    if (X.bw || !r.e1) return r.reps ? r.reps.v + " reps" : "";
    return fmtKg(r.e1.kg) + " kg × " + r.e1.reps;
  }
  function recordsIn(s) {
    var out = [];
    s.ex.forEach(function (e) {
      var X = getEx(e.id, e), cur = { kg: null, e1: null, vol: null, reps: null };
      workSets(e).forEach(function (x) { accRec(cur, X, x, s.date); });
      var prev = recordsOf(e.id, s.start, placeOf(s));
      if (X.bw || !cur.e1) {
        if (cur.reps && prev.reps && cur.reps.v > prev.reps.v) out.push({ id: e.id, n: X.s, txt: cur.reps.v + " reps" });
      } else if (prev.kg && cur.kg.v > prev.kg.v) out.push({ id: e.id, n: X.s, txt: "charge max " + fmtKg(cur.kg.v) + " kg" });
      else if (prev.e1 && cur.e1.v > prev.e1.v + 1e-6) out.push({ id: e.id, n: X.s, txt: fmtKg(cur.e1.kg) + " kg × " + cur.e1.reps });
    });
    return out;
  }
  function recsLine(recs) {
    return "Record" + (recs.length > 1 ? "s" : "") + " : " + recs.map(function (r) { return esc(r.n) + " (" + r.txt + ")"; }).join(", ");
  }

  /* ---- muscles ---- */
  function muscleWeek(ws) {
    var m = {};
    weekSessions(ws).forEach(function (s) {
      s.ex.forEach(function (e) {
        var X = getEx(e.id, e), n = workSets(e).length;
        if (!n) return;
        (X.pm || []).forEach(function (k) { m[k] = (m[k] || 0) + n; });
        (X.sm || []).forEach(function (k) { m[k] = (m[k] || 0) + n / 2; });
      });
    });
    return m;
  }
  function muscleLast() {
    var m = {};
    state.sessions.forEach(function (s) {
      if (!s.done) return;
      var t = s.end || s.start;
      s.ex.forEach(function (e) {
        if (!workSets(e).length) return;
        (getEx(e.id, e).pm || []).forEach(function (k) { if (!m[k] || t > m[k]) m[k] = t; });
      });
    });
    return m;
  }
  function weekAgg(ws) {
    var a = { n: 0, sets: 0, ton: 0 };
    weekSessions(ws).forEach(function (s) { var st = sessionStats(s); a.n++; a.sets += st.sets; a.ton += st.ton; });
    return a;
  }
  function streak() {
    var w = monday(new Date()), c = 0;
    var ok = function (ws) { return weekCoverage(ws).full; };
    if (ok(w)) c++;
    w = addDays(w, -7);
    while (c < 60 && ok(w)) { c++; w = addDays(w, -7); }
    return c;
  }

  /* ---- disques ---- */
  function plateCombos(piles) {
    var avail = state.settings.plates.filter(function (p) { return p.n >= piles; })
      .map(function (p) { return { kg: p.kg, max: Math.min(4, Math.floor(p.n / piles)) }; })
      .sort(function (a, b) { return b.kg - a.kg; });
    var out = {};
    (function rec(k, sum, combo, count) {
      if (k === avail.length) {
        var key = Math.round(sum * 100);
        if (!out[key] || count < out[key].count) out[key] = { side: sum, combo: combo.slice(), count: count };
        return;
      }
      for (var c = 0; c <= avail[k].max; c++) {
        if (c) combo.push({ kg: avail[k].kg, n: c });
        rec(k + 1, sum + c * avail[k].kg, combo, count + c);
        if (c) combo.pop();
      }
    })(0, 0, [], 0);
    return Object.keys(out).map(function (k) { return out[k]; }).sort(function (a, b) { return a.side - b.side; });
  }
  function plateInfo(id) {
    var X = getEx(id);
    if (X.bw || X.gym) return null;
    var ez = !!X.ez, piles = !ez && X.mult === 2 && id !== "db_row" ? 4 : 2;
    var base = ez ? state.settings.ezBar : state.settings.handle;
    var loads = plateCombos(piles).map(function (c) { return { w: Math.round((base + 2 * c.side) * 100) / 100, combo: c.combo }; });
    return { ez: ez, base: base, list: loads.filter(function (c) { return c.w > 0 && (!X.cap || c.w <= capKg(X)); }) };
  }
  function nearestLoad(list, target) {
    var best = list[0];
    list.forEach(function (o) { if (Math.abs(o.w - target) < Math.abs(best.w - target)) best = o; });
    return best;
  }
  function comboTxt(c) { return c.length ? c.map(function (p) { return (p.n > 1 ? p.n + " × " : "") + fmtKg(p.kg); }).join(" + ") : "sans disque"; }
  function warmupTxt(s) {
    var gen = "Échauffe-toi : 1-2 séries légères avant l'exo 1.";
    var e = s.ex[0];
    if (!e || atGym(s)) return gen;
    var info = plateInfo(e.id), target = null;
    e.sets.forEach(function (x) { if (target == null && x.t !== "w" && x.kg) target = x.kg; });
    if (!info || !info.list.length || !target) return gen;
    var w1 = nearestLoad(info.list, target * 0.5).w, w2 = nearestLoad(info.list, target * 0.75).w;
    if (w1 >= target) return gen;
    return "Échauffement avant l'exo 1 : " + fmtKg(w1) + " kg × 10" + (w2 > w1 && w2 < target ? ", puis " + fmtKg(w2) + " kg × 5" : "") + ".";
  }

  /* ================= Animations ================= */
  var Anim = (function () {
    var players = [], raf = 0, t0 = 0, io = null;
    var reduce = false;
    try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.target.__p) en.target.__p.vis = en.isIntersecting; }); }, { rootMargin: "80px" });
    }
    function mount(root) {
      if (!window.Kine) return;
      var list = root.querySelectorAll("svg[data-kine]");
      for (var k = 0; k < list.length; k++) {
        var svg = list[k], id = svg.getAttribute("data-kine");
        if (!window.Kine.scenes[id] || svg.__p) continue;
        var p = new window.Kine.Player(svg, id, { offset: k * 470, ghost: reduce });
        svg.__p = p; p.vis = !io;
        p.draw(reduce ? 1 : 0);
        if (!reduce) { players.push(p); if (io) io.observe(svg); }
      }
      if (!reduce && players.length && !raf) { t0 = t0 || performance.now(); raf = requestAnimationFrame(loop); }
    }
    function loop(now) {
      raf = 0;
      players = players.filter(function (p) { return p.svg.isConnected; });
      if (!players.length) return;
      var t = now - t0;
      for (var k = 0; k < players.length; k++) if (players[k].vis) players[k].tick(t);
      raf = requestAnimationFrame(loop);
    }
    return { mount: mount };
  })();
  /* v2.13 : animations 3D de la base gratuite ExerciseDB V1 (AscendAPI, sans clé), images © Gym visual, 180 × 180.
     Clé = exerciseId d'ExerciseDB ; image à static.exercisedb.dev/media/<id>.gif. Choix du 09/12/2026, exo par exo, d'après les images.
     Hip thrust : pas dans la base gratuite (seulement un pont au sol), on garde le dessin. Usage perso, non commercial, source affichée.
     Sans réseau : le dessin de l'appli (ou la case « Machine » / « Poulie »). L'APK garde chaque image après le 1er chargement. */
  var GIF = {
    db_bench: "SpYC0Kp", db_incline: "ns0SIbU", db_ohp: "znQUdHY", lat_raise: "DsgkuIt", skull_ez: "h8LFzo9", ext_nuque: "kont8Ut", pushup: "I4hDWkc",
    db_row: "C0MA9bC", ez_row: "G8dXpNG", bo_row: "BJ0Hz5L", chest_row: "7vG5o25", pullover: "9XjtHvS", rear_fly: "v1qBec9",
    ez_curl: "6TG6x2w", db_curl: "NbVPDMW", hammer: "slDvUAU", goblet: "yn8yg1r", bulgare: "qx4fgX7", rdl: "rR0LJzx", calf: "dPmaUaU",
    g_chest_press: "T0yTjgW", g_cable_lat: "wEulIzp", g_ovh_ext: "2IxROQ1", g_cable_fly: "xLYSdtg", g_lat_pd: "eYnzaCm",
    g_cable_row: "fUBheHs", g_straight_pd: "x69MAlq", g_face_pull: "ZfyAGhK", g_cable_curl: "G08RZcQ"
  };
  var GIF_MEDIA = "https://static.exercisedb.dev/media/", GIF_API = "https://oss.exercisedb.dev/api/v1/exercises/";
  var gifOk = {}, gifBad = {}, gifSrc = {}, gifAsked = {}, gifPre = {};
  function gifUrl(id) { return gifSrc[id] || GIF_MEDIA + GIF[id] + ".gif"; }
  // Échec récent (pas de réseau) : on n'insiste pas pendant une minute, puis on réessaie.
  function gifTry(id) { return !window.GROTTE_PREVIEW && !!GIF[id] && !(gifBad[id] && Date.now() - gifBad[id] < 60000); }
  function animFallback(id, label) {
    if (window.Kine && window.Kine.scenes[id]) return '<svg class="exa-f" data-kine="' + id + '" role="img" aria-label="' + esc(label) + '"></svg>';
    var g = EX[id] && EX[id].gym;
    return '<span class="exa-f ph" aria-hidden="true"><span>' + (g === "machine" ? "Machine" : g === "poulie" ? "Poulie" : "Exo perso") + "</span>" +
      (GIF[id] && !window.GROTTE_PREVIEW ? "<small>Animation dès que t'as du réseau</small>" : "") + "</span>";
  }
  function animTag(id, cls, label) {
    var has = !window.GROTTE_PREVIEW && !!GIF[id], st = !has ? "none" : gifOk[id] ? "ok" : gifTry(id) ? "wait" : "err";
    return '<span class="exa' + (cls ? " " + cls : "") + '" data-st="' + st + '"' + (has ? ' data-g="' + id + '"' : "") + ">" + animFallback(id, label) +
      (has && st !== "err" ? '<img class="exa-g" src="' + esc(gifUrl(id)) + '" alt="' + esc(label) + '" decoding="async">' : "") +
      (has ? '<small class="exa-c" aria-hidden="true">© Gym visual</small>' : "") + "</span>";
  }
  function gifMark(id, st) {
    var boxes = document.querySelectorAll('.exa[data-g="' + id + '"]');
    for (var k = 0; k < boxes.length; k++) boxes[k].setAttribute("data-st", st);
  }
  function gifFail(id) { gifBad[id] = Date.now(); gifOk[id] = false; gifMark(id, "err"); }
  // Image absente à l'adresse habituelle : on demande une fois sa vraie adresse à l'API gratuite (champ gifUrl).
  function gifAsk(id, img) {
    if (gifAsked[id] || !window.fetch || !navigator.onLine) { gifFail(id); return; }
    gifAsked[id] = 1;
    fetch(GIF_API + GIF[id]).then(function (r) { return r.json(); }).then(function (j) {
      var d = j && (j.data || j), u = d && (d.gifUrl || (d[0] && d[0].gifUrl));
      if (typeof u === "string" && /^https:\/\/[a-z0-9.-]*exercisedb\.dev\/[\w\-.\/]+\.gif$/i.test(u) && u !== gifUrl(id)) {
        gifSrc[id] = u;
        var imgs = document.querySelectorAll('.exa[data-g="' + id + '"] .exa-g');
        for (var k = 0; k < imgs.length; k++) imgs[k].src = u;
        if (!imgs.length) gifFail(id);
      } else gifFail(id);
    }).catch(function () { gifFail(id); });
  }
  function gifEvent(e) {
    var t = e.target;
    if (!t || !t.classList || !t.classList.contains("exa-g")) return;
    var id = t.parentNode && t.parentNode.getAttribute("data-g");
    if (!id) return;
    if (e.type === "load" && t.naturalWidth > 0) { gifOk[id] = true; delete gifBad[id]; gifMark(id, "ok"); return; }
    if (t.getAttribute("src") !== gifUrl(id)) return; // ancienne adresse remplacée entre-temps
    gifAsk(id, t);
  }
  document.addEventListener("load", gifEvent, true);
  document.addEventListener("error", gifEvent, true);
  // Après un rendu : images déjà en mémoire, prêtes avant que l'écran les écoute.
  function gifSync(root) {
    var imgs = (root || document).querySelectorAll(".exa-g");
    for (var k = 0; k < imgs.length; k++) {
      var id = imgs[k].parentNode.getAttribute("data-g");
      if (id && imgs[k].complete && imgs[k].naturalWidth > 0) { gifOk[id] = true; gifMark(id, "ok"); }
    }
  }
  // Charge d'avance les animations d'une séance (l'APK les garde : elles s'affichent ensuite sans réseau).
  function gifPrefetch(ids) {
    if (window.GROTTE_PREVIEW) return;
    ids.forEach(function (id) {
      if (!GIF[id] || gifOk[id] || gifPre[id] || !gifTry(id)) return;
      gifPre[id] = 1;
      var im = new Image();
      im.onload = function () { if (im.naturalWidth > 0) gifOk[id] = true; };
      im.src = gifUrl(id);
    });
  }
  function gifPrefetchNext() {
    var act = activeSession();
    if (act) { gifPrefetch(act.ex.map(function (e) { return e.id; })); return; }
    var pt = planType(new Date());
    if (pt != null && isTrain(pt)) gifPrefetch(exList(pt, whereOf(pt)));
  }
  window.__grotte = window.__grotte || {};
  window.__grotte.gifIds = function () { return JSON.parse(JSON.stringify(GIF)); };

  /* ================= Vues ================= */
  var main, timerEl, toastEl, sheetBg = null;

  var renderedDate = "";
  function render() {
    renderedDate = ymd(new Date());
    var v = state.view;
    var html = v === "exos" ? viewExos() : v === "progres" ? viewProgres() : v === "regles" ? viewRegles() : v === "bouffe" ? viewBouffe() : viewSeance();
    main.innerHTML = html;
    var selected = main.querySelector('.chips [aria-selected="true"]');
    if (selected) {
      var chipsBar = selected.parentNode;
      chipsBar.scrollLeft = selected.getBoundingClientRect().left - chipsBar.getBoundingClientRect().left -
        (chipsBar.clientWidth - selected.offsetWidth) / 2;
    }
    Anim.mount(main);
    gifSync(main);
    gifPrefetchNext();
    renderTabs();
    renderHeader();
    renderTimer();
    refreshEta(activeSession(), true);
    syncAwake();
    if (v === "seance" || v === "progres") stepsSync(false);
  }
  var pendingRender = false;
  function softRender(force) {
    // Pendant une séance, on ne réécrit pas l'écran (les champs en cours de saisie restent intacts).
    if (state.view === "seance" && state.inWorkout && activeSession() && !force) { renderTabs(); return; }
    if (sheetBg && !force) { pendingRender = true; return; }
    var y = window.scrollY;
    render();
    window.scrollTo(0, y);
  }

  function renderHeader() {
    var d = new Date(), el = $("#days");
    if (!el) return;
    if (dayStart(d) >= BULK_END) el.innerHTML = "<b>Cycle terminé</b>";
    else if (dayStart(d) < START) el.innerHTML = "Départ dans <b>" + plural(daysBetween(d, START), "jour") + "</b>";
    else el.innerHTML = "Semaine " + weekNum(d) + "/" + TOTAL_WEEKS + " · <b>J-" + daysLeft(d) + "</b>";
  }
  function renderTabs() {
    var act = activeSession();
    document.querySelectorAll(".tab").forEach(function (a) {
      var on = a.getAttribute("data-view") === state.view;
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      var dot = a.querySelector(".dot");
      if (a.getAttribute("data-view") === "seance") {
        if (act && !dot) a.insertAdjacentHTML("beforeend", '<span class="dot" aria-label="séance en cours"></span>');
        if (!act && dot) dot.remove();
      }
    });
  }

  function whereSeg() {
    return '<div class="where">' + seg("set-where", state.settings.where, [["maison", "Maison"], ["salle", "Salle"]]) + "</div>";
  }
  function exRows(outline) {
    return '<ol class="exl">' + outline.rows.map(function (row, k) {
      var X = getEx(row.id);
      return '<li><button data-act="exinfo" data-id="' + row.id + '" data-count="' + row.n + '"><span class="i">' + (k + 1) + '</span><span class="n">' + esc(X.n) + '</span><span class="t">' + targetTxt(X, row.n) + "</span></button></li>";
    }).join("") + "</ol>";
  }
  function formatChoice() {
    return '<div class="where">' + seg("set-format", state.shortDay ? "court" : "normal", [["normal", "Complet"], ["court", "Court"]]) + "</div>";
  }
  function workoutPreview(type, heading, credited) {
    var where = whereOf(type), o = sessionOutline(type, where, state.shortDay);
    return '<section class="tile today ' + type + '"><div class="tile-h"><p class="lbl">' + esc(heading) + '</p><b class="dose">' +
      plural(o.rows.length, "exo") + " · " + plural(o.sets, "série") + '</b></div><div class="preview-main"><h2 class="big">' + PLAN[type].name +
      '</h2><span class="preview-time">' + previewDuration(type, where, state.shortDay, o) + '</span></div><p class="mus">' + PLAN[type].mus + "</p>" +
      (credited ? '<p class="small credited">Le ' + TYPE_LAB[type] + ' du ' + fmtDate(parseYmd(credited.date)) + ' compte déjà pour ce créneau.</p>' : "") +
      '<div class="prefs">' + (PLAN_G[type] ? whereSeg() : "") + formatChoice() + "</div>" +
      (state.shortDay ? '<p class="small brief">Moins de séries pour cette fois. Ton programme reste intact.</p>' : "") +
      '<button class="cta" data-act="start" data-type="' + type + '">Commencer' + (PLAN_G[type] ? (where === "salle" ? " à la salle" : " à la maison") : "") +
      '</button>' + exRows(o) + '<button class="link center" data-act="choose">Faire une autre séance</button></section>';
  }
  function showDay(type) {
    if (!isTrain(type) || activeSession()) return;
    openSheet('<div class="preview-day" data-type="' + type + '">' + workoutPreview(type, "Aperçu · démarrer aujourd’hui") + '</div><button class="btn wide" data-act="close">Retour</button>', "Aperçu de la séance");
  }

  function viewSeance() {
    var act = activeSession();
    if (act && state.inWorkout) return viewWorkout(act);
    var today = new Date(), ph = phaseOf(today), before = dayStart(today) < START;
    var h = '<h1 class="vt">' + longDate(today) + '</h1><p class="sub">' + (before ? "Départ du programme : " + startTxt() : planName(state.settings.plan) + " · " + esc(ph.name) + (minorProfile() ? "" : " · " + FD_GOAL[state.food.prof.goal][0])) + "</p>";
    if (state.mode === "local" && !NATIVE && !SOLO) h += '<p class="note">Sauvegarde sur cet appareil seulement. Ouvre l\'appli depuis Claude pour la garder dans ton compte.</p>';
    h += before ? planCard(today, monday(START), "Planning · semaine 1") : planCard(today, monday(today), "Planning de la semaine");
    if (act) {
      var st = sessionStats(act);
      h += '<section class="tile pending ' + act.type + '"><p class="lbl">Séance pas terminée</p><h2 class="big">' + PLAN[act.type].name + "</h2>" +
        '<p class="pend-t">Commencée ' + fmtDate(new Date(act.start)) + " à " + hhmm(act.start) + " · " + plural(st.sets, "série") + " validée" + (st.sets > 1 ? "s" : "") + "</p>" +
        '<div class="btns"><button class="btn solid" data-act="resume">Reprendre</button><button class="btn" data-act="finish">Terminer</button><button class="btn ghost" data-act="abandon">Supprimer</button></div></section>';
    } else {
      h += todayCard(today);
    }
    return h + stepsTile() + ruleTile(ph) + lastTile();
  }

  function planCard(today, ws, title) {
    var coverage = weekCoverage(ws), all = coverage.past, tgt = coverage.slots.length, t0 = dayStart(today).getTime();
    var cells = "", rest = [], canOpen = !activeSession();
    for (var k = 0; k < 7; k++) {
      var d = addDays(ws, k), key = ymd(d), pt = planType(d);
      var done = all.filter(function (s) { return s.date === key; });
      var cls = "day" + (d.getTime() === t0 ? " today" : d.getTime() < t0 ? " past" : "");
      var lab;
      if (done.length) { cls += " done"; lab = '<span class="lab ' + done[0].type + '">' + TYPE_LAB[done[0].type] + "</span>"; }
      else if (pt == null) { cls += " off"; lab = '<span class="lab rest">–</span>'; }
      else if (pt === "rest") lab = '<span class="lab rest">Repos</span>';
      else {
        var moved = coverage.days[k] && coverage.days[k].session;
        if (moved) cls += " moved";
        else if (d.getTime() < t0) cls += " missed";
        lab = '<span class="lab ' + pt + '">' + (moved ? "Décalé" : TYPE_LAB[pt]) + "</span>";
      }
      if (pt === "rest") rest.push(JOURS_2[k] + ".");
      var type = done.length ? done[0].type : pt;
      var clickable = isTrain(type) && canOpen;
      var tag = clickable ? "button" : "div";
      cells += "<" + tag + ' class="' + cls + '"' + (clickable ? ' data-act="preview" data-type="' + type + '" aria-label="Voir ' + TYPE_LAB[type] + ' du ' + fmtDate(d) + '"' : "") + '><small>' + JOURS_2[k] + "</small><b>" + d.getDate() + "</b>" + lab + "</" + tag + ">";
    }
    var restLine = rest.length ? plural(rest.length, "jour") + " de repos" : "Aucun jour de repos prévu";
    var volume = weeklyOutline(state.settings.plan, state.settings.where);
    return '<section class="tile plan"><div class="tile-h"><h2 class="tt">' + title + '</h2><b class="cnt">' + (tgt ? coverage.completed + "/" + tgt + " <small>séance" + (tgt > 1 ? "s" : "") + "</small>" : "Repos") + "</b></div>" +
      '<div class="week">' + cells + '</div><div class="plan-foot"><span>' + volume.sets + ' séries prévues · ' + restLine + '</span><button class="link inl" data-act="plan-edit">Modifier</button></div>' +
      weekNote(coverage, today, canOpen) + '</section>';
  }
  function nextLine(nx) {
    if (!nx) return "";
    return '<p class="next ' + nx.type + '"><span>Prochaine séance</span><b>' + PLAN[nx.type].name + "</b><span>" + whenTxt(nx.d) + "</span></p>";
  }
  function todayCard(today) {
    var key = ymd(today), doneToday = doneSessions().filter(function (s) { return s.date === key; }), pt = planType(today);
    if (doneToday.length) {
      var s = doneToday[0], st = sessionStats(s);
      return '<section class="tile today ' + s.type + '"><p class="lbl">Aujourd\'hui</p><h2 class="big">Fait</h2>' +
        '<p class="mus">' + PLAN[s.type].name + " bouclé · " + plural(st.sets, "série") + (st.mins ? " · " + st.mins + " min" : "") + "</p>" + nextLine(nextPlanned(addDays(today, 1))) +
        '<button class="btn wide" data-act="choose">Faire une autre séance</button></section>';
    }
    if (pt == null) {
      return '<section class="tile today rest"><p class="lbl">Avant le départ</p><h2 class="big">J-' + daysBetween(today, START) + '</h2><p class="mus">Le programme démarre ' + startTxt() + ".</p>" + nextLine(nextPlanned(START)) +
        '<button class="btn wide" data-act="choose">Faire une séance d\'essai</button></section>';
    }
    if (isTrain(pt)) {
      var scheduled = weekCoverage(monday(today)).days[dowIdx(today)];
      return workoutPreview(pt, "Aujourd’hui", scheduled && scheduled.session);
    }
    return '<section class="tile today rest"><p class="lbl">Aujourd\'hui</p><h2 class="big">Repos</h2><p class="mus">Récupère : c\'est au repos que le muscle se construit.</p>' + nextLine(nextPlanned(today)) +
      '<button class="btn wide" data-act="choose">M\'entraîner quand même</button></section>';
  }
  function ruleTile(ph) {
    return '<section class="tile"><div class="tile-h"><h2 class="tt">Consigne du moment</h2><span class="pill">' + esc(ph.name) + "</span></div><p>" + esc(ph.rule) + "</p>" +
      (ph.key === "suite" ? '<button class="btn wide" data-act="cycle-new">Nouveau cycle de 10 semaines</button>' : "") +
      (ph.fetes ? '<p class="fetes">Peu de temps pendant les fêtes ? Choisis le format court.</p>' : "") +
      '<p class="small">Le minuteur suit chaque exercice. Compte généralement 2 min sur les mouvements principaux et 1 min 30 sur les autres.</p></section>';
  }

  function deltaTxt(d, unit) {
    var r = Math.round(d * 10) / 10;
    return (r > 0 ? "+" : r < 0 ? "−" : "±") + fmtKg(Math.abs(r)) + " " + unit;
  }
  function bodyForm() {
    return '<form class="bw-form" data-form="bw"><label for="bwIn" class="sr">Poids du jour en kg</label>' +
      '<input id="bwIn" inputmode="decimal" autocomplete="off" placeholder="Poids du jour (kg)">' +
      '<button class="btn solid" type="submit">Noter</button></form>';
  }
  function lastTile() {
    var d = doneSessions()[0];
    if (!d) return '<section class="tile"><h2 class="tt">Dernière séance</h2><p class="small">Rien pour l\'instant. Ta première séance s\'affichera ici.</p></section>';
    var st = sessionStats(d), recs = recordsIn(d);
    return '<section class="tile"><div class="tile-h"><h2 class="tt">Dernière séance</h2><b class="tag ' + d.type + '">' + PLAN[d.type].name + "</b></div>" +
      "<p>" + fmtDate(parseYmd(d.date)) + " · " + plural(st.sets, "série") + " · " + fmtTon(st.ton) + " soulevés" + (st.mins ? " · " + st.mins + " min" : "") + "</p>" +
      (recs.length ? '<p class="rec">' + recsLine(recs) + "</p>" : "") + "</section>";
  }

  /* ---- séance en cours ---- */
/*GUIDE*/
  function elapsedMin(s) { return Math.max(0, Math.floor((Date.now() - s.start) / 60000)); }
  function setCounts(s) {
    var d = 0, t = 0;
    s.ex.forEach(function (e) { e.sets.forEach(function (x) { t++; if (x.ok) d++; }); });
    return { done: d, total: t };
  }
  function updateProgress() {
    var s = activeSession(), b = document.getElementById("wkBar"), t = document.getElementById("wkCount");
    if (!s || !b || !t) return;
    var c = setCounts(s);
    b.style.width = (c.total ? c.done / c.total * 100 : 0).toFixed(1) + "%";
    t.textContent = c.done + " / " + plural(c.total, "série");
    updateGuide(s);
    refreshEta(s, true);
  }
  function viewWorkout(s) {
    var P = PLAN[s.type], ph = phaseOf(new Date(s.start)), c = setCounts(s);
    var single = state.settings.single && s.ex.length > 0;
    var h = '<section class="wk ' + s.type + (single ? ' single' : '') + '">' +
      '<div class="wk-head"><div><p class="lbl">' + (s.short ? "Format court" : "Séance en cours") + (atGym(s) ? " · salle" : "") + '</p><h1 class="big">' + P.name + "</h1></div>" +
      '<div class="workout-mode">' + seg("workout-view", single ? "single" : "list", [["list","Liste"],["single","Un exo"]]) + '</div></div>' +
      '<div class="prog"><span id="wkBar" style="width:' + (c.total ? c.done / c.total * 100 : 0).toFixed(1) + '%"></span></div>' +
      '<div class="progress-info"><span id="wkCount">' + c.done + " / " + plural(c.total, "série") + '</span><span><b id="wkClock">' +
      elapsedMin(s) + '</b> min</span><button id="time-left" data-act="time-left"></button></div>';
    var tip = '<p><b>' + esc(ph.name) + " ·</b> " + esc(s.short ? "Format court. Garde de la marge, ton programme habituel reste intact." : ph.wk || ph.rule) + '</p><p class="small">' + esc(warmupTxt(s)) + "</p>";
    h += single ? '<div id="guide">' + guideControls(s) + '</div>' : '<section class="tile tip">' + tip + '</section>';
    if (!s.ex.length) h += '<p class="empty">Séance vide. Ajoute tes exos : l\'appli te les reproposera la prochaine fois.</p>';
    if (single) {
      var index = exercisePosition(s);
      h += exCard(s, s.ex[index], index) +
        '<details class="tip guide-tip"><summary>Consignes et échauffement</summary>' + tip + '</details>';
    } else {
      h += s.ex.map(function (e, i) { return exCard(s, e, i); }).join("");
      h += '<button class="ghost-add addex" data-act="addex">+ Ajouter un exo</button>';
    }
    h += '<div class="wk-end">' + (single ? '<button class="link guide-finish" data-act="finish"' + (c.done === c.total ? " hidden" : "") + '>Terminer la séance</button>' :
      '<button class="cta" data-act="finish">Terminer la séance</button>') +
      '<div class="wk-sub"><button class="link" data-act="leave">Revenir plus tard</button><button class="link danger" data-act="abandon">Supprimer la séance</button></div></div></section>';
    return h;
  }
  function unitTxt(X) { return X.bw ? "" : X.gym ? " · " + X.gym : X.ez ? " · poids de la barre" : X.mult === 2 ? " · par haltère" : " · 1 haltère"; }
  function exCard(s, e, i) {
    var X = getEx(e.id, e), a = advise(e.id, s.id);
    var allOk = e.sets.length > 0 && e.sets.every(function (x) { return x.ok; });
    var note = state.notes[e.id];
    var prev = a.last ? normalSets(a.last.e) : [];
    var n = 0, w = 0;
    var rows = e.sets.map(function (x, j) {
      var warm = x.t === "w", lab = warm ? "É" : x.t === "d" ? "D" : String(++n);
      var p = x.t ? null : prev[w++];
      return setRow(X, x, i, j, lab, p && p.ok && p.reps > 0 ? (X.bw || !p.kg ? String(p.reps) : fmtKg(p.kg) + "×" + p.reps) : "–");
    }).join("");
    return '<article class="tile exc' + (allOk ? " done" : "") + '" id="exc-' + i + '">' +
      '<header class="exc-h"><span class="num">' + (allOk ? ICON.check : i + 1) + "</span>" +
      '<div class="exc-t"><h2>' + esc(X.n) + "</h2><p>" + targetTxt(X, normalSets(e).length) + unitTxt(X) + " · repos " + restTxt(X.rest) + "</p></div>" +
      '<button class="more" data-act="exmenu" data-i="' + i + '" aria-label="Options : ' + esc(X.n) + '">' + ICON.more + "</button></header>" +
      (note ? '<p class="pin"><b>Note :</b> ' + esc(note) + "</p>" : "") +
      '<div class="exc-b"><button class="thumb" data-act="exinfo" data-id="' + e.id + '" aria-label="Comment faire : ' + esc(X.n) + '">' + animTag(e.id, "anim", "Animation : " + X.n) + "</button>" +
      '<div class="exc-side"><p class="hint ' + a.kind + '">' + esc(a.msg) + "</p>" + (X.noFail ? '<p class="warn">Pas d\'échec sur cet exo.</p>' : "") + "</div></div>" +
      '<div class="sets"><div class="sets-h"><span>Série</span><span>Avant</span><span>' + (X.bw ? "" : "kg") + "</span><span>Reps</span><span></span></div>" + rows + "</div>" +
      '<div class="quick-reps">' + quickReps(e, i) + '</div>' +
      '<div class="set-btns"><button class="ghost-add" data-act="delset" data-i="' + i + '">− Retirer une série</button><button class="ghost-add" data-act="addset" data-i="' + i + '">+ Ajouter une série</button></div></article>';
  }
  // Le raccourci ne change ni la charge ni la marge et ne coche jamais la série.
  function quickTarget(e) {
    var j = e.sets.findIndex(function (x) { return !x.t && !x.ok; });
    if (j < 1) return null;
    var x = e.sets[j], prev = e.sets[j - 1];
    if (x.reps != null || !prev.ok || prev.t || !setValue(prev.reps, false)) return null;
    if (!getEx(e.id, e).bw && (!x.kg || x.kg !== prev.kg)) return null;
    return { j: j, count: normalSets({ sets: e.sets.slice(0, j + 1) }).length, reps: prev.reps };
  }
  function quickReps(e, i) {
    var t = quickTarget(e);
    if (!t) return "";
    var choices = [t.reps - 1, t.reps, t.reps + 1].filter(function (n) { return n >= 1 && n <= 200; });
    return '<span>Reps · série ' + t.count + '</span>' + choices.map(function (n) {
      return '<button data-act="quick-reps" data-i="' + i + '" data-j="' + t.j + '" data-v="' + n +
        '" aria-label="Préremplir la série ' + t.count + ' avec ' + n + ' reps">' + n + '</button>';
    }).join("");
  }
  function refreshQuick(i) {
    var s = activeSession(), card = document.getElementById("exc-" + i);
    if (!s || !card || !s.ex[i]) return;
    var e = s.ex[i], t = quickTarget(e), field = t && document.getElementById("rp-" + i + "-" + t.j);
    card.querySelector(".quick-reps").innerHTML = field && !field.value ? quickReps(e, i) : "";
  }
  function applyQuick(i, j, n) {
    var s = activeSession(), e = s && s.ex[i], t = e && quickTarget(e);
    var field = document.getElementById("rp-" + i + "-" + j);
    if (!t || t.j !== j || !field || field.value || !setValue(n, false) || Math.abs(n - t.reps) > 1) return;
    field.value = String(n);
    field.dispatchEvent(new Event("input", { bubbles: true }));
    var ok = field.closest(".set").querySelector(".ok");
    ok.focus({ preventScroll: true });
    var bottom = (state.timer ? timerEl : $(".tabs")).getBoundingClientRect().top;
    if (ok.getBoundingClientRect().bottom > bottom || ok.getBoundingClientRect().top < 0) ok.scrollIntoView({ block: "center" });
  }
  function showQuick(i) {
    var card = document.getElementById("exc-" + i);
    var quick = card && card.querySelector(".quick-reps:not(:empty)");
    if (!quick || !state.timer || sheetBg || state.view !== "seance") return;
    var bottom = timerEl.getBoundingClientRect().top - 8;
    var over = quick.getBoundingClientRect().bottom - bottom;
    if (over > 0) window.scrollBy(0, Math.ceil(over));
  }
  function setRow(X, x, i, j, lab, prevTxt) {
    var kg = X.bw ? '<span class="bwcell">–</span>'
      : '<input class="in-kg" data-f="kg" id="kg-' + i + "-" + j + '" inputmode="decimal" autocomplete="off" enterkeyhint="next" aria-label="Série ' + (j + 1) + ', charge en kg" placeholder="kg" value="' + fmtKg(x.kg) + '">';
    var kind = x.t === "w" ? "échauffement" : x.t === "d" ? "dégressive" : "normale";
    return '<div class="set' + (x.ok ? " done" : "") + (x.t === "w" ? " warm" : "") + '" data-i="' + i + '" data-j="' + j + '">' +
      '<button class="sn" data-act="stype" aria-label="Série ' + (j + 1) + " : " + kind + '. Changer le type">' + lab + '</button><span class="prev">' + prevTxt + "</span>" + kg +
      '<input class="in-reps" data-f="reps" id="rp-' + i + "-" + j + '" inputmode="numeric" autocomplete="off" enterkeyhint="done" aria-label="Série ' + (j + 1) + ', répétitions" placeholder="' + (X.bw && !X.hi ? "reps" : repRange(X)) + '" value="' + (x.reps == null ? "" : x.reps) + '">' +
      '<button class="ok" data-act="ok" aria-pressed="' + (x.ok ? "true" : "false") + '" aria-label="Valider la série ' + (j + 1) + '">' + ICON.check + "</button></div>";
  }
  function refreshCard(i) {
    var s = activeSession(), el = document.getElementById("exc-" + i);
    if (!s || !el || !s.ex[i]) return;
    var tmp = document.createElement("div");
    tmp.innerHTML = exCard(s, s.ex[i], i);
    var fresh = tmp.firstChild;
    el.parentNode.replaceChild(fresh, el);
    Anim.mount(fresh);
    gifSync(fresh);
    updateProgress();
  }
  function markCard(i) {
    var s = activeSession(), el = document.getElementById("exc-" + i);
    if (!s || !el) return;
    var allOk = s.ex[i].sets.every(function (x) { return x.ok; });
    el.classList.toggle("done", allOk);
    var nm = el.querySelector(".num");
    if (nm) nm.innerHTML = allOk ? ICON.check : String(i + 1);
    refreshQuick(i);
    updateProgress();
  }

  /* ---- exos ---- */
  function exTile(id) {
    var X = getEx(id);
    return '<button class="ext" data-act="exinfo" data-id="' + id + '">' + animTag(id, "", X.n) + "<b>" + esc(X.n) + "</b><small>" + targetTxt(X) + "</small></button>";
  }
  function gymIds() { return Object.keys(EX).filter(function (id) { return EX[id].gym; }); }
  function viewExos() {
    var h = '<h1 class="vt">Les exos</h1><p class="sub">Touche un exo pour les consignes. En rouge : le muscle qui bosse.</p>';
    ["push", "pull"].forEach(function (t) {
      h += '<h2 class="grp ' + t + '">' + PLAN[t].name + " <small>" + PLAN[t].mus + "</small></h2>" +
        '<div class="exgrid">' + PLAN[t].ex.map(exTile).join("") + "</div>";
    });
    h += '<h2 class="grp">Sans barre EZ <small>en attendant la barre</small></h2><div class="exgrid">' + ["bo_row", "chest_row", "db_curl"].map(exTile).join("") + "</div>";
    h += '<h2 class="grp">En option <small>pour varier les triceps</small></h2><div class="exgrid">' + ["skull_ez"].map(exTile).join("") + "</div>";
    h += '<h2 class="grp legs">JAMBES <small>à piocher pour ta séance jambes</small></h2><div class="exgrid">' + PLAN.legs.lib.map(exTile).join("") + "</div>";
    h += '<h2 class="grp pull">Salle <small>Machines et poulies</small></h2><div class="exgrid">' + gymIds().map(exTile).join("") + "</div>";
    h += '<h2 class="grp">Mes exos <small>créés par toi</small></h2>' +
      (state.custom.length ? '<div class="exgrid">' + state.custom.map(function (c) { return exTile(c.id); }).join("") + "</div>" : '<p class="small">Aucun pour l\'instant.</p>') +
      '<button class="btn wide" data-act="custom-new">Créer un exo</button>';
    return h;
  }
  function exSheet(id, count) {
    var X = getEx(id), act = activeSession(), place = act && state.inWorkout ? placeOf(act) : state.settings.where;
    if (X.gym) place = "salle";
    var rec = recordTxt(id, place), note = state.notes[id];
    var rule = X.bw ? "Ajoute une rep quand tu maîtrises le mouvement. Garde de la marge."
      : "Complète toutes tes séries au haut de la fourchette, avec de la marge, avant de monter la charge.";
    var alt = X.alt ? '<p class="small">Sans barre EZ : ' + esc(EX[X.alt].n) + ".</p>" : X.altOf ? '<p class="small">Remplace « ' + esc(EX[X.altOf].n) + " » tant que t'as pas la barre EZ.</p>" : "";
    return '<div class="sh-xw"><button class="sh-x" data-act="close" aria-label="Fermer"></button></div>' +
      '<div class="sh-anim">' + animTag(id, "", "Animation : " + X.n) + "</div>" +
      (GIF[id] && !window.GROTTE_PREVIEW ? '<p class="small exa-src">Animation 3D : ExerciseDB (gratuit) · © Gym visual. En rouge : les muscles qui travaillent.' + (NATIVE ? " Gardée sur le téléphone après le 1er affichage." : "") + "</p>" : "") +
      '<h2 class="sh-t">' + esc(X.n) + '</h2><p class="sh-m">' + esc(X.mus) + "</p>" +
      '<div class="sh-row"><span><b>' + targetTxt(X, count) + "</b><small>séries × reps</small></span><span><b>" + restTxt(X.rest) + "</b><small>repos</small></span>" +
      "<span><b>" + (rec || "Pas encore") + "</b><small>record · " + place + "</small></span></div>" +
      (X.cues.length ? '<ol class="cues">' + X.cues.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ol>" : "") +
      zoomHtml(id) +
      (note ? '<p class="pin"><b>Note :</b> ' + esc(note) + "</p>" : "") +
      '<p class="small">' + esc(rule) + "</p>" + alt +
      '<div class="btns"><button class="btn" data-act="note" data-id="' + id + '">' + (note ? "Modifier la note" : "Ajouter une note") + "</button>" +
      (X.custom && !X.gone ? '<button class="btn" data-act="custom-del" data-id="' + id + '">Supprimer l\'exo</button>' : "") +
      '<button class="btn solid" data-act="close">Fermer</button></div>';
  }

  /* ---- progrès ---- */
  function lineChart(pts, o) {
    var W = 340, H = 168, L = 40, R = 16, T = 18, B = 26;
    if (!pts.length) return "";
    var ys = pts.map(function (p) { return p.y; });
    if (o.ref != null) ys.push(o.ref);
    var mn = Math.min.apply(null, ys), mx = Math.max.apply(null, ys);
    var pad = Math.max(o.minPad || 1, (mx - mn) * 0.15);
    var raw = (mx - mn + 2 * pad) / 3, pw = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / pw;
    var step = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * pw;
    var lo = Math.floor((mn - pad) / step) * step, hi = Math.ceil((mx + pad) / step) * step;
    var ticks = [];
    for (var tv = lo; tv <= hi + step / 1000; tv += step) ticks.push(Math.round(tv * 1000) / 1000);
    var t0 = pts[0].t, t1 = pts[pts.length - 1].t;
    var X = function (t) { return t1 === t0 ? L + (W - L - R) / 2 : L + (t - t0) / (t1 - t0) * (W - L - R); };
    var Y = function (v) { return T + (hi - v) / (hi - lo) * (H - T - B); };
    var g = "";
    ticks.forEach(function (v) {
      var y = Y(v);
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" class="gl"/>' +
        '<text x="' + (L - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="ax">' + (v >= 1000 ? fmtInt(v) : fmtKg(Math.round(v * 10) / 10)) + "</text>";
    });
    if (o.ref != null) {
      var yr = Y(o.ref);
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yr.toFixed(1) + '" y2="' + yr.toFixed(1) + '" class="refl"/>' +
        '<text x="' + (L + 4) + '" y="' + (yr - 5).toFixed(1) + '" text-anchor="start" class="ax">' + esc(o.refLabel || "") + "</text>";
    }
    var line = pts.map(function (p, k) { return (k ? "L" : "M") + X(p.t).toFixed(1) + " " + Y(p.y).toFixed(1); }).join(" ");
    var area = pts.length > 1 ? '<path class="ar" d="' + line + " L" + X(t1).toFixed(1) + " " + (H - B) + " L" + X(t0).toFixed(1) + " " + (H - B) + ' Z"/>' : "";
    var dots = pts.map(function (p, k) { return '<circle cx="' + X(p.t).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="' + (k === pts.length - 1 ? 5 : 2.6) + '" class="' + (k === pts.length - 1 ? "pe" : "pd") + '"/>'; }).join("");
    var lp = pts[pts.length - 1];
    var lx = X(lp.t), anchor = lx > W - 70 ? "end" : "middle";
    var lab = '<text x="' + lx.toFixed(1) + '" y="' + (Y(lp.y) - 10).toFixed(1) + '" text-anchor="' + anchor + '" class="pl">' + esc(o.fmt(lp.y)) + "</text>";
    var xl = '<text x="' + X(t0).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="' + (pts.length > 1 ? "start" : "middle") + '" class="ax">' + fmtShort(new Date(t0)) + "</text>" +
      (pts.length > 1 ? '<text x="' + X(t1).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="end" class="ax">' + fmtShort(new Date(t1)) + "</text>" : "");
    return '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.label) + '">' + g + area + (pts.length > 1 ? '<path class="ln" d="' + line + '"/>' : "") + dots + lab + xl + "</svg>";
  }
  function chips(act, cur, items) {
    return '<div class="chips" role="tablist">' + items.map(function (it) {
      return '<button class="chipb" role="tab" aria-selected="' + (it[0] === cur) + '" data-act="' + act + '" data-id="' + it[0] + '">' + esc(it[1]) + "</button>";
    }).join("") + "</div>";
  }
/*MOIS*/
  function viewProgres() {
    var tabs = [["bilan", "Bilan"], ["mois", "Mois"], ["corps", "Corps"], ["exos", "Exos"], ["histo", "Historique"]];
    var h = '<h1 class="vt">Progrès</h1><div class="ptabs" role="tablist">' + tabs.map(function (t) {
      return '<button role="tab" aria-selected="' + (state.progTab === t[0]) + '" data-act="ptab" data-v="' + t[0] + '">' + t[1] + "</button>";
    }).join("") + "</div>";
    if (state.progTab === "corps") return h + progCorps();
    if (state.progTab === "mois") return h + monthReport();
    if (state.progTab === "exos") return h + progExos();
    if (state.progTab === "histo") return h + progHisto();
    return h + progBilan();
  }
  function progBilan() {
    var done = doneSessions(), tot = { sets: 0, ton: 0 };
    done.forEach(function (s) { var st = sessionStats(s); tot.sets += st.sets; tot.ton += st.ton; });
    var h = '<section class="stats"><div><b>' + done.length + "</b><small>séance" + (done.length > 1 ? "s" : "") + "</small></div><div><b>" + tot.sets + "</b><small>séries</small></div><div><b>" + fmtTon(tot.ton) + "</b><small>soulevés</small></div></section>";

    var w = monday(new Date()), cur = weekAgg(w), prev = weekAgg(addDays(w, -7));
    h += '<h2 class="st">Cette semaine</h2><section class="tile"><div class="cmp">' +
      "<div><small>Séances</small><b>" + cur.n + "</b><em>" + prev.n + "</em></div>" +
      "<div><small>Séries</small><b>" + cur.sets + "</b><em>" + prev.sets + "</em></div>" +
      "<div><small>Soulevé</small><b>" + fmtTon(cur.ton) + "</b><em>" + fmtTon(prev.ton) + "</em></div></div>" +
      '<p class="small">En petit : la semaine dernière entière.</p></section>';
    h += splitProgress(w) + directProgress(w) + stepsSection();

    var mw = muscleWeek(w), ml = muscleLast(), now = Date.now(), mx = 20;
    MUS.forEach(function (m) { if ((mw[m[0]] || 0) > mx) mx = mw[m[0]]; });
    h += '<h2 class="st">Muscles</h2><section class="tile"><div class="mrows">' + MUS.filter(function (m) { return m[0] !== "abdos" || mw.abdos || ml.abdos; }).map(function (m) {
      var v = mw[m[0]] || 0, last = ml[m[0]], age = last ? now - last : null;
      var st = age == null ? ["", "—"] : ["", age < DAY ? Math.max(0, Math.floor(age / 3600000)) + " h" : Math.floor(age / DAY) + " j"];
      return '<div class="mrow"><span class="mn">' + m[1] + '</span><span class="mb" style="--t:' + (10 / mx * 100).toFixed(1) + '%"><i style="width:' + Math.min(100, v / mx * 100).toFixed(1) + '%"></i></span><b>' + fmtKg(v) + '</b><em class="' + st[0] + '">' + st[1] + "</em></div>";
    }).join("") + "</div>" +
      '<p class="small">Séries par muscle cette semaine (muscle secondaire = demi-série). Le trait marque 10 séries. À droite, le temps écoulé depuis le dernier travail direct. Tiens compte de tes sensations.</p></section>';

    h += '<h2 class="st">Régularité</h2><section class="tile"><div class="weeks">';
    var w0 = w >= BULK_END ? addDays(w, -7 * (TOTAL_WEEKS - 1)) : monday(START);
    for (var k = 0; k < TOTAL_WEEKS; k++) {
      var ws = addDays(w0, k * 7), slots = weekCoverage(ws).slots, cells = "";
      for (var c = 0; c < slots.length; c++) cells += '<i class="' + (slots[c].session ? slots[c].type : "") + '"></i>';
      h += '<div class="wkcol' + (ws.getTime() === w.getTime() ? " now" : "") + (ws > w ? " fut" : "") + '"><div class="cells">' + cells + "</div><small>S" + (k + 1) + "</small></div>";
    }
    var sk = streak();
    h += '</div><p class="small">Une case par séance du planning actuel, jusqu’au ' + dayMonth(addDays(w0, TOTAL_WEEKS * 7 - 1)) + ". Un Push en plus ne remplace pas un Pull." + (sk ? " " + plural(sk, "semaine") + " complète" + (sk > 1 ? "s" : "") + " de suite." : "") + "</p></section>";
    return h;
  }
  function splitProgress(w) {
    var plan = state.settings.plan, past = weekSessions(w);
    var rows = ["push", "pull"].map(function (type) {
      var goal = plan.filter(function (t) { return t === type; }).length;
      var done = past.filter(function (s) { return s.type === type; }).length;
      if (!goal && !done) return "";
      return '<div class="mrow pp ' + type + '"><span>' + TYPE_LAB[type] + '</span><span class="mb"><i style="width:' +
        (goal ? Math.min(100, done * 100 / goal) : 0) + '%"></i></span><b>' + done + ' / ' + (goal || "–") + '</b></div>';
    }).join("");
    return rows ? '<h2 class="st">Push / Pull · séances de la semaine</h2><section class="tile"><div class="mrows pp-progress">' + rows +
      '</div><p class="small">Séances terminées sur les séances prévues. Le format court compte aussi.</p></section>' : "";
  }
  function directProgress(w) {
    var plan = weeklyOutline(state.settings.plan, state.settings.where), done = {};
    weekSessions(w).forEach(function (s) {
      s.ex.forEach(function (e) {
        var n = workSets(e).length;
        getEx(e.id, e).pm.forEach(function (m) { done[m] = (done[m] || 0) + n; });
      });
    });
    var list = MUS.filter(function (m) { return plan.direct[m[0]] || done[m[0]]; });
    if (!list.length) return "";
    return '<h2 class="st">Séries directes · faites / prévues</h2><section class="tile"><div class="mrows">' +
      list.map(function (m) {
        var goal = plan.direct[m[0]] || 0, n = done[m[0]] || 0;
        return '<div class="mrow direct"><span>' + m[1] + '</span><span class="mb"><i style="width:' +
          (goal ? Math.min(100, n * 100 / goal) : 0) + '%"></i></span><b>' + n + ' / ' + (goal || "–") + '</b></div>';
      }).join("") + '</div><p class="small">Muscle principal uniquement. Prévision du planning actuel en format complet, ' +
      (state.settings.where === "salle" ? "à la salle" : "à la maison") + '. Ce repère ne tient pas compte des séances écourtées ou des remplacements.</p></section>';
  }
  function progCorps() {
    var bpts = state.body.map(function (e) { return { t: parseYmd(e.d).getTime(), y: e.kg }; });
    var h = '<h2 class="st">Poids du corps</h2><section class="tile">' +
      (bpts.length ? lineChart(bpts, { ref: bpts.length > 1 ? bpts[0].y : null, refLabel: "départ " + fmtKg(bpts[0].y) + " kg", fmt: function (v) { return fmtKg(v) + " kg"; }, label: "Courbe du poids du corps", minPad: 1 }) : '<p class="small">Aucune pesée. Note ton poids pour voir la courbe.</p>') +
      bodyForm() + "</section>";

    var key = state.measKey, list = state.measures.filter(function (e) { return e.k === key; });
    h += '<h2 class="st">Mensurations</h2><section class="tile">' + chips("meas-key", key, MEAS);
    if (list.length) {
      var first = list[0], last = list[list.length - 1];
      h += lineChart(list.map(function (e) { return { t: parseYmd(e.d).getTime(), y: e.v }; }), { fmt: function (v) { return fmtKg(v) + " cm"; }, label: "Courbe : " + MEAS_NAME[key], minPad: 1 }) +
        '<p class="small"><b>' + fmtKg(last.v) + " cm</b> le " + fmtShort(parseYmd(last.d)) + (list.length > 1 ? " · " + deltaTxt(last.v - first.v, "cm") + " depuis le " + fmtShort(parseYmd(first.d)) : "") + "</p>";
    } else {
      h += '<p class="small">Aucune mesure pour « ' + MEAS_NAME[key] + " ». Mesure au même endroit, muscle relâché, toutes les 2 semaines.</p>";
    }
    h += '<form class="bw-form" data-form="meas"><label for="msIn" class="sr">' + MEAS_NAME[key] + ' en cm</label><input id="msIn" inputmode="decimal" autocomplete="off" placeholder="' + MEAS_NAME[key] + ' (cm)"><button class="btn solid" type="submit">Noter</button></form></section>';

    h += '<h2 class="st">Photos avant / après</h2><section class="tile">';
    if (state.photos === null) {
      if (state.mode !== "loading" && !state.photosLoading) loadPhotos();
      h += '<p class="small">Chargement des photos…</p>';
    } else {
      var ph = state.photos;
      if (state.photosErr) h += '<p class="small">Photos injoignables pour l\'instant.</p>';
      if (ph.length >= 2) {
        var a = ph[0], b = ph[ph.length - 1];
        h += '<div class="cmp-ph"><figure><img alt="Photo du ' + fmtShort(parseYmd(a.d)) + '" src="' + esc(a.img) + '"><figcaption>' + fmtShort(parseYmd(a.d)) + '</figcaption></figure>' +
          '<figure><img alt="Photo du ' + fmtShort(parseYmd(b.d)) + '" src="' + esc(b.img) + '"><figcaption>' + fmtShort(parseYmd(b.d)) + "</figcaption></figure></div>";
      }
      if (ph.length) {
        h += '<div class="thumbs">' + ph.slice().reverse().map(function (p) {
          return '<button class="th" data-act="photo-open" data-id="' + p.id + '"><img alt="Photo du ' + fmtShort(parseYmd(p.d)) + '" src="' + esc(p.img) + '"><small>' + fmtShort(parseYmd(p.d)) + "</small></button>";
        }).join("") + "</div>";
      } else if (!state.photosErr) {
        h += '<p class="small">Aucune photo. Prends-en une aujourd\'hui : même endroit, même lumière, même pose. Puis une toutes les 2 semaines.</p>';
      }
      if (ph.length < 60 && !state.photosErr) h += '<label class="btn solid filebtn"><input type="file" accept="image/*" data-file="photo" class="sr">Ajouter une photo</label>';
      h += '<p class="small">' + (state.mode === "db" ? "Photos privées, gardées dans ton compte Claude." : "Photos gardées sur cet appareil seulement.") + "</p>";
    }
    h += "</section>";
    return h;
  }
  function progExos() {
    var done = doneSessions(), ids = [], seen = {};
    done.forEach(function (s) { s.ex.forEach(function (e) { if (!seen[e.id] && workSets(e).length) { seen[e.id] = 1; ids.push(e.id); } }); });
    var order = LIB.push.concat(LIB.pull, LIB.legs, LIB_G.push, LIB_G.pull, LIB_G.legs);
    ids.sort(function (a, b) { var x = order.indexOf(a), y = order.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
    if (!ids.length) return '<section class="tile"><p class="small">Valide des séries pendant tes séances : la courbe et les records de chaque exo apparaîtront ici.</p></section>';
    if (ids.indexOf(state.progEx) < 0) state.progEx = ids[0];
    var id = state.progEx, X = getEx(id);
    var history = done.filter(function (s) { return s.ex.some(function (e) { return e.id === id && workSets(e).length; }); });
    var where = state.progWhere || state.settings.where;
    if (!history.some(function (s) { return placeOf(s) === where; })) where = placeOf(history[0]);
    var mixed = history.some(function (s) { return placeOf(s) !== where; });
    var r = recordsOf(id, null, where), weighted = !X.bw && !!r.e1;
    var metrics = weighted ? [["e1", "1RM estimé"], ["kg", "Charge"], ["vol", "Volume"], ["reps", "Reps"]] : [["e1", "Meilleure série"], ["reps", "Reps totales"]];
    if (!metrics.some(function (m) { return m[0] === state.progMetric; })) state.progMetric = "e1";
    var mt = state.progMetric, pts = [], rows = [];
    history.reverse().forEach(function (s) {
      if (placeOf(s) !== where) return;
      s.ex.forEach(function (e) {
        if (e.id !== id) return;
        var ws = workSets(e);
        if (!ws.length) return;
        var y;
        if (mt === "kg") y = Math.max.apply(null, ws.map(function (x) { return x.kg || 0; }));
        else if (mt === "vol") y = ws.reduce(function (a, x) { return a + (x.kg || 0) * x.reps * volumeFactor(X); }, 0);
        else if (mt === "reps") y = ws.reduce(function (a, x) { return a + x.reps; }, 0);
        else y = Math.round(bestSet(id, e).sc * 10) / 10;
        pts.push({ t: parseYmd(s.date).getTime() + (s.start % DAY) / 1000, y: y });
        rows.push({ s: s, e: e });
      });
    });
    var unit = (mt === "reps" || (!weighted && mt === "e1")) ? " reps" : " kg";
    var cap = mt === "kg" ? "La charge la plus lourde de chaque séance."
      : mt === "vol" ? "Le total kg × reps de chaque séance sur cet exo."
        : mt === "reps" ? "Le total de reps de chaque séance sur cet exo."
          : weighted ? "Force estimée : ce que tu pourrais soulever 1 fois, calculé depuis ta meilleure série." : "Ta meilleure série en reps.";
    var h = '<section class="tile">' + chips("prog-ex", id, ids.map(function (i) { return [i, getEx(i).s]; })) +
      '<div class="prog-place"><span>' + esc(X.n) + '</span>' +
      (mixed ? seg("prog-where", where, [["maison", "Maison"], ["salle", "Salle"]]) : '<small>' + (where === "salle" ? "Salle" : "Maison") + '</small>') + '</div>' +
      '<div class="seg full gap" role="group">' + metrics.map(function (m) { return '<button data-act="metric" data-v="' + m[0] + '" aria-pressed="' + (m[0] === mt) + '">' + m[1] + "</button>"; }).join("") + "</div>" +
      lineChart(pts, { fmt: function (v) { return (v >= 1000 ? fmtInt(v) : fmtKg(v)) + unit; }, label: "Progression : " + X.n, minPad: mt === "vol" ? 20 : mt === "reps" ? 2 : 1 }) +
      '<p class="small">' + cap + "</p>";
    var prev = rows[rows.length - 1].s;
    h += comparisonHtml(prev, id);
    var a = advise(id, null, prev);
    if (a.kind === "stall") h += '<p class="warnline">' + esc(a.msg) + "</p>";
    h += '<ul class="plist">' + rows.slice(-5).reverse().map(function (r) {
      return "<li><span>" + fmtShort(parseYmd(r.s.date)) + "</span><b>" + perfText(id, r.e) + "</b></li>";
    }).join("") + "</ul></section>";

    var rr = [];
    var dt = function (o) { return fmtShort(parseYmd(o.date)); };
    if (weighted) {
      rr.push(["Charge max", fmtKg(r.kg.v) + " kg × " + r.kg.reps, dt(r.kg)]);
      rr.push(["1RM estimé", fmtKg(Math.round(r.e1.v * 10) / 10) + " kg", dt(r.e1)]);
      rr.push(["Meilleure série", fmtKg(r.vol.kg) + " kg × " + r.vol.reps, dt(r.vol)]);
    }
    if (r.reps) rr.push(["Max de reps", r.reps.v + " reps" + (weighted && r.reps.kg ? " à " + fmtKg(r.reps.kg) + " kg" : ""), dt(r.reps)]);
    h += '<h2 class="st">Records · ' + esc(X.s) + ' · ' + where + '</h2><section class="tile"><ul class="plist recs">' + rr.map(function (x) {
      return "<li><span>" + x[0] + "</span><b>" + x[1] + "<small>" + x[2] + "</small></b></li>";
    }).join("") + "</ul></section>";
    return h;
  }
/*CARNET*/
  function progHisto() {
    var done = doneSessions();
    if (!done.length) return '<section class="tile"><p class="small">Rien de gravé pour l\'instant.</p></section>';
    return '<div class="hist">' + done.map(function (s) {
      var st = sessionStats(s), open = !!state.histOpen[s.id];
      return '<article class="hi-it"><button class="hi-h" data-act="hist-toggle" data-id="' + s.id + '" aria-expanded="' + open + '">' +
        '<span class="tag ' + s.type + '">' + PLAN[s.type].name + (atGym(s) ? " · salle" : "") + '</span><span class="hd">' + fmtDate(parseYmd(s.date)) + '</span><span class="hm">' + plural(st.sets, "série") + (st.mins ? " · " + st.mins + " min" : "") + "</span></button>" +
        (open ? historyBody(s, st) : "") +
        "</article>";
    }).join("") + "</div>";
  }

  /* ---- règles ---- */
  function seg(act, cur, opts) {
    return '<div class="seg" role="group">' + opts.map(function (o) {
      return '<button data-act="' + act + '" data-v="' + o[0] + '" aria-pressed="' + (String(cur) === String(o[0])) + '">' + o[1] + "</button>";
    }).join("") + "</div>";
  }
  function protTxt() {
    var t = fdTargets();
    return t ? "Dans Bouffe, la cible estimée est de " + t.p + " g de protéines par jour. Adapte-la à ta situation."
      : "Retrouve tes repas et ton objectif dans Bouffe.";
  }
  function viewRegles() {
    var today = dayStart(new Date());
    var phases = [
      [(START.getMonth() === addDays(TECH_END, -1).getMonth() ? START.getDate() : fmtShort(START)) + " → " + fmtShort(addDays(TECH_END, -1)), "Technique", "Stop à 2-3 reps de l'échec.", START, TECH_END],
      [fmtShort(TECH_END) + " → " + fmtShort(addDays(BULK_END, -1)), "Progression", "Garde 1 à 2 reps de marge. La technique passe en premier.", TECH_END, BULK_END],
      [fmtShort(FETES_START) + " → " + fmtShort(addDays(FETES_END, -1)), "Fêtes", "Le format court réduit le nombre de séries pour une seule séance.", FETES_START, FETES_END],
      ["Dès le " + dayNum(BULK_END) + " " + MOIS[BULK_END.getMonth()], "Bilan", "Vérifie ta progression et choisis ton objectif dans Bouffe.", BULK_END, new Date(2100, 0, 1)]
    ];
    var st = state.settings, nTrain = st.plan.filter(isTrain).length;
    return '<h1 class="vt">Règles</h1>' +
      '<h2 class="st">Le planning</h2><section class="tile"><ul class="ptable">' + JOURS_FULL.map(function (nm, k) {
        return "<li><span>" + nm + '</span><span class="pill ' + st.plan[k] + '">' + TYPE_LAB[st.plan[k]] + "</span></li>";
      }).join("") + "</ul>" +
      '<p class="small">' + plural(nTrain, "séance") + " et " + plural(7 - nTrain, "jour") + " de repos par semaine. Tu peux déplacer tes jours de Push et de Pull sans modifier ton historique.</p>" +
      '<button class="btn wide" data-act="plan-edit">Modifier le planning</button></section>' +
      '<h2 class="st">Les phases</h2><section class="tile"><ol class="phases">' + phases.filter(function (p) {
        return p[3] !== FETES_START || (FETES_END > START && FETES_START < BULK_END);
      }).map(function (p) {
        var now = today >= p[3] && today < p[4];
        return "<li><span class=\"pd\">" + p[0] + "</span><b>" + p[1] + (now ? " <em>en cours</em>" : "") + "</b><span>" + p[2] + "</span></li>";
      }).join("") + '</ol><button class="btn wide" data-act="cycle-new">Nouveau cycle de 10 semaines</button></section>' +
      '<h2 class="st">Les règles</h2><section class="tile"><ol class="rules">' + [
        "Échauffement : 1-2 séries légères avant l'exo 1.",
        "Consulte le repos de chaque exo. Ajuste le minuteur de 15 s si besoin.",
        "Descente lente, zéro élan.",
        "Monte la charge quand toutes les séries passent au haut de la fourchette avec de la marge.",
        "Ton maximum à la maison est de " + fmtKg(st.dbMax) + " kg par haltère. Vérifie aussi tes disques.",
        "Note charges, reps et marge pour préparer la séance suivante."
      ].map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ol></section>" +
      '<h2 class="st">Astuces de l\'appli</h2><section class="tile"><ul class="dots">' +
      "<li>Choisis Maison ou Salle. Les charges sont suivies séparément. La séance Jambes reste facultative.</li>" +
      "<li>Les séries ajoutées ou retirées sont mémorisées pour la même séance au même endroit. En format court, le programme complet est préservé.</li>" +
      "<li>Touche l'image d'un exo : comment faire, et le muscle de près (quelle partie travaille et pourquoi, le moment clé, l'erreur classique, une fiche par muscle).</li>" +
      "<li>Les 3 points sur un exo : consignes, disques à charger, note, remplacer.</li>" +
      "<li>Touche le numéro d'une série : échauffement (É) ou dégressive (D). L'échauffement ne compte pas dans les stats.</li>" +
      "<li>La colonne « Avant » reprend les séries normales du dernier format complet au même endroit.</li>" +
      "<li>Après une série, dis combien de reps il te restait : l'appli te dit si tu forces assez.</li>" +
      "</ul></section>" +
      '<h2 class="st">À savoir</h2><section class="tile"><ul class="dots">' +
      "<li>" + esc(protTxt()) + "</li>" +
      "<li>Compare tes séances, ton ressenti et tes mesures sur plusieurs semaines. La balance seule ne distingue pas le muscle du reste.</li>" +
      "</ul></section>" +
      '<h2 class="st">Réglages</h2><section class="tile set-list">' +
      "<div><p>Charge max par haltère<small id=\"dbMaxVal\">" + fmtKg(st.dbMax) + ' kg</small></p><button class="btn" data-act="dbmax-edit">Modifier</button></div>' +
      "<div><p>Poignée d'haltère vide<small>" + fmtKg(st.handle) + ' kg · comprise dans la charge</small></p><button class="btn" data-act="handle-edit">Modifier</button></div>' +
      "<div><p>Barre EZ</p>" + seg("set-ez", st.hasEZ ? 1 : 0, [[0, "Pas encore"], [1, "Je l'ai"]]) + "</div>" +
      "<div><p>Palier de charge</p>" + seg("set-inc", st.inc, [[1, "1 kg"], [2, "2 kg"], [2.5, "2,5 kg"]]) + "</div>" +
      "<div><p>Demander les reps en réserve</p>" + seg("set-rir", st.rir ? 1 : 0, [[1, "Oui"], [0, "Non"]]) + "</div>" +
      "<div><p>Objectif de pas par jour</p>" + seg("set-steps", st.stepGoal, [[6000, "6 000"], [8000, "8 000"], [10000, "10 000"], [12000, "12 000"]]) + "</div>" +
      (CAN_REMIND ? "<div><p>Rappel de séance<small id=\"remVal\">" + remindTxt() + '</small></p><button class="btn" data-act="remind-edit">Régler</button></div>' : "") +
      (CAN_REST ? "<div><p>Alertes de repos<small>Une notification à la fin du chrono. L’écran peut s’éteindre pendant le repos.</small></p>" + seg("set-restnotif", st.restNotif ? 1 : 0, [[1, "Oui"], [0, "Non"]]) + "</div>" : "") +
      '<div><p>Galaxy Watch<small>Prochaine série et repos prolongé de 30 s</small></p><button class="btn" data-act="watch-open">' + (CAN_RELAY ? "Tester" : "Aperçu") + '</button></div>' +
      (CAN_WIDGET ? '<div><p>Widget<small>Séance du jour, calories et protéines restantes, sur l\'écran d\'accueil</small></p><button class="btn" data-act="widget-pin">Ajouter</button></div>' : "") +
      "<div><p>Mes disques<small>" + (st.plates.filter(function (p) { return p.n > 0; }).map(function (p) { return p.n + " × " + fmtKg(p.kg); }).join(", ") || "aucun disque") + '</small></p><button class="btn" data-act="plates-edit">Régler</button></div>' +
      "</section>" +
      '<h2 class="st">Animations</h2><section class="tile"><p class="small" style="margin-top:0">Animations 3D : base gratuite ExerciseDB V1 (AscendAPI), images © Gym visual (gymvisual.com). Usage perso, non commercial. ' +
      "Elles viennent d'Internet : leur serveur voit ton adresse IP et quel exo tu regardes, rien d'autre." +
      (NATIVE ? " L'appli garde chaque animation sur le téléphone après le 1er affichage." : "") +
      " Sans réseau : le dessin de l'appli." + (!NATIVE && !SOLO ? " Ici, sur la page Claude, les images d'Internet sont bloquées : tu vois le dessin." : "") + "</p>" +
      '<p class="small">Muscles en 3D (« Le muscle, de près ») : images faites à partir des modèles anatomiques libres Z-Anatomy (CC BY-SA 4.0), eux-mêmes issus de BodyParts3D (© DBCLS). ' +
      "Couleurs et cadrage : La Grotte ; ces images restent sous CC BY-SA 4.0. Elles sont rangées dans l'appli : pas besoin de réseau.</p></section>" +
      '<h2 class="st">Tes données</h2><section class="tile"><p class="small" style="margin-top:0">' +
      (state.mode === "db" ? "Synchronisation avec ton compte Claude. " : "Données sur cet appareil. Fais une sauvegarde avant de changer d’appareil ou de vider le stockage. ") +
      'Les photos et la clé Gemini restent hors de la copie.</p>' +
      '<div class="btns"><button class="btn solid" data-act="copy-data">Sauvegarder</button><button class="btn" data-act="import-open">Importer</button></div></section>';
  }

  /* ================= Pas (montre connectée) ================= */
  // APK Android 14+ : lecture dans Santé Connect (là où l'appli de la montre range les pas). Sinon : saisie à la main.
  function stepsStatus() {
    var no = { hc: false, granted: false, sdk: 0, app: NATIVE };
    if (!NATIVE || !window.GrotteAndroid.stepsStatus) return no;
    try { var o = JSON.parse(window.GrotteAndroid.stepsStatus()); return { hc: !!o.hc, granted: !!o.granted, sdk: +o.sdk || 0, app: true }; } catch (e) { return no; }
  }
  var stepsLast = 0;
  function stepsSync(force) {
    var st = stepsStatus();
    if (!st.hc || !st.granted) return false;
    if (!force && Date.now() - stepsLast < 60000) return true;
    stepsLast = Date.now();
    native("stepsFetch", 30);
    return true;
  }
  function saveStepsEntry(form) {
    var input = form.querySelector("input"), v = parseInt(String(input.value).replace(/\D/g, ""), 10);
    if (!isFinite(v) || v > 200000) { shake(input); toast("Entre ton nombre de pas, par exemple 7500."); return; }
    state.steps[ymd(new Date())] = Math.round(v);
    state.steps = sanitizeSteps(state.steps);
    saveSteps();
    softRender(true);
    toast("Pas notés : " + fmtInt(v) + ".");
  }
  function stepsForm() {
    return '<form class="bw-form" data-form="steps"><label for="stIn" class="sr">Pas du jour</label>' +
      '<input id="stIn" inputmode="numeric" autocomplete="off" placeholder="Pas du jour (montre)">' +
      '<button class="btn solid" type="submit">Noter</button></form>';
  }
  function stepsTile() {
    var st = stepsStatus(), v = state.steps[ymd(new Date())], goal = state.settings.stepGoal;
    var h = '<section class="tile"><div class="tile-h"><h2 class="tt">Pas</h2><span class="src">' + (st.granted ? "Montre · Santé Connect" : "Saisie à la main") + "</span></div>" +
      '<p class="stp"><b>' + (v != null ? fmtInt(v) : "–") + "</b><span>/ " + fmtInt(goal) + " pas</span></p>" +
      '<div class="prog flat"><span style="width:' + (v ? Math.min(100, v / goal * 100) : 0).toFixed(1) + '%"></span></div>';
    if (st.granted) {
      h += '<p class="small">' + (state.stepsErr ? "Lecture impossible pour l'instant."
        : v == null ? "Rien pour aujourd'hui dans Santé Connect. Ouvre l'appli de ta montre pour synchroniser."
          : "Lu dans Santé Connect" + (state.stepsAt ? " à " + hhmm(state.stepsAt) : "") + ".") +
        ' <button class="link inl" data-act="steps-refresh">Actualiser</button></p>';
    } else {
      h += stepsForm();
      if (st.hc) h += '<button class="btn wide" data-act="steps-connect">Connecter ma montre</button><p class="small">Lit les pas de ta montre dans Santé Connect, sans rien taper.</p>';
      else h += '<p class="small">' + (st.app ? "Lecture automatique de la montre : il faut Android 14 ou plus. Sinon, note le chiffre de ta montre le soir." : "Note tes pas du jour, le soir (montre ou appli Santé du téléphone).") + "</p>";
    }
    return h + "</section>";
  }
  function stepsSection() {
    var today = dayStart(new Date()), goal = state.settings.stepGoal, days = [], mx = goal, any = false;
    for (var k = 13; k >= 0; k--) {
      var d = addDays(today, -k), v = state.steps[ymd(d)];
      days.push({ d: d, v: v == null ? null : v });
      if (v != null) { any = true; if (v > mx) mx = v; }
    }
    var h = '<h2 class="st">Pas</h2><section class="tile">';
    if (!any) return h + '<p class="small" style="margin-top:0">Aucun pas noté sur les 14 derniers jours. Ça se passe sur l\'écran Séance.</p></section>';
    var top = Math.ceil(mx / 2000) * 2000, W = 340, H = 156, L = 44, R = 6, T = 14, B = 24, bw = (W - L - R) / 14;
    var Y = function (x) { return T + (top - x) / top * (H - T - B); };
    var g = "";
    [0, top / 2, top].forEach(function (x) {
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(x).toFixed(1) + '" y2="' + Y(x).toFixed(1) + '" class="gl"/>' +
        '<text x="' + (L - 6) + '" y="' + (Y(x) + 4).toFixed(1) + '" text-anchor="end" class="ax">' + fmtInt(x) + "</text>";
    });
    g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(goal).toFixed(1) + '" y2="' + Y(goal).toFixed(1) + '" class="refl"/>';
    days.forEach(function (o, k) {
      var cx = L + k * bw + bw / 2;
      if (o.v != null) {
        var y = Math.min(Y(o.v), H - B - 2);
        g += '<rect x="' + (cx - bw * 0.3).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw * 0.6).toFixed(1) + '" height="' + (H - B - y).toFixed(1) + '" rx="3" class="bar' + (o.v >= goal ? " hit" : "") + '"/>';
      }
      if (k % 2 === 1) g += '<text x="' + cx.toFixed(1) + '" y="' + (H - 7) + '" text-anchor="middle" class="ax' + (k === 13 ? " axn" : "") + '">' + o.d.getDate() + "</text>";
    });
    var last7 = days.slice(7).filter(function (o) { return o.v != null; });
    var avg = last7.length ? last7.reduce(function (a, o) { return a + o.v; }, 0) / last7.length : 0;
    var hits = last7.filter(function (o) { return o.v >= goal; }).length;
    h += '<div class="cmp"><div><small>Moyenne 7 jours</small><b>' + fmtInt(avg) + "</b></div><div><small>Objectif</small><b>" + fmtInt(goal) + "</b></div><div><small>Jours réussis</small><b>" + hits + "/" + last7.length + "</b></div></div>" +
      '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Pas par jour sur 14 jours">' + g + "</svg>" +
      '<p class="small">14 derniers jours. Pointillé : ton objectif. Barre blanche : objectif atteint.</p></section>';
    return h;
  }
  function privacySheet() {
    openSheet('<h2 class="sh-t">Tes pas et ta vie privée</h2><p class="small">La Grotte lit une seule chose dans Santé Connect : ton nombre de pas par jour. Ces chiffres restent dans l\'appli, sur ton téléphone. L\'appli n\'a pas accès à Internet : rien ne sort. Tu peux couper l\'accès quand tu veux dans Santé Connect.</p><button class="btn solid wide" data-act="close">Compris</button>', "Confidentialité");
  }

  /* ================= Rappels de séance (APK) ================= */
  // Le téléphone affiche une notification à l'heure choisie, les jours de séance du planning (code Android : Remind.java).
  var CAN_REMIND = NATIVE && (function () { try { return typeof window.GrotteAndroid.remindSet === "function"; } catch (e) { return false; } })();
  function remindTxt() { var r = state.settings.remind; return r.on ? pad2(r.h) + ":" + pad2(r.m) + " · les jours de séance" : "Coupé"; }
  function syncRemind(ask) {
    if (!CAN_REMIND) return;
    var r = state.settings.remind;
    native("remindSet", JSON.stringify({ on: !!r.on, h: r.h, m: r.m, ask: !!ask,
      days: state.settings.plan.map(function (t) { return t === "rest" ? "" : TYPE_LAB[t]; }) }));
  }
  function remindGranted() { try { return JSON.parse(window.GrotteAndroid.remindStatus()).granted !== false; } catch (e) { return true; } }
  function remindSheet() {
    var r = state.settings.remind;
    openSheet('<h2 class="sh-t">Rappel de séance</h2><p class="small">Une notification les jours de séance de ton planning. Rien si la séance du jour est déjà faite.</p>' +
      (r.on && !remindGranted() ? '<p class="warn">Notifications bloquées : autorise-les pour La Grotte dans les réglages Android.</p>' : "") +
      '<form data-form="remind" class="frm"><label for="remOn">Rappel</label><select id="remOn"><option value="1"' + (r.on ? " selected" : "") + '>Activé</option><option value="0"' + (r.on ? "" : " selected") + ">Coupé</option></select>" +
      '<label for="remT">Heure</label><input id="remT" type="time" value="' + pad2(r.h) + ":" + pad2(r.m) + '">' +
      '<div class="btns"><button class="btn solid" type="submit">Enregistrer</button><button class="btn" type="button" data-act="rem-test">Tester</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>', "Rappel de séance");
  }
  function saveRemindForm(f) {
    var el = f.querySelector("#remT"), m = /^(\d{1,2}):(\d{2})/.exec(el.value || "");
    if (!m || +m[1] > 23 || +m[2] > 59) { shake(el); toast("Choisis une heure, par exemple 18:00."); return; }
    state.settings.remind = { on: f.querySelector("#remOn").value === "1", h: +m[1], m: +m[2] };
    saveSettings();
    syncRemind(true); // le téléphone demande l'autorisation d'afficher des notifications si besoin
    closeSheet(true);
    softRender(true);
    toast(state.settings.remind.on ? "Rappel à " + pad2(+m[1]) + ":" + pad2(+m[2]) + " les jours de séance." : "Rappel coupé.");
  }
  /* --- Widget d'écran d'accueil (APK) : la page envoie à Android de quoi l'afficher, même appli fermée --- */
  var CAN_WIDGET = NATIVE && (function () { try { return typeof window.GrotteAndroid.widgetSet === "function"; } catch (e) { return false; } })();
  var widgetSent = "";
  function widgetSync() {
    if (!CAN_WIDGET) return;
    var today = ymd(new Date()), t = fdTargets(), e = fdSum(fdList(today));
    var actual = state.sessions.find(function (s) { return s.done && s.date === today; });
    // Android recalcule le jour lui-même : un envoi de la veille reste juste (voir WidgetText.java)
    var snap = JSON.stringify({ plan: state.settings.plan.join("|"), st: ymd(START),
      done: actual ? actual.date : "", doneType: actual ? actual.type : "", fd: today,
      kt: t ? t.k : 0, pt: t ? t.p : 0, ke: Math.round(e.k), pe: Math.round(e.p) });
    if (snap === widgetSent) return;
    widgetSent = snap;
    native("widgetSet", snap);
  }
/*MONTRE*/
  window.__notifTest = function (ok) { toast(ok ? "Notification envoyée : regarde en haut de l'écran." : "Notification impossible : autorise-les dans les réglages Android."); };

/*FOOD*/

  /* ================= Minuteur ================= */
  var actx = null;
  function audioUnlock() {
    try {
      if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
      if (actx && actx.state === "suspended") actx.resume();
    } catch (e) { actx = null; }
  }
  function beep() {
    try {
      if (actx) {
        var t = actx.currentTime;
        [0, 0.24, 0.48].forEach(function (d, k) {
          var o = actx.createOscillator(), g = actx.createGain();
          o.type = "sine"; o.frequency.value = k === 2 ? 990 : 740;
          g.gain.setValueAtTime(0.0001, t + d);
          g.gain.exponentialRampToValueAtTime(0.4, t + d + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.2);
          o.connect(g); g.connect(actx.destination);
          o.start(t + d); o.stop(t + d + 0.22);
        });
      }
    } catch (e) {}
    if (NATIVE) native("vibrate", 0);
    else { try { if (navigator.vibrate) navigator.vibrate([180, 90, 180]); } catch (e) {} }
  }
  function mmss(s) { s = Math.max(0, s); return Math.floor(s / 60) + ":" + pad2(s % 60); }
  // Le repos est propre à l'appareil. Seule son échéance et la référence de la
  // série sont conservées ici, sans l'inclure dans les copies du carnet.
  var REST_KEY = LS_KEY + ".repos";
  function rememberRest() {
    var t = state.timer;
    try {
      if (!t || t.go) { journalStore().removeItem(REST_KEY); return; }
      journalStore().setItem(REST_KEY, JSON.stringify({
        sid: t.sid, id: t.id, j: t.j, kind: t.x.t || "", end: t.end, total: t.total, token: t.token, extended: !!t.extended
      }));
    } catch (e) { /* La séance reste utilisable même sans stockage local. */ }
  }
  function restoreRest(s) {
    var r;
    try { r = JSON.parse(journalStore().getItem(REST_KEY)); } catch (e) {}
    if (!r) return;
    var entry = s && s.ex.find(function (e) { return e.id === r.id; });
    var x = entry && Number.isInteger(r.j) && entry.sets[r.j];
    if (!s || s.id !== r.sid || !x || !x.ok || (x.t || "") !== r.kind ||
        !(num(r.total) > 0 && r.total <= 86400) || !(num(r.end) > Date.now() && r.end <= Date.now() + r.total * 1000)) {
      rememberRest(); return;
    }
    state.timer = { sid: s.id, id: entry.id, x: x, j: r.j, end: r.end, total: r.total,
      label: getEx(entry.id, entry).s, go: false, ask: !r.extended && x.t !== "w" && x.rir == null,
      extended: !!r.extended, token: r.token || restToken() };
  }
  function startTimer(sec, label, r) {
    state.timer = { sid: r.s.id, id: r.e.id, x: r.x, j: r.j, end: Date.now() + sec * 1000,
      total: sec, label: label, go: false, ask: r.x.t !== "w", token: restToken() };
    rememberRest(); renderTimer();
  }
  function stopTimer(natural) {
    if (!natural) cancelNativeRest();
    state.timer = null; rememberRest(); renderTimer();
  }
  function renderTimer() {
    var t = state.timer;
    restSync();
    refreshEta(activeSession(), false);
    syncAwake();
    if (!t) { timerEl.hidden = true; timerEl.innerHTML = ""; document.body.classList.remove("has-timer"); return; }
    timerEl.hidden = false;
    document.body.classList.add("has-timer");
    if (t.go) {
      timerEl.className = "timer go";
      timerEl.innerHTML = '<div class="timer-in" role="status" aria-live="polite"><div class="tl"><small>Repos fini</small><b>Série suivante</b></div><div class="tb"><button data-act="t-skip">OK</button></div></div>';
      return;
    }
    timerEl.className = "timer";
    var left = Math.ceil((t.end - Date.now()) / 1000);
    timerEl.innerHTML = '<div class="timer-in"><div class="tl"><small>Repos · ' + esc(t.label) + '</small><b id="tTime">' + mmss(left) + "</b></div>" +
      '<div class="tb"><button data-act="t-minus" aria-label="Retirer 15 secondes">−15</button><button data-act="t-plus" aria-label="Ajouter 15 secondes">+15</button><button data-act="t-skip">Passer</button></div>' +
      (t.ask && state.settings.rir ? '<div class="rir"><span>Il t\'en restait ?</span>' + [0, 1, 2, 3].map(function (v) { return '<button data-act="rir" data-v="' + v + '" aria-label="' + (v === 3 ? "3 reps ou plus" : v + " rep" + (v > 1 ? "s" : "")) + ' en réserve">' + (v === 3 ? "3+" : v) + "</button>"; }).join("") + "</div>" : "") +
      '<span class="bar" id="tBar"></span></div>';
    updateTimer(left);
  }
  function updateTimer(left) {
    var tt = document.getElementById("tTime"), bar = document.getElementById("tBar"), t = state.timer;
    if (tt) tt.textContent = mmss(left);
    if (bar && t) bar.style.width = Math.max(0, Math.min(100, (1 - left / t.total) * 100)) + "%";
  }
  var lastClock = 0;
  var lastEstimateTick = 0;
  function tick() {
    syncFromPhone(false);
    var t = state.timer;
    if (t) {
      var left = Math.ceil((t.end - Date.now()) / 1000);
      if (!t.go && left <= 0) { t.go = true; t.goUntil = Date.now() + 7000; rememberRest(); beep(); renderTimer(); }
      else if (t.go && Date.now() > t.goUntil) stopTimer(true);
      else if (!t.go) updateTimer(left);
    }
    restSync();
    if (Date.now() - lastEstimateTick >= 1000) { lastEstimateTick = Date.now(); refreshEta(activeSession(), false); }
    if (Date.now() - lastClock > 5000) {
      lastClock = Date.now();
      widgetSync(); // le jour a pu changer
      if (renderedDate !== ymd(new Date()) && !sheetBg && !state.inWorkout &&
          (state.view === "seance" || state.view === "progres") &&
          !/^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) softRender();
      var c = document.getElementById("wkClock"), s = activeSession();
      if (c && s) c.textContent = elapsedMin(s);
    }
  }
  function onRir(v) {
    var t = state.timer, s = activeSession();
    if (!t || !t.ask || !s) return;
    var e = s.ex.find(function (entry) { return entry.id === t.id; }), x = e && e.sets[t.j];
    if (s.id !== t.sid || !x || x !== t.x || !x.ok) { stopTimer(); return; }
    t.ask = false;
    renderTimer();
    x.rir = v;
    saveSession(s);
    var ph = phaseOf(new Date(s.start)), X = getEx(e.id, e);
    if (v === 0 && X.noFail) toast("Pas d'échec sur cet exo : garde 1 rep.");
    else if (v === 0 && ph.key === "tech") toast("À l'échec : trop tôt. Garde 2-3 reps pour l'instant.");
    else if (v === 0) toast("Garde un peu de marge à la prochaine série.");
    else if (v >= 3 && ph.key === "fond" && !s.short) toast("Marge notée. Essaie une rep de plus si tu le souhaites.");
    else toast("Noté.");
  }

  /* ================= Feuilles & messages ================= */
  var toastT = 0;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.hidden = true; }, 2800);
  }
  var lastFocus = null;
  function openSheet(html, label) {
    closeSheet(true);
    lastFocus = document.activeElement;
    sheetBg = document.createElement("div");
    sheetBg.className = "sheet-bg";
    sheetBg.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(label || "Détail") + '" tabindex="-1">' + html + "</div>";
    sheetBg.addEventListener("click", function (e) { if (e.target === sheetBg) closeSheet(); });
    document.body.appendChild(sheetBg);
    document.body.classList.add("noscroll");
    Anim.mount(sheetBg);
    gifSync(sheetBg);
    var sh = sheetBg.querySelector(".sheet");
    if (sh) sh.focus({ preventScroll: true });
  }
  function closeSheet(silent) {
    if (!sheetBg) return;
    sheetBg.remove(); sheetBg = null;
    document.body.classList.remove("noscroll");
    if (lastFocus && lastFocus.isConnected && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    if (!silent && pendingRender) { pendingRender = false; softRender(); }
  }
  function confirmSheet(title, text, okLabel, act, id) {
    openSheet('<h2 class="sh-t">' + esc(title) + '</h2><p class="small">' + esc(text) + "</p>" +
      '<div class="btns"><button class="btn danger-solid" data-act="' + act + '"' + (id ? ' data-id="' + esc(id) + '"' : "") + ">" + esc(okLabel) + '</button><button class="btn" data-act="close">Annuler</button></div>', title);
  }
  function copyText(txt, okMsg) {
    var fallback = function () {
      openSheet('<h2 class="sh-t">Copie manuelle</h2><p class="small">Sélectionne tout le texte et copie-le.</p><textarea class="ta" readonly>' + esc(txt) + '</textarea><button class="btn solid wide" data-act="close">Fermer</button>', "Copie manuelle");
    };
    if (NATIVE) { if (native("copy", txt)) toast(okMsg); else fallback(); return; }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast(okMsg); }, fallback);
      else fallback();
    } catch (e) { fallback(); }
  }

  function pickerSheet(mode, i) {
    var s = activeSession();
    if (!s) return;
    state.pick = { mode: mode, i: i };
    var inSess = {};
    s.ex.forEach(function (e) { inSess[e.id] = 1; });
    var group = function (title, ids) {
      ids = ids.filter(function (id) { return !inSess[id]; });
      if (!ids.length) return "";
      return '<h3 class="pk-g">' + title + '</h3><div class="pk">' + ids.map(function (id) {
        var X = getEx(id);
        return '<button class="pk-i" data-act="pick" data-id="' + id + '"><b>' + esc(X.n) + "</b><small>" + targetTxt(X) + "</small></button>";
      }).join("") + "</div>";
    };
    var order = s.type === "legs" || /^bas/.test(s.type) ? ["legs", "push", "pull"] : s.type === "pull" ? ["pull", "push", "legs"] : ["push", "pull", "legs"];
    var h = '<h2 class="sh-t">' + (mode === "swap" ? "Remplacer l'exo" : "Ajouter un exo") + "</h2>" +
      '<div class="btns"><button class="btn solid" data-act="custom-new">Créer un exo</button>' +
      (mode === "swap" ? '<button class="btn" data-act="pick-remove">Retirer de la séance</button>' : "") +
      '<button class="btn" data-act="close">Annuler</button></div>' +
      group("Mes exos", state.custom.map(function (c) { return c.id; })) +
      (atGym(s) ? group("À la salle", gymIds()) : "") +
      order.map(function (k) { return group(PLAN[k].name, LIB[k]); }).join("");
    openSheet(h, mode === "swap" ? "Remplacer l'exo" : "Ajouter un exo");
  }
  function pickEx(id) {
    var s = activeSession(), pk = state.pick;
    if (!s || !pk) { closeSheet(true); return; }
    if (s.ex.some(function (e) { return e.id === id; })) { toast("Déjà dans la séance."); return; }
    if (pk.mode === "swap") {
      var cur = s.ex[pk.i];
      if (!cur) { closeSheet(true); return; }
      if (cur.sets.some(function (x) { return x.ok; })) { toast("Des séries sont déjà validées : ajoute plutôt un exo."); return; }
      s.ex[pk.i] = makeEntry(id, s.id);
    } else {
      if (s.ex.length >= 20) { toast("20 exos max."); return; }
      s.ex.push(makeEntry(id, s.id));
    }
    var target = pk.mode === "swap" ? pk.i : s.ex.length - 1;
    if (state.settings.single) s.position = target;
    state.pick = null;
    saveSession(s, true);
    closeSheet(true);
    softRender(true);
    var card = document.getElementById("exc-" + target);
    if (card && pk.mode !== "swap") card.scrollIntoView({ block: "center" });
  }
  function pickRemove() {
    var s = activeSession(), pk = state.pick;
    if (!s || !pk || !s.ex[pk.i]) { closeSheet(true); return; }
    if (s.ex[pk.i].sets.some(function (x) { return x.ok; })) { toast("Des séries sont déjà validées sur cet exo."); return; }
    s.ex.splice(pk.i, 1);
    if (s.position != null) s.position = exercisePosition(s);
    state.pick = null;
    saveSession(s, true);
    closeSheet(true);
    softRender(true);
  }
  function customSheet() {
    var opts = MUS.map(function (m) { return '<option value="' + m[0] + '">' + m[1] + "</option>"; }).join("");
    openSheet('<h2 class="sh-t">Créer un exo</h2><form data-form="custom" class="frm">' +
      '<label for="cN">Nom</label><input id="cN" maxlength="40" autocomplete="off" placeholder="Ex. : Crunch au sol">' +
      '<label for="cM">Muscle principal</label><select id="cM">' + opts + "</select>" +
      '<div class="row3"><div><label for="cS">Séries</label><input id="cS" inputmode="numeric" value="3"></div><div><label for="cLo">Reps min</label><input id="cLo" inputmode="numeric" value="8"></div><div><label for="cHi">Reps max</label><input id="cHi" inputmode="numeric" value="12"></div></div>' +
      '<label for="cR">Repos</label><select id="cR"><option value="60">1 min</option><option value="90" selected>1 min 30</option><option value="120">2 min</option><option value="180">3 min</option></select>' +
      '<label for="cL">Charge</label><select id="cL"><option value="pair">2 haltères (kg par haltère)</option><option value="one">1 haltère ou la barre</option><option value="bw">Poids du corps</option></select>' +
      '<div class="btns"><button class="btn solid" type="submit">Créer</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>', "Créer un exo");
  }
  function saveCustomForm(f) {
    var n = (f.querySelector("#cN").value || "").trim();
    if (!n) { shake(f.querySelector("#cN")); toast("Donne un nom à l'exo."); return; }
    if (state.custom.length >= 60) { toast("60 exos perso max."); return; }
    var c = { id: "c" + Date.now(), n: n, mg: f.querySelector("#cM").value, sets: f.querySelector("#cS").value, lo: f.querySelector("#cLo").value, hi: f.querySelector("#cHi").value, rest: +f.querySelector("#cR").value, load: f.querySelector("#cL").value };
    state.custom = sanitizeCustom(state.custom.concat([c]));
    saveCustom();
    toast("Exo créé.");
    if (state.pick && activeSession()) { pickEx(c.id); return; }
    closeSheet(true);
    softRender(true);
  }
  function noteSheet(id) {
    var X = getEx(id);
    openSheet('<h2 class="sh-t">Note</h2><p class="small">' + esc(X.n) + ' : réglage du banc, prise, sensation. Elle reste affichée à chaque séance.</p>' +
      '<form data-form="note" data-id="' + esc(id) + '"><label for="noteTa" class="sr">Note</label><textarea class="ta txt" id="noteTa" maxlength="200">' + esc(state.notes[id] || "") + "</textarea>" +
      '<div class="btns"><button class="btn solid" type="submit">Enregistrer</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>', "Note");
  }
  function saveNoteForm(f) {
    var id = f.getAttribute("data-id"), v = (f.querySelector("textarea").value || "").trim().slice(0, 200);
    if (v) state.notes[id] = v; else delete state.notes[id];
    saveNotes();
    closeSheet(true);
    softRender(true);
    toast(v ? "Note enregistrée." : "Note effacée.");
  }
  function plateSheet(i) {
    var s = activeSession();
    if (!s || !s.ex[i]) return;
    var e = s.ex[i], X = getEx(e.id, e), info = plateInfo(e.id);
    if (!info) return;
    var target = null;
    e.sets.forEach(function (x) { if (target == null && !x.ok && x.kg) target = x.kg; });
    if (target == null) e.sets.forEach(function (x) { if (target == null && x.kg) target = x.kg; });
    var list = info.list, idx = 0, best = Infinity;
    if (target != null) list.forEach(function (o, k) { var d = Math.abs(o.w - target); if (d < best) { best = d; idx = k; } });
    var to = Math.min(list.length, Math.max(0, idx - 3) + 7), from = Math.max(0, to - 7);
    var exact = target != null && best < 0.01;
    var h = '<h2 class="sh-t">Disques</h2><p class="sh-m">' + esc(X.n) + " · " + (info.ez ? "barre EZ " : "poignée ") + fmtKg(info.base) + " kg</p>";
    if (target != null && !exact) h += '<p class="warnline">' + fmtKg(target) + " kg : pas possible pile avec tes disques. Prends une charge de la liste.</p>";
    h += '<div class="plts">' + list.slice(from, to).map(function (o) {
      var on = exact && Math.abs(o.w - target) < 0.01;
      return '<button class="plt' + (on ? " on" : "") + '" data-act="plate-pick" data-i="' + i + '" data-kg="' + o.w + '"><b>' + fmtKg(o.w) + " kg</b><span>" + comboTxt(o.combo) + "</span></button>";
    }).join("") + "</div>" +
      '<p class="small">À mettre de chaque côté ' + (info.ez ? "de la barre" : "de l'haltère") + ". Touche une ligne pour mettre cette charge sur les séries restantes.</p>" +
      '<div class="btns"><button class="btn" data-act="plates-edit">Régler mes disques</button><button class="btn solid" data-act="close">Fermer</button></div>';
    openSheet(h, "Disques");
  }
  function platePick(i, kg) {
    var s = activeSession();
    if (!s || !s.ex[i]) { closeSheet(true); return; }
    s.ex[i].sets.forEach(function (x) { if (!x.ok) x.kg = kg; });
    saveSession(s);
    closeSheet(true);
    refreshCard(i);
    toast(fmtKg(kg) + " kg sur les séries restantes.");
  }
  function platesEditSheet() {
    var st = state.settings, cnt = {};
    st.plates.forEach(function (p) { cnt[p.kg] = p.n; });
    openSheet('<h2 class="sh-t">Mes disques</h2><p class="small">Compte tous tes disques, les deux haltères ensemble. La poignée, c\'est l\'haltère vide avec ses écrous.</p><form data-form="plates" class="frm">' +
      '<div class="row2"><div><label for="plH">Poignée vide (kg)</label><input id="plH" inputmode="decimal" value="' + fmtKg(st.handle) + '"></div><div><label for="plE">Barre EZ vide (kg)</label><input id="plE" inputmode="decimal" value="' + fmtKg(st.ezBar) + '"></div></div>' +
      '<p class="lbl frm-l">Nombre de disques</p><div class="row4">' + PLATE_SIZES.map(function (kg, k) { return '<div><label for="pl' + k + '">' + fmtKg(kg) + ' kg</label><input id="pl' + k + '" inputmode="numeric" value="' + (cnt[kg] || 0) + '"></div>'; }).join("") + "</div>" +
      '<div class="btns"><button class="btn solid" type="submit">Enregistrer</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>', "Mes disques");
  }
  function savePlatesForm(f) {
    var hd = parseNum(f.querySelector("#plH").value), ez = parseNum(f.querySelector("#plE").value);
    if (hd == null || hd < 0 || hd > 15) { shake(f.querySelector("#plH")); toast("Poids de la poignée entre 0 et 15 kg."); return; }
    if (ez == null || ez < 0 || ez > 25) { shake(f.querySelector("#plE")); toast("Poids de la barre entre 0 et 25 kg."); return; }
    state.settings.handle = Math.round(hd * 100) / 100;
    state.settings.ezBar = Math.round(ez * 100) / 100;
    state.settings.plates = PLATE_SIZES.map(function (kg, k) { return { kg: kg, n: clampInt(f.querySelector("#pl" + k).value, 0, 40, 0) }; });
    saveSettings();
    closeSheet(true);
    softRender(true);
    toast("Disques enregistrés.");
  }
  function handleSheet() {
    openSheet('<h2 class="sh-t">Poignée d\'haltère vide</h2><p class="small">Pèse un haltère sans disque, avec ses écrous. La charge que tu notes, c\'est la poignée plus les disques : l\'appli s\'en sert pour te dire quoi charger.</p>' +
      '<form data-form="handle" class="frm"><label for="hdIn">Poids (kg)</label><input id="hdIn" inputmode="decimal" autocomplete="off" value="' + fmtKg(state.settings.handle) + '">' +
      '<div class="btns"><button class="btn solid" type="submit">Enregistrer</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>', "Poignée d'haltère vide");
  }
  function saveHandleForm(f) {
    var inp = f.querySelector("#hdIn"), v = parseNum(inp.value);
    if (v == null || v < 0 || v > 15) { shake(inp); toast("Poids de la poignée entre 0 et 15 kg."); return; }
    state.settings.handle = Math.round(v * 100) / 100;
    saveSettings();
    closeSheet(true);
    softRender(true);
    toast("Poignée : " + fmtKg(state.settings.handle) + " kg.");
  }
  function dbMaxSheet() {
    openSheet('<h2 class="sh-t">Charge max par haltère</h2><p class="small">Le poids le plus lourd que tu peux mettre sur un haltère. Nouveaux haltères ou nouveaux disques : change ce chiffre, les conseils et les règles se mettent à jour.</p>' +
      '<form data-form="dbmax" class="frm"><label for="dbMaxIn">Charge max (kg)</label><input id="dbMaxIn" inputmode="decimal" autocomplete="off" value="' + fmtKg(state.settings.dbMax) + '">' +
      '<div class="btns"><button class="btn solid" type="submit">Enregistrer</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>', "Charge max par haltère");
  }
  function saveDbMaxForm(f) {
    var el = f.querySelector("#dbMaxIn"), v = parseNum(el.value);
    if (v == null || v < 5 || v > 100) { shake(el); toast("Charge max entre 5 et 100 kg."); return; }
    state.settings.dbMax = Math.round(v * 100) / 100;
    saveSettings();
    closeSheet(true);
    softRender(true);
    toast("Charge max : " + fmtKg(state.settings.dbMax) + " kg. Conseils mis à jour.");
  }
  function photoSheet(id) {
    var p = (state.photos || []).filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var w = null;
    state.body.forEach(function (e) { if (e.d <= p.d) w = e; });
    openSheet('<img class="ph-big" alt="Photo du ' + fmtDate(parseYmd(p.d)) + '" src="' + esc(p.img) + '"><p class="sh-m">' + fmtDate(parseYmd(p.d)) + (w ? " · " + fmtKg(w.kg) + " kg" : "") + "</p>" +
      '<div class="btns"><button class="btn" data-act="photo-del" data-id="' + p.id + '">Supprimer</button><button class="btn solid" data-act="close">Fermer</button></div>', "Photo");
  }

  /* ================= Actions ================= */
  function chooseSheet() {
    function choices(types) {
      return '<div class="menu">' + types.map(function (t) {
        var o = sessionOutline(t, whereOf(t), state.shortDay);
        return '<button class="' + t + '" data-act="preview" data-type="' + t + '"><b>' + PLAN[t].name + "</b><span>" + plural(o.rows.length, "exo") + " · " + plural(o.sets, "série") + " ›</span></button>";
      }).join("") + "</div>";
    }
    openSheet('<h2 class="sh-t">Quelle séance ?</h2><div class="pick-session"><div class="prefs">' + whereSeg() + formatChoice() + '</div><h3 class="st">Push / Pull</h3>' +
      choices(["push", "pull"]) + '<h3 class="st">En option</h3>' + choices(["legs"]) +
      '</div><button class="btn wide" data-act="close">Annuler</button>', "Choisir une séance");
  }
  function exMenuSheet(i) {
    var s = activeSession();
    if (!s || !s.ex[i]) return;
    var e = s.ex[i], X = getEx(e.id, e);
    openSheet('<h2 class="sh-t">' + esc(X.n) + '</h2><div class="menu">' +
      '<button data-act="exinfo" data-id="' + e.id + '"><b>Comment faire</b><span>consignes et animation</span></button>' +
      (X.bw || X.gym || atGym(s) ? "" : '<button data-act="plates" data-i="' + i + '"><b>Disques</b><span>quoi charger de chaque côté</span></button>') +
      '<button data-act="note" data-id="' + e.id + '"><b>Note</b><span>' + (state.notes[e.id] ? "modifier" : "ajouter un rappel") + "</span></button>" +
      '<button data-act="swap" data-i="' + i + '"><b>Remplacer</b><span>ou retirer de la séance</span></button>' +
      (X.ez ? '<button data-act="ezswap" data-i="' + i + '"><b>Pas encore la barre EZ</b><span>passer aux haltères</span></button>'
        : X.altOf ? '<button data-act="ezswap" data-i="' + i + '"><b>J\'ai la barre EZ</b><span>passer à la barre</span></button>' : "") +
      '</div><button class="btn wide" data-act="close">Fermer</button>', "Options de l'exo");
  }
  function planSheet() {
    state.planDraft = state.settings.plan.slice();
    openSheet('<h2 class="sh-t">Mon planning</h2><p class="small">Push le lundi et le jeudi, Pull le mardi et le vendredi. Tu peux déplacer tes séances ici.</p>' +
      '<div class="pe">' + JOURS_FULL.map(function (nm, k) {
        return '<label class="pe-row"><span>' + nm + '</span><select data-day="' + k + '" aria-label="' + nm + '">' +
          ["push", "pull", "rest", "legs"].map(function (t) {
            return '<option value="' + t + '">' + TYPE_LAB[t] + "</option>";
          }).join("") + "</select></label>";
      }).join("") + '</div><div id="peSum" aria-live="polite"></div>' +
      '<button class="link reset-plan" data-act="plan-reset">Rétablir le Push / Pull d’origine</button>' +
      '<div class="btns"><button class="btn solid" data-act="plan-save">Enregistrer</button><button class="btn" data-act="close">Annuler</button></div>', "Planning");
    refreshPlanSheet();
  }
  function refreshPlanSheet() {
    if (!sheetBg || !state.planDraft) return;
    var plan = state.planDraft, o = weeklyOutline(plan, state.settings.where);
    sheetBg.querySelectorAll("select[data-day]").forEach(function (b) {
      var t = plan[+b.getAttribute("data-day")];
      b.value = t; b.className = t;
    });
    sheetBg.querySelector('[data-act="plan-reset"]').hidden = plan.join() === PLAN_DEFAULT.join();
    var sum = sheetBg.querySelector("#peSum");
    sum.innerHTML = '<p class="small"><b>' + planSummary(plan) + '</b></p><p class="small">' + o.sets + ' séries en format complet · ' + (state.settings.where === "salle" ? "salle" : "maison") + '</p>';
  }
  function planChange(ev) {
    var sel = ev.target;
    if (!state.planDraft || !sel.matches("select[data-day]")) return;
    state.planDraft[+sel.getAttribute("data-day")] = sel.value;
    refreshPlanSheet();
  }
  function planSave() {
    if (!isPlan(state.planDraft)) return;
    state.settings.plan = state.planDraft.slice();
    state.planDraft = null;
    saveSettings();
    closeSheet(true);
    softRender(true);
    toast("Planning enregistré.");
  }
  function startSession(type) {
    closeSheet(true);
    if (activeSession()) { state.inWorkout = true; go("seance", true); return; }
    if (!isTrain(type)) return;
    var s = newSession(type, whereOf(type), state.shortDay);
    state.shortDay = false;
    state.sessions.unshift(s);
    if (CAN_REST && state.settings.restNotif) native("restSet", JSON.stringify({ at: 0, ask: true })); // Android 13+ : demande l'autorisation si elle manque
    state.inWorkout = true;
    saveSession(s, true);
    audioUnlock();
    go("seance", true);
    window.scrollTo(0, 0);
    if (!s.ex.length) pickerSheet("add", 0);
  }
  function summaryText(s) {
    var st = sessionStats(s), L = ["La Grotte · " + PLAN[s.type].name + (atGym(s) ? " à la salle" : "") + " · " + fmtDate(parseYmd(s.date)) + (st.mins ? " · " + st.mins + " min" : "")];
    s.ex.forEach(function (e) { var t = perfText(e.id, e); if (t) L.push(getEx(e.id, e).n + " : " + t); });
    L.push(plural(st.sets, "série") + " · " + st.reps + " reps · " + fmtTon(st.ton) + " soulevés");
    return L.join("\n");
  }
  function shareSession(id) {
    var s = findSession(id);
    if (!s) return;
    var txt = summaryText(s);
    if (NATIVE && native("share", txt)) return;
    if (!NATIVE && CAN_SHARE) { try { navigator.share({ text: txt }).catch(function () {}); return; } catch (e) {} }
    copyText(txt, "Résumé copié.");
  }
  function finishSession() {
    var s = activeSession();
    if (!s) return;
    if (!sessionStats(s).sets) { confirmSheet("Aucune série validée", "Rien à enregistrer. Supprimer cette séance ?", "Supprimer", "abandon-do"); return; }
    s.done = true; s.end = Date.now(); delete s.position;
    if (CAN_REMIND) native("remindDone", ymd(new Date()));
    var st = sessionStats(s);
    if (toastEl) toastEl.hidden = true;
    clearTimeout(saveTimers[s.id]);
    saveSession(s, true);
    state.inWorkout = false;
    stopTimer();
    var recs = recordsIn(s);
    var first = !state.sessions.some(function (o) { return o.done && o.id !== s.id && o.start < s.start; }) ||
      s.ex.every(function (e) { return !exHistory(e.id, s.id, 1).length; });
    var P = PLAN[s.type], nx = nextPlanned(addDays(new Date(), 1));
    go("seance", true);
    window.scrollTo(0, 0);
    openSheet('<p class="lbl">Séance terminée</p><h2 class="sh-big ' + s.type + '">Gravé.</h2>' +
      "<p><b>" + P.name + "</b>" + (atGym(s) ? " à la salle" : "") + " · " + fmtDate(parseYmd(s.date)) + " · " + st.mins + " min</p>" +
      '<div class="sh-row"><span><b>' + st.sets + "</b><small>série" + (st.sets > 1 ? "s" : "") + "</small></span><span><b>" + st.reps + "</b><small>reps</small></span><span><b>" + fmtTon(st.ton) + "</b><small>soulevés</small></span></div>" +
      (recs.length ? '<p class="rec">' + recsLine(recs) + "</p>"
        : first ? '<p class="small">Premières marques posées. Les prochaines séances vont battre ces chiffres.</p>' : '<p class="small">Pas de record cette fois. La régularité fait le muscle.</p>') +
      comparisonHtml(s) +
      (nx ? '<p class="small">Prochaine séance · <b>' + PLAN[nx.type].name + "</b>, " + whenTxt(nx.d) + ".</p>" : "") +
      '<div class="btns"><button class="btn" data-act="share" data-id="' + s.id + '">' + (CAN_SHARE ? "Partager" : "Copier le résumé") + '</button><button class="btn solid" data-act="close">Fermer</button></div>', "Séance terminée");
  }
  function abandonSession() {
    var s = activeSession();
    if (!s) return;
    deleteSession(s.id);
    state.inWorkout = false;
    stopTimer();
    closeSheet(true);
    go("seance", true);
    toast("Séance supprimée.");
  }
  function rowSet(el) {
    var row = el.closest(".set"), s = activeSession();
    if (!row || !s) return null;
    var i = +row.getAttribute("data-i"), j = +row.getAttribute("data-j");
    var e = s.ex[i], x = e && e.sets[j];
    return x ? { row: row, s: s, i: i, j: j, e: e, x: x } : null;
  }
  function onOk(btn) {
    var r = rowSet(btn);
    if (!r) return;
    var x = r.x, s = r.s, i = r.i, j = r.j, e = r.e, row = r.row, X = getEx(e.id, e);
    var kgEl = row.querySelector(".in-kg"), rpEl = row.querySelector(".in-reps");
    if (kgEl) x.kg = setValue(kgEl.value, true);
    x.reps = setValue(rpEl.value, false);
    if (x.ok) {
      x.ok = false; delete x.rir;
      cancelSetTimer(r);
      row.classList.remove("done"); btn.setAttribute("aria-pressed", "false");
      markCard(i); saveSession(s); return;
    }
    if (!X.bw && !x.kg) { shake(kgEl); kgEl.focus(); toast("Vérifie la charge en kg, par exemple 12,5. Maximum 400 kg."); return; }
    if (!x.reps) { shake(rpEl); rpEl.focus(); toast("Entre un nombre entier de 1 à 200 reps."); return; }
    audioUnlock();
    x.ok = true; row.classList.add("done"); btn.setAttribute("aria-pressed", "true");
    var nx = e.sets[j + 1];
    if (nx && !x.t && !nx.t && !X.bw && nx.kg == null) {
      nx.kg = x.kg;
      var nEl = document.getElementById("kg-" + i + "-" + (j + 1));
      if (nEl) nEl.value = fmtKg(x.kg);
    }
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    markCard(i);
    saveSession(s, true);
    var all = s.ex.every(function (ee) { return ee.sets.every(function (z) { return z.ok; }); });
    if (all) {
      stopTimer();
      if (state.settings.rir && !x.t) {
        openSheet('<h2 class="sh-t">Dernière série</h2><p>Combien de reps te restait-il ?</p><div class="btns">' +
          [0, 1, 2, 3].map(function (v) {
            return '<button class="btn" data-act="last-rir" data-i="' + i + '" data-j="' + j + '" data-v="' + v + '">' + (v === 3 ? "3+" : v) + '</button>';
          }).join("") + '</div><button class="btn wide" data-act="close">Passer</button>', "Marge sur la dernière série");
      } else toast("Tout est fait. Termine la séance en bas.");
    }
    else {
      startTimer(x.t === "w" ? Math.min(60, X.rest) : X.rest, X.s, r);
      showQuick(i);
    }
  }
  function cancelSetTimer(r) {
    if (state.timer && state.timer.x === r.x) stopTimer();
    else if (!state.timer && alertLink && r.e && r.e.id === alertLink.id && r.j === alertLink.j) cancelNativeRest();
  }
  function cycleType(btn) {
    var r = rowSet(btn);
    if (!r) return;
    var x = r.x;
    cancelSetTimer(r);
    if (!x.t) x.t = "w"; else if (x.t === "w") x.t = "d"; else delete x.t;
    saveSession(r.s);
    refreshCard(r.i);
    toast(x.t === "w" ? "Échauffement : ne compte pas dans les stats." : x.t === "d" ? "Dégressive : charge baissée, enchaînée sans repos." : "Série normale.");
  }
  function shake(el) {
    if (!el) return;
    el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
  }
  function addSet(i) {
    var s = activeSession();
    if (!s || !s.ex[i]) return;
    var sets = s.ex[i].sets;
    if (sets.length >= 10) { toast("10 séries max."); return; }
    var last = sets[sets.length - 1];
    sets.push({ kg: last ? last.kg : null, reps: null, ok: false });
    saveSession(s);
    refreshCard(i);
  }
  function delSet(i, sure) {
    var s = activeSession();
    if (!s || !s.ex[i]) return;
    var sets = s.ex[i].sets;
    if (sets.length <= 1) { toast("Garde au moins une série. Pour enlever l'exo : les 3 points, puis Remplacer."); return; }
    if (sets[sets.length - 1].ok && !sure) {
      openSheet('<h2 class="sh-t">Retirer la série ' + sets.length + " ?</h2><p class=\"small\">Elle est déjà validée : elle sort de la séance et des stats.</p>" +
        '<div class="btns"><button class="btn danger-solid" data-act="delset-do" data-i="' + i + '">Retirer</button><button class="btn" data-act="close">Annuler</button></div>', "Retirer une série");
      return;
    }
    cancelSetTimer({ x: sets.pop() });
    saveSession(s);
    closeSheet(true);
    refreshCard(i);
  }
  function ezSwap(i) {
    var s = activeSession();
    state.settings.hasEZ = !state.settings.hasEZ;
    saveSettings();
    if (s) {
      s.ex.forEach(function (e, k) {
        var X = getEx(e.id, e);
        var target = state.settings.hasEZ ? (X.altOf || null) : (X.ez ? X.alt : null);
        if (!target || okSets(e).length || s.ex.some(function (o) { return o.id === target; })) return;
        s.ex[k] = makeEntry(target, s.id);
        refreshCard(k);
      });
      saveSession(s, true);
    }
    toast(state.settings.hasEZ ? "Barre EZ activée." : "Variantes sans barre EZ.");
    var card = document.getElementById("exc-" + i);
    if (card) card.scrollIntoView({ block: "nearest" });
  }
  function saveBodyEntry(form) {
    var input = form.querySelector("input");
    var v = parseNum(input.value);
    if (v == null || v < 30 || v > 250) { shake(input); toast("Entre ton poids en kg, par exemple 91,4."); return; }
    v = Math.round(v * 10) / 10;
    var d = ymd(new Date());
    state.body = sanitizeBody(state.body.filter(function (e) { return e.d !== d; }).concat([{ d: d, kg: v }]));
    saveBody();
    softRender(true);
    toast("Pesée notée : " + fmtKg(v) + " kg.");
  }
  function saveMeasEntry(form) {
    var input = form.querySelector("input"), v = parseNum(input.value), k = state.measKey;
    if (v == null || v < 10 || v > 250) { shake(input); toast("Entre la mesure en cm, par exemple 38,5."); return; }
    v = Math.round(v * 10) / 10;
    var d = ymd(new Date());
    state.measures = sanitizeMeasures(state.measures.filter(function (e) { return !(e.d === d && e.k === k); }).concat([{ d: d, k: k, v: v }]));
    saveMeasures();
    softRender(true);
    toast(MEAS_NAME[k] + " : " + fmtKg(v) + " cm.");
  }
  function onFile(ev) {
    var inp = ev.target;
    if (!inp.matches || !inp.matches('input[type="file"][data-file="photo"]')) return;
    var f = inp.files && inp.files[0];
    inp.value = "";
    if (!f) return;
    if (f.type && !/^image\//.test(f.type)) { toast("Choisis une image."); return; }
    if (!state.photos) return;
    toast("Photo en cours…");
    shrink(f).then(function (img) {
      var p = { id: "p" + Date.now(), d: ymd(new Date()), img: img };
      return storePhoto(p).then(function () { state.photos = sanitizePhotos(state.photos.concat([p])); });
    }).then(function () { toast("Photo ajoutée."); softRender(true); }, function () { toast("Photo non enregistrée. Réessaie avec une autre image."); });
  }
/*BACKUP*/

  var VIEWS = ["seance", "exos", "bouffe", "progres", "regles"];
  function go(v, force) {
    if (VIEWS.indexOf(v) < 0) v = "seance";
    var changed = state.view !== v;
    state.view = v;
    if (location.hash !== "#" + v) {
      try { history.replaceState(null, "", "#" + v); } catch (e) { /* hash non modifiable */ }
    }
    if (changed || force) { render(); if (changed) window.scrollTo(0, 0); }
  }

  function onClick(ev) {
    var b = ev.target.closest("[data-act]");
    if (!b) return;
    var act = b.getAttribute("data-act"), id = b.getAttribute("data-id"), v = b.getAttribute("data-v"), bi = +b.getAttribute("data-i");
    if (act.indexOf("fd-") === 0) { foodClick(act, b); return; }
    switch (act) {
      case "start": startSession(b.getAttribute("data-type")); break;
      case "workout-view": setWorkoutView(v === "single"); break;
      case "jump-ex": showExercise(bi); break;
      case "jump-list": jumpSheet(); break;
      case "time-left": showEta(); break;
      case "choose": chooseSheet(); break;
      case "resume": state.inWorkout = true; go("seance", true); window.scrollTo(0, 0); break;
      case "leave": state.inWorkout = false; stopTimer(); go("seance", true); window.scrollTo(0, 0); break;
      case "finish": closeSheet(true); finishSession(); break;
      case "abandon": confirmSheet("Supprimer la séance ?", "Les séries notées dans cette séance seront perdues.", "Supprimer", "abandon-do"); break;
      case "abandon-do": abandonSession(); break;
      case "ok": onOk(b); break;
      case "quick-reps": applyQuick(bi, +b.getAttribute("data-j"), +v); break;
      case "last-rir": {
        var session = activeSession(), entry = session && session.ex[bi], last = entry && entry.sets[+b.getAttribute("data-j")];
        if (last && last.ok) { last.rir = +v; saveSession(session, true); }
        closeSheet(true); toast("Marge notée. Tu peux terminer la séance."); break;
      }
      case "stype": cycleType(b); break;
      case "addset": addSet(bi); break;
      case "delset": delSet(bi, false); break;
      case "delset-do": delSet(bi, true); break;
      case "preview": showDay(b.getAttribute("data-type")); break;
      case "set-where":
      case "set-format": {
        if (act === "set-where") { state.settings.where = v === "salle" ? "salle" : "maison"; saveSettings(); }
        else state.shortDay = v === "court";
        var preview = sheetBg && sheetBg.querySelector(".preview-day");
        if (preview) { pendingRender = true; showDay(preview.getAttribute("data-type")); }
        else if (sheetBg && sheetBg.querySelector(".pick-session")) { pendingRender = true; chooseSheet(); }
        else softRender(true);
        break;
      }
      case "handle-edit": handleSheet(); break;
      case "watch-open": openWatch(); break;
      case "rest-test": restTest(false); break;
      case "watch-cancel": restTest(true); break;
      case "watch-sim": previewEnd = previewEnd > Date.now() ? 0 : Date.now() + 30000; updateWatchPreview(); break;
      case "notif-open": if (NATIVE && typeof window.GrotteAndroid.notifOpen === "function") window.GrotteAndroid.notifOpen(); break;
      case "open-gw": {
        var gwr = "";
        try { gwr = String(window.GrotteAndroid.openApp("com.samsung.android.app.watchmanager")); } catch (e) { gwr = "no"; }
        if (gwr === "store") toast("Galaxy Wearable n'est pas installée : le Play Store s'ouvre.");
        else if (gwr !== "ok") toast("Impossible d'ouvrir Galaxy Wearable : ouvre-la à la main.");
        break;
      }
      case "exmenu": exMenuSheet(bi); break;
      case "ezswap": closeSheet(true); ezSwap(bi); break;
      case "plates": plateSheet(bi); break;
      case "plate-pick": platePick(bi, +b.getAttribute("data-kg")); break;
      case "plates-edit": platesEditSheet(); break;
      case "dbmax-edit": dbMaxSheet(); break;
      case "remind-edit": remindSheet(); break;
      case "rem-test": native("remindTest", 0); break;
      case "plan-edit": planSheet(); break;
      case "cycle-new": restartCycle(false); break;
      case "cycle-confirm": restartCycle(true); break;
      case "plan-reset": state.planDraft = PLAN_DEFAULT.slice(); refreshPlanSheet(); break;
      case "plan-save": planSave(); break;
      case "note": noteSheet(id); break;
      case "swap": pickerSheet("swap", bi); break;
      case "addex": pickerSheet("add", 0); break;
      case "pick": pickEx(id); break;
      case "pick-remove": pickRemove(); break;
      case "custom-new": if (!sheetBg) state.pick = null; customSheet(); break;
      case "custom-del": confirmSheet("Supprimer cet exo ?", "Il sort de ta liste. Les séances déjà notées restent dans l'historique.", "Supprimer", "custom-del-do", id); break;
      case "custom-del-do": state.custom = state.custom.filter(function (c) { return c.id !== id; }); saveCustom(); closeSheet(true); softRender(true); toast("Exo supprimé."); break;
      case "exinfo": {
        var current = activeSession(), item = current && current.ex.find(function (e) { return e.id === id; });
        var count = b.hasAttribute("data-count") ? +b.getAttribute("data-count") : item && state.inWorkout ? normalSets(item).length : null;
        openSheet(exSheet(id, count), getEx(id).n); break;
      }
      case "close": state.pick = null; state.planDraft = null; closeSheet(); break;
      case "t-minus":
        if (state.timer) {
          state.timer.end -= 15000;
          if (state.timer.end <= Date.now()) cancelNativeRest();
          rememberRest(); tick(); refreshEta(activeSession(), false);
        }
        break;
      case "t-plus": if (state.timer) { state.timer.end += 15000; state.timer.total += 15; rememberRest(); tick(); refreshEta(activeSession(), false); } break;
      case "t-skip": stopTimer(); break;
      case "rir": onRir(+v); break;
      case "ptab": state.progTab = v; softRender(true); window.scrollTo(0, 0); break;
      case "month-move": shiftMonth(+v); break;
      case "month-day": openMonthDay(v); break;
      case "month-history": openMonthHistory(id); break;
      case "month-ex":
        state.progWhere = v; state.progEx = id; state.progTab = "exos"; state.progMetric = "reps";
        softRender(true); window.scrollTo(0, 0); break;
      case "prog-ex": state.progEx = id; softRender(true); break;
      case "prog-where": state.progWhere = v; softRender(true); break;
      case "metric": state.progMetric = v; softRender(true); break;
      case "meas-key": state.measKey = id; softRender(true); break;
      case "photo-open": photoSheet(id); break;
      case "photo-del": confirmSheet("Supprimer cette photo ?", "Elle est effacée pour de bon.", "Supprimer", "photo-del-do", id); break;
      case "photo-del-do":
        removePhoto(id).then(function () { state.photos = (state.photos || []).filter(function (p) { return p.id !== id; }); toast("Photo supprimée."); softRender(true); }, function () { toast("Suppression ratée. Réessaie."); });
        closeSheet(true);
        break;
      case "share": shareSession(id); break;
      case "hist-toggle": state.histOpen[id] = !state.histOpen[id]; softRender(true); break;
      case "hist-edit": editHistory(id, bi); break;
      case "hist-undo": undoCorrection(id); break;
      case "hist-del": confirmSheet("Supprimer cette séance ?", "Elle disparaît de l'historique et des courbes.", "Supprimer", "hist-del-do", id); break;
      case "hist-del-do": deleteSession(id); closeSheet(true); softRender(true); toast("Séance supprimée."); break;
      case "set-ez": state.settings.hasEZ = v === "1"; saveSettings(); softRender(true); break;
      case "set-inc": state.settings.inc = +v; saveSettings(); softRender(true); break;
      case "set-rir": state.settings.rir = v === "1"; saveSettings(); softRender(true); break;
      case "set-restnotif":
        state.settings.restNotif = v === "1"; saveSettings();
        if (v === "1" && !alertLink) native("restSet", JSON.stringify({ at: 0, ask: true }));
        else if (v !== "1") cancelNativeRest();
        restSync(); softRender(true); break;
      case "widget-pin":
        var pinned = false;
        try { pinned = !!window.GrotteAndroid.widgetPin(0); } catch (e) { pinned = false; }
        toast(pinned ? "Confirme l'ajout sur l'écran d'accueil." : "Appui long sur l'écran d'accueil, puis Widgets, puis La Grotte.");
        break;
      case "set-steps": state.settings.stepGoal = +v; state.settings = sanitizeSettings(state.settings); saveSettings(); softRender(true); break;
      case "steps-connect": if (!native("stepsRequest", 0)) toast("Indisponible sur cet appareil."); break;
      case "steps-refresh": state.stepsErr = ""; if (stepsSync(true)) toast("Actualisation…"); break;
      case "copy-data": backupSheet(); break;
      case "export-copy": exportBackup(false); break;
      case "export-file": exportBackup(true); break;
      case "import-open": importSheet(); break;
      case "import-do": importData(); break;
    }
  }
  function onInput(ev) {
    var t = ev.target;
    if (!t.matches || !t.matches(".set input")) return;
    var r = rowSet(t);
    if (!r) return;
    if (t.getAttribute("data-f") === "kg") r.x.kg = setValue(t.value, true);
    else r.x.reps = setValue(t.value, false);
    if (r.x.ok && (!r.x.reps || (!getEx(r.e.id, r.e).bw && !r.x.kg))) {
      r.x.ok = false; delete r.x.rir;
      r.row.classList.remove("done");
      r.row.querySelector(".ok").setAttribute("aria-pressed", "false");
      cancelSetTimer(r); markCard(r.i);
    }
    refreshQuick(r.i);
    saveSession(r.s);
  }
  function onSubmit(ev) {
    var f = ev.target, k = f.getAttribute && f.getAttribute("data-form");
    if (!k) return;
    ev.preventDefault();
    if (k === "bw") saveBodyEntry(f);
    else if (k === "fix") saveCorrection(f);
    else if (k === "meas") saveMeasEntry(f);
    else if (k === "custom") saveCustomForm(f);
    else if (k === "note") saveNoteForm(f);
    else if (k === "plates") savePlatesForm(f);
    else if (k === "dbmax") saveDbMaxForm(f);
    else if (k === "handle") saveHandleForm(f);
    else if (k === "remind") saveRemindForm(f);
    else if (k.indexOf("fd-") === 0) foodSubmit(k, f);
    else if (k === "steps") saveStepsEntry(f);
  }
  function onKey(ev) {
    if (ev.key === "Escape" && sheetBg) { state.pick = null; closeSheet(); }
    if (ev.key === "Enter" && ev.target.matches && ev.target.matches(".set .in-reps")) {
      ev.preventDefault();
      var btn = ev.target.closest(".set").querySelector(".ok");
      if (btn) onOk(btn);
    }
  }

  /* ================= Démarrage ================= */
  function boot(snap) {
    main = $("#main"); timerEl = $("#timer"); toastEl = $("#toast");
    var cached = lsLoad();
/*EXEMPLE*/
    if (cached) {
      state.sessions = (Array.isArray(cached.sessions) ? cached.sessions : []).filter(validSession).map(cleanSession);
      state.settings = sanitizeSettings(cached.settings);
      applyCycle();
      syncRemind(false);
      state.food = sanitizeFood(cached.food);
      state.body = sanitizeBody(cached.body);
      state.custom = sanitizeCustom(cached.custom);
      state.notes = sanitizeNotes(cached.notes);
      state.measures = sanitizeMeasures(cached.measures);
      state.steps = sanitizeSteps(cached.steps);
      sortSessions();
    }
    var act = activeSession();
    if (act && !previousType(act.type) && Date.now() - act.start < 12 * 3600000) state.inWorkout = true;
    restoreRest(act);
    restoreAlert();
    var h = (location.hash || "").replace("#", "");
    if (snap && snap.view && VIEWS.indexOf(snap.view) >= 0 && !h) h = snap.view;
    state.view = VIEWS.indexOf(h) >= 0 ? h : "seance";
    if (snap && typeof snap.inWorkout === "boolean" && act) state.inWorkout = snap.inWorkout;
    if (snap && typeof snap.progTab === "string" && ["bilan", "mois", "corps", "exos", "histo"].indexOf(snap.progTab) >= 0) state.progTab = snap.progTab;
    document.addEventListener("click", onClick);
    document.addEventListener("input", onInput);
    document.addEventListener("change", onFile);
    document.addEventListener("change", backupFile);
    document.addEventListener("change", planChange);
    document.addEventListener("submit", onSubmit);
    document.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", function () {
      var v = (location.hash || "").replace("#", "");
      if (VIEWS.indexOf(v) >= 0 && v !== state.view) { closeSheet(true); state.view = v; render(); window.scrollTo(0, 0); }
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) return;
      tick(); stepsSync(false);
      if (!NATIVE) { awake = null; syncAwake(); } // l'écran allumé se perd quand la page passe en arrière-plan
    });
    window.__back = function () {
      if (sheetBg) { state.pick = null; state.planDraft = null; closeSheet(); return true; }
      if (state.view !== "seance") { go("seance"); return true; }
      if (activeSession() && state.inWorkout) { state.inWorkout = false; stopTimer(); go("seance", true); window.scrollTo(0, 0); return true; }
      return false;
    };
    window.__stepsPerm = function (ok) {
      if (ok) { toast("Montre connectée : lecture de tes pas…"); stepsSync(true); }
      else toast("Accès refusé. Tu peux noter tes pas à la main.");
      softRender(true);
    };
    window.__stepsData = function (o) {
      if (!o || typeof o !== "object") return;
      var m = sanitizeSteps(o);
      Object.keys(m).forEach(function (k) { state.steps[k] = m[k]; });
      state.steps = sanitizeSteps(state.steps);
      state.stepsAt = Date.now(); state.stepsErr = "";
      lsSave();
      softRender();
    };
    window.__stepsErr = function (code) { state.stepsErr = String(code || "erreur"); softRender(); };
    window.__privacy = privacySheet;
    setInterval(tick, 250);
    render();
    widgetSync();
    try {
      if (window.claude && window.claude.hot && window.claude.hot.snapshot) {
        window.claude.hot.snapshot(function () { return { view: state.view, inWorkout: state.inWorkout, progTab: state.progTab }; });
      }
    } catch (e) {}
    initDb();
  }
  var hot = window.claude && window.claude.hot;
  if (hot && typeof hot.ready === "function") hot.ready(boot);
  else boot((hot && hot.data) || {});
})();
