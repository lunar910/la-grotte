/* ===== Mannequins animés (style peinture rupestre) ===== */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var R2 = Math.PI / 180;
  var FLOOR = 170;
  var BODY = { R: 10, N: 5, T: 50, UA: 30, FA: 27, TH: 40, SH: 40, FT: 10 };

  function add(p, a, l) { return [p[0] + Math.cos(a * R2) * l, p[1] + Math.sin(a * R2) * l]; }
  function ang(p, q) { return Math.atan2(q[1] - p[1], q[0] - p[0]) / R2; }
  function lp(p, q, u) { return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function merge(a, b) {
    var o = clone(a);
    (function m(t, s) {
      for (var k in s) {
        if (s[k] && typeof s[k] === "object" && !Array.isArray(s[k]) && t[k] && typeof t[k] === "object") m(t[k], s[k]);
        else t[k] = clone(s[k]);
      }
    })(o, b);
    return o;
  }
  function mix(A, B, u) {
    if (typeof A === "number") return A + (B - A) * u;
    if (Array.isArray(A)) return A.map(function (v, i) { return mix(v, B[i], u); });
    if (A && typeof A === "object") { var o = {}; for (var k in A) o[k] = mix(A[k], B[k], u); return o; }
    return A;
  }
  function ik(P, T, a, b, bend) {
    var dx = T[0] - P[0], dy = T[1] - P[1];
    var d = Math.hypot(dx, dy);
    d = Math.max(Math.abs(a - b) + 0.01, Math.min(a + b - 0.01, d));
    var phi = Math.atan2(dy, dx) / R2;
    var c = (a * a + d * d - b * b) / (2 * a * d);
    var al = Math.acos(Math.max(-1, Math.min(1, c))) / R2;
    var J = add(P, phi + bend * al, a);
    var E = add(P, phi, d);
    return [J, E];
  }
  function arm(S, A) {
    var ul = A.ul == null ? 1 : A.ul, fl = A.fl == null ? 1 : A.fl;
    if (A.hand) {
      var r = ik(S, A.hand, BODY.UA * ul, BODY.FA * fl, A.bend);
      return { E: r[0], H: r[1], fa: ang(r[0], r[1]) };
    }
    var E = add(S, A.ua, BODY.UA * ul);
    return { E: E, H: add(E, A.fa, BODY.FA * fl), fa: A.fa };
  }
  function leg(Hp, L) {
    var K, F;
    if (L.foot) { var r = ik(Hp, L.foot, BODY.TH, BODY.SH, L.bend); K = r[0]; F = r[1]; }
    else { K = add(Hp, L.th, BODY.TH); F = add(K, L.sh, BODY.SH); }
    return { K: K, F: F, toe: add(F, L.ft || 0, BODY.FT) };
  }

  /* ---- matériel ---- */
  function eqOps(ops, eq, a, far) {
    if (!eq) return;
    if (far && eq.single) return;
    var c = far ? "eqf" : "eq";
    if (eq.type === "db") {
      ops.push(["ring", c, 7.5, a.H[0], a.H[1], 3.2]);
      ops.push(["dot", c, 1.8, a.H[0], a.H[1]]);
    } else if (eq.type === "ez") {
      ops.push(["ring", c, 11.5, a.H[0], a.H[1], 3.4]);
      ops.push(["dot", c, 2.2, a.H[0], a.H[1]]);
    } else if (eq.type === "axial") {
      var an = a.fa + (eq.rel || 0);
      var C = add(a.H, an, eq.shift || 0);
      var P1 = add(C, an, -eq.len / 2), P2 = add(C, an, eq.len / 2);
      ops.push(["line", c, 3.4, P1[0], P1[1], P2[0], P2[1]]);
      var q1 = add(P1, an + 90, -6.5), q2 = add(P1, an + 90, 6.5);
      var r1 = add(P2, an + 90, -6.5), r2 = add(P2, an + 90, 6.5);
      ops.push(["line", c, 6.5, q1[0], q1[1], q2[0], q2[1]]);
      ops.push(["line", c, 6.5, r1[0], r1[1], r2[0], r2[1]]);
    }
  }
  function L(ops, c, w, p, q) { ops.push(["line", c, w, p[0], p[1], q[0], q[1]]); }

  /* ---- vue de profil ---- */
  function sideOps(p, sc) {
    var hi = sc.hi || [];
    var hip = p.hip, S = add(hip, p.tor, BODY.T);
    var head = add(S, p.tor + (p.neck || 0), BODY.N + BODY.R);
    var off = p.off || [2, -3];
    var S2 = [S[0] + off[0], S[1] + off[1]], H2 = [hip[0] + off[0], hip[1] + off[1]];
    var spec2 = p.arm2;
    if (!spec2) { spec2 = clone(p.arm); if (spec2.hand) spec2.hand = [spec2.hand[0] + off[0], spec2.hand[1] + off[1]]; }
    var a1 = arm(S, p.arm), a2 = arm(S2, spec2);
    var l1 = leg(hip, p.leg), l2 = leg(H2, p.leg2 || p.leg);
    var ops = [];
    L(ops, "far", 12, H2, l2.K); L(ops, "far", 10, l2.K, l2.F); L(ops, "far", 6, l2.F, l2.toe);
    L(ops, "far", 9, S2, a2.E); L(ops, "far", 8, a2.E, a2.H);
    eqOps(ops, sc.eq, a2, true);
    L(ops, "fig", 15, hip, S);
    if (hi.indexOf("torse") >= 0) L(ops, "hi", 15, lp(hip, S, 0.48), S);
    ops.push(["dot", "fig", BODY.R, head[0], head[1]]);
    L(ops, hi.indexOf("cuisse") >= 0 ? "hi" : "fig", 12, hip, l1.K);
    L(ops, hi.indexOf("mollet") >= 0 ? "hi" : "fig", 10, l1.K, l1.F);
    L(ops, "fig", 6, l1.F, l1.toe);
    if (hi.indexOf("fesse") >= 0) ops.push(["dot", "hi", 8, hip[0], hip[1]]);
    if (hi.indexOf("epaule") >= 0) ops.push(["dot", "hi", 7, S[0], S[1]]);
    L(ops, hi.indexOf("bras") >= 0 ? "hi" : "fig", 9, S, a1.E);
    L(ops, "fig", 8, a1.E, a1.H);
    eqOps(ops, sc.eq, a1, false);
    return ops;
  }

  /* ---- pompes : pivot sur les pieds ---- */
  function pushOps(p, sc) {
    var ank = p.ankle, phi = p.phi;
    var K = add(ank, phi, BODY.SH), hip = add(ank, phi, BODY.SH + BODY.TH), S = add(hip, phi, BODY.T);
    var head = add(S, phi - 4, BODY.N + BODY.R);
    var toe = add(ank, 100, BODY.FT);
    var off = [2, -3];
    var o = function (q) { return [q[0] + off[0], q[1] + off[1]]; };
    var a1 = arm(S, { hand: p.hand, bend: -1 });
    var a2 = arm(o(S), { hand: o(p.hand), bend: -1 });
    var ops = [];
    L(ops, "far", 12, o(hip), o(K)); L(ops, "far", 10, o(K), o(ank)); L(ops, "far", 6, o(ank), o(toe));
    L(ops, "far", 9, o(S), a2.E); L(ops, "far", 8, a2.E, a2.H);
    L(ops, "fig", 15, hip, S);
    L(ops, "hi", 15, lp(hip, S, 0.48), S);
    ops.push(["dot", "fig", BODY.R, head[0], head[1]]);
    L(ops, "fig", 12, hip, K); L(ops, "fig", 10, K, ank); L(ops, "fig", 6, ank, toe);
    L(ops, "fig", 9, S, a1.E); L(ops, "fig", 8, a1.E, a1.H);
    return ops;
  }

  /* ---- vue de face ---- */
  function frontOps(p, sc) {
    var cx = p.cx, hy = p.hipY, sy = p.shY;
    var LS = [cx - 15, sy], RS = [cx + 15, sy];
    var LH = [cx - 7, hy], RH = [cx + 7, hy];
    var ll = leg(LH, { foot: [cx - p.st, 163], bend: 1 });
    var rl = leg(RH, { foot: [cx + p.st, 163], bend: -1 });
    var aL = 90 + p.th, aR = 90 - p.th;
    var EL = add(LS, aL, BODY.UA * (p.ul || 1)), HL = add(EL, aL + p.b, BODY.FA);
    var ER = add(RS, aR, BODY.UA * (p.ul || 1)), HR = add(ER, aR - p.b, BODY.FA);
    var ops = [];
    L(ops, "fig", 12, LH, ll.K); L(ops, "fig", 10, ll.K, ll.F); L(ops, "fig", 6, ll.F, [ll.F[0] - 7, ll.F[1] + 3]);
    L(ops, "fig", 12, RH, rl.K); L(ops, "fig", 10, rl.K, rl.F); L(ops, "fig", 6, rl.F, [rl.F[0] + 7, rl.F[1] + 3]);
    var bt = hy - (p.bk || 0);
    ops.push(["poly", "fig", 0, [cx - 16, sy - 2, cx + 16, sy - 2, cx + 10, bt, cx - 10, bt]]);
    L(ops, "fig", 7, [cx, sy - 3], [cx, p.headY + (p.headY > sy ? -6 : 6)]);
    if ((sc.hi || []).indexOf("epaule") >= 0) { ops.push(["dot", "hi", 7, LS[0], LS[1]]); ops.push(["dot", "hi", 7, RS[0], RS[1]]); }
    L(ops, "fig", 9, LS, EL); L(ops, "fig", 8, EL, HL);
    L(ops, "fig", 9, RS, ER); L(ops, "fig", 8, ER, HR);
    ops.push(["dot", "fig", BODY.R, cx, p.headY]);
    ops.push(["ring", "eq", 7, HL[0], HL[1], 3.2]);
    ops.push(["ring", "eq", 7, HR[0], HR[1], 3.2]);
    return ops;
  }

  /* ---- bancs (statique) ---- */
  function benchOps(b) {
    var ops = [];
    if (!b) return ops;
    var Lb = function (w, x1, y1, x2, y2) { ops.push(["line", "bench", w, x1, y1, x2, y2]); };
    if (b.type === "flat") {
      Lb(4, b.x1 + 16, b.y + 4, b.x1 + 12, FLOOR - 1); Lb(4, b.x2 - 16, b.y + 4, b.x2 - 12, FLOOR - 1);
      Lb(4, b.x1 + 4, FLOOR - 1, b.x1 + 22, FLOOR - 1); Lb(4, b.x2 - 22, FLOOR - 1, b.x2 - 4, FLOOR - 1);
      Lb(8, b.x1, b.y, b.x2, b.y);
    } else if (b.type === "incline") {
      var s = b.seat, k = b.back;
      var top = add([k[0], k[1]], k[2], k[3]);
      var mid = add([k[0], k[1]], k[2], k[3] * 0.55);
      Lb(4, s[1] - 14, s[2] + 4, s[1] - 10, FLOOR - 1);
      Lb(4, s[0] + 6, s[2] + 4, s[0] + 2, FLOOR - 1);
      Lb(4, mid[0], mid[1] + 4, s[0] + 4, FLOOR - 26);
      Lb(4, s[0] - 8, FLOOR - 1, s[1] - 2, FLOOR - 1);
      Lb(8, s[0], s[2], s[1], s[2]);
      Lb(8, k[0], k[1], top[0], top[1]);
    } else if (b.type === "upright") {
      var se = b.seat;
      Lb(4, se[0] + 4, se[2] + 4, se[0] + 2, FLOOR - 1); Lb(4, se[1] - 12, se[2] + 4, se[1] - 8, FLOOR - 1);
      Lb(4, se[0] - 6, FLOOR - 1, se[1] - 2, FLOOR - 1);
      Lb(8, se[0], se[2], se[1], se[2]);
      Lb(8, b.back[0], b.back[1], b.back[0], b.back[2]);
    }
    return ops;
  }

  /* ---- les scènes ---- */
  var LIE = { hip: [120, 116], tor: 180, neck: 0, off: [2, -3],
    leg: { foot: [152, 164], bend: -1, ft: 0 }, leg2: { foot: [145, 164], bend: -1, ft: 0 } };
  var FLAT = { type: "flat", x1: 34, x2: 172, y: 128 };
  var STAND = { hip: [118, 84], tor: -90, neck: 0, off: [-3, -2], leg: { foot: [123, 163], bend: -1, ft: 0 } };

  var S = {};
  function side(def) {
    def.view = "side";
    def.B = merge(def.A, def.B);
    return def;
  }

  S.db_bench = side({ aToB: "ecc", hi: ["torse"], bench: FLAT, eq: { type: "db" },
    A: merge(LIE, { arm: { hand: [70, 59], bend: 1, ul: 1 } }),
    B: { arm: { hand: [71, 101], ul: 0.42 } } });

  S.db_incline = side({ aToB: "ecc", hi: ["torse"], eq: { type: "db" },
    bench: { type: "incline", seat: [104, 158, 128], back: [107, 128, 210, 88] },
    A: { hip: [111, 114], tor: 210, neck: 0, off: [2, -3], arm: { hand: [68, 32], bend: 1, ul: 1 },
      leg: { foot: [150, 164], bend: -1, ft: 0 }, leg2: { foot: [143, 164], bend: -1, ft: 0 } },
    B: { arm: { hand: [70, 71], ul: 0.3 } } });

  S.db_ohp = side({ aToB: "con", hi: ["epaule"], eq: { type: "db" },
    bench: { type: "upright", seat: [92, 144, 128], back: [92, 128, 56] },
    A: { hip: [104, 116], tor: -90, neck: 0, off: [-3, -2], arm: { hand: [114, 52], bend: 1, ul: 0.3 },
      leg: { th: 12, sh: 90, ft: 0 } },
    B: { arm: { hand: [107, 9], ul: 1 } } });

  S.lat_raise = { view: "front", aToB: "con", hi: ["epaule"],
    A: { cx: 120, hipY: 86, shY: 40, headY: 23, st: 11, th: 8, b: 6, ul: 1, bk: 0 },
    B: { cx: 120, hipY: 86, shY: 40, headY: 23, st: 11, th: 86, b: 10, ul: 1, bk: 0 } };

  S.skull_ez = side({ aToB: "ecc", hi: ["bras"], bench: FLAT, eq: { type: "ez", single: true },
    A: merge(LIE, { arm: { ua: -100, ul: 1, fa: -100, fl: 1 } }),
    B: { arm: { fa: -195 } } });

  S.ext_nuque = side({ aToB: "ecc", hi: ["bras"], bench: { type: "flat", x1: 52, x2: 162, y: 134 },
    eq: { type: "axial", rel: 0, shift: 5, len: 18, single: true },
    A: { hip: [150, 122], tor: -90, neck: 0, off: [-3, -2], arm: { ua: -97, ul: 1, fa: -95, fl: 1 },
      leg: { th: 4, sh: 90, ft: 0 } },
    B: { arm: { fa: -255 } } });

  S.pushup = { view: "push", aToB: "ecc", hi: ["torse"],
    A: { ankle: [186, 158], phi: 202.1, hand: [63, 164] },
    B: { ankle: [186, 158], phi: 185.3, hand: [63, 164] } };

  S.db_row = side({ aToB: "con", hi: ["torse"], eq: { type: "db", single: true },
    bench: { type: "flat", x1: 40, x2: 178, y: 134 },
    A: { hip: [130, 85], tor: 182, neck: 0, off: [2, -3],
      arm: { hand: [79, 140], bend: -1, ul: 1 },
      arm2: { hand: [62, 126], bend: -1, ul: 1 },
      leg: { foot: [150, 162], bend: 1, ft: 180 },
      leg2: { th: 90, sh: 0, ft: 0 } },
    B: { arm: { hand: [106, 98] } } });

  S.ez_row = side({ aToB: "con", hi: ["torse"], eq: { type: "ez", single: true },
    A: { hip: [132, 88], tor: 215, neck: -10, off: [2, -3], arm: { hand: [88, 116], bend: -1, ul: 1 },
      leg: { foot: [124, 162], bend: 1, ft: 180 } },
    B: { arm: { hand: [124, 81] } } });

  // v2.10 : rowing 2 haltères buste penché, même posture que le rowing barre EZ
  S.bo_row = side({ aToB: "con", hi: ["torse"], eq: { type: "db" },
    A: { hip: [132, 88], tor: 215, neck: -10, off: [2, -3], arm: { hand: [88, 116], bend: -1, ul: 1 },
      leg: { foot: [124, 162], bend: 1, ft: 180 } },
    B: { arm: { hand: [124, 81] } } });

  S.chest_row = side({ aToB: "con", hi: ["torse"], eq: { type: "db" },
    bench: { type: "incline", seat: [126, 172, 128], back: [128, 128, 210, 86] },
    A: { hip: [131, 116], tor: 210, neck: 0, off: [2, -3], arm: { hand: [86, 148], bend: -1, ul: 1 },
      leg: { foot: [194, 160], bend: 1, ft: 100 } },
    B: { arm: { hand: [113, 106] } } });

  S.pullover = side({ aToB: "ecc", hi: ["torse"], bench: { type: "flat", x1: 56, x2: 194, y: 128 },
    eq: { type: "axial", rel: 0, shift: 6, len: 18, single: true },
    A: merge(LIE, { hip: [140, 116], leg: { foot: [172, 164] }, leg2: { foot: [165, 164] }, arm: { ua: -85, ul: 1, fa: -80, fl: 1 } }),
    B: { arm: { ua: -185, fa: -192 } } });

  S.rear_fly = { view: "front", aToB: "con", hi: ["epaule"],
    A: { cx: 120, hipY: 88, shY: 92, headY: 106, st: 14, th: 4, b: 6, ul: 1, bk: 9 },
    B: { cx: 120, hipY: 88, shY: 92, headY: 106, st: 14, th: 80, b: 14, ul: 1, bk: 9 } };

  S.ez_curl = side({ aToB: "con", hi: ["bras"], eq: { type: "ez", single: true },
    A: merge(STAND, { arm: { ua: 88, ul: 1, fa: 80, fl: 1 } }),
    B: { arm: { fa: -70 } } });

  S.db_curl = side({ aToB: "con", hi: ["bras"], eq: { type: "db" },
    A: merge(STAND, { arm: { ua: 88, ul: 1, fa: 80, fl: 1 } }),
    B: { arm: { fa: -70 } } });

  S.hammer = side({ aToB: "con", hi: ["bras"], eq: { type: "axial", rel: 90, shift: 0, len: 18 },
    A: merge(STAND, { arm: { ua: 88, ul: 1, fa: 80, fl: 1 } }),
    B: { arm: { fa: -70 } } });

  /* ---- jambes ---- */
  S.goblet = side({ aToB: "ecc", hi: ["cuisse"], eq: { type: "axial", rel: -30, shift: 0, len: 18, single: true },
    A: { hip: [112, 84], tor: -88, neck: 0, off: [-3, -2], arm: { ua: 80, ul: 1, fa: -60, fl: 1 },
      leg: { foot: [123, 163], bend: -1, ft: 0 } },
    B: { hip: [98, 124], tor: -68 } });

  S.bulgare = side({ aToB: "ecc", hi: ["cuisse"], eq: { type: "db" }, bench: { type: "flat", x1: 28, x2: 104, y: 130 },
    A: { hip: [120, 86], tor: -88, neck: 0, off: [-3, -2], arm: { ua: 90, ul: 1, fa: 90, fl: 1 },
      leg: { foot: [150, 163], bend: -1, ft: 0 }, leg2: { foot: [84, 123], bend: -1, ft: 200 } },
    B: { hip: [118, 112], tor: -80 } });

  S.rdl = side({ aToB: "ecc", hi: ["cuisse", "fesse"], eq: { type: "db" },
    A: merge(STAND, { arm: { ua: 86, ul: 1, fa: 86, fl: 1 } }),
    B: { hip: [104, 88], tor: -22, neck: -25, arm: { ua: 90, fa: 90 } } });

  S.hip_thrust = side({ aToB: "con", hi: ["fesse", "cuisse"], eq: { type: "db", single: true }, bench: { type: "flat", x1: 24, x2: 108, y: 130 },
    A: { hip: [146, 146], tor: 211, neck: 0, off: [2, -3], arm: { hand: [140, 134], bend: -1, ul: 1 },
      leg: { foot: [190, 163], bend: -1, ft: 0 } },
    B: { hip: [150, 118], tor: 180, arm: { hand: [146, 106] } } });

  S.calf = side({ aToB: "con", hi: ["mollet"], eq: { type: "db" },
    A: merge(STAND, { arm: { ua: 90, ul: 1, fa: 90, fl: 1 } }),
    B: { hip: [119, 75], leg: { foot: [124, 154], ft: 55 } } });

  function opsAt(sc, u) {
    var p = mix(sc.A, sc.B, u);
    if (sc.view === "front") return frontOps(p, sc);
    if (sc.view === "push") return pushOps(p, sc);
    var o = sideOps(p, sc);
    return o;
  }

  /* ---- rendu SVG ---- */
  function mk(tag, cls) { var e = document.createElementNS(NS, tag); if (cls) e.setAttribute("class", cls); return e; }
  function f1(n) { return Math.round(n * 10) / 10; }
  function nodeFor(op) {
    var t = op[0];
    if (t === "line") { var e = mk("line", "k-" + op[1]); e.setAttribute("stroke-width", op[2]); return e; }
    if (t === "dot") return mk("circle", "k-" + op[1] + " k-fill");
    if (t === "ring") { var r = mk("circle", "k-" + op[1] + " k-ring"); r.setAttribute("stroke-width", op[5]); return r; }
    if (t === "poly") return mk("polygon", "k-" + op[1] + " k-fill k-poly");
  }
  function upd(n, op) {
    var t = op[0];
    if (t === "line") { n.setAttribute("x1", f1(op[3])); n.setAttribute("y1", f1(op[4])); n.setAttribute("x2", f1(op[5])); n.setAttribute("y2", f1(op[6])); }
    else if (t === "dot" || t === "ring") { n.setAttribute("r", op[2]); n.setAttribute("cx", f1(op[3])); n.setAttribute("cy", f1(op[4])); }
    else if (t === "poly") { n.setAttribute("points", op[3].map(f1).join(" ")); }
  }
  function drawStatic(g, sc) {
    var fl = mk("line", "k-floor"); fl.setAttribute("x1", 6); fl.setAttribute("x2", 234); fl.setAttribute("y1", FLOOR + 1.5); fl.setAttribute("y2", FLOOR + 1.5);
    g.appendChild(fl);
    benchOps(sc.bench).forEach(function (op) { var n = nodeFor(op); upd(n, op); g.appendChild(n); });
  }

  function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function phaseU(t, aToB) {
    var fast = 950, slow = 1700, hold = 380;
    var d1 = aToB === "con" ? fast : slow, d2 = aToB === "con" ? slow : fast;
    var cyc = d1 + hold + d2 + hold;
    var x = t % cyc;
    if (x < d1) return ease(x / d1);
    x -= d1; if (x < hold) return 1;
    x -= hold; if (x < d2) return 1 - ease(x / d2);
    return 0;
  }

  function Player(svg, id, opts) {
    this.sc = S[id];
    this.svg = svg;
    this.offset = (opts && opts.offset) || 0;
    svg.setAttribute("viewBox", "0 -8 240 184");
    svg.setAttribute("class", (svg.getAttribute("class") || "") + " kfig");
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var gs = mk("g"); drawStatic(gs, this.sc); svg.appendChild(gs);
    if (opts && opts.ghost) {
      var gg = mk("g", "k-ghost");
      opsAt(this.sc, 0).forEach(function (op) { var n = nodeFor(op); upd(n, op); gg.appendChild(n); });
      svg.appendChild(gg);
    }
    this.g = mk("g"); svg.appendChild(this.g);
    this.nodes = null;
  }
  Player.prototype.draw = function (u) {
    var ops = opsAt(this.sc, u), self = this;
    if (!this.nodes) { this.nodes = ops.map(function (op) { var n = nodeFor(op); self.g.appendChild(n); return n; }); }
    for (var i = 0; i < ops.length; i++) upd(this.nodes[i], ops[i]);
  };
  Player.prototype.tick = function (t) { this.draw(phaseU(t + this.offset, this.sc.aToB)); };

  window.Kine = { scenes: S, Player: Player, opsAt: opsAt };
})();
