/* Tests fonctionnels de La Grotte, avec profils fictifs et accès extérieur bloqué.
   python build.py && python tools/preview.py && node test/regression.cjs
   Dépendance : playwright-core. CHROME_PATH désigne l'exécutable si nécessaire. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");
const root = path.resolve(__dirname, "..");
const previous = ["hautA","basA","rest","hautB","basB","rest","rest"];
const plan = ["push","pull","rest","push","pull","rest","rest"];
const demo = "dist/La-Grotte-Essai.html";
const LS = "la-grotte.v1";
const today = "2026-12-17";
let browser, failed = 0, passed = 0;
const errors = [], external = [];
const file = rel => pathToFileURL(path.resolve(root,rel)).href;
const read = p => p.evaluate(key => JSON.parse(localStorage.getItem(key)), p.key);
const click = (p,selector) => p.locator(selector).first().click();
const act = (p,a,suffix="") => click(p,'[data-act="'+a+'"]'+suffix);
async function tab(p,v) {
  await click(p,'[data-view="'+v+'"]');
  await p.waitForSelector('[data-view="'+v+'"][aria-current="page"]');
}
function past(id,sets,opts={}) {
  const start = opts.start || Date.parse("2026-12-14T09:00:00Z");
  return {id:"s"+start,type:"push",start,end:start+1800000,done:true,date:"2026-12-14",ex:[{id,sets}],...opts};
}
const set = (kg=10,reps=12,rir=2) => ({kg,reps,ok:true,rir});
async function open({rel="web/index.html",data,day=today,width=390,height=844,android=false}={}) {
  const p = await browser.newPage({viewport:{width,height},timezoneId:"Europe/Paris",locale:"fr-FR"});
  p.setDefaultTimeout(3800);
  p.key = rel === demo ? "la-grotte.plus.v1" : LS;
  p.on("pageerror",err=>errors.push(err.stack));
  await p.route("http*://**",route=>{if(rel===demo)external.push(route.request().url());return route.abort()});
  await p.clock.setFixedTime(new Date(day+"T11:00:00Z"));
  await p.addInitScript(({data,key,android})=>{
    if(data&&!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(data));
    if(android){
      window.logBridge={};
      window.GrotteAndroid={copy:t=>window.textCopy=t,remindSet:s=>window.logBridge.remind=JSON.parse(s),
        restSet:s=>window.logBridge.rest=JSON.parse(s),widgetSet:s=>window.logBridge.widget=JSON.parse(s)};
      if(android==="relay"){
        const info=()=>JSON.parse(sessionStorage.getItem("mock.phone")||"{}");
        window.GrotteAndroid.restInfo=()=>JSON.stringify(info());
        window.GrotteAndroid.restSet=s=>{
          const req=JSON.parse(s),o=info(),key=req.test?"test":"live";
          o[key]=req.at?{...req,status:"scheduled"}:{};
          sessionStorage.setItem("mock.phone",JSON.stringify(o));
          window.logBridge[key]=req;
        };
        window.GrotteAndroid.notifInfo=()=>JSON.stringify(window.mockDiag||{perm:true,ch:4,on:true,exact:true});
        window.GrotteAndroid.notifOpen=()=>window.logBridge.settings=true;
        window.GrotteAndroid.openApp=pkg=>{window.logBridge.pkg=pkg;return "ok";};
      }
    }
    Object.defineProperty(navigator,"clipboard",{value:{writeText:async t=>{window.textCopy=t}}});
  },{data,key:p.key,android});
  await p.goto(file(rel)); await p.waitForSelector("#main h1");
  return p;
}
async function test(label,fn) {
  const n=errors.length;
  try {
    await fn();
    assert.deepEqual(errors.slice(n),[]);
    console.log("OK",label); passed++;
  } catch(e) { console.error("ECHEC",label,e.stack,errors.slice(n, n+2)); failed++; }
  finally {await Promise.all(browser.contexts().map(c=>c.close()));}
}
async function startFromList(p,type) {
  await act(p,"choose");
  await click(p,'.sheet [data-act="preview"][data-type="'+type+'"]');
  await click(p,'.sheet [data-act="start"]');
}
async function inputSet(p,i,j,kg,reps) {
  if(kg!=null)await p.locator("#kg-"+i+"-"+j).fill(String(kg));
  await p.locator("#rp-"+i+"-"+j).fill(String(reps));
  await click(p,'.set[data-i="'+i+'"][data-j="'+j+'"] .ok');
}
async function importText(p,data,settings=false) {
  await tab(p,"regles");
  await act(p,"import-open");
  await p.locator("#impTa").fill(JSON.stringify(data));
  if(settings)await p.locator("#restoreSettings").check();
  await act(p,"import-do");
}
async function main() {
  browser = await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true});
  console.log("Chromium",browser.version());
  try {
    await test("Référence 2.14 • 72 lignes et détection d’un repos modifié",async()=>{
      const check=require(path.join(root,"test/programme.cjs"));
      assert.equal(check(),72);
      const source=fs.readFileSync(path.join(root,"web/app.js"),"utf8");
      const altered=source.replace(/(db_bench: \{[^\n]*?rest: )120\b/,(_,prefix)=>prefix+"99");
      assert.notEqual(altered,source);
      assert.throws(()=>check(altered),/Écart avec la 2\.14/);
    });
    for(const rel of ["apk/assets/index.html","dist/index.html","web/index.html",demo]) {
      await test(rel+" • Accueil et cinq onglets",async()=>{
        const p=await open({rel});
        assert.match(await p.locator(".plan-foot").innerText(),/76 séries/);
        for (const v of ["exos","bouffe","progres","regles","seance"]) {
          await tab(p,v);assert.ok((await p.locator("#main").innerText()).length>100);
        }
        if(rel===demo) assert.deepEqual(external,[]);
      });
    }
    await test("Planning Push / Pull • déplacement, annulation et retour aux jours d’origine",async()=>{
      const p=await open({rel:demo});
      await act(p,"plan-edit");
      assert.match(await p.locator("#peSum").innerText(),/2 Push · 2 Pull · 3 jours de repos/);
      assert.match(await p.locator("#peSum").innerText(),/76 séries/);
      assert.deepEqual(await p.locator('select[data-day="3"] option').allTextContents(),["Push","Pull","Repos","Jambes"]);
      await p.locator('select[data-day="3"]').selectOption("rest");
      await act(p,"close");assert.equal(await p.locator(".today .big").innerText(),"PUSH");
      await act(p,"plan-edit");await p.locator('select[data-day="3"]').selectOption("rest");await act(p,"plan-save");
      await p.reload();assert.match(await p.locator(".today .big").innerText(),/REPOS/);
      await act(p,"plan-edit");await act(p,"plan-reset");await act(p,"plan-save");
      assert.deepEqual((await read(p)).settings.plan,plan);
      assert.equal(await p.locator(".today .big").innerText(),"PUSH");
    });
    const exercises = {
      maison:{push:["db_bench","db_incline","db_ohp","lat_raise","ext_nuque","pushup"],pull:["db_row","bo_row","pullover","rear_fly","db_curl","hammer"]},
      salle:{push:["g_chest_press","db_incline","db_ohp","g_cable_lat","g_ovh_ext","g_cable_fly"],pull:["g_lat_pd","g_cable_row","g_straight_pd","g_face_pull","g_cable_curl","hammer"]}
    };
    for(const where of ["maison","salle"]){
      await test("Les quatre jours Push / Pull de la 2.14 • "+where+" • ordre et séries",async()=>{
        const p=await open({rel:demo});
        await act(p,"set-where",'[data-v="'+where+'"]');
        assert.deepEqual(await p.locator(".week .lab").allTextContents(),["Push","Pull","Repos","Push","Pull","Repos","Repos"]);
        let total=0;
        for(const [i,type] of ["push","pull","push","pull"].entries()){
          const counts=where==="maison"?(type==="push"?[4,3,3,4,3,2]:[4,3,3,3,3,3]):(type==="push"?[3,3,3,3,3,2]:[3,3,3,3,3,3]);
          const goal=counts.reduce((sum,n)=>sum+n,0);
          await p.locator(".week button").nth(i).click();
          assert.match(await p.locator(".sheet .dose").innerText(),new RegExp(goal+' séries'));
          const names=await p.locator(".sheet .exl .n").allTextContents();
          assert.equal(names.length,6);
          assert.equal(new Set(names).size,names.length);
          await click(p,'.sheet [data-act=start]');
          assert.equal(await p.locator(".set").count(),goal);
          const s=(await read(p)).sessions[0];
          assert.equal(s.type,type);assert.equal(s.where||"maison",where);
          assert.deepEqual(s.ex.map(e=>e.id),exercises[where][type]);
          assert.deepEqual(s.ex.map(e=>e.sets.length),counts);
          total+=goal;
          await act(p,"abandon");await act(p,"abandon-do");
        }
        assert.equal(total,where==="maison"?76:70);
      });
    }
    await test("Alternance réelle sur sept dates et séance suivante après le week-end",async()=>{
      for(let d=0;d<7;d++){
        const p=await open({rel:demo,day:"2026-12-"+(14+d)});
        const type=plan[d];
        assert.equal(await p.locator(".today .big").innerText(),{push:"PUSH",pull:"PULL",rest:"REPOS"}[type]);
        if(type==="rest")assert.equal(await p.locator(".next b").innerText(),"PUSH");
        else assert.equal(await p.locator(".today .cta").getAttribute("data-type"),type);
        await p.close();
      }
    });
    await test("Option barre EZ du Pull maison conservée",async()=>{
      const p=await open({rel:demo,data:{settings:{hasEZ:true}},day:"2026-12-18"});
      await act(p,"start");
      const s=(await read(p)).sessions[0];
      assert.deepEqual(s.ex.map(e=>e.id),["db_row","ez_row","pullover","rear_fly","ez_curl","hammer"]);
      assert.equal(await p.locator(".set").count(),19);
    });
    await test("Migration du premier essai • planning corrigé et historique intact",async()=>{
      const old=past("db_bench",[set(25),set(25)],{type:"hautA",date:"2026-12-07"});
      const data={settings:{plan:previous,dbMax:27.5},sessions:[old],notes:{db_bench:"Banc"}};
      const p=await open({rel:demo,data});
      assert.equal(await p.locator(".today .big").innerText(),"PUSH");
      await act(p,"choose");
      assert.deepEqual(await p.locator(".sheet .menu b").allTextContents(),["PUSH","PULL","JAMBES"]);
      await act(p,"close");await act(p,"start");
      const snap=await read(p);
      assert.deepEqual(snap.sessions[1],old);assert.equal(snap.sessions[0].ex[0].sets[0].kg,null);
      assert.deepEqual(snap.settings.plan,plan);assert.equal(snap.settings.dbMax,27.5);
      const q=await open({rel:demo});await importText(q,{app:"la-grotte",v:3,...data},true);
      assert.deepEqual((await read(q)).settings.plan,plan);
      assert.equal((await read(q)).settings.dbMax,27.5);
      assert.deepEqual((await read(q)).sessions,[old]);
    });
    await test("Reprise d’une séance du premier essai sans modifier le nouveau Push / Pull",async()=>{
      const old=past("db_incline",[set(14,10)],{type:"hautB",where:"salle",date:today,
        start:Date.parse(today+"T10:00:00Z"),done:false,end:null});
      const p=await open({rel:demo,data:{settings:{plan:previous},sessions:[old]}});
      assert.equal(await p.locator(".pending .big").innerText(),"HAUT B");
      await act(p,"resume");
      assert.equal(await p.locator("#kg-0-0").inputValue(),"14");
      await act(p,"finish");await act(p,"close");
      const saved=await read(p);
      assert.equal(saved.sessions[0].done,true);
      assert.equal(saved.sessions[0].where,"salle");
      assert.deepEqual(saved.sessions[0].ex,old.ex);
      assert.deepEqual(saved.settings.plan,plan);
      await tab(p,"progres");
      assert.deepEqual(await p.locator(".pp-progress b").allTextContents(),["0 / 2","0 / 2"]);
    });
    await test("Compteurs Push / Pull • semaine complète, format court et passage au lundi",async()=>{
      const sessions=[14,15,17,18].map((day,i)=>{
        const date="2026-12-"+day;
        return past(i%2?"db_row":"db_bench",[set(12,10)],{type:i%2?"pull":"push",date,
          start:Date.parse(date+"T09:00:00Z"),short:i===3});
      });
      const p=await open({rel:demo,day:"2026-12-19",data:{sessions}});
      await tab(p,"progres");
      assert.deepEqual(await p.locator(".pp-progress b").allTextContents(),["2 / 2","2 / 2"]);
      await p.clock.setFixedTime(new Date("2026-12-21T11:00:00Z"));
      await p.reload();await tab(p,"progres");
      assert.deepEqual(await p.locator(".pp-progress b").allTextContents(),["0 / 2","0 / 2"]);
      await tab(p,"seance");
      assert.equal(await p.locator(".today .big").innerText(),"PUSH");
    });
    await test("Les formats courts gardent les six exercices Push et Pull, aux deux endroits",async()=>{
      for(const where of ["maison","salle"]) for(const type of ["push","pull"]) {
        const p=await open({rel:demo,day:type==="push"?today:"2026-12-18",data:{settings:{where}}});
        await act(p,"set-format",'[data-v="court"]');await act(p,"start");
        const s=(await read(p)).sessions[0];
        assert.deepEqual(s.ex.map(e=>e.id),exercises[where][type]);
        assert.equal(await p.locator(".set").count(),type==="push"?11:12);
        await p.close();
      }
    });
    await test("Première séance Jambes et conservation des exercices personnels",async()=>{
      const p=await open();await startFromList(p,"legs");
      assert.equal(await p.locator(".exc").count(),4);
      const q=await open({data:{sessions:[past("calf",[set(8,19)],{type:"legs"})]}});
      await startFromList(q,"legs");assert.equal(await q.locator(".exc").count(),1);
      assert.match(await q.locator(".exc h2").innerText(),/Mollets/);
    });
    await test("Bibliothèque • 32 fiches ouvrables dont les machines",async()=>{
      const p=await open({rel:demo});await tab(p,"exos");
      assert.equal(await p.locator(".ext").count(),32);
      for(const b of await p.locator(".ext").all()) {
        const name=await b.locator("b").textContent();
        await b.click();assert.equal(await p.locator(".sheet .sh-t").textContent(),name);
        assert.equal(await p.locator(".sheet .cues li").count(),3);await p.keyboard.press("Escape");
      }
      assert.deepEqual(external,[]);
    });
    await test("Saisie, repos, marge, rechargement, fin de séance et courbes",async()=>{
      const p=await open({rel:demo});await act(p,"start");await inputSet(p,0,0,"12,5",10);
      assert.equal(await p.locator("#tTime").innerText(),"2:00");
      await act(p,"t-plus");assert.equal(await p.locator("#tTime").innerText(),"2:15");
      await act(p,"rir",'[data-v="2"]');await act(p,"t-skip");await p.reload();
      assert.equal(await p.locator("#kg-0-0").inputValue(),"12,5");
      assert.equal((await read(p)).sessions[0].ex[0].sets[0].rir,2);
      await act(p,"finish");await act(p,"close");await tab(p,"progres");
      assert.match(await p.locator(".stats").innerText(),/250 kg/);
      assert.match(await p.locator(".direct").filter({hasText:"Pecs"}).innerText(),/1 \/ 18/);
      assert.equal(await p.locator(".pp-progress .push b").innerText(),"1 / 2");
      assert.equal(await p.locator(".pp-progress .pull b").innerText(),"0 / 2");
      await act(p,"ptab",'[data-v="exos"]'); assert.ok(await p.locator(".plist").count());
      await act(p,"ptab",'[data-v="histo"]');await act(p,"hist-toggle");
      assert.match(await p.locator(".hi-b").innerText(),/R2/);
    });
    await test("Format court temporaire, hors de la progression normale",async()=>{
      const p=await open({rel:demo});
      await act(p,"set-format",'[data-v="court"]');await act(p,"start");
      assert.equal(await p.locator(".set").count(),11);
      assert.equal((await read(p)).sessions[0].short,true);
      await inputSet(p,0,0,10,12);await act(p,"rir",'[data-v="1"]');await act(p,"t-skip");await act(p,"finish");await act(p,"close");
      await startFromList(p,"push");
      assert.equal(await p.locator(".set").count(),19);
      assert.equal(await p.locator("#kg-0-0").inputValue(),"");
      const data=await read(p);assert.notEqual(data.sessions[0].id,data.sessions[1].id);
    });
    const cases=[
      ["2 séries sur 4", [set(),set(),{},{}], {}, 4,"10","same"],
      ["marge nulle", [set(),set(10,12,0)], {}, 2,"10","same"],
      ["séries volontairement retirées", [set(25),set(25),set(25)], {}, 3,"27,5","up"],
      ["palier trop grand pour préremplir", [set(),set()], {}, 2,"10","same"],
      ["marge absente sur la dernière série", [set(25),set(25,12,null)], {}, 2,"25","same"],
      ["aucun palier réalisable", [set(),set()], {inc:1},2,"10","cap"],
      ["aucune marge renseignée", [set(10,12,null),set(10,12,null)],{},2,"10","same"],
      ["charge max réduite", [set(),set()], {dbMax:8},2,"","cap"],
      ["séries spéciales exclues", [{...set(5,5),t:"w"},set(25),set(25),{...set(5,8),t:"d"}],{},2,"27,5","up"],
      ["dégressives seules", [{...set(),t:"d"},{...set(),t:"d"}],{},4,"","new"]
    ];
    for(const [name,sets,settings,n,kg,kind] of cases){
      await test("Progression • "+name,async()=>{
        const p=await open({data:{settings,sessions:[past("db_bench",sets)]}});
        await act(p,"start");
        assert.equal(await p.locator("#exc-0 .set").count(),n);
        assert.match(await p.locator("#exc-0 .exc-t").innerText(),new RegExp(n+" ×"));
        assert.equal(await p.locator("#kg-0-0").inputValue(),kg);
        assert.equal(await p.locator("#exc-0 .hint."+kind).count(),1);
      });
    }
    await test("Même exercice, matériel différent • pas de report des charges de salle",async()=>{
      const p=await open({data:{sessions:[past("db_incline",[set(45,12),set(45,12)],{where:"salle"})]}});
      await act(p,"start");assert.equal(await p.locator("#kg-1-0").inputValue(),"");
      assert.equal(await p.locator("#exc-1 .set").count(),3);
    });
    const meal = {n:"Aliment fictif",k:180,p:20,f:4,c:16,g:150};
    const settings = {plan,dbMax:20,inc:1,remind:{on:true,h:7,m:0}};
    const food = {days:{[today]:[meal]},prof:{age:30,h:185,at:"2026-12-01",goal:"maintien"},my:[meal]};
    const body = [{d:"2026-12-10",kg:80},{d:today,kg:81}];
    const sample = {settings,food,body,notes:{db_bench:"Banc 2"},steps:{[today]:7400},sessions:[past("db_bench",[set(),set()])]};
    await test("Copie JSON • aller-retour, confidentialité et dédoublonnage",async()=>{
      const p=await open({data:sample});
      await p.evaluate(()=>localStorage.setItem("la-grotte.ai","CLE_FACTICE"));
      await act(p,"start");await inputSet(p,0,0,9,10);await act(p,"t-skip");
      await tab(p,"regles");await act(p,"copy-data");
      const downloading = p.waitForEvent("download");
      await act(p,"export-file");
      const download = await downloading;
      const txt=fs.readFileSync(await download.path(),"utf8");
      const d=JSON.parse(txt);assert.equal(d.v,3);assert.equal(d.sessions.length,2);
      assert.ok(!txt.includes("CLE_FACTICE")&&!d.photos);assert.equal(d.food.days[today][0].p,20);
      await act(p,"copy-data");await p.locator("#includeFood").uncheck();await act(p,"export-copy");
      assert.ok(!(await p.evaluate(()=>JSON.parse(window.textCopy))).food);
      const q=await open();await tab(q,"regles");await act(q,"import-open");
      await q.locator("#backupFile").setInputFiles(await download.path());
      await q.waitForFunction(()=>document.querySelector("#impTa").value.length>0);
      await q.locator("#restoreSettings").check();await act(q,"import-do");
      await act(q,"close");await q.reload();
      const restored=await read(q);
      assert.deepEqual(restored.settings.plan,plan);assert.equal(restored.settings.dbMax,20);
      assert.equal(restored.settings.remind.on,false);
      assert.equal(restored.food.prof.goal,"maintien");assert.equal(restored.steps[today],7400);
      assert.equal(restored.food.days[today][0].n,meal.n);assert.equal(restored.notes.db_bench,"Banc 2");
      assert.deepEqual(restored.sessions,d.sessions);
      await importText(q,d,true);
      assert.deepEqual(await read(q),restored);
    });
    await test("Import v2 • planning facultatif et conflits de repas locaux",async()=>{
      const p=await open({data:{food:{days:{[today]:[{...meal,n:"Local"}]}}}});
      const v2={app:"la-grotte",v:2,sessions:[...sample.sessions,...sample.sessions],settings};
      await importText(p,v2);
      assert.equal((await read(p)).settings.dbMax,30);assert.equal((await read(p)).sessions.length,1);
      await act(p,"close");await importText(p,v2,true);
      assert.equal((await read(p)).settings.dbMax,20);
      await act(p,"close");await importText(p,{...v2,v:3,food});
      assert.equal((await read(p)).food.days[today][0].n,"Local");
    });
    await test("Import pendant le repos • la marge et la série en cours restent liées au chrono",async()=>{
      const p=await open({rel:"apk/assets/index.html",android:"relay"});
      await act(p,"start");await inputSet(p,0,0,12.5,10);
      const before=await p.evaluate(()=>JSON.parse(window.GrotteAndroid.restInfo()).live);
      await importText(p,{app:"la-grotte",v:3,sessions:[past("db_incline",[set(15,9)])]});
      await act(p,"close");await tab(p,"seance");
      await act(p,"rir",'[data-v="2"]');
      const journal=await read(p);
      assert.equal(journal.sessions.length,2);
      assert.equal(journal.sessions.find(s=>!s.done).ex[0].sets[0].rir,2);
      assert.equal(await p.locator("#tTime").innerText(),"2:00");
      assert.deepEqual(await p.evaluate(()=>JSON.parse(window.GrotteAndroid.restInfo()).live),before);
      await click(p,"#exc-0 .set .ok");
      assert.equal(await p.locator("#tTime").count(),0);
      assert.deepEqual(await p.evaluate(()=>JSON.parse(window.GrotteAndroid.restInfo()).live),{});
    });
    await test("Refus d’un fichier étranger et import annulé si stockage plein",async()=>{
      const p=await open({data:sample});const before=await read(p);
      await importText(p,{app:"autre",v:3,sessions:[]});
      assert.deepEqual(await read(p),before);await act(p,"close");
      await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error("quota")}});
      await importText(p,{...sample,app:"la-grotte",v:3,settings:{plan:previous,dbMax:35}},true);
      assert.deepEqual(await read(p),before);assert.ok(await p.locator("#saveAlert").isVisible());
      await act(p,"close");await tab(p,"seance");assert.match(await p.locator(".today .big").innerText(),/PUSH/);
    });
    await test("Nutrition • deux pesées ne modifient plus la cible",async()=>{
      const p=await open({data:sample});await tab(p,"bouffe");await p.waitForTimeout(730);
      assert.equal((await read(p)).food.adj||0,0);
      assert.equal(await p.locator("[data-act=fd-review]").count(),0);
    });
    await test("Nutrition • décision explicite sur deux semaines, répétition bloquée",async()=>{
      const b=[7,8,9,14,15,16].map(k=>({d:"2026-12-"+String(k).padStart(2,"0"),kg:k<10?80:81}));
      const p=await open({data:{...sample,body:b}});await tab(p,"bouffe");
      assert.equal((await read(p)).food.adj||0,0);
      await act(p,"fd-review",'[data-v="-100"]');assert.equal((await read(p)).food.adj,-100);
      await p.reload();assert.equal(await p.locator("[data-act=fd-review]").count(),0);
      const q=await open({data:{...sample,body:b}});await tab(q,"bouffe");await act(q,"fd-review",'[data-v="0"]');
      assert.equal((await read(q)).food.adj,0);assert.equal(await q.locator("[data-act=fd-review]").count(),0);
    });
    await test("Journal sans calcul de cible pour un profil mineur",async()=>{
      const p=await open({data:{...sample,food:{...food,prof:{...food.prof,age:17}}}});
      await tab(p,"bouffe");assert.equal(await p.locator("[data-act=fd-goal]").count(),0);
      assert.equal(await p.locator("#fdK").innerText(),"180 kcal");
      assert.equal(await p.locator("[data-act=fd-what]").count(),0);
    });
    await test("Fin de cycle • maintien conservé et semaines actualisées",async()=>{
      const p=await open({data:sample,day:"2027-02-01"});
      assert.doesNotMatch(await p.locator("body").innerText(),/Sèche/);
      assert.match(await p.locator(".sub").innerText(),/Maintien/);
      await tab(p,"progres");assert.equal(await p.locator(".wkcol.now").count(),1);
    });
    await test("Relance du cycle explicite, historique et objectif inchangés",async()=>{
      const p=await open({data:sample,day:"2027-02-04"});
      await act(p,"cycle-new");await act(p,"close");assert.equal((await read(p)).settings.cycleStart,undefined);
      await act(p,"cycle-new");await act(p,"cycle-confirm");await p.reload();
      const state=await read(p);
      assert.equal(state.settings.cycleStart,"2027-02-01");assert.deepEqual(state.sessions,sample.sessions);
      assert.equal(state.food.prof.goal,"maintien");assert.match(await p.locator("#days").innerText(),/1\/10/);
      assert.match(await p.locator(".sub").innerText(),/Technique/);
      await tab(p,"regles");assert.doesNotMatch(await p.locator(".phases").innerText(),/Fêtes/);
    });
    await test("Dernière série • marge enregistrée, correction de saisie",async()=>{
      const s=past("db_bench",[{}],{done:false,end:null,start:Date.parse("2026-12-17T10:50:00Z"),date:today});
      const p=await open({data:{sessions:[s]}});await inputSet(p,0,0,12,10);
      await act(p,"last-rir",'[data-v="1"]');assert.equal((await read(p)).sessions[0].ex[0].sets[0].rir,1);
      await p.locator("#rp-0-0").fill("");
      const edited=(await read(p)).sessions[0].ex[0].sets[0];
      assert.ok(!edited.ok&&edited.rir==null);assert.match(await p.locator("#wkCount").innerText(),/0 \/ 1/);
    });
    await test("Pont Android simulé • planning et notification du minuteur",async()=>{
      const p=await open({rel:"apk/assets/index.html",data:sample,android:true});
      const bridge=await p.evaluate(()=>window.logBridge);
      assert.equal(bridge.widget.plan,plan.join("|"));assert.equal(bridge.remind.days[3],"Push");
      await act(p,"start");await inputSet(p,0,0,10,10);
      assert.equal(await p.evaluate(()=>window.logBridge.rest.at-Date.now()),120000);
      await act(p,"t-skip");assert.equal(await p.evaluate(()=>window.logBridge.rest.at),0);
    });
    await test("Tonnage des exercices unilatéraux et du rowing",async()=>{
      const s=past("bulgare",[set(10,10)],{type:"legs"});
      s.ex.push({id:"db_row",sets:[set(10,10)]},{id:"g_cable_lat",sets:[set(5,10)]});
      const p=await open({data:{sessions:[s]}});await tab(p,"progres");
      assert.match(await p.locator(".stats").innerText(),/700 kg/);
    });
    function dated(day,type,id,sets,opts={}) {
      const date="2026-12-"+day;
      return past(id,sets,{start:Date.parse(date+"T09:00:00Z"),date,type,...opts});
    }
    const push=(d,kg=10,n=10,opts={})=>dated(d,"push","db_incline",[set(kg,n),set(kg,n)],opts);
    const pull=d=>dated(d,"pull","db_row",[set(10,9)]);
    async function history(p) {await tab(p,"progres");await act(p,"ptab",'[data-v=histo]');await act(p,"hist-toggle")}
    await test("Régularité • trois Push et un Pull donnent 3/4, un Pull reste disponible",async()=>{
      const sessions=[push(14),pull(15),push(17),push(18)];
      const p=await open({rel:demo,data:{sessions},day:"2026-12-19"});
      assert.match(await p.locator(".plan .cnt").innerText(),/3\/4/);
      assert.match(await p.locator(".week-note").innerText(),/1 séance en plus/);
      await click(p,".week-note .pull");assert.equal(await p.locator(".sheet .big").innerText(),"PULL");
      await act(p,"close");await tab(p,"progres");
      assert.deepEqual(await p.locator(".pp-progress b").allTextContents(),["3 / 2","1 / 2"]);
      assert.equal(await p.locator(".wkcol.now .cells .pull").count(),1);
      assert.equal(await p.locator(".wkcol.now .cells .push").count(),2);
      assert.doesNotMatch(await p.locator(".weeks + p").innerText(),/semaine complète/);
    });
    await test("Régularité • un Pull déplacé au mercredi couvre le mardi sans réécrire le planning",async()=>{
      const p=await open({rel:demo,day:"2026-12-19",data:{settings:{plan},sessions:[push(14),pull(16),push(17),pull(18)]}});
      assert.match(await p.locator(".plan .cnt").innerText(),/4\/4/);
      assert.equal(await p.locator(".week-note").count(),0);
      assert.equal(await p.locator(".week .moved").count(),1);
      assert.equal(await p.locator(".week .missed").count(),0);
      assert.deepEqual((await read(p)).settings.plan,plan);
      await tab(p,"progres");assert.match(await p.locator(".weeks + p").innerText(),/1 semaine complète/);
    });
    await test("Planning • un Push avancé est signalé, le jeudi reste accessible",async()=>{
      const p=await open({rel:demo,data:{settings:{plan},sessions:[push(14),push(16)]}});
      assert.equal(await p.locator(".today .big").innerText(),"PUSH");
      assert.match(await p.locator(".credited").innerText(),/16 déc.*compte déjà/);
      assert.deepEqual((await read(p)).settings.plan,plan);
    });
    await test("Une page restée ouverte le dimanche retrouve le Push du lundi",async()=>{
      const p=await open({rel:demo,day:"2026-12-20",data:{sessions:[push(14),pull(15),push(17),pull(18)]}});
      assert.match(await p.locator(".plan .cnt").innerText(),/4\/4/);
      await p.clock.setFixedTime(new Date("2026-12-21T11:00:00Z"));
      await p.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));
      assert.equal(await p.locator(".today .big").innerText(),"PUSH");
      assert.match(await p.locator(".plan .cnt").innerText(),/0\/4/);
    });
    await test("Colonne Avant • une série non faite garde sa place",async()=>{
      const p=await open({rel:demo,data:{sessions:[past("db_bench",[set(10,11),{},set(10,9),set(10,8)])]}});
      await act(p,"start");
      assert.deepEqual(await p.locator("#exc-0 .set .prev").allTextContents(),["10×11","–","10×9","10×8"]);
    });
    await test("Régularité • une séance libre n’efface pas un Push prévu",async()=>{
      const p=await open({rel:demo,day:"2026-12-20",data:{sessions:[push(14),pull(15),dated(17,"legs","goblet",[set(10,9)]),pull(18)]}});
      assert.equal(await p.locator(".week-note .push").count(),1);
      assert.match(await p.locator(".plan .cnt").innerText(),/3\/4/);
    });
    await test("Repos • échéance après fermeture de page, variation de durée et marge",async()=>{
      const p=await open({rel:demo});await act(p,"start");await inputSet(p,0,0,"12,5",10);
      await p.clock.setFixedTime(new Date(today+"T11:00:37Z"));await p.reload();
      assert.equal(await p.locator("#tTime").innerText(),"1:23");
      await act(p,"t-plus");await p.reload();assert.equal(await p.locator("#tTime").innerText(),"1:38");
      await act(p,"t-minus");await act(p,"rir",'[data-v="2"]');await p.reload();
      assert.equal(await p.locator("#tTime").innerText(),"1:23");assert.equal(await p.locator(".rir").count(),0);
      assert.equal((await read(p)).sessions[0].ex[0].sets[0].rir,2);
      await click(p,"#exc-0 .set .ok");await p.reload();assert.equal(await p.locator("#tTime").count(),0);
    });
    await test("Repos • expiré, ignoré ou séance différente, aucune relance",async()=>{
      for(const why of ["expiré","ignoré","détaché"]){
        const p=await open({rel:demo});await act(p,"start");await inputSet(p,0,0,"12",10);
        if(why==="expiré")await p.clock.setFixedTime(new Date(today+"T11:02:01Z"));
        if(why==="ignoré")await act(p,"t-skip");
        if(why==="détaché")await p.evaluate(key=>{const t=JSON.parse(localStorage.getItem(key));t.sid="s1200000";localStorage.setItem(key,JSON.stringify(t))},p.key+".repos");
        await p.reload();assert.equal(await p.locator("#tTime").count(),0);
        assert.equal(await p.evaluate(key=>localStorage.getItem(key),p.key+".repos"),null);
        await p.close();
      }
    });
    await test("Repos • le pont Android simulé reprend la même échéance, sans repartir de zéro",async()=>{
      const p=await open({rel:"apk/assets/index.html",android:true});
      await act(p,"start");await inputSet(p,0,0,"10",10);
      const at=await p.evaluate(()=>window.logBridge.rest.at);
      await p.clock.setFixedTime(new Date(today+"T11:00:35Z"));await p.reload();
      assert.equal(await p.evaluate(()=>window.logBridge.rest.at),at);assert.equal(await p.locator("#tTime").innerText(),"1:25");
      await act(p,"t-skip");assert.equal(await p.evaluate(()=>window.logBridge.rest.at),0);
    });
    await test("Progrès • graphiques et records séparés, même exercice maison et salle",async()=>{
      const p=await open({rel:demo,data:{settings:{where:"maison"},sessions:[push(10,30,10,{where:"salle"}),push(14,12),push(17,12,11)]}});
      await tab(p,"progres");await act(p,"ptab",'[data-v=exos]');
      assert.equal(await p.locator(".chart circle").count(),2);
      assert.match(await p.locator(".recs").innerText(),/12 kg × 11/);
      assert.doesNotMatch(await p.locator(".recs").innerText(),/30 kg × 10/);
      assert.match(await p.locator(".rep-compare").innerText(),/\+2 reps/);
      await act(p,"prog-where",'[data-v=salle]');
      assert.equal(await p.locator(".chart circle").count(),1);
      assert.match(await p.locator(".recs").innerText(),/30 kg × 10/);
      assert.equal(await p.locator(".rep-compare").count(),0);
      assert.equal((await read(p)).settings.where,"maison");
    });
    await test("Comparaison • écarte changements de charge, format, lieu et série non terminée",async()=>{
      const old=push(14);old.ex.push({id:"db_bench",sets:[set(10,8),set(10,9)]});
      const recent=push(17,12);recent.ex.push({id:"db_bench",sets:[set(10,9),{ok:false}]});
      const p=await open({rel:demo,day:"2026-12-19",data:{sessions:[old,push(15,12,10,{where:"salle"}),push(16,12,11,{short:true}),recent]}});
      await history(p);assert.equal(await p.locator(".hi-b .rep-compare").count(),0);
    });
    await test("Comparaison • un Pull gagne deux reps par bras, hors échauffement et dégressive",async()=>{
      const old=pull(15), recent=pull(18);
      recent.ex[0].sets=[{...set(5,15),t:"w"},set(10,11),{...set(6,20),t:"d"}];
      const p=await open({rel:demo,day:"2026-12-19",data:{sessions:[old,recent]}});
      await history(p);
      const text=await p.locator(".rep-compare").innerText();
      assert.match(text,/9 → 11 reps par bras/);assert.match(text,/\+2 reps/);
    });
    await test("Carnet • correction, annulation puis réouverture et recalcul des records",async()=>{
      const s=push(14,100);s.ex[0].sets[1].kg=10;
      const p=await open({rel:demo,data:{sessions:[s]}});await history(p);
      await act(p,"hist-edit");const form=p.locator('[data-form="fix"]');
      await form.locator('[data-f="kg"]').first().fill("10");
      await form.locator('[data-f="reps"]').first().fill("11");
      await form.locator('[data-f="rir"]').first().selectOption("1");await form.locator('[type="submit"]').click();
      const saved=(await read(p)).sessions[0];
      assert.deepEqual(saved.ex[0].sets[0],set(10,11,1));assert.equal(saved.id,s.id);
      assert.match(await p.locator(".hi-b .small").last().innerText(),/420 kg/);
      await act(p,"hist-undo");assert.deepEqual((await read(p)).sessions[0],s);
      await act(p,"hist-edit");await form.locator('[data-f="kg"]').first().fill("12,5");await form.locator('[type="submit"]').click();
      await p.reload();await tab(p,"progres");await act(p,"ptab",'[data-v=exos]');
      assert.match(await p.locator(".recs").innerText(),/12,5 kg × 10/);
      assert.doesNotMatch(await p.locator(".recs").innerText(),/100 kg/);
    });
    await test("Carnet • poids du corps, valeurs incorrectes et annulation",async()=>{
      const s=dated(14,"push","pushup",[set(null,14)]), p=await open({rel:demo,data:{sessions:[s]}});
      await history(p);await act(p,"hist-edit");
      assert.equal(await p.locator(".fix-row input[data-f=kg]").count(),0);
      const field=p.locator(".fix-row input[data-f=reps]");
      for(const bad of ["","201","9,5","10kg","-1"]){
        await field.fill(bad);await click(p,".sheet button[type=submit]");
        assert.match(await p.locator(".fix-error").innerText(),/nombre entier/);
        assert.deepEqual((await read(p)).sessions,[s]);
      }
      await field.fill("20");await act(p,"close");assert.deepEqual((await read(p)).sessions,[s]);
      await act(p,"hist-edit");await field.fill("15");await click(p,".sheet button[type=submit]");
      assert.deepEqual((await read(p)).sessions[0].ex[0].sets[0],set(null,15));
    });
    await test("Carnet • stockage plein et édition concurrente ne détruisent pas la séance",async()=>{
      for(const kind of ["plein","modifié"]) {
        const s=push(14), p=await open({rel:demo,data:{sessions:[s]}});
        await history(p);await act(p,"hist-edit");await p.locator(".fix-row [data-f=kg]").first().fill("14");
        await p.evaluate(({key,kind})=>{
          if(kind==="plein")Storage.prototype.setItem=()=>{throw new Error("quota")};
          else {const data=JSON.parse(localStorage.getItem(key));data.sessions[0].ex[0].sets[0].kg=17;localStorage.setItem(key,JSON.stringify(data));}
        },{key:p.key,kind});
        await click(p,".sheet button[type=submit]");assert.match(await p.locator(".fix-error").innerText(),/impossible|changé/);
        assert.equal((await read(p)).sessions[0].ex[0].sets[0].kg,kind==="plein"?10:17);
        await p.close();
      }
    });
    await test("Saisie • aucune validation de texte, de valeurs hors limites ou de reps décimales",async()=>{
      const p=await open({rel:demo});await act(p,"start");
      for(const [kg,reps] of [["12kg","10"],["12","10,5"],["500","10"],["12.345","10"],["-1","12"]]){
        await inputSet(p,0,0,kg,reps);assert.equal((await read(p)).sessions[0].ex[0].sets[0].ok,false);
      }
      await inputSet(p,0,0,"12,35","10");
      assert.equal((await read(p)).sessions[0].ex[0].sets[0].kg,12.35);
    });
    await test("Exemple • données fictives isolées et retour à une séance en cours",async()=>{
      const p=await open({rel:demo});
      await act(p,"start");await inputSet(p,0,0,"14,25",11);
      const real=await read(p);
      await click(p,".example-link");await p.waitForSelector(".rep-compare");
      assert.match(await p.locator(".brand").innerText(),/DONNÉES FICTIVES/);
      assert.match(await p.locator(".rep-compare").innerText(),/30 → 32 reps/);
      assert.equal(await p.locator(".chart circle").count(),5);
      const fictional=await p.evaluate(()=>JSON.parse(sessionStorage.getItem("la-grotte.exemple.v1")));
      assert.equal(fictional.sessions.length,14);
      assert.ok(fictional.sessions.every(s=>s.ex.length===6 && s.ex.every(e=>e.sets.every(x=>x.ok && (x.kg>0||e.id==="pushup")))));
      await act(p,"prog-where",'[data-v=salle]');assert.equal(await p.locator(".chart circle").count(),2);
      await history(p);await act(p,"hist-edit");await p.locator(".fix-row input[data-f=kg]").first().fill("11");await click(p,".sheet button[type=submit]");
      await click(p,".example-link");await p.waitForSelector(".wk");
      assert.deepEqual(await read(p),real);
      assert.equal(await p.inputValue("#kg-0-0"),"14,25");
      assert.equal(await p.locator("#tTime").innerText(),"2:00");
    });
    await test("Widget • un Pull effectué le jeudi conserve le planning et affiche le bon type",async()=>{
      const p=await open({rel:"apk/assets/index.html",android:true,day:"2026-12-17",data:{sessions:[pull(17)]}});
      const w=await p.evaluate(()=>window.logBridge.widget);
      assert.equal(w.plan,plan.join("|"));assert.equal(w.done,today);assert.equal(w.doneType,"pull");
    });
    await test("Raccourcis • saisie à la même charge, validation séparée et repos inchangé",async()=>{
      const p=await open({rel:demo});await act(p,"start");await inputSet(p,0,0,"12,5",10);
      assert.deepEqual(await p.locator(".quick-reps button").allTextContents(),["9","10","11"]);
      await act(p,"rir",'[data-v="2"]');await act(p,"quick-reps",'[data-v="9"]');
      const s=(await read(p)).sessions[0];
      assert.deepEqual(s.ex[0].sets[1],{kg:12.5,reps:9,ok:false});
      assert.equal(await p.inputValue("#rp-0-1"),"9");
      assert.equal(await p.locator("#tTime").innerText(),"2:00");
      assert.equal(await p.locator(".quick-reps button").count(),0);
      assert.equal(await p.locator(".set.done").count(),1);
      await click(p,"#exc-0 .set[data-j='1'] .ok");
      assert.equal(await p.locator(".set.done").count(),2);
      await p.fill("#kg-0-2","9");assert.equal(await p.locator(".quick-reps button").count(),0);
    });
    await test("Raccourcis • aucune recopie d’un échauffement ni écrasement d’une saisie",async()=>{
      const p=await open({rel:demo});await act(p,"start");await act(p,"stype");
      await inputSet(p,0,0,5,9);assert.equal(await p.locator(".quick-reps button").count(),0);
      assert.equal(await p.inputValue("#kg-0-1"),"");
      await p.fill("#rp-0-2","12");await inputSet(p,0,1,7,10);
      assert.equal(await p.locator(".quick-reps button").count(),0);
      assert.equal(await p.inputValue("#rp-0-2"),"12");
    });
    for(const width of [320,390,768]){
      await test("Écran "+width+" px • saisie rapide visible, exemple, historique et formulaire",async()=>{
        const p=await open({rel:demo,width,height:width===320?640:844});
        const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
          [...document.querySelectorAll(".sheet,.fix-row,.timer-in,.quick-reps,.top,.hi-it,.rep-compare")].every(el=>el.scrollWidth<=el.clientWidth+1)));
        await act(p,"start");await inputSet(p,0,0,15,10);await fits();
        assert.ok(await p.evaluate(()=>document.querySelector(".quick-reps button").getBoundingClientRect().bottom<=document.querySelector("#timer").getBoundingClientRect().top));
        await click(p,".example-link");await p.waitForSelector(".rep-compare");await fits();
        await history(p);await fits();await act(p,"hist-edit");await fits();
      });
    }
    async function month(p) { await tab(p,"progres");await act(p,"ptab","[data-v=mois]"); }
    function entry(date,id,sets,opts={}) {
      const start=Date.parse(date+"T09:00:00Z");
      return past(id,sets,{start,date,...opts});
    }
    const lastMonth=entry("2026-11-30","db_bench",[set()]);
    await test("Mois • aucune séance, navigation bornée et retour au mois courant",async()=>{
      const p=await open({rel:demo,data:{sessions:[lastMonth]}});
      await month(p);
      assert.match(await p.locator(".month").innerText(),/aucune séance terminée/i);
      assert.ok(await p.locator('[data-act=month-move][data-v="1"]').isDisabled());
      await act(p,"month-move",'[data-v="-1"]');
      assert.match(await p.locator(".month-nav h2").textContent(),/novembre 2026/i);
      assert.equal(await p.locator(".month-grid button").count(),1);
      assert.ok(await p.locator('[data-act=month-move][data-v="-1"]').isDisabled());
      await act(p,"month-move",'[data-v="0"]');
      assert.equal(await p.locator(".month-grid button").count(),0);
    });
    await test("Mois • année bissextile et passage décembre-janvier",async()=>{
      const p=await open({rel:demo,day:"2025-01-03",data:{sessions:[entry("2024-02-29","db_bench",[set()])]}});
      await month(p);await act(p,"month-move",'[data-v="-1"]');
      assert.match(await p.locator(".month-nav h2").textContent(),/décembre 2024/i);
      for(let i=0;i<10;i++) await act(p,"month-move",'[data-v="-1"]');
      assert.equal(await p.locator('[data-act=month-day][data-v="2024-02-29"]').innerText(),"29");
    });
    await test("Mois • plusieurs séances sur un jour, historique exact et dates hors période exclues",async()=>{
      const other=pull(14);other.start+=3600000;other.id="s"+other.start;
      const p=await open({rel:demo,data:{sessions:[lastMonth,push(14),other,pull(16),pull(18)]}});
      await month(p);
      assert.equal(await p.locator(".month-grid button").count(),2);
      assert.deepEqual((await p.locator(".month-figures b").allTextContents()).slice(0,2),["3","4"]);
      assert.match(await p.locator(".month-key").textContent(),/1 Push2 Pull2 jours actifs/i);
      await act(p,"month-day",'[data-v="2026-12-14"]');
      assert.equal(await p.locator(".day-recap").count(),2);
      await act(p,"month-history",'[data-id="'+other.id+'"]');
      assert.equal(await p.locator('.hi-h[aria-expanded=true]').getAttribute("data-id"),other.id);
    });
    await test("Mois • gains, plateau possible et accès au graphique de l’exercice",async()=>{
      const p=await open({rel:demo,data:{sessions:[push(10),push(14),push(16,10,11),pull(11),pull(13),pull(15)]}});
      await month(p);
      assert.equal(await p.locator(".wins .trend").count(),1);
      assert.match(await p.locator(".wins .trend").textContent(),/\+2 reps.*20 → 22 reps.*10 kg/);
      assert.equal(await p.locator(".stalls .trend").count(),1);
      assert.match(await p.locator(".stalls .trend").textContent(),/Stable.*9 → 9 → 9 reps/);
      await click(p,".wins .trend");
      assert.equal(await p.locator('[data-act=ptab][data-v=exos]').getAttribute("aria-selected"),"true");
      assert.match(await p.locator("#main").innerText(),/incliné/i);
    });
    await test("Mois • aucun faux plateau si la marge progresse, si le format ou le lieu change",async()=>{
      const better=push(16);better.ex[0].sets[1].rir=3;
      const p=await open({rel:demo,data:{sessions:[push(10),push(12),better,pull(11),
        dated(13,"pull","db_row",[set(10,9)],{where:"salle"}),dated(15,"pull","db_row",[set(10,9)],{short:true})]}});
      await month(p);
      assert.equal(await p.locator(".month .trend").count(),0);
    });
    await test("Mois • séries normales complètes et comparables, échauffements et dégressives exclus",async()=>{
      const a=push(10),b=push(12,12,10);
      a.ex[0].sets.unshift({...set(5,16),t:"w"});b.ex[0].sets.push({...set(5,10),t:"d"});
      const p=await open({rel:demo,data:{sessions:[a,b,pull(11),dated(13,"pull","db_row",[{}]),pull(15)]}});
      await month(p);
      assert.equal(await p.locator(".month .trend").count(),1);
      assert.match(await p.locator(".wins .trend").textContent(),/\+2 kg.*20 → 20 reps.*10 → 12 kg/);
    });
    await test("Mois • aucune comparaison entre deux passages le même jour ou des charges hétérogènes",async()=>{
      const a=push(10),b=push(10,14,12),c=push(12,15,12);
      b.start+=3600000;b.id="s"+b.start;c.ex[0].sets[0].kg=16;
      const p=await open({data:{sessions:[a,b,c]}});
      await month(p);assert.equal(await p.locator(".month .trend").count(),0);
    });
    await test("Un exo • position, saisie, repos et programme conservés après navigation et recharge",async()=>{
      const p=await open({rel:demo});await act(p,"start");
      const original=(await read(p)).sessions[0].ex.map(e=>[e.id,e.sets.length]);
      await act(p,"workout-view","[data-v=single]");
      assert.equal(await p.locator(".wk article[id^=exc-]").count(),1);
      assert.ok(await p.locator('.guide-buttons [data-i="-1"]').isDisabled());
      await inputSet(p,0,0,12.5,10);
      await act(p,"jump-list");
      assert.equal(await p.locator(".jump-list button").count(),6);
      await click(p,'.jump-list [data-i="3"]');await p.fill("#rp-3-0","13");
      await act(p,"jump-ex",'[data-i="2"]');await p.reload();
      assert.equal(await p.locator(".wk article[id^=exc-]").getAttribute("id"),"exc-2");
      assert.equal(await p.locator("#tTime").innerText(),"2:00");
      await act(p,"workout-view","[data-v=list]");
      assert.equal(await p.locator(".wk article[id^=exc-]").count(),6);
      assert.equal(await p.inputValue("#rp-3-0"),"13");
      const journal=await read(p);
      assert.equal(journal.sessions[0].ex[0].sets[0].ok,true);
      assert.deepEqual(journal.sessions[0].ex.map(e=>[e.id,e.sets.length]),original);
      assert.deepEqual(journal.settings.plan,plan);
    });
    await test("Un exo • ajout, retrait et retour au premier exercice à compléter",async()=>{
      const p=await open({rel:demo,data:{settings:{single:true}}});await act(p,"start");
      await act(p,"jump-list");await act(p,"addex");await act(p,"pick",'[data-id="db_row"]');
      assert.equal(await p.locator("#exc-6").count(),1);
      await act(p,"exmenu");await act(p,"swap");await act(p,"pick-remove");
      assert.equal(await p.locator("#exc-5").count(),1);
      await click(p,".guide-next");
      assert.equal(await p.locator("#exc-0").count(),1);
      assert.equal((await read(p)).sessions[0].ex.length,6);
    });
    function currentExercise(sets,opts={}) {
      return entry(today,"db_bench",sets,{done:false,end:null,...opts});
    }
    async function details(p) {
      await act(p,"time-left");
      const result=await p.locator(".sheet .plist b").allTextContents();
      await act(p,"close");return result;
    }
    await test("Durée • deux séries, extension, repos passé, aucune pause finale et fin unique",async()=>{
      const p=await open({data:{settings:{single:true,rir:false},sessions:[currentExercise([{},{}])]}});
      assert.deepEqual(await details(p),["1:20","2:00","0:00"]);
      assert.match(await p.locator("#time-left").textContent(),/4 min.*12:04/);
      await inputSet(p,0,0,10,9);assert.deepEqual(await details(p),["0:40","0:00","2:00"]);
      await act(p,"t-plus");assert.deepEqual(await details(p),["0:40","0:00","2:15"]);
      await act(p,"t-skip");assert.deepEqual(await details(p),["0:40","0:00","0:00"]);
      await inputSet(p,0,1,10,10);
      assert.equal(await p.locator("#time-left").textContent(),"Séries terminées");
      assert.equal(await p.locator("[data-act=finish]:visible").count(),1);
      assert.equal(await p.locator("#tTime").count(),0);
      await click(p,".guide-next");assert.equal((await read(p)).sessions[0].done,true);
    });
    await test("Durée • mise à jour des séries ajoutées, retirées et d’échauffement",async()=>{
      const p=await open({data:{sessions:[currentExercise([{},{}])]}});
      await act(p,"addset");assert.deepEqual(await details(p),["2:00","4:00","0:00"]);
      await act(p,"delset");await act(p,"stype");
      assert.deepEqual(await details(p),["1:10","1:00","0:00"]);
      await inputSet(p,0,0,5,9);assert.deepEqual(await details(p),["0:40","0:00","1:00"]);
    });
    await test("Durée • prévision de départ, Pull unilatéral et format court",async()=>{
      const p=await open({rel:demo,day:"2026-12-18"});
      const initial=await p.locator(".today .preview-time").textContent();
      await act(p,"set-format",'[data-v="court"]');
      const shortTime=await p.locator(".today .preview-time").textContent();
      assert.notEqual(shortTime,initial);await act(p,"start");
      assert.ok((await p.locator("#time-left").textContent()).includes(shortTime));
      await act(p,"time-left");
      assert.match(await p.locator(".sheet .plist").textContent(),/12 séries/);
      assert.match(await p.locator(".sheet .small").first().innerText(),/Estimation de départ/);
    });
    await test("Durée • rythme médian de séances complètes du même lieu, type et format",async()=>{
      const prev=(day,sec,opts={})=>{const s=dated(day,"push","db_bench",[set(),set(),set(),set()],opts);s.end=s.start+sec*1000;return s;};
      const p=await open({data:{sessions:[currentExercise([{},{}]),prev(10,520),prev(11,680),prev(12,36000),
        prev(13,440,{where:"salle"}),prev(14,480,{short:true}),prev(15,480,{type:"pull"})]}});
      await act(p,"time-left");
      assert.match(await p.locator(".sheet").innerText(),/Rythme médian de 2 séances/);
      assert.deepEqual(await p.locator(".sheet .plist b").allTextContents(),["2:00","2:00","0:00"]);
    });
    const phone=p=>p.evaluate(()=>JSON.parse(window.GrotteAndroid.restInfo()));
    async function reply(p,key,patch) {
      return p.evaluate(({key,patch})=>{
        const info=JSON.parse(window.GrotteAndroid.restInfo());
        info[key]={...info[key],...patch};sessionStorage.setItem("mock.phone",JSON.stringify(info));
        window.__restResume();
      },{key,patch});
    }
    const relayPage=()=>open({rel:"apk/assets/index.html",android:"relay"});
    await test("Durée • décompte en direct dans le détail et heure cible stable pendant le repos",async()=>{
      const p=await open({data:{sessions:[currentExercise([{},{}])]}});
      await inputSet(p,0,0,10,9);await act(p,"time-left");
      assert.equal(await p.locator("#eta-pause").textContent(),"2:00");
      const end=(await p.locator(".eta-total").textContent()).split("vers ")[1];
      await p.clock.setFixedTime(new Date(today+"T11:00:55Z"));
      await p.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));
      assert.equal(await p.locator("#eta-pause").textContent(),"1:05");
      assert.equal((await p.locator(".eta-total").textContent()).split("vers ")[1],end);
    });
    await test("Galaxy Watch • raccourcir sous zéro annule l’ancienne échéance",async()=>{
      const p=await relayPage();await act(p,"start");await inputSet(p,0,0,10,9);
      const {at}=(await phone(p)).live;
      await p.clock.setFixedTime(new Date(at-5000));await act(p,"t-minus");
      assert.deepEqual((await phone(p)).live,{});
      assert.equal(await p.locator("#timer.go").count(),1);
    });
    await test("Galaxy Watch • mise à jour de la prochaine charge et du prochain exercice sans déplacer l’alarme",async()=>{
      const p=await open({rel:"apk/assets/index.html",android:"relay",data:{sessions:[currentExercise([],
        {ex:[{id:"db_bench",sets:[{},{}]},{id:"db_incline",sets:[{}]}]})]}});
      await inputSet(p,0,0,10,10);
      const before=(await phone(p)).live;
      await p.fill("#kg-0-1","12,5");
      await p.waitForFunction(()=>JSON.parse(window.GrotteAndroid.restInfo()).live.next.includes("12,5 kg"));
      const edited=(await phone(p)).live;
      assert.equal(before.token,edited.token);assert.equal(before.at,edited.at);
      await inputSet(p,0,1,12.5,10);
      assert.match((await phone(p)).live.next,/Incliné.*Série 1\/1/);
    });
    await test("Galaxy Watch • les pompes sans cible numérique ne demandent jamais zéro répétition",async()=>{
      const p=await open({rel:"apk/assets/index.html",android:"relay",data:{sessions:[currentExercise([],
        {ex:[{id:"ext_nuque",sets:[{}]},{id:"pushup",sets:[{},{}]}]})]}});
      await inputSet(p,0,0,10,10);
      assert.match((await phone(p)).live.next,/Pompes.*Série 1\/2/);
      assert.doesNotMatch((await phone(p)).live.next,/\b0 reps|\b0 kg/);
    });
    await test("Galaxy Watch • aperçu web isolé du vrai repos",async()=>{
      const p=await open({rel:demo});await act(p,"start");await inputSet(p,0,0,12.5,9);
      const before=await p.evaluate(k=>localStorage.getItem(k+".repos"),p.key);
      await tab(p,"regles");await act(p,"watch-open");
      assert.equal(await p.locator("[data-act=rest-test]").count(),0);
      assert.match(await p.locator(".watch-card").textContent(),/Série 2\/4.*12,5 kg/);
      await act(p,"watch-sim");assert.match(await p.locator("#watch-status").textContent(),/0:30/);
      await act(p,"watch-sim");assert.equal(await p.locator("#watch-status").textContent(),"Repos fini");
      assert.equal(await p.evaluate(k=>localStorage.getItem(k+".repos"),p.key),before);
    });
    await test("Galaxy Watch • test indépendant, envoi, accusé et annulation sans toucher à la série",async()=>{
      const p=await relayPage();await act(p,"start");await inputSet(p,0,0,12.5,9);
      const live=(await phone(p)).live;
      assert.match(live.next,/Couché.*Série 2\/4.*8-12 reps.*12,5 kg/);
      await tab(p,"regles");await act(p,"watch-open");await act(p,"rest-test");
      assert.equal((await phone(p)).test.at,Date.parse(today+"T11:00:15Z"));
      await act(p,"watch-cancel");assert.deepEqual((await phone(p)).test,{});
      await act(p,"rest-test");
      await reply(p,"test",{status:"posted",posted:Date.parse(today+"T11:00:00Z")});
      assert.match(await p.locator("#watch-status").textContent(),/envoyé au téléphone/);
      await reply(p,"test",{status:"ack",ack:Date.parse(today+"T11:00:00Z")});
      assert.match(await p.locator("#watch-status").textContent(),/confirmé.*inconnu/);
      assert.deepEqual((await phone(p)).live,live);
      await act(p,"open-gw");assert.equal(await p.evaluate(()=>logBridge.pkg),"com.samsung.android.app.watchmanager");
    });
    await test("Galaxy Watch • diagnostic de permissions et horaire sans fausse connexion",async()=>{
      const p=await relayPage();
      await p.evaluate(()=>window.mockDiag={perm:false,dnd:true,exact:false});
      await tab(p,"regles");await act(p,"watch-open");
      assert.match(await p.locator("#watch-diag").textContent(),/bloquées.*Ne pas déranger.*retarder/);
      await act(p,"notif-open");assert.equal(await p.evaluate(()=>window.logBridge.settings),true);
      await p.evaluate(()=>{window.mockDiag={perm:true,on:true,ch:0};window.__restResume()});
      assert.match(await p.locator("#watch-diag").textContent(),/désactivé/);
    });
    await test("Galaxy Watch • +30 s reçu après expiration, décompte et annulation explicite",async()=>{
      const p=await relayPage();await act(p,"start");await inputSet(p,0,0,10,10);
      const live=(await phone(p)).live;
      await p.clock.setFixedTime(new Date(live.at+1000));await p.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));
      assert.equal(await p.locator("#timer.go").count(),1);
      await p.clock.setFixedTime(new Date(live.at+9000));await p.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));
      assert.equal(await p.locator("#timer:visible").count(),0);
      await reply(p,"live",{extended:true,status:"scheduled",at:live.at+35000});
      assert.equal(await p.locator("#tTime").textContent(),"0:26");
      assert.equal(await p.locator(".rir").count(),0);
      await act(p,"t-skip");assert.deepEqual((await phone(p)).live,{});
      await reply(p,"live",{...live,extended:true,at:live.at+39000});
      assert.equal(await p.locator("#tTime").count(),0);
      assert.equal((await read(p)).sessions[0].ex[0].sets.filter(x=>x.ok).length,1);
    });
    await test("Galaxy Watch • prolongation reçue hors de l’app puis réouverture et rejet des anciens jetons",async()=>{
      const p=await relayPage();await act(p,"start");await inputSet(p,0,0,10,10);
      const live=(await phone(p)).live;
      await p.clock.setFixedTime(new Date(live.at+14000));
      await p.evaluate(at=>sessionStorage.setItem("mock.phone",JSON.stringify({live:{...JSON.parse(window.GrotteAndroid.restInfo()).live,extended:true,at}})),live.at+38000);
      await p.reload();assert.equal(await p.locator("#tTime").textContent(),"0:24");
      await inputSet(p,0,1,10,10);
      const next=(await phone(p)).live;
      assert.notEqual(next.token,live.token);
      await p.clock.setFixedTime(new Date(next.at+2000));
      await reply(p,"live",{...live,extended:true,at:next.at+25000});
      const saved=await p.evaluate(key=>JSON.parse(localStorage.getItem(key+".repos")),p.key);
      assert.ok(!saved||saved.token===next.token&&saved.end===next.at);
    });
    await test("Galaxy Watch • désactiver les alertes et passer le repos ne supprime pas le test",async()=>{
      const p=await relayPage();await act(p,"start");await inputSet(p,0,0,10,10);
      await tab(p,"regles");await act(p,"watch-open");await act(p,"rest-test");await act(p,"close");
      const before=(await phone(p)).test;
      await act(p,"set-restnotif",'[data-v="0"]');
      assert.deepEqual((await phone(p)).live,{});
      await tab(p,"seance");await act(p,"t-skip");
      assert.deepEqual((await phone(p)).test,before);
    });
    for(const width of [320,390,768]){
      await test("Nouveautés • "+width+" px, navigation, bilan, temps, montre sans débordement",async()=>{
        const p=await open({rel:demo,width,height:width===320?640:844});
        const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&
          [...document.querySelectorAll(".month,.month-grid,.trend,.progress-info,.guide-buttons,.sheet,.watch-card,.jump-list,.single")].every(e=>e.scrollWidth<=e.clientWidth+1)));
        await click(p,".example-link");await act(p,"ptab","[data-v=mois]");await fits();
        await act(p,"month-day");await fits();await act(p,"close");await tab(p,"seance");
        await act(p,"start");await act(p,"workout-view","[data-v=single]");await fits();
        await act(p,"time-left");await fits();await act(p,"close");
        await act(p,"jump-list");await fits();await act(p,"close");
        await tab(p,"regles");await act(p,"watch-open");await fits();
      });
    }
    for(const width of [320,390,768]) {
      await test("Largeur "+width+" px • onglets, modales et séance",async()=>{
        const p=await open({rel:demo,width,height:width===320?640:844});
        const fits=async label=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
          [...document.querySelectorAll(".sheet")].every(el=>el.scrollWidth<=el.clientWidth+1)),label);
        await fits("accueil");
        assert.ok(await p.evaluate(()=>document.querySelector(".cta").getBoundingClientRect().bottom<=document.querySelector(".tabs").getBoundingClientRect().top));
        await act(p,"plan-edit");await fits("planning");await act(p,"close");
        for(const v of ["bouffe","regles","exos","progres","seance"]) {await tab(p,v);await fits(v)}
        await act(p,"start");await fits("séance");
      });
    }
    await test("PWA • hors ligne, conservation d’un autre cache, échec réseau",pwa);
  } finally {await browser.close()}
  console.log(passed+" scénarios réussis, "+failed+" en échec");
  if(failed) process.exitCode=1;
}
async function pwa(){
  const dir=path.join(root,"web"),types={".js":"application/javascript",".css":"text/css",".html":"text/html",".ttf":"font/ttf",".png":"image/png",".webmanifest":"application/manifest+json"};
  let outage=false;
  const server=http.createServer((request,response)=>{
    const target=path.resolve(dir, "."+new URL(request.url,"http://localhost").pathname);
    const f=target===dir?path.join(dir,"index.html"):target;
    if(outage || !f.startsWith(dir+path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) {response.writeHead(503);response.end("indisponible");return}
    response.writeHead(200,{"Content-Type":types[path.extname(f)]||"application/octet-stream"});
    response.end(fs.readFileSync(f));
  });
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  try{
    const origin="http://127.0.0.1:"+server.address().port+"/";
    const p=await browser.newPage();p.setDefaultTimeout(7500);
    await p.context().route("**/*",route=>route.request().url().startsWith(origin)?route.continue():route.abort());
    await p.goto(origin+"manifest.webmanifest");
    await p.evaluate(async()=>{await caches.open("autre-appli");await caches.open("la-grotte-2.14")});
    await p.goto(origin);
    await p.waitForFunction(()=>navigator.serviceWorker.controller);
    assert.ok((await p.evaluate(()=>caches.keys())).includes("autre-appli"));
    assert.ok(!(await p.evaluate(()=>caches.keys())).includes("la-grotte-2.14"));
    outage=true;
    await p.reload();await p.waitForSelector("#main h1");
    await p.context().setOffline(true);await p.reload();await p.waitForSelector("#main h1");
    await tab(p,"regles");await act(p,"plan-edit");
    assert.equal(await p.locator(".pe-row").count(),7);
  } finally {server.closeAllConnections();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
