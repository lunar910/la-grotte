/* Contrôle hors ligne du programme complet sur profil vierge.
   La référence a été extraite de src/app.js à la révision indiquée dans le JSON.
   Les changements de présentation n'ont aucune incidence sur les valeurs comparées. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const original = require("./push-pull-2.14.json");

function programOf(source) {
  // Remplacer le démarrage de l'interface uniquement dans la copie exécutée pour ce test.
  const start = source.lastIndexOf("  var hot = window.claude");
  assert.ok(start > 0, "Point de démarrage introuvable. Vérifier le chargement du test.");
  const inspect = function () {
    const sessions = {};
    for (const gear of ["maison","ez","salle"]) {
      state.settings.hasEZ = gear === "ez";
      const place = gear === "salle" ? "salle" : "maison";
      sessions[gear] = state.settings.plan.map(type => {
        if (type === "rest") return [];
        return sessionOutline(type,place,false).rows.map(row=>{
          const x = getEx(row.id);
          return {id:row.id, name:x.n, sets:row.n, lo:x.lo, hi:x.hi, rest:x.rest,
            unit:x.unit, per:x.per, pm:x.pm, sm:x.sm};
        });
      });
    }
    return JSON.stringify({plan:state.settings.plan,sessions});
  };
  const script = source.slice(0,start) + "return (" + inspect.toString() + ")();\n})();";
  const host = {window:{}, navigator:{}, document:{addEventListener(){}, querySelector(){return null;}, getElementById(){return null;}}};
  return JSON.parse(vm.runInNewContext(script,host,{timeout:3000,filename:"app.js"}));
}

function check(source=fs.readFileSync(path.resolve(__dirname,"../web/app.js"),"utf8")) {
  const app = programOf(source);
  assert.deepEqual(app.plan,original.plan,"Jours de Push, Pull et repos différents de la 2.14");
  let count = 0;
  for (const [gear,plan] of Object.entries(original.sessions)) {
    for (const [i,type] of original.plan.entries()) {
      const expected = (plan[type] || []).map(id=>({id,...original.exercises[id]}));
      assert.deepEqual(app.sessions[gear][i],expected,"Écart avec la 2.14 pour "+gear+", jour "+(i+1)+" ("+type+")");
      count += expected.length;
    }
  }
  assert.equal(count,72);
  return count;
}
module.exports = check;
if (require.main === module) console.log("OK · Push / Pull 2.14 · "+check()+" lignes, sept jours, trois équipements.");
