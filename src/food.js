  /* ================= Bouffe (compteur) ================= */
  // Journal de ce qui est mangé, par jour. Objectifs recalculés sur la dernière pesée.
  // Photo du plat : API Gemini avec la clé de l'utilisateur, par le pont Android (aiAsk). La clé reste dans le téléphone.
  // Aliments de départ, pour 100 g : kcal, protéines, glucides, lipides. Valeurs moyennes arrondies.
  // Glucides comme sur les étiquettes françaises : sans les fibres. Revérifié le 18/11/2026 : lentilles et haricots rouges cuits
  // passés aux valeurs Ciqual ; glucides des crus USDA diminués des fibres.
  // Ceux qui changent de poids à la cuisson sont là deux fois, cuits et crus (voir FD_TWIN) ; valeurs crues : table USDA.
  // Semoule cuite : table française Ciqual 2013 (169 kcal, semoule préparée avec un volume d'eau), pas les 112 kcal de la table
  // américaine, cuite avec bien plus d'eau.
  var FD_START = [
    ["Riz blanc cuit", 130, 2.7, 28, 0.3], ["Riz blanc cru", 365, 7.1, 79, 0.7], ["Pâtes cuites", 150, 5.5, 30, 0.9], ["Pâtes crues", 371, 13, 72, 1.5],
    ["Pomme de terre cuite", 85, 2, 19, 0.1], ["Pomme de terre crue", 77, 2, 17.5, 0.1], ["Semoule cuite", 170, 3.8, 36, 0.8], ["Semoule crue", 376, 12.8, 72, 0.6],
    ["Pain blanc, baguette", 270, 9, 55, 1.5], ["Flocons d'avoine", 370, 13, 60, 7], ["Lentilles cuites", 124, 10.1, 15.2, 0.6], ["Lentilles sèches (crues)", 352, 24.6, 52, 1.1],
    ["Haricots rouges cuits", 111, 8.6, 15, 0.5], ["Haricots rouges secs (crus)", 337, 22.5, 46, 1.1],
    ["Blanc de poulet cuit", 165, 31, 0, 3.6], ["Blanc de poulet cru", 120, 22.5, 0, 2.6], ["Steak haché 5 % cru", 125, 21, 0, 5], ["Jambon blanc", 115, 20, 1, 3.5], ["Thon au naturel", 115, 26, 0, 1],
    ["Saumon cuit", 205, 22, 0, 13], ["Saumon cru", 208, 20.4, 0, 13.4], ["Œuf entier", 145, 12.5, 0.7, 10], ["Blanc d'œuf", 50, 11, 0.7, 0.2], ["Lait demi-écrémé", 46, 3.3, 4.8, 1.5],
    ["Yaourt nature", 55, 4, 5.5, 1.5], ["Fromage blanc 0 %", 48, 8, 4, 0.2], ["Skyr nature", 60, 10, 4, 0.2], ["Emmental", 370, 28, 0, 29],
    ["Whey en poudre", 390, 78, 7, 6], ["Banane", 90, 1.1, 21, 0.3], ["Pomme", 54, 0.3, 12, 0.2], ["Légumes verts cuits", 30, 2, 4, 0.3],
    ["Huile d'olive", 900, 0, 0, 100], ["Beurre", 745, 0.7, 0.7, 82], ["Amandes", 620, 21, 9, 53], ["Beurre de cacahuète", 610, 25, 14, 50],
    ["Chocolat noir 70 %", 580, 8, 35, 42], ["Miel", 320, 0.4, 80, 0], ["Pizza", 250, 11, 30, 9], ["Burger", 250, 13, 22, 12],
    ["Frites", 300, 3.5, 38, 15], ["Soda sucré", 42, 0, 10.5, 0], ["Jus d'orange", 45, 0.7, 9.5, 0.2], ["Bière", 43, 0.4, 3.5, 0]
  ];
  // Cru ou cuit : [nom cuit, nom cru, grammes cuits pour 1 g cru (0 = pas d'équivalence affichée)].
  // Rendements : table « weight change factors » de FSANZ, cuisson à la maison (riz +170 %, pâtes sèches +131 %, légumes secs +183 %,
  // poulet −27 à −33 %) ; semoule : rapport des calories des deux lignes. Pomme de terre (−2 %) : rien à dire. Poisson (−16 à −30 %) : trop variable.
  var FD_TWIN = [["Riz blanc cuit", "Riz blanc cru", 2.7], ["Pâtes cuites", "Pâtes crues", 2.3], ["Pomme de terre cuite", "Pomme de terre crue", 0], ["Semoule cuite", "Semoule crue", 2.2],
    ["Lentilles cuites", "Lentilles sèches (crues)", 2.8], ["Haricots rouges cuits", "Haricots rouges secs (crus)", 2.8], ["Blanc de poulet cuit", "Blanc de poulet cru", 0.7], ["Saumon cuit", "Saumon cru", 0]];
  // Objectif : marge sur les calories de maintien. +10 % en masse (bas de la fourchette 10-20 % d'Iraki 2019), −20 % en sèche
  // (vise la perte de 0,5 à 1 % du poids par semaine de Helms 2014). Le réglage de la semaine corrige ensuite selon la balance.
  var FD_GOAL = { masse: ["Prise de masse", 0.1], maintien: ["Maintien", 0], seche: ["Sèche", -0.2] };
  var FD_ACT = [[1.4, "Peu actif"], [1.55, "Actif (4 séances par semaine)"], [1.75, "Très actif"]];
  var CAN_AI = NATIVE && (function () { try { return typeof window.GrotteAndroid.aiAsk === "function"; } catch (e) { return false; } })();
  var AI_KEY = window.GROTTE_PREVIEW ? LS_KEY + ".ai" : "la-grotte.ai";
  var AI_PROMPT = "Tu es un outil de suivi alimentaire. Regarde la photo et liste chaque aliment visible avec une estimation réaliste de sa quantité. " +
    "Réponds uniquement en JSON, sous la forme {\"items\":[{\"nom\":\"riz blanc cuit\",\"grammes\":180,\"kcal\":234,\"proteines\":5,\"glucides\":50,\"lipides\":1}]}. " +
    "Les valeurs sont celles de la quantité estimée, pas de 100 g. Noms en français. Compte l'huile ou la sauce si elles se voient. Si la photo ne montre pas de nourriture, réponds {\"items\":[]}.";
  var YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

  function num0(v, max) { v = typeof v === "number" && isFinite(v) && v >= 0 ? v : 0; return Math.min(max, Math.round(v * 10) / 10); }
  // Détail de l'étiquette, facultatif : [champ, nom, plafond en grammes]. Connu pour les produits d'Open Food Facts, ou saisi à la main.
  // Un champ absent veut dire « inconnu », pas zéro.
  var FD_X = [["su", "sucres", 1000], ["sf", "gras saturés", 500], ["fi", "fibres", 500], ["sa", "sel", 200]];
  function fdItem(x) {
    if (!x || typeof x.n !== "string" || !x.n.trim()) return null;
    var it = { n: x.n.trim().slice(0, 60), k: num0(x.k, 5000), p: num0(x.p, 500), c: num0(x.c, 1000), f: num0(x.f, 500) };
    if (typeof x.g === "number" && isFinite(x.g) && x.g > 0) it.g = num0(x.g, 5000);
    FD_X.forEach(function (q) { var v = x[q[0]]; if (typeof v === "number" && isFinite(v) && v >= 0) it[q[0]] = Math.min(q[2], Math.round(v * 100) / 100); });
    return it;
  }
  function fdXNum(v) { return v >= 10 ? fN(v) : fmtKg(v >= 1 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100); }
  // « sucres 4 g · sel 0,13 g » pour les champs connus de o ("" s'il n'y en a aucun). exact : au centième, pour une fiche aux 100 g.
  function fdXText(o, exact) {
    var out = [];
    FD_X.forEach(function (q) { if (o && typeof o[q[0]] === "number") out.push(q[1] + " " + (exact ? fmtKg(o[q[0]]) : fdXNum(o[q[0]])) + " g"); });
    return out.join(" · ");
  }
  // Le détail d'un aliment (pour 100 g) ramené à g grammes, posé sur la ligne it.
  function fdXPut(it, o, g) { FD_X.forEach(function (q) { if (o && typeof o[q[0]] === "number") it[q[0]] = o[q[0]] * g / 100; }); return it; }
  // Détail du jour : la somme de ce qui est connu, et sur combien de lignes.
  function fdXDay(l) {
    var sum = {}, n = 0;
    l.forEach(function (x) { var any = 0; FD_X.forEach(function (q) { if (typeof x[q[0]] === "number") { sum[q[0]] = (sum[q[0]] || 0) + x[q[0]]; any = 1; } }); n += any; });
    return n ? '<p class="small" id="fdX">Étiquettes (' + plural(n, "ligne") + " sur " + l.length + ") : " + fdXText(sum) + ".</p>" : "";
  }
  function sanitizeFood(o) {
    var F = { days: {}, my: [], prof: { h: 0, age: 0, sex: "h", act: 1.55, goal: "masse", at: "" }, adj: 0, adjAt: "", adjWhy: "" };
    if (!o || typeof o !== "object") return F;
    if (o.days && typeof o.days === "object") {
      Object.keys(o.days).filter(function (d) { return YMD_RE.test(d); }).sort().slice(-120).forEach(function (d) {
        var l = Array.isArray(o.days[d]) ? o.days[d].slice(0, 60).map(fdItem).filter(Boolean) : [];
        if (l.length) F.days[d] = l;
      });
    }
    if (Array.isArray(o.my)) F.my = o.my.slice(0, 300).map(fdItem).filter(Boolean).map(function (x) { delete x.g; return x; });
    var p = o.prof && typeof o.prof === "object" ? o.prof : {};
    if (typeof p.h === "number" && p.h >= 120 && p.h <= 230) F.prof.h = Math.round(p.h);
    if (typeof p.age === "number" && p.age >= 14 && p.age <= 90) F.prof.age = Math.round(p.age);
    if (p.sex === "f") F.prof.sex = "f";
    if (p.act === 1.4 || p.act === 1.75) F.prof.act = p.act;
    if (typeof p.goal === "string" && owns(FD_GOAL, p.goal)) F.prof.goal = p.goal;
    if (typeof p.at === "string" && YMD_RE.test(p.at)) F.prof.at = p.at;
    if (typeof o.adj === "number" && isFinite(o.adj)) F.adj = Math.max(-500, Math.min(500, Math.round(o.adj / 50) * 50));
    if (typeof o.adjAt === "string" && YMD_RE.test(o.adjAt)) F.adjAt = o.adjAt;
    if (typeof o.adjWhy === "string") F.adjWhy = o.adjWhy.slice(0, 120);
    return F;
  }
  state.food = sanitizeFood(state.food);
  function foodHasData() { var F = state.food; return Object.keys(F.days).length > 0 || F.my.length > 0 || !!F.prof.h; }
  function saveFood() { lsSave(); dbWrite("meta/food", JSON.parse(JSON.stringify(state.food))); }

  /* --- objectifs --- */
  function fdWeight() { return state.body.length ? state.body[state.body.length - 1].kg : 0; }
  // Dépense au repos (formule de Mifflin-St Jeor) × activité, + la marge de l'objectif, + le réglage automatique de la semaine.
  function fdTargets() {
    var w = fdWeight(), p = state.food.prof;
    if (!w || !p.h || p.age < 18) return null;
    var bmr = 10 * w + 6.25 * p.h - 5 * p.age + (p.sex === "f" ? -161 : 5);
    var kcal = Math.round((bmr * p.act * (1 + FD_GOAL[p.goal][1]) + state.food.adj) / 10) * 10;
    // Protéines : 1,6 g/kg (Morton 2018, Nunes 2022) ; en sèche 2,2 g/kg (Helms 2014 : 2,3-3,1 g/kg de masse maigre ;
    // Murphy, Hector et Phillips 2015 : 1,8-2,7 g/kg ; revérifié le 18/11/2026). Lipides 0,9 g/kg (Iraki 2019 : 0,5-1,5).
    var prot = Math.round((p.goal === "seche" ? 2.2 : 1.6) * w), fat = Math.round(0.9 * w);
    return { k: kcal, p: prot, f: fat, c: Math.max(0, Math.round((kcal - 4 * prot - 9 * fat) / 4)), w: w };
  }
  // Les seuils de la v2.14 ne déclenchent plus de modification automatique.
  // Une seule pesée par date. Le choix reste à l'utilisateur.
  function foodProposal() {
    var F = state.food, p = F.prof, end = dayStart(new Date());
    if (!p.at || !fdTargets() || (F.adjAt && daysBetween(parseYmd(F.adjAt), end) < 7)) return null;
    var weeks = [[], []], seen = {};
    state.body.forEach(function (e) {
      var k = daysBetween(parseYmd(e.d), end);
      if (e.d >= p.at && !seen[e.d] && k >= 0 && k < 14) {
        weeks[Math.floor(k / 7)].push(e.kg);
        seen[e.d] = true;
      }
    });
    if (weeks.some(function (w) { return w.length < 3; })) return null;
    var av = weeks.map(function (w) { return w.reduce(function (a, v) { return a + v; }, 0) / w.length; });
    var rate = (av[0] - av[1]) / av[1] * 100;
    var limits = p.goal === "masse" ? [0.25, 0.5] : p.goal === "seche" ? [-1, -0.5] : [-0.25, 0.25];
    var delta = rate < limits[0] ? 100 : rate > limits[1] ? -100 : 0;
    delta = Math.max(-500, Math.min(500, F.adj + delta)) - F.adj;
    return { change: delta, day: ymd(end), note: fmtKg(av[1]) + " → " + fmtKg(av[0]) + " kg en moyenne (" + weeks[1].length + " puis " + weeks[0].length + " pesées)" };
  }
  function foodReview() {
    var q = foodProposal();
    if (!q) return '<p class="small">Pour revoir la cible, il faut au moins 3 pesées par semaine sur les 14 derniers jours, depuis le choix de l’objectif. Un ajustement maximum par semaine.</p>';
    var label = q.change > 0 ? "+100" : "−100";
    return '<div class="food-review"><b>Tendance sur 14 jours</b><p class="small">' + q.note + '.</p>' +
      (q.change ? '<p class="small">Option calculée à partir du poids seul. La cible actuelle reste en place sans ton accord.</p>' +
        '<div class="btns"><button class="btn" data-act="fd-review" data-v="' + q.change + '">Appliquer ' + label + ' kcal/j</button><button class="btn" data-act="fd-review" data-v="0">Garder</button></div>' :
        '<p class="small">Aucun ajustement proposé.</p>') + '</div>';
  }

  /* --- vue --- */
  var fdDay = null, fdPend = [];
  function fdCur() { return fdDay || ymd(new Date()); }
  function fdList(d) { return state.food.days[d] || []; }
  function fdSum(l) { var s = { k: 0, p: 0, c: 0, f: 0 }; l.forEach(function (x) { s.k += x.k; s.p += x.p; s.c += x.c; s.f += x.f; }); return s; }
  function fN(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function fdMac(x) { return fN(x.k) + " kcal · P " + fN(x.p) + " · G " + fN(x.c) + " · L " + fN(x.f); }
  function fdBar(id, lab, v, t, unit) {
    var pct = t ? Math.min(100, Math.round(v / t * 100)) : 0;
    return '<div class="fd-b"><p><span>' + lab + '</span><b id="' + id + '">' + fN(v) + (t ? " / " + fN(t) : "") + " " + unit + '</b></p><div class="fd-tr"><i style="width:' + pct + '%"></i></div></div>';
  }
  function minorProfile() { return state.food.prof.age > 0 && state.food.prof.age < 18; }
  function viewBouffe() {
    var d = fdCur(), today = ymd(new Date()), l = fdList(d), s = fdSum(l), t = fdTargets(), F = state.food;
    return '<h1 class="vt">Bouffe</h1><div class="fd-nav"><button class="btn" data-act="fd-prev" aria-label="Jour d\'avant">‹</button><b id="fdDate">' + (d === today ? "Aujourd'hui" : fmtDate(parseYmd(d))) +
      '</b><button class="btn" data-act="fd-next" aria-label="Jour d\'après"' + (d >= today ? " disabled" : "") + ">›</button></div>" +
      '<section class="tile">' + (minorProfile() ? "" : '<div class="fd-goal"><p>Objectif</p>' + seg("fd-goal", F.prof.goal, [["masse", "Masse"], ["maintien", "Maintien"], ["seche", "Sèche"]]) + "</div>") + fdBar("fdK", "Calories", s.k, t && t.k, "kcal") + fdBar("fdP", "Protéines", s.p, t && t.p, "g") + fdBar("fdC", "Glucides", s.c, t && t.c, "g") + fdBar("fdF", "Lipides (gras)", s.f, t && t.f, "g") + fdXDay(l) +
      '<p class="small" id="fdWhy">' + (t ? "Objectifs calculés sur ta dernière pesée (" + fmtKg(t.w) + " kg), " + FD_GOAL[F.prof.goal][0].toLowerCase() + ". C'est une estimation." + (F.adjWhy ? " Dernier réglage du " + fmtDate(parseYmd(F.adjAt)) + " : " + esc(F.adjWhy) + "." : "")
        : minorProfile() ? "Journal seul. Les estimations de besoins et les ajustements sont réservés aux adultes." : "Indique taille, âge et poids dans Mon profil pour voir une estimation.") + "</p>" +
      (t && d === today ? foodReview() : "") +
      '<button class="btn wide' + (t ? "" : " solid") + '" data-act="fd-prof">Mon profil</button></section>' +
      '<div class="btns fd-add"><button class="btn solid" data-act="fd-pick">Ajouter un aliment</button><button class="btn" data-act="fd-quick">Saisie rapide</button>' + (minorProfile() ? "" : '<button class="btn" data-act="fd-what">Quoi manger ?</button>') +
      (CAN_SCAN ? '<button class="btn" data-act="fd-scan">Code-barres</button><input type="file" id="fdScan" accept="image/*" capture="environment" hidden>' : "") +
      (CAN_AI ? '<button class="btn" data-act="fd-photo">Photo du plat</button><input type="file" id="fdPhoto" accept="image/*" capture="environment" hidden><input type="file" id="fdFridge" accept="image/*" capture="environment" hidden>' : "") + "</div>" +
      '<h2 class="st">' + (d === today ? "Mangé aujourd'hui" : "Mangé ce jour-là") + '</h2><section class="tile">' + (l.length ? '<ul class="fd-l">' + l.map(function (x, i) {
        return "<li><span><b>" + esc(x.n) + "</b><small>" + (x.g ? fN(x.g) + " g · " : "") + fdMac(x) + '</small></span><button class="btn" data-act="fd-del" data-i="' + i + '" aria-label="Retirer ' + esc(x.n) + '">×</button></li>';
      }).join("") + "</ul>" : '<p class="small" style="margin:0">Rien de noté.</p>') + "</section>";
  }

  /* --- ajout --- */
  function fdNorm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  // En 6e position : 1 pour « mes aliments » ; en 7e : l'aliment lui-même, qui porte le détail de son étiquette s'il est connu.
  function fdAll() { return state.food.my.map(function (x) { return [x.n, x.k, x.p, x.c, x.f, 1, x]; }).concat(FD_START); }
  function fdDef(name) { return fdAll().filter(function (y) { return y[0] === name; })[0] || null; }
  function fdRows(q) {
    var w = fdNorm(q).split(/\s+/).filter(Boolean), seen = {};
    var r = fdAll().filter(function (x) { var n = fdNorm(x[0]); if (seen[n]) return false; seen[n] = 1; return w.every(function (t) { return n.indexOf(t) >= 0; }); }).slice(0, 60);
    return r.length ? r.map(function (x) {
      return '<button class="fd-r" data-act="fd-choose" data-n="' + esc(x[0]) + '"><b>' + esc(x[0]) + (x[5] ? " ★" : "") + "</b><small>" + fN(x[1]) + " kcal · P " + fmtKg(x[2]) + " · G " + fmtKg(x[3]) + " · L " + fmtKg(x[4]) + " pour 100 g</small></button>";
    }).join("") : '<p class="small">Rien trouvé. Crée-le avec « Nouvel aliment ».</p>';
  }
  function fdBtns(lab) { return '<div class="btns"><button class="btn solid" type="submit">' + lab + '</button><button class="btn" type="button" data-act="close">Annuler</button></div>'; }
  function fdIn(id, lab, val, mode) { return '<div><label for="' + id + '">' + lab + '</label><input id="' + id + '" inputmode="' + (mode || "decimal") + '" autocomplete="off" value="' + esc(val == null ? "" : val) + '"></div>'; }
  // La liste de l'appli, puis (APK) de quoi chercher le mot tapé dans Open Food Facts.
  function fdResHtml(q) { return fdRows(q) + (CAN_FIND ? '<div id="fdFind" aria-live="polite">' + fdFindHtml(q) + "</div>" : ""); }
  function fdPickSheet() {
    openSheet('<h2 class="sh-t">Ajouter un aliment</h2><form data-form="fd-find" class="frm"><label for="fdQ" class="sr">Chercher un aliment</label><input id="fdQ" placeholder="Chercher : riz, poulet…" autocomplete="off" enterkeyhint="search"></form>' +
      '<div id="fdRes" class="fd-res">' + fdResHtml("") + '</div><p class="small">★ = tes aliments. Les autres : valeurs moyennes.</p>' +
      '<div class="btns"><button class="btn" data-act="fd-new">Nouvel aliment</button><button class="btn" data-act="close">Fermer</button></div>', "Ajouter un aliment");
  }
  // Cru ou cuit : l'autre état du même aliment, pour les aliments de départ qui en ont un.
  function fdTwin(name) {
    for (var i = 0; i < FD_TWIN.length; i++) {
      if (FD_TWIN[i][0] === name) return { other: FD_TWIN[i][1], raw: false, y: FD_TWIN[i][2] };
      if (FD_TWIN[i][1] === name) return { other: FD_TWIN[i][0], raw: true, y: FD_TWIN[i][2] };
    }
    return null;
  }
  // Ce que la quantité tapée pèse dans l'autre état. Une moyenne : ça dépend de la cuisson. "" quand on ne sait pas.
  function fdHint(name, v) {
    var t = fdTwin(name), g = parseNum(v);
    if (!t || !t.y || !g || g < 0 || g > 5000) return "";
    var o = t.raw ? g * t.y : g / t.y;
    o = o >= 100 ? Math.round(o / 5) * 5 : Math.round(o);
    return t.raw ? "Une fois cuit : environ " + fN(o) + " g." : "Soit environ " + fN(o) + " g cru.";
  }
  function fdGramSheet(name, grams, note) {
    var x = fdDef(name);
    if (!x) return;
    var tw = x[5] ? null : fdTwin(x[0]), g = String(grams || 100), xt = fdXText(x[6], true);
    openSheet('<h2 class="sh-t">' + esc(x[0]) + "</h2>" + (tw ? seg("fd-state", tw.raw ? "cru" : "cuit", [["cuit", "Pesé cuit"], ["cru", "Pesé cru"]]) : "") +
      '<p class="small">Pour 100 g : ' + fN(x[1]) + " kcal · P " + fmtKg(x[2]) + " · G " + fmtKg(x[3]) + " · L " + fmtKg(x[4]) + ".</p>" + (xt ? '<p class="small fd-x">Dont ' + xt + ".</p>" : "") +
      (note ? '<p class="small">' + esc(note) + "</p>" : "") +
      '<form data-form="fd-gram" data-n="' + esc(x[0]) + '" class="frm">' + fdIn("fdG", tw ? (tw.raw ? "Quantité pesée crue (g)" : "Quantité pesée cuite (g)") : "Quantité mangée (g)", g) +
      (tw ? '<p class="small fd-gh" id="fdGH" aria-live="polite">' + fdHint(x[0], g) + "</p>" : "") + fdBtns("Ajouter") + "</form>", x[0]);
  }
  function fdNewSheet(name) {
    openSheet('<h2 class="sh-t">Nouvel aliment</h2><p class="small">Recopie l\'étiquette : valeurs pour 100 g. Il sera gardé dans tes aliments.</p><form data-form="fd-new" class="frm">' +
      fdIn("fnN", "Nom", name || "", "text") + '<div class="row2">' + fdIn("fnK", "Calories (kcal)", "") + fdIn("fnP", "Protéines (g)", "") + '</div><div class="row2">' + fdIn("fnC", "Glucides (g)", "") + fdIn("fnF", "Matières grasses (g)", "") + "</div>" +
      '<p class="small fd-opt">Facultatif, pour suivre aussi le détail :</p><div class="row2">' + fdIn("fnSu", "dont sucres (g)", "") + fdIn("fnSf", "dont saturés (g)", "") + '</div><div class="row2">' + fdIn("fnFi", "Fibres (g)", "") + fdIn("fnSa", "Sel (g)", "") + "</div>" +
      fdIn("fnG", "Quantité mangée (g)", "100") + fdBtns("Ajouter") + "</form>", "Nouvel aliment");
  }
  function fdQuickSheet() {
    openSheet('<h2 class="sh-t">Saisie rapide</h2><p class="small">Tu connais déjà les chiffres du repas : tape-les.</p><form data-form="fd-quick" class="frm">' +
      fdIn("fqN", "Nom", "Repas", "text") + '<div class="row2">' + fdIn("fqK", "Calories (kcal)", "") + fdIn("fqP", "Protéines (g)", "") + '</div><div class="row2">' + fdIn("fqC", "Glucides (g)", "") + fdIn("fqF", "Matières grasses (g)", "") + "</div>" +
      fdBtns("Ajouter") + "</form>", "Saisie rapide");
  }
  function fdOpt(v, cur, lab) { return '<option value="' + v + '"' + (String(v) === String(cur) ? " selected" : "") + ">" + lab + "</option>"; }
  function aiKey() { try { return localStorage.getItem(AI_KEY) || ""; } catch (e) { return ""; } }
  function fdProfSheet() {
    var p = state.food.prof;
    var w = fdWeight();
    openSheet('<h2 class="sh-t">Mon profil</h2><p class="small">Sert à calculer ta limite du jour. Un nouveau poids est noté comme pesée du jour (onglet Progrès).</p><form data-form="fd-prof" class="frm"><div class="row2">' +
      fdIn("fpH", "Taille (cm)", p.h || "", "numeric") + fdIn("fpA", "Âge", p.age || "", "numeric") + "</div>" + fdIn("fpW", "Poids (kg)", w ? fmtKg(w) : "") +
      '<label for="fpS">Sexe</label><select id="fpS">' + fdOpt("h", p.sex, "Homme") + fdOpt("f", p.sex, "Femme") + "</select>" +
      '<label for="fpAct">Activité</label><select id="fpAct">' + FD_ACT.map(function (a) { return fdOpt(a[0], p.act, a[1]); }).join("") + "</select>" +
      (CAN_AI ? fdIn("fpKey", "Clé Gemini (pour la photo du plat)", aiKey(), "text").replace("<input ", '<input type="password" ') + '<p class="small">Clé gratuite à créer sur aistudio.google.com/apikey. Elle reste dans ce téléphone. Tes photos partent chez Google, qui peut s\'en servir en version gratuite.</p>' : "") +
      fdBtns("Enregistrer") + "</form>", "Mon profil");
  }
  function fdPhotoSheet(items) {
    fdPend = items;
    openSheet('<h2 class="sh-t">Sur la photo</h2><p class="small">Estimation à l\'œil : corrige les grammes, mets 0 pour retirer une ligne. Le gras caché (huile, beurre, sauce) n\'est pas compté.</p><form data-form="fd-ph" class="frm">' +
      items.map(function (x, i) {
        return '<div class="fd-ph"><label for="fdX' + i + '">' + esc(x.n) + "<small>" + fdMac(x) + '</small></label><input id="fdX' + i + '" inputmode="decimal" autocomplete="off" value="' + (x.g ? fmtKg(x.g) : "") + '"><span>g</span></div>';
      }).join("") + fdBtns("Ajouter") + "</form>", "Sur la photo");
  }
  function fdAdd(items, msg) {
    var d = fdCur(), l = fdList(d);
    items.forEach(function (it) { it = fdItem(it); if (it) l.push(it); });
    if (l.length) state.food.days[d] = l.slice(0, 60);
    saveFood();
    closeSheet(true);
    softRender(true);
    toast(msg);
  }
  function fdVal(f, id, max) { var el = f.querySelector(id), v = parseNum(el.value); if (v == null) v = 0; if (v < 0 || v > max) { shake(el); return null; } return v; }
  function foodSubmit(k, f) {
    var F = state.food, g, name, a, b, c, d;
    if (k === "fd-gram") {
      var x = fdDef(f.getAttribute("data-n"));
      g = fdVal(f, "#fdG", 5000);
      if (!x || !g) { shake(f.querySelector("#fdG")); toast("Quantité entre 1 et 5 000 g."); return; }
      fdAdd([fdXPut({ n: x[0], g: g, k: x[1] * g / 100, p: x[2] * g / 100, c: x[3] * g / 100, f: x[4] * g / 100 }, x[6], g)], "Ajouté : " + x[0] + ".");
    } else if (k === "fd-new" || k === "fd-quick") {
      var q = k === "fd-quick" ? "#fq" : "#fn";
      name = (f.querySelector(q + "N").value || "").trim();
      if (!name) { shake(f.querySelector(q + "N")); toast("Donne un nom."); return; }
      a = fdVal(f, q + "K", 5000); b = fdVal(f, q + "P", 500); c = fdVal(f, q + "C", 1000); d = fdVal(f, q + "F", 500);
      if (a == null || b == null || c == null || d == null) { toast("Vérifie les chiffres."); return; }
      if (!a && !b && !c && !d) { shake(f.querySelector(q + "K")); toast("Mets au moins les calories."); return; }
      if (k === "fd-quick") { fdAdd([{ n: name, k: a, p: b, c: c, f: d }], "Ajouté : " + name + "."); return; }
      g = fdVal(f, "#fnG", 5000);
      if (!g) { shake(f.querySelector("#fnG")); toast("Quantité entre 1 et 5 000 g."); return; }
      // le détail de l'étiquette : une case vide veut dire « inconnu »
      var mine = { n: name.slice(0, 60), k: a, p: b, c: c, f: d }, badX = null;
      [["su", "#fnSu"], ["sf", "#fnSf"], ["fi", "#fnFi"], ["sa", "#fnSa"]].forEach(function (q) {
        var el = f.querySelector(q[1]), raw = el ? el.value.trim() : "", v = parseNum(raw);
        if (raw === "") return;
        if (v == null || v < 0 || v > 100) { badX = badX || el; return; }
        mine[q[0]] = v;
      });
      if (badX) { shake(badX); toast("Vérifie le détail : des grammes pour 100 g."); return; }
      F.my = [mine].concat(F.my.filter(function (y) { return fdNorm(y.n) !== fdNorm(name); })).slice(0, 300);
      fdAdd([fdXPut({ n: name, g: g, k: a * g / 100, p: b * g / 100, c: c * g / 100, f: d * g / 100 }, mine, g)], "Ajouté et gardé : " + name + ".");
    } else if (k === "fd-find") {
      fdFindGo(); // touche Entrée du clavier dans la liste d'aliments
    } else if (k === "fd-code") {
      var ce = f.querySelector("#fdCode"), raw = (ce.value || "").replace(/\D/g, "");
      if (raw.length === 12) raw = "0" + raw; // un UPC-A est un EAN-13 qui commence par 0
      if (!window.GrotteScan.valid(raw)) { shake(ce); toast("Code incomplet ou mal recopié : 8 ou 13 chiffres."); return; }
      fdLookup(raw);
    } else if (k === "fd-prof") {
      var h = clampInt(f.querySelector("#fpH").value, 0, 999, 0), age = clampInt(f.querySelector("#fpA").value, 0, 999, 0);
      if (h < 120 || h > 230) { shake(f.querySelector("#fpH")); toast("Taille entre 120 et 230 cm."); return; }
      if (age < 14 || age > 90) { shake(f.querySelector("#fpA")); toast("Âge entre 14 et 90 ans."); return; }
      var wi = f.querySelector("#fpW"), wv = wi ? parseNum(wi.value) : null;
      if (wi && (wv == null || wv < 30 || wv > 250)) { shake(wi); toast("Poids entre 30 et 250 kg."); return; }
      if (wi) {
        // un poids différent de la dernière pesée devient la pesée du jour ; le même poids ne crée pas de doublon
        wv = Math.round(wv * 10) / 10;
        if (wv !== fdWeight()) { var td = ymd(new Date()); state.body = sanitizeBody(state.body.filter(function (e) { return e.d !== td; }).concat([{ d: td, kg: wv }])); saveBody(); }
      }
      if (!F.prof.at || F.prof.age !== age || F.prof.h !== h || F.prof.sex !== f.querySelector("#fpS").value || F.prof.act !== +f.querySelector("#fpAct").value) {
        F.prof.at = ymd(new Date()); F.adj = 0; F.adjWhy = ""; F.adjAt = "";
      }
      F.prof.h = h; F.prof.age = age; F.prof.sex = f.querySelector("#fpS").value === "f" ? "f" : "h"; F.prof.act = +f.querySelector("#fpAct").value;
      state.food = sanitizeFood(F);
      var ke = f.querySelector("#fpKey");
      if (ke) { try { var nk = ke.value.trim(); if (nk !== aiKey()) localStorage.removeItem(AI_KEY + ".model"); if (nk) localStorage.setItem(AI_KEY, nk); else localStorage.removeItem(AI_KEY); } catch (e) {} }
      saveFood(); closeSheet(true); softRender(true); toast("Profil enregistré.");
    } else if (k === "fd-ph") {
      var out = [];
      fdPend.forEach(function (it, i) {
        var raw = f.querySelector("#fdX" + i).value.trim(), g2 = parseNum(raw);
        if (raw === "") { out.push(it); return; }
        if (!g2 || g2 < 0) return;
        var r = it.g ? g2 / it.g : 1;
        out.push({ n: it.n, g: g2, k: it.k * r, p: it.p * r, c: it.c * r, f: it.f * r });
      });
      fdPend = [];
      if (!out.length) { closeSheet(true); return; }
      fdAdd(out, plural(out.length, "aliment") + " ajouté" + (out.length > 1 ? "s" : "") + ".");
    }
  }
  function foodClick(act, b) {
    var d = fdCur(), today = ymd(new Date());
    if (act === "fd-prev") { fdDay = ymd(addDays(parseYmd(d), -1)); softRender(true); }
    else if (act === "fd-next") { var n = ymd(addDays(parseYmd(d), 1)); fdDay = n >= today ? null : n; softRender(true); }
    else if (act === "fd-review") {
      var q = foodProposal(), adjust = +b.getAttribute("data-v");
      if (!q || !q.change || (adjust && adjust !== q.change)) { softRender(true); return; }
      state.food.adj += adjust; state.food.adjAt = q.day;
      state.food.adjWhy = (adjust ? (adjust > 0 ? "+" : "") + adjust + " kcal/j" : "cible conservée") + " · " + q.note;
      saveFood(); softRender(true); toast("Choix enregistré.");
    }
    else if (act === "fd-goal") {
      var gv = b.getAttribute("data-v"), F = state.food;
      if (minorProfile() || !owns(FD_GOAL, gv) || gv === F.prof.goal) return;
      F.prof.goal = gv; F.adj = 0; F.adjAt = ""; F.adjWhy = "";
      if (F.prof.at) F.prof.at = today; // le réglage de la semaine repart de zéro avec le nouvel objectif
      saveFood(); softRender(true); toast("Objectif : " + FD_GOAL[gv][0].toLowerCase() + ". Calories recalculées.");
    }
    else if (act === "fd-what") { fdWhat = CAN_GEO ? "near" : "shop"; fdWhatSheet(); }
    else if (act === "fd-what-tab") { var tv = b.getAttribute("data-v"); fdWhat = tv === "resto" ? "resto" : tv === "near" && CAN_GEO ? "near" : tv === "frigo" && CAN_AI ? "frigo" : "shop"; fdWhatSheet(); }
    else if (act === "fd-fridge") { var fi = document.getElementById("fdFridge"); if (!aiKey()) { fdProfSheet(); toast("Colle d'abord ta clé Gemini."); } else if (fi) { fi.value = ""; fi.click(); } }
    else if (act === "fd-near-go") fdNearGo();
    else if (act === "fd-ate") {
      var pick = (fdSug[b.getAttribute("data-k")] || [])[+b.getAttribute("data-i")];
      // x[6] : les grammes, donnés seulement pour les repas du frigo
      if (pick) fdAdd(pick.map(function (x) { return { n: x[0], k: x[1], p: x[2], c: x[3], f: x[4], g: x[6] }; }), plural(pick.length, "ligne") + " ajoutée" + (pick.length > 1 ? "s" : "") + ".");
    }
    else if (act === "fd-prof") fdProfSheet();
    else if (act === "fd-pick") fdPickSheet();
    else if (act === "fd-choose") fdGramSheet(b.getAttribute("data-n"));
    else if (act === "fd-state") {
      // même aliment dans l'autre état ; la quantité tapée est gardée si elle est lisible
      var gf = document.querySelector('.sheet form[data-form="fd-gram"]'), tw = gf && fdTwin(gf.getAttribute("data-n"));
      if (tw && tw.raw !== (b.getAttribute("data-v") === "cru")) { var gi = gf.querySelector("#fdG"), gn = parseNum(gi.value); fdGramSheet(tw.other, gn && gn > 0 && gn <= 5000 ? gi.value.trim() : 0); }
    }
    else if (act === "fd-new") fdNewSheet(b.getAttribute("data-n") || "");
    else if (act === "fd-find") fdFindGo();
    else if (act === "fd-found") { var fl = fdFindList(), fx = fl && fl[+b.getAttribute("data-i")]; if (fx) fdKeep(fx, fx.code); }
    else if (act === "fd-scan") { var si = document.getElementById("fdScan"); if (si) { si.value = ""; si.click(); } }
    else if (act === "fd-code-again") { var sb = document.getElementById("fdScanBox"); if (sb && sb.getAttribute("data-code")) fdLookup(sb.getAttribute("data-code")); }
    else if (act === "fd-quick") fdQuickSheet();
    else if (act === "fd-photo") { var inp = document.getElementById("fdPhoto"); if (!aiKey()) { fdProfSheet(); toast("Colle d'abord ta clé Gemini."); } else if (inp) { inp.value = ""; inp.click(); } }
    else if (act === "fd-del") { var l = fdList(d); l.splice(+b.getAttribute("data-i"), 1); if (!l.length) delete state.food.days[d]; saveFood(); softRender(true); }
  }
  document.addEventListener("input", function (ev) {
    var tg = ev.target;
    if (tg && tg.id === "fdQ") { var r = document.getElementById("fdRes"); if (r) r.innerHTML = fdResHtml(tg.value); }
    else if (tg && tg.id === "fdG") { var h = document.getElementById("fdGH"); if (h && tg.form) h.textContent = fdHint(tg.form.getAttribute("data-n"), tg.value); }
  });
  document.addEventListener("change", function (ev) {
    var tg = ev.target, fl = tg && tg.files && tg.files[0];
    if (fl && tg.id === "fdPhoto") foodPhoto(fl);
    else if (fl && tg.id === "fdScan") foodScan(fl);
    else if (fl && tg.id === "fdFridge") foodFridge(fl);
  });

  /* --- « Quoi manger ? » : du prêt à manger qui colle à ce qu'il reste dans la journée --- */
  // Portions habituelles, valeurs moyennes estimées (elles changent selon l'endroit) : nom, kcal, protéines, glucides, lipides.
  // Pour les plats, en 6e position : les types de lieux où on les trouve (voir FD_KIND).
  // Tacos : moyenne de l'enquête CLCV (5 enseignes, analyse en labo, taille M pesée). Galette complète : une galette de 160 g.
  // Revérifié le 18/11/2026 : kebab (estimations françaises 750-1 000 kcal le sandwich, 900-1 200 l'assiette ; enquêtes
  // anglaises ≈ 1 000 kcal sans sauce), pizza margherita entière (≈ 225 kcal/100 g, 450-500 g), demi-poulet rôti
  // (Ciqual : 205 kcal/100 g avec la peau ; environ 320 g mangés, estimation de Claude). Burger : CLCV, 600 kcal en moyenne, + frites.
  var FD_READY = {
    shop: [
      ["Demi-poulet rôti (environ 320 g mangés)", 660, 92, 0, 32], ["Salade composée au poulet (barquette)", 350, 20, 30, 15], ["Sandwich poulet crudités (triangle)", 380, 20, 40, 14],
      ["Wrap au poulet", 400, 20, 40, 16], ["Plat cuisiné riz-poulet (barquette)", 400, 25, 50, 10], ["Taboulé (300 g)", 450, 9, 60, 18],
      ["Riz micro-ondes (sachet)", 375, 8, 78, 3], ["Thon au naturel (boîte)", 130, 29, 0, 1], ["Jambon blanc (4 tranches)", 185, 32, 2, 6],
      ["Œufs durs (2)", 150, 13, 1, 11], ["Skyr ou fromage blanc (pot)", 90, 15, 6, 0.3], ["Boisson protéinée (bouteille)", 200, 25, 15, 4],
      ["Banane", 105, 1.3, 25, 0.4], ["Demi-baguette", 340, 11, 69, 2], ["Amandes (poignée)", 185, 6, 3, 16], ["Barre protéinée", 200, 20, 18, 7]
    ],
    resto: [
      ["Poke bowl saumon", 650, 35, 75, 20, "poke"], ["Bowl ou wok poulet-riz", 700, 40, 90, 15, "bowl"], ["Assiette kebab, riz et salade", 1050, 50, 95, 50, "kebab"],
      ["Sandwich kebab", 850, 40, 70, 45, "kebab"], ["Burger et frites", 1000, 40, 100, 50, "burger"], ["Sushis (12 pièces)", 500, 22, 80, 8, "sushi"],
      ["Pizza margherita entière", 1100, 50, 130, 40, "pizza pates"], ["Salade César au poulet", 500, 35, 20, 30, "salade plat"], ["Pâtes bolognaise", 700, 30, 90, 22, "pates"],
      ["Plat du jour, viande et féculent", 750, 40, 70, 30, "plat"], ["Sandwich baguette poulet crudités", 520, 28, 62, 16, "pain sandwich"], ["Jambon-beurre", 550, 22, 65, 22, "pain sandwich"],
      ["Tacos français taille M (1 viande)", 1130, 37, 94, 65, "tacos"], ["Galette complète (jambon, œuf, fromage)", 350, 23, 17, 21, "galette"]
    ]
  };
  var fdWhat = "shop", fdSug = { shop: [], resto: [], near: [], frigo: [] };
  // Poids du gras dans le tri, selon l'objectif choisi : en masse les calories passent d'abord, en sèche le gras compte double.
  var FD_FATW = { masse: 0.25, maintien: 1, seche: 2 };
  // Ce repas : un tiers de l'objectif du jour, sans dépasser ce qu'il reste ; protéines et gras suivent ce qu'il reste à faire.
  // Sans objectifs : 700 kcal, 40 g de protéines, 23 g de gras (30 % des calories).
  function fdMeal() {
    var t = fdTargets(), e = fdSum(fdList(ymd(new Date()))), g = state.food.prof.goal;
    if (!t) return { k: 700, p: 40, f: 23, left: null, goal: g };
    var L = { k: Math.max(0, t.k - e.k), p: Math.max(0, t.p - e.p), f: Math.max(0, t.f - e.f) }, k = Math.max(150, Math.min(L.k, Math.round(t.k / 3))), r = L.k > 0 ? Math.min(1, k / L.k) : 0;
    return { k: k, p: Math.round(L.p * r), f: Math.round(L.f * r), left: L, goal: g };
  }
  // Écart d'une proposition au repas visé : calories, protéines qui manquent, et gras au-dessus du repas (plus ou moins lourd selon l'objectif).
  function fdMiss(M, k, p, f) {
    return Math.abs(M.k - k) / Math.max(1, M.k) + 1.5 * Math.max(0, M.p - p) / Math.max(1, M.p) + (FD_FATW[M.goal] || 1) * Math.max(0, (f || 0) - M.f) / Math.max(10, M.f);
  }
  // Trop gras pour ce repas : plus d'un quart au-dessus du gras visé, et d'au moins 5 g. Rend les grammes de gras, ou 0.
  function fdFat(M, f) { return f > M.f * 1.25 && f - M.f >= 5 ? Math.round(f) : 0; }
  // En sèche seulement : le trop gras passe après le reste (fdLate) et c'est dit (fdFatNote).
  function fdLate(M, f) { return M.goal === "seche" && fdFat(M, f) ? 50 : 0; }
  function fdFatNote(M, f) { var x = M.goal === "seche" ? fdFat(M, f) : 0; return x ? '<p class="small fd-fat">Gras pour une sèche : ' + fN(x) + " g (" + fN(M.f) + " g visés).</p>" : ""; }
  // Panier de magasin : on ajoute l'article qui rapproche le plus des calories et des protéines du repas, 4 articles au plus.
  function fdBasket(M, skip) {
    var out = [], k = 0, p = 0, f = 0;
    for (var n = 0; n < 4; n++) {
      var best = null, bs = fdMiss(M, k, p, f);
      FD_READY.shop.forEach(function (x) {
        if (skip.indexOf(x[0]) >= 0 || out.indexOf(x) >= 0 || k + x[1] > M.k * 1.08) return;
        var sc = fdMiss(M, k + x[1], p + x[2], f + x[4]);
        if (sc < bs) { bs = sc; best = x; }
      });
      if (!best) break;
      out.push(best); k += best[1]; p += best[2]; f += best[4];
    }
    return out;
  }
  function fdSuggest() {
    var M = fdMeal(), shop = [], skip = [];
    for (var n = 0; n < 3; n++) { var bk = fdBasket(M, skip); if (!bk.length) break; shop.push(bk); skip.push(bk[0][0]); }
    var resto = FD_READY.resto.filter(function (x) { return x[1] <= M.k * 1.1; });
    if (!resto.length) resto = FD_READY.resto.slice().sort(function (a, b) { return a[1] - b[1]; }).slice(0, 2);
    var sc = function (x) { return fdMiss(M, x[1], x[2], x[4]) + fdLate(M, x[4]); };
    resto = resto.slice().sort(function (a, b) { return sc(a) - sc(b); }).slice(0, 5).map(function (x) { return [x]; });
    fdSug = { shop: shop, resto: resto, near: [] };
    return M;
  }
  function fdTot(l) { var t = { k: 0, p: 0, c: 0, f: 0 }; l.forEach(function (x) { t.k += x[1]; t.p += x[2]; t.c += x[3]; t.f += x[4]; }); return fdMac(t); }

  /* --- « Autour de moi » : la position du téléphone et la carte OpenStreetMap, par le pont Android. Tout reste dans l'appli. --- */
  var CAN_GEO = NATIVE && (function () { try { return typeof window.GrotteAndroid.geoAsk === "function" && typeof window.GrotteAndroid.osmAsk === "function"; } catch (e) { return false; } })();
  var FD_TIERS = [250, 800, 2500]; // rayons en mètres : on élargit tant qu'on n'a pas 4 types de lieux
  var fdNear = { st: "", msg: "", places: [], at: 0, acc: 0, run: 0, R: 0 }, geoWait = {}, geoSeq = 0;
  // Type de lieu d'après la carte : la cuisine déclarée d'abord, puis le nom et l'enseigne. [motif, clé des plats, libellé]
  var FD_KIND = [
    [/poke|pokawa/, "poke", "Poke"], [/sushi|japanese|japonais|maki/, "sushi", "Japonais"], [/tacos/, "tacos", "Tacos"],
    [/kebab|turkish|turc|doner|shawarma|chawarma|lebanese|libanais|\bgrec\b/, "kebab", "Kebab"],
    [/burger|mcdonald|\bquick\b|\bkfc\b|chicken|american|five guys/, "burger", "Burger"],
    [/pizz/, "pizza", "Pizzeria"], [/italian|italien|pasta|\bpates\b|trattoria/, "pates", "Italien"], [/salad/, "salade", "Bar à salades"],
    [/sandwich|bagel|subway|brioche doree|mie caline|pomme de pain|panini/, "sandwich", "Sandwicherie"],
    [/asian|asiat|chinese|chinois|thai|vietnam|indian|indien|korean|coreen|\bwok\b|noodle|nouille|ramen|\bbowl|curry|bo ?bun/, "bowl", "Asiatique"],
    [/crepe|galette/, "galette", "Crêperie"]
  ];
  function fdKindIn(s) { s = fdNorm(s).trim(); for (var i = 0; s && i < FD_KIND.length; i++) if (FD_KIND[i][0].test(s)) return [FD_KIND[i][1], FD_KIND[i][2]]; return null; }
  function fdKind(t) {
    if (t.shop === "bakery") return ["pain", "Boulangerie"];
    if (t.shop === "supermarket") return ["shop", "Supermarché"];
    if (t.shop === "convenience") return ["shop", "Supérette"];
    if (t.amenity !== "restaurant" && t.amenity !== "fast_food" && t.amenity !== "cafe") return null;
    var k = fdKindIn(t.cuisine || "") || fdKindIn((t.name || "") + " " + (t.brand || ""));
    // sans indice : un restaurant sert un plat, une restauration rapide un sandwich ; un café sans cuisine déclarée n'est pas proposé
    return k || (t.amenity === "restaurant" ? ["plat", "Restaurant"] : t.amenity === "fast_food" ? ["sandwich", "Restauration rapide"] : null);
  }
  function fdDist(a, b, c, d) {
    var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2);
    return 2 * 6371000 * Math.asin(Math.sqrt(x * x + Math.cos(a * r) * Math.cos(c * r) * y * y));
  }
  function fdDistTxt(m) { return m < 1000 ? Math.max(10, Math.round(m / 10) * 10) + " m" : (m / 1000).toFixed(1).replace(".", ",") + " km"; }
  // Réponse de la carte → le lieu le plus proche de chaque type, à moins de R mètres. null = réponse inutilisable.
  function fdPlaces(text, pos, R) {
    var o, out = [], seen = {};
    try { o = JSON.parse(text); } catch (e) { return null; }
    if (!o || !Array.isArray(o.elements) || (o.remark && /error|timed out/i.test(String(o.remark)))) return null;
    o.elements.forEach(function (e) {
      var t = e && e.tags, c = e && (e.center || e);
      if (!t || typeof t !== "object" || !c || typeof c.lat !== "number" || typeof c.lon !== "number") return;
      var kd = fdKind(t), d = fdDist(pos.lat, pos.lon, c.lat, c.lon);
      if (!kd || !(d <= R)) return;
      out.push({ n: String(t.name || t.brand || kd[1]).slice(0, 60), k: kd[0], lab: kd[1], d: d });
    });
    out.sort(function (a, b) { return a.d - b.d; });
    return out.filter(function (x) { if (seen[x.k]) return false; seen[x.k] = 1; return true; });
  }
  function geoBack(id, a, b) { var w = geoWait[id]; if (w) { delete geoWait[id]; clearTimeout(w.t); w.cb(a, b, w.why || ""); } }
  window.__geo = function (id, lat, lon, acc, err) {
    var ok = !err && typeof lat === "number" && typeof lon === "number" && isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && (lat !== 0 || lon !== 0);
    geoBack(id, ok ? { lat: lat, lon: lon, acc: +acc || 0 } : null, ok ? "" : String(err || "rien"));
  };
  // why : la raison de la panne pour chaque serveur, donnée par l'APK 2.7 et suivantes (absente avant)
  window.__osm = function (id, code, text, why) { var w = geoWait[id]; if (w) w.why = String(why == null ? "" : why).slice(0, 300); geoBack(id, +code || 0, String(text == null ? "" : text)); };
  function geoGet(cb) {
    var id = "g" + (++geoSeq);
    geoWait[id] = { cb: cb, t: setTimeout(function () { window.__geo(id, 0, 0, 0, "rien"); }, 60000) };
    if (!native("geoAsk", id)) window.__geo(id, 0, 0, 0, "rien");
  }
  function osmGet(q, cb) {
    var id = "o" + (++geoSeq);
    // l'APK essaie deux serveurs, 33 s au plus chacun : on attend 75 s avant d'abandonner
    geoWait[id] = { cb: cb, t: setTimeout(function () { window.__osm(id, 0, "", "pas de réponse en 75 s"); }, 75000) };
    if (!native("osmAsk", JSON.stringify({ id: id, q: q }))) window.__osm(id, 0, "");
  }
  // Secours (v2.8) : quand l'APK n'obtient aucune réponse de la carte, la page la demande elle-même, par le réseau du navigateur
  // du téléphone (autre pile réseau que celle de l'APK). Mêmes serveurs, même requête, même position arrondie.
  // Rend (code 200 et texte) au premier serveur qui répond bien, sinon (0, "", raison pour chaque serveur).
  var OSM_WEB = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"];
  var CAN_FETCH = typeof fetch === "function" && typeof AbortController === "function";
  function osmFetch(q, cb) {
    var why = [], i = 0;
    (function next() {
      if (i >= OSM_WEB.length) { cb(0, "", why.join(" · ")); return; }
      var url = OSM_WEB[i++], host = url.split("/")[2], ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 20000);
      fetch(url, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" }, signal: ac.signal, credentials: "omit" })
        .then(function (r) { return r.text().then(function (x) { return [r.status, x]; }); })
        .then(function (a) {
          clearTimeout(t);
          var json = /^\s*\{/.test(a[1]);
          if (a[0] === 200 && json && a[1].indexOf("runtime error") < 0) { cb(200, a[1], ""); return; }
          why.push(host + " : " + (a[0] !== 200 ? "erreur " + a[0] : json ? "serveur débordé" : "réponse illisible"));
          next();
        })
        .catch(function (e) { clearTimeout(t); why.push(host + " : " + (e && e.name === "AbortError" ? "réponse trop longue" : "échec réseau")); next(); });
    })();
  }
  // Pour chaque lieu : ce qui colle le mieux au repas. Classement : écart au repas, plus la distance (500 m pèsent comme un quart du repas raté).
  // Un plat qui dépasse le repas de plus de 10 % passe après tout le reste, avec la mention.
  function fdNearRows(M) {
    var rows = [];
    fdNear.places.forEach(function (pl) {
      var items, over = 0, k = 0, p = 0, f = 0;
      if (pl.k === "shop") { items = fdBasket(M, []); if (!items.length) return; }
      else {
        var ds = FD_READY.resto.filter(function (x) { return (" " + x[5] + " ").indexOf(" " + pl.k + " ") >= 0; });
        if (!ds.length) return;
        var fit = ds.filter(function (x) { return x[1] <= M.k * 1.1; });
        if (fit.length) items = [fit.sort(function (a, b) { return fdMiss(M, a[1], a[2], a[4]) - fdMiss(M, b[1], b[2], b[4]); })[0]];
        else { items = [ds.sort(function (a, b) { return a[1] - b[1]; })[0]]; over = items[0][1] - M.k; }
      }
      items.forEach(function (x) { k += x[1]; p += x[2]; f += x[4]; });
      rows.push({ pl: pl, items: items, over: over, f: f, late: fdLate(M, f), sc: fdMiss(M, k, p, f) + pl.d / 2000 + (over ? 100 : 0) + fdLate(M, f) });
    });
    return rows.sort(function (a, b) { return a.sc - b.sc; });
  }
  function fdNearHtml() {
    var N = fdNear, again = function (lab, solid) { return '<div class="btns"><button class="btn' + (solid ? " solid" : "") + '" data-act="fd-near-go">' + lab + "</button></div>"; };
    if (N.st === "err") return '<p class="small fd-err">' + esc(N.msg) + "</p>" + (N.why ? '<p class="small fd-why">Détail : ' + esc(N.why) + "</p>" : "") +
      (N.msg.indexOf("carte") >= 0 ? '<p class="small">En attendant, « À acheter » et « Resto » marchent sans réseau.</p>' : "") + again("Réessayer", true);
    if (N.st !== "ok") return '<p class="small fd-wait">' + (N.st === "far" ? "Peu de lieux tout près : je regarde plus loin autour de toi…" : N.st === "net" ? "Position trouvée. Je regarde ce qu'il y a autour de toi…" : "Je regarde autour de toi…") + "</p>";
    var M = fdMeal(), rows = fdNearRows(M);
    fdSug.near = rows.map(function (r) { return r.items; });
    if (!rows.length) return '<p class="small fd-err">Rien trouvé à moins de ' + fdDistTxt(N.R) + " sur la carte. Regarde les deux autres onglets.</p>" + again("Actualiser");
    return (N.acc > 300 ? '<p class="small fd-warn">Position approximative (à ' + fdDistTxt(N.acc) + " près). Autorise la position précise à La Grotte pour des distances justes.</p>" : "") +
      rows.map(function (r, i) {
        var what = r.items.map(function (x) { return esc(x[0]); }).join(" + ");
        return '<div class="fd-s fd-n"><div class="fd-nt"><p class="fd-pl"><b>' + esc(r.pl.n) + "</b>" + (i === 0 && !r.over && !r.late ? '<span class="fd-best">Le mieux</span>' : "") + "<small>" + esc(r.pl.lab) + " · " + fdDistTxt(r.pl.d) + "</small></p>" +
          '<p class="fd-tk">' + what + "<small>" + fdTot(r.items) + "</small></p>" +
          (r.over ? '<p class="small fd-over">Trop pour ce repas : dépasse de ' + fN(r.over) + " kcal.</p>" : "") + fdFatNote(M, r.f) +
          '</div><button class="btn" data-act="fd-ate" data-k="near" data-i="' + i + '" aria-label="J\'ai mangé ça : ' + what + '">Mangé</button></div>';
      }).join("") + again("Actualiser");
  }
  function fdNearPaint() { var el = document.getElementById("fdNearBox"); if (el) el.innerHTML = fdNearHtml(); }
  function fdNearFail(msg, why) { fdNear.st = "err"; fdNear.msg = msg; fdNear.why = why || ""; fdNearPaint(); }
  function fdNearTier(run, pos, i) {
    var R = FD_TIERS[i], at = "(around:" + (R + 80) + "," + pos.lat.toFixed(3) + "," + pos.lon.toFixed(3) + ")";
    fdNear.st = i ? "far" : "net";
    fdNearPaint();
    // La carte reçoit la position arrondie à 100 m (d'où les 80 m de marge) ; les distances sont calculées ici, avec la position exacte.
    var q = '[out:json][timeout:15];(nwr[amenity~"^(restaurant|fast_food|cafe)$"]' + at + ';nwr[shop~"^(supermarket|convenience|bakery)$"]' + at + ";);out center 300;";
    osmGet(q, function (code, text, why) {
      if (run !== fdNear.run) return;
      if (code === 0 && CAN_FETCH) {
        // l'appli n'a eu aucune réponse : on essaie par le navigateur du téléphone
        var w0 = "appli : " + (why || "pas de raison donnée");
        osmFetch(q, function (c2, t2, w2) { if (run === fdNear.run) fdNearDone(run, pos, i, c2, c2 === 200 ? t2 : "", c2 === 200 ? "" : w0 + " — navigateur : " + w2); });
        return;
      }
      fdNearDone(run, pos, i, code, text, why);
    });
  }
  function fdNearDone(run, pos, i, code, text, why) {
    var R = FD_TIERS[i], pl = code === 200 ? fdPlaces(text, pos, R) : null;
    if (!pl) { fdNearFail(code === 0 ? "Pas de réseau, ou la carte ne répond pas. Réessaie." : "La carte ne répond pas pour l'instant. Réessaie dans une minute.", why); return; }
    if (pl.length < 4 && i + 1 < FD_TIERS.length) { fdNearTier(run, pos, i + 1); return; }
    fdNear.st = "ok"; fdNear.places = pl; fdNear.at = Date.now(); fdNear.R = R; fdNear.acc = pos.acc;
    fdNearPaint();
  }
  function fdNearGo() {
    var run = ++fdNear.run;
    fdNear.st = "loc";
    fdNearPaint();
    geoGet(function (pos, err) {
      if (run !== fdNear.run) return;
      if (pos) { fdNearTier(run, pos, 0); return; }
      fdNearFail(err === "refus" ? "Position refusée. Autorise la position pour La Grotte dans les réglages du téléphone, puis réessaie."
        : err === "coupee" ? "Localisation coupée. Active la position du téléphone, puis réessaie." : "Position introuvable. Réessaie près d'une fenêtre ou dehors.");
    });
  }
  function fdWhatSheet() {
    var M = fdSuggest(), near = fdWhat === "near", list = fdSug[fdWhat] || [];
    var head = M.left ? "Il te reste aujourd'hui " + fN(M.left.k) + " kcal, " + fN(M.left.p) + " g de protéines et " + fN(M.left.f) + " g de lipides. Pour ce repas : environ " + fN(M.k) + " kcal, " + fN(M.p) + " g de protéines et " + fN(M.f) + " g de lipides au plus." + (M.goal === "seche" ? " Tu es en sèche : le moins gras d'abord." : "")
      : "Règle ton profil pour des propositions à ta mesure. En attendant : un repas d'environ 700 kcal.";
    openSheet('<h2 class="sh-t">Quoi manger ?</h2><p class="small" id="fdWhatHead">' + head + "</p>" +
      seg("fd-what-tab", fdWhat, (CAN_GEO ? [["near", CAN_AI ? "Autour" : "Autour de moi"]] : []).concat([["shop", "À acheter"], ["resto", "Resto"]], CAN_AI ? [["frigo", "Frigo"]] : [])) +
      (near ? '<div class="fd-res fd-what" id="fdNearBox" aria-live="polite">' + fdNearHtml() + "</div>" +
        '<p class="small">Lieux : © les contributeurs d\'OpenStreetMap, qui reçoit ta position arrondie à 100 m. Ni menus ni horaires : je propose selon le type d\'endroit, valeurs moyennes estimées.</p>'
        : fdWhat === "frigo" ? '<div class="fd-res fd-what" id="fdFridgeBox" aria-live="polite">' + fdFridgeHtml() + "</div>" +
        '<p class="small">La photo part chez Google (Gemini), avec ta clé. Quantités et valeurs estimées par l\'IA : vérifie ce qu\'il y a vraiment dans ton frigo.</p>'
        : '<div class="fd-res fd-what">' + (list.length ? list.map(function (l, i) {
          var lf = 0;
          l.forEach(function (x) { lf += x[4]; });
          return '<div class="fd-s"><p>' + l.map(function (x) { return esc(x[0]); }).join(" + ") + "<small>" + fdTot(l) + "</small></p>" + fdFatNote(M, lf) + '<div class="btns"><button class="btn" data-act="fd-ate" data-k="' + fdWhat + '" data-i="' + i + '">J\'ai mangé ça</button></div></div>';
        }).join("") : '<p class="small">Rien ne rentre dans ce qu\'il te reste.</p>') + "</div>" +
        '<p class="small">Valeurs moyennes estimées : ça change selon l\'endroit et la portion.</p>') +
      '<div class="btns"><button class="btn" data-act="close">Fermer</button></div>', "Quoi manger ?");
    // on cherche tout seul, sauf si une recherche tourne déjà ou si la dernière a moins de 5 minutes
    if (near && fdNear.st !== "loc" && fdNear.st !== "net" && fdNear.st !== "far" && !(fdNear.st === "ok" && Date.now() - fdNear.at < 300000)) fdNearGo();
  }

  /* --- Code-barres : photo → lecture du code dans la page (module GrotteScan : ZXing) → fiche Open Food Facts par le pont Android → grammes --- */
  var CAN_SCAN = NATIVE && (function () { try { return typeof window.GrotteAndroid.offAsk === "function" && !!window.GrotteScan && typeof window.GrotteScan.read === "function"; } catch (e) { return false; } })();
  var fdScanRun = 0;
  window.__off = function (id, code, text) { geoBack(id, +code || 0, String(text == null ? "" : text)); };
  function offGet(code, cb) {
    var id = "f" + (++geoSeq);
    geoWait[id] = { cb: cb, t: setTimeout(function () { window.__off(id, 0, ""); }, 40000) };
    if (!native("offAsk", JSON.stringify({ id: id, code: code }))) window.__off(id, 0, "");
  }
  function offNum(v) { if (typeof v === "string") v = parseFloat(v.replace(",", ".")); return typeof v === "number" && isFinite(v) && v >= 0 ? v : null; }
  // Un produit Open Food Facts → {n, k, p, c, f, g} pour 100 g (g = portion à proposer), ou {n, bare} s'il n'a aucune valeur.
  function offItem(p, code) {
    var N = p.nutriments && typeof p.nutriments === "object" ? p.nutriments : {};
    var brand = String(p.brands || "").split(",")[0].trim(), name = String(p.product_name_fr || p.product_name || "").trim() || "Produit " + code;
    if (brand && fdNorm(name).indexOf(fdNorm(brand)) < 0) name += " (" + brand + ")";
    name = name.slice(0, 60);
    var k = offNum(N["energy-kcal_100g"]), kj = offNum(N["energy-kj_100g"]), en = offNum(N.energy_100g), pr = offNum(N.proteins_100g), c = offNum(N.carbohydrates_100g), f = offNum(N.fat_100g);
    if (k == null && (kj != null || en != null)) k = (kj != null ? kj : en) / 4.184; // énergie donnée en kilojoules seulement
    if (k == null && pr == null && c == null && f == null) return { n: name, bare: 1 };
    if (k == null) k = 4 * (pr || 0) + 4 * (c || 0) + 9 * (f || 0); // pas d'énergie : on la calcule
    var sq = offNum(p.serving_quantity), out = { n: name, k: k, p: pr || 0, c: c || 0, f: f || 0, g: sq && sq >= 1 && sq <= 2000 ? Math.round(sq) : 100 };
    // le détail de l'étiquette, quand la fiche le donne ; le sel se calcule du sodium (× 2,5) s'il manque
    var X = { su: offNum(N.sugars_100g), sf: offNum(N["saturated-fat_100g"]), fi: offNum(N.fiber_100g), sa: offNum(N.salt_100g) }, so = offNum(N.sodium_100g);
    if (X.sa == null && so != null) X.sa = so * 2.5;
    FD_X.forEach(function (q) { if (X[q[0]] != null) out[q[0]] = X[q[0]]; });
    return out;
  }
  // Fiche d'un code-barres → le produit (voir offItem). null : réponse illisible ; {none} : produit inconnu.
  function offProduct(text, code) {
    var o;
    try { o = JSON.parse(text); } catch (e) { return null; }
    if (!o || typeof o !== "object") return null;
    var p = o.product;
    if (!o.status || !p || typeof p !== "object") return { none: 1 };
    return offItem(p, code);
  }
  // Produit Open Food Facts retenu : gardé dans « mes aliments » (valeurs pour 100 g), sans doublon, puis on demande la quantité.
  function fdKeep(x, code) {
    var it = fdItem({ n: x.n, k: x.k, p: x.p, c: x.c, f: x.f, su: x.su, sf: x.sf, fi: x.fi, sa: x.sa }), F = state.food;
    if (!it) return false;
    F.my = [it].concat(F.my.filter(function (y) { return fdNorm(y.n) !== fdNorm(it.n); })).slice(0, 300);
    saveFood();
    fdGramSheet(it.n, x.g, "Fiche Open Food Facts" + (code ? ", code " + code : "") + ". Vérifie avec l'étiquette si un chiffre t'étonne.");
    return true;
  }
  function fdScanSheet(st, code, name) {
    // type="button" partout : dans le formulaire du code tapé, un bouton sans type l'enverrait
    var close = '<button class="btn" type="button" data-act="close">Fermer</button>', again = '<button class="btn" type="button" data-act="fd-scan">Reprendre la photo</button>';
    var retry = '<div class="btns"><button class="btn solid" type="button" data-act="fd-code-again">Réessayer</button>' + close + "</div>";
    var byHand = function (n) { return '<div class="btns"><button class="btn solid" type="button" data-act="fd-new" data-n="' + esc(n || "") + '">Nouvel aliment</button>' + again + close + "</div>"; };
    var body = st === "read" ? '<p class="small fd-wait">Je lis le code-barres…</p><div class="btns">' + close + "</div>"
      : st === "look" ? '<p class="small fd-wait">Code ' + esc(code) + '. Je cherche le produit…</p><div class="btns">' + close + "</div>"
      : st === "lost" ? '<p class="small fd-err">Je n\'arrive pas à lire le code sur cette photo. Reprends-la de plus près, bien nette, le code à plat. Ou tape les chiffres écrits dessous.</p>' +
        '<form data-form="fd-code" class="frm">' + fdIn("fdCode", "Chiffres du code-barres", "", "numeric") + '<div class="btns"><button class="btn solid" type="submit">Chercher</button>' + again + close + "</div></form>"
      : st === "none" ? '<p class="small fd-err">Produit inconnu d\'Open Food Facts (code ' + esc(code) + "). Saisis-le à la main : il sera gardé dans tes aliments.</p>" + byHand("")
      : st === "bare" ? '<p class="small fd-err">Produit trouvé (' + esc(name) + ") mais sans valeurs nutritionnelles dans Open Food Facts. Recopie celles de l'étiquette.</p>" + byHand(name)
      : st === "busy" ? '<p class="small fd-err">Trop de demandes d\'un coup chez Open Food Facts. Réessaie dans une minute.</p>' + retry
      : '<p class="small fd-err">' + (st === "net" ? "Pas de réseau, ou Open Food Facts ne répond pas." : "Open Food Facts ne répond pas comme prévu.") + " Réessaie.</p>" + retry;
    openSheet('<h2 class="sh-t">Code-barres</h2><div id="fdScanBox" data-code="' + esc(code || "") + '" aria-live="polite">' + body + "</div>", "Code-barres");
  }
  // Une réponse qui arrive après la fermeture de la feuille, ou après une nouvelle demande, est ignorée.
  function fdScanLive(run) { return run === fdScanRun && !!document.getElementById("fdScanBox"); }
  function fdLookup(code) {
    var run = ++fdScanRun;
    fdScanSheet("look", code);
    offGet(code, function (http, text) {
      if (!fdScanLive(run)) return;
      var x = http === 200 || http === 404 ? offProduct(text, code) : null;
      if (http === 404 && !x) x = { none: 1 };
      if (http === 0) fdScanSheet("net", code);
      else if (http === 429) fdScanSheet("busy", code);
      else if (!x) fdScanSheet("bad", code);
      else if (x.none) fdScanSheet("none", code);
      else if (x.bare) fdScanSheet("bare", code, x.n);
      else if (!fdKeep(x, code)) fdScanSheet("bad", code);
    });
  }
  function foodScan(file) {
    var run = ++fdScanRun, url = URL.createObjectURL(file), img = new Image();
    fdScanSheet("read");
    function lost() { URL.revokeObjectURL(url); if (fdScanLive(run)) fdScanSheet("lost"); }
    img.onload = function () {
      try {
        window.GrotteScan.read(img, function (r) {
          URL.revokeObjectURL(url);
          if (!fdScanLive(run)) return;
          if (r && r.code) fdLookup(r.code); else fdScanSheet("lost");
        }, 6000);
      } catch (e) { lost(); }
    };
    img.onerror = lost;
    img.src = url;
  }

  /* --- Produit par son nom : recherche Open Food Facts par le pont Android. Jamais pendant la frappe (c'est leur règle) : seulement quand on le demande. --- */
  var CAN_FIND = NATIVE && (function () { try { return typeof window.GrotteAndroid.offFind === "function"; } catch (e) { return false; } })();
  var fdFind = { key: "", st: "", msg: "", list: [] }, fdFindRun = 0, fdFindCache = {}, fdFindLog = [];
  function fdFindQ(v) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, 60).trim(); }
  function offFindGet(q, cb) {
    var id = "s" + (++geoSeq);
    geoWait[id] = { cb: cb, t: setTimeout(function () { window.__off(id, 0, ""); }, 40000) };
    if (!native("offFind", JSON.stringify({ id: id, q: q }))) window.__off(id, 0, "");
  }
  // Réponse d'une recherche → les produits qui ont un nom et des valeurs, sans doublon de nom, 20 au plus. null : réponse illisible.
  function offList(text) {
    var o, out = [], seen = {};
    try { o = JSON.parse(text); } catch (e) { return null; }
    if (!o || typeof o !== "object" || !Array.isArray(o.products)) return null;
    o.products.forEach(function (p) {
      if (!p || typeof p !== "object" || !String(p.product_name_fr || p.product_name || "").trim()) return;
      var code = String(p.code == null ? "" : p.code).replace(/\D/g, "").slice(0, 14), x = offItem(p, code), k = fdNorm(x.n);
      if (x.bare || seen[k]) return;
      seen[k] = 1; x.code = code; out.push(x);
    });
    return out.slice(0, 20);
  }
  // Les résultats à montrer pour le mot tapé : ceux de la recherche en cours, ou ceux d'une recherche déjà faite. null s'il n'y en a pas.
  function fdFindList() {
    var el = document.getElementById("fdQ"), key = fdNorm(fdFindQ(el && el.value));
    return fdFind.key === key && fdFind.st === "ok" ? fdFind.list : fdFindCache[key] || null;
  }
  function fdFindHtml(v) {
    var q = fdFindQ(v), key = fdNorm(q), S = fdFind, qq = "« " + esc(q) + " »";
    var go = function (lab, cls, off) { return '<div class="btns"><button class="btn' + cls + '" type="button" data-act="fd-find"' + (off ? " disabled" : "") + ">" + lab + "</button></div>"; };
    if (q.length < 2) return go("Chercher dans Open Food Facts", "", true);
    var l = S.key === key && S.st === "ok" ? S.list : fdFindCache[key];
    if (l) return l.length ? '<p class="small fd-oh">Open Food Facts : ' + plural(l.length, "produit") + ". Fiches remplies par des bénévoles : vérifie avec l'étiquette.</p>" + l.map(function (x, i) {
      return '<button class="fd-r" type="button" data-act="fd-found" data-i="' + i + '"><b>' + esc(x.n) + "</b><small>" + fN(x.k) + " kcal · P " + fmtKg(x.p) + " · G " + fmtKg(x.c) + " · L " + fmtKg(x.f) + " pour 100 g</small></button>";
    }).join("") : '<p class="small fd-oh">Rien trouvé pour ' + qq + " dans Open Food Facts. Essaie un autre mot, le code-barres, ou « Nouvel aliment ».</p>";
    if (S.key === key && S.st === "wait") return '<p class="small fd-wait">Je cherche ' + qq + " dans Open Food Facts…</p>";
    if (S.key === key && S.st === "err") return '<p class="small fd-err">' + esc(S.msg) + "</p>" + go("Réessayer", " solid");
    return go("Chercher " + qq + " dans Open Food Facts", "");
  }
  function fdFindPaint() { var el = document.getElementById("fdFind"), q = document.getElementById("fdQ"); if (el && q) el.innerHTML = fdFindHtml(q.value); }
  function fdFindSet(key, st, msg, list) { fdFind = { key: key, st: st, msg: msg || "", list: list || [] }; fdFindPaint(); }
  function fdFindGo() {
    var el = document.getElementById("fdQ"), q = fdFindQ(el && el.value), key = fdNorm(q), now = Date.now();
    if (!CAN_FIND || q.length < 2) return;
    if (fdFindCache[key]) { fdFindPaint(); return; }
    if (fdFind.key === key && fdFind.st === "wait") return; // déjà en route
    // Open Food Facts accepte 10 recherches par minute : on s'arrête à 8.
    fdFindLog = fdFindLog.filter(function (t) { return now - t < 60000; });
    if (fdFindLog.length >= 8) { fdFindSet(key, "err", "Doucement : Open Food Facts limite le nombre de recherches. Réessaie dans " + Math.max(1, Math.ceil((60000 - (now - fdFindLog[0])) / 1000)) + " s."); return; }
    fdFindLog.push(now);
    var run = ++fdFindRun;
    fdFindSet(key, "wait");
    offFindGet(q, function (http, text) {
      if (run !== fdFindRun) return; // une autre recherche a été lancée depuis
      var l = http === 200 ? offList(text) : null;
      if (l) { if (Object.keys(fdFindCache).length >= 30) fdFindCache = {}; fdFindCache[key] = l; fdFindSet(key, "ok", "", l); }
      else fdFindSet(key, "err", http === 0 ? "Pas de réseau, ou Open Food Facts ne répond pas. Réessaie." : http === 429 || http === 503 ? "Trop de demandes chez Open Food Facts. Réessaie dans une minute." : "Open Food Facts ne répond pas comme prévu. Réessaie.");
    });
  }

  /* --- photo du plat (API Gemini, par le pont Android) --- */
  var aiWait = {}, aiSeq = 0;
  window.__ai = function (id, code, text) { var cb = aiWait[id]; if (cb) { delete aiWait[id]; cb(code, String(text == null ? "" : text)); } };
  function aiCall(path, body, cb) {
    var id = "a" + (++aiSeq);
    aiWait[id] = cb;
    if (!native("aiAsk", JSON.stringify({ id: id, url: "https://generativelanguage.googleapis.com/v1beta/" + path, key: aiKey(), body: body ? JSON.stringify(body) : "" }))) window.__ai(id, 0, "");
  }
  function aiErr(code, text) {
    var m = "";
    try { m = JSON.parse(text).error.message; } catch (e) { m = text; }
    return code === 0 ? "Pas de réseau, ou pas de réponse de Gemini." : code === 429 ? "Quota Gemini dépassé : réessaie plus tard."
      : code === 400 || code === 401 || code === 403 ? "Clé Gemini refusée : vérifie-la dans Mon profil." : "Erreur Gemini " + code + " : " + String(m || "").slice(0, 100);
  }
  // Choisit le modèle « gemini-X-flash » le plus récent que la clé peut utiliser, et le retient.
  function aiModel(cb) {
    var m = "";
    try { m = localStorage.getItem(AI_KEY + ".model") || ""; } catch (e) {}
    if (m) { cb(m); return; }
    aiCall("models?pageSize=200", null, function (code, text) {
      if (code !== 200) { cb(null, aiErr(code, text)); return; }
      var best = null, bestV = -1;
      try {
        JSON.parse(text).models.forEach(function (x) {
          var r = /^models\/gemini-(\d+)(?:\.(\d+))?-flash$/.exec(x.name || ""), v = r ? +r[1] * 1000 + (+r[2] || 0) : -1;
          if (r && (x.supportedGenerationMethods || []).indexOf("generateContent") >= 0 && v > bestV) { bestV = v; best = x.name; }
        });
      } catch (e) {}
      if (!best) { cb(null, "Aucun modèle Gemini Flash disponible avec cette clé."); return; }
      try { localStorage.setItem(AI_KEY + ".model", best); } catch (e) {}
      cb(best);
    });
  }
  function aiItems(text) {
    try {
      var t = JSON.parse(text).candidates[0].content.parts.map(function (p) { return p.text || ""; }).join("").replace(/```(?:json)?/g, "").trim();
      var o = JSON.parse(t);
      return (Array.isArray(o) ? o : o.items || []).map(function (x) { return fdItem({ n: x.nom, g: +x.grammes, k: +x.kcal, p: +x.proteines, c: +x.glucides, f: +x.lipides }); }).filter(Boolean).slice(0, 20);
    } catch (e) { return []; }
  }
  // Photo → JPEG réduit (max pixels pour le grand côté), en base64. null si la photo est illisible.
  function aiShot(file, max, cb) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onerror = function () { URL.revokeObjectURL(url); cb(null); };
    img.onload = function () {
      var r = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(img.width * r)); cv.height = Math.max(1, Math.round(img.height * r));
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      cb(cv.toDataURL("image/jpeg", 0.8).split(",")[1]);
    };
    img.src = url;
  }
  function aiAskPhoto(model, b64, prompt, temp, cb) {
    aiCall(model + ":generateContent", { contents: [{ parts: [{ inline_data: { mime_type: "image/jpeg", data: b64 } }, { text: prompt }] }], generation_config: { response_mime_type: "application/json", temperature: temp } }, function (code, text) {
      if (code === 404) { try { localStorage.removeItem(AI_KEY + ".model"); } catch (e) {} }
      cb(code, text);
    });
  }
  function foodPhoto(file) {
    toast("Analyse de la photo…");
    aiShot(file, 1024, function (b64) {
      if (!b64) { toast("Photo illisible."); return; }
      aiModel(function (model, err) {
        if (!model) { toast(err); return; }
        aiAskPhoto(model, b64, AI_PROMPT, 0.2, function (code, text) {
          if (code !== 200) { toast(aiErr(code, text)); return; }
          var items = aiItems(text);
          if (!items.length) { toast("Rien reconnu sur la photo."); return; }
          fdPhotoSheet(items);
        });
      });
    });
  }

  /* --- Photo du frigo : Gemini dit ce qu'il voit et propose des repas calés sur ce qu'il reste à manger (onglet « Frigo » de « Quoi manger ? ») --- */
  var fdFridge = { st: "", msg: "", seen: [], meals: [], run: 0 };
  function aiFridgePrompt(M) {
    return "Tu es un outil qui aide à composer un repas. Voici la photo de mon frigo ou de mon placard. " +
      "D'abord, liste les aliments que tu reconnais vraiment sur la photo. Ensuite, propose 3 repas différents, simples à préparer, faits avec ces aliments. " +
      "Chaque repas vise environ " + M.k + " kcal, au moins " + M.p + " g de protéines et au plus " + M.f + " g de lipides. " +
      (M.goal === "seche" ? "Je suis en sèche : des repas pauvres en matières grasses, sans friture ni sauce grasse. " : M.goal === "masse" ? "Je suis en prise de masse. " : "") +
      "Tu peux ajouter des basiques de placard qui ne sont pas sur la photo (riz, pâtes, pain, huile, épices) : marque-les avec \"placard\": true. N'invente aucun autre aliment. " +
      "Réponds uniquement en JSON, sous la forme {\"vus\":[\"œufs\",\"blanc de poulet\"],\"repas\":[{\"nom\":\"Omelette au poulet et riz\",\"preparation\":\"Une ou deux phrases.\"," +
      "\"ingredients\":[{\"nom\":\"œufs\",\"grammes\":150,\"kcal\":215,\"proteines\":19,\"glucides\":1,\"lipides\":15},{\"nom\":\"riz blanc cru\",\"grammes\":80,\"kcal\":292,\"proteines\":6,\"glucides\":64,\"lipides\":1,\"placard\":true}]}]}. " +
      "Les valeurs sont celles de la quantité indiquée, pas de 100 g. Les poids sont ceux des aliments crus, tels qu'on les pèse avant de cuisiner. Noms en français. " +
      "Si la photo ne montre pas d'aliments, réponds {\"vus\":[],\"repas\":[]}.";
  }
  // Réponse de Gemini → {seen : aliments vus, meals : 3 repas au plus, chacun {n, how, items}}. Une ligne d'ingrédient : [nom, kcal, P, G, L, "placard" ou "", grammes].
  // Les repas sans ingrédient lisible sont écartés ; un ingrédient sans aucune valeur (sel, épices) n'est pas compté. null : réponse illisible.
  function aiMeals(text) {
    try {
      var t = JSON.parse(text).candidates[0].content.parts.map(function (p) { return p.text || ""; }).join("").replace(/```(?:json)?/g, "").trim(), o = JSON.parse(t);
      if (!o || typeof o !== "object") return null;
      var seen = (Array.isArray(o.vus) ? o.vus : []).filter(function (x) { return typeof x === "string" && x.trim(); }).map(function (x) { return x.trim().slice(0, 40); }).slice(0, 20);
      var meals = (Array.isArray(o.repas) ? o.repas : []).map(function (m) {
        if (!m || typeof m !== "object") return null;
        var items = (Array.isArray(m.ingredients) ? m.ingredients : []).map(function (x) {
          var it = x && typeof x === "object" ? fdItem({ n: x.nom, g: +x.grammes, k: +x.kcal, p: +x.proteines, c: +x.glucides, f: +x.lipides }) : null;
          return it && (it.k || it.p || it.c || it.f) ? [it.n, it.k, it.p, it.c, it.f, x.placard === true ? "placard" : "", it.g || 0] : null;
        }).filter(Boolean).slice(0, 10);
        return items.length ? { n: String(m.nom == null ? "" : m.nom).trim().slice(0, 60) || "Repas", how: String(m.preparation == null ? "" : m.preparation).trim().slice(0, 240), items: items } : null;
      }).filter(Boolean).slice(0, 3);
      return { seen: seen, meals: meals };
    } catch (e) { return null; }
  }
  function fdMealFat(m) { var f = 0; m.items.forEach(function (x) { f += x[4]; }); return f; }
  function fdFit(M, m) { var k = 0, p = 0, f = fdMealFat(m); m.items.forEach(function (x) { k += x[1]; p += x[2]; }); return fdMiss(M, k, p, f) + fdLate(M, f); }
  function fdFridgeHtml() {
    var S = fdFridge, shot = function (lab, solid) { return '<div class="btns"><button class="btn' + (solid ? " solid" : "") + '" data-act="fd-fridge">' + lab + "</button></div>"; };
    fdSug.frigo = [];
    if (!aiKey()) return '<p class="small">Il faut ta clé Gemini pour regarder la photo : colle-la dans « Mon profil ».</p><div class="btns"><button class="btn solid" data-act="fd-prof">Mon profil</button></div>';
    if (S.st === "wait") return '<p class="small fd-wait">Je regarde la photo…</p>';
    if (S.st === "err") return '<p class="small fd-err">' + esc(S.msg) + "</p>" + shot("Reprendre la photo", true);
    if (S.st !== "ok") return '<p class="small">Prends ton frigo ou ton placard en photo, porte ouverte : je te propose de quoi faire ce repas avec ce que j\'y vois.</p>' + shot("Photo du frigo", true);
    // le repas le plus proche de ce qu'il reste à manger d'abord ; en sèche, le trop gras après
    var M = fdMeal(), meals = S.meals.slice().sort(function (a, b) { return fdFit(M, a) - fdFit(M, b); });
    fdSug.frigo = meals.map(function (m) { return m.items; });
    return (S.seen.length ? '<p class="small fd-seen">Vu sur la photo : ' + esc(S.seen.join(", ")) + ".</p>" : "") + meals.map(function (m, i) {
      return '<div class="fd-s"><p><b>' + esc(m.n) + "</b><small>" + m.items.map(function (x) { return esc(x[0]) + (x[6] ? " " + fN(x[6]) + " g" : "") + (x[5] ? " (placard)" : ""); }).join(" + ") + "</small><small>" + fdTot(m.items) + "</small></p>" +
        fdFatNote(M, fdMealFat(m)) + (m.how ? '<p class="small fd-how">' + esc(m.how) + "</p>" : "") +
        '<div class="btns"><button class="btn" data-act="fd-ate" data-k="frigo" data-i="' + i + '">J\'ai mangé ça</button></div></div>';
    }).join("") + shot("Reprendre la photo");
  }
  function fdFridgePaint() { var el = document.getElementById("fdFridgeBox"); if (el) el.innerHTML = fdFridgeHtml(); }
  function fdFridgeSet(st, msg) { fdFridge.st = st; fdFridge.msg = msg || ""; fdFridgePaint(); }
  // Une photo plus récente, ou l'abandon au bout d'une minute et demie, périme la demande en cours : sa réponse est ignorée.
  function foodFridge(file) {
    var run = ++fdFridge.run, M = fdMeal(), live = function () { return run === fdFridge.run; };
    var to = setTimeout(function () { if (live()) { fdFridge.run++; fdFridgeSet("err", "Pas de réponse de Gemini. Réessaie."); } }, 90000);
    var fail = function (msg) { clearTimeout(to); fdFridgeSet("err", msg); };
    fdFridgeSet("wait");
    aiShot(file, 1536, function (b64) {
      if (!live()) return;
      if (!b64) { fail("Photo illisible. Reprends-la."); return; }
      aiModel(function (model, err) {
        if (!live()) return;
        if (!model) { fail(err); return; }
        aiAskPhoto(model, b64, aiFridgePrompt(M), 0.4, function (code, text) {
          if (!live()) return;
          if (code !== 200) { fail(aiErr(code, text)); return; }
          var r = aiMeals(text);
          if (!r) { fail("Réponse de Gemini pas comprise. Reprends la photo."); return; }
          if (!r.meals.length) { fail(r.seen.length ? "J'ai vu " + r.seen.join(", ") + ", mais pas de quoi faire un repas. Essaie avec le placard." : "Je ne vois pas d'aliments sur cette photo. Reprends-la, porte ouverte et bien éclairée."); return; }
          clearTimeout(to);
          fdFridge.seen = r.seen; fdFridge.meals = r.meals;
          fdFridgeSet("ok");
        });
      });
    });
  }
