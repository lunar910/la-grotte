    // Exclusivement dans la page autonome. Un onglet d'exemple n'utilise
    // jamais le journal du profil normal et n'a pas besoin d'importer de fichier.
    var brand = document.querySelector(".brand");
    var exampleLink = document.createElement("a");
    exampleLink.className = "example-link";
    exampleLink.href = EXAMPLE ? "?essai=1#seance" : "?exemple=1#progres";
    exampleLink.textContent = EXAMPLE ? "Quitter" : "Voir l’exemple";
    brand.textContent = EXAMPLE ? "DONNÉES FICTIVES" : "LA GROTTE";
    brand.appendChild(exampleLink);
    if (EXAMPLE) {
      document.title = "La Grotte · Données fictives";
      document.body.classList.add("example");
      state.progTab = "exos";
      state.progEx = "db_incline";
      state.progMetric = "reps";
      if (!cached) {
        var now = new Date(), monday0 = monday(now), examples = [];
        var days = [-21,-20,-18,-17,-14,-13,-11,-10,-7,-6,-4,-3,0,1,3,4].filter(function (offset) {
          return addDays(monday0, offset) < dayStart(now);
        });
        var simulatedLoads = { db_bench:15, db_incline:12.5, db_ohp:10, lat_raise:5, ext_nuque:10,
          db_row:17.5, bo_row:12.5, pullover:12.5, rear_fly:5, db_curl:10, hammer:10,
          g_chest_press:35, g_cable_lat:5, g_ovh_ext:12.5, g_cable_fly:10,
          g_lat_pd:35, g_cable_row:30, g_straight_pd:15, g_face_pull:10, g_cable_curl:12.5 };
        var recentPush = days.filter(function (off) { return PLAN_DEFAULT[dowIdx(addDays(monday0, off))] === "push"; }).pop();
        days.forEach(function (offset, i) {
          var date = addDays(monday0, offset);
          date.setHours(18, 30, 0, 0);
          var type = PLAN_DEFAULT[dowIdx(date)], gym = offset >= -14 && offset < -7;
          var s = { start: date.getTime(), id: "s" + date.getTime(), type: type, date: ymd(date),
            done: true, end: date.getTime() + (46 + i % 8) * 60000 };
          if (gym) s.where = "salle";
          s.ex = exList(type, s.where).map(function (id, index) {
            var X = getEx(id), sets = [], kg = X.bw ? null : simulatedLoads[id];
            if (id === "db_incline") kg = gym ? 20 : offset < -14 ? 10 : 12.5;
            if (!gym && index === 0 && offset >= -4 && kg != null) kg += 2.5;
            for (var k = 0; k < X.sets; k++) {
              var reps = X.bw ? 15 - k * 2 : Math.max(X.lo, X.hi - 1 - k + i % 2);
              if (!gym && id !== "db_incline" && index !== 2) {
                if (index === 3 && offset < -4 && !k) reps--;
                if (index === 4 && (i % 4) < 2 && !k) reps--;
                if (index === 5 && (i % 4) >= 2 && !k) reps--;
              }
              if (id === "db_incline") reps = (offset === recentPush ? [11,11,10] : [11,10,9])[k];
              sets.push({ kg: kg, reps: reps, ok: true, rir: k + 1 === X.sets ? 1 : 2 });
            }
            return { id: id, sets: sets };
          });
          examples.push(s);
        });
        cached = {sessions: examples};
        persist(cached);
      }
    }
