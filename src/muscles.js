  /* ---- zoom sur le muscle (v2.10, demande de Killian du 24/11/2026 ; schémas refaits en 2.11 ; « encore plus détaillé » en 2.12) ----
     Dans la fiche d'un exo : un corps dessiné devant / derrière (bras écartés, fibres, tendons, repères osseux), les muscles en couleur selon leur rôle
     (travaille fort, aide, tient la position), le zoom sur la même image avec le nom écrit à côté de chaque partie, puis le détail :
     pourquoi ce geste, le moment clé, comment le sentir, l'erreur classique, la comparaison avec l'exo voisin, et une fiche par muscle
     (attaches, boulot, ce que ça donne). Schémas simplifiés, pas un atlas d'anatomie. */
  /* Corps dessiné (devant / derrière), coordonnées 0-200 × 0-400, côté gauche de l'écran ; sym = recopié en miroir.
     t : "t" tendon, "b" os ; line : simple trait ; over : dessiné par-dessus les muscles. Fichier produit par scratch/gen_body.py. */
  var BODY = {
    sil: [
      { d: "M100,8 Q117,8 117,30 Q117,50 100,52 Q83,50 83,30 Q83,8 100,8 Z" },
      { d: "M90,46 L90,62 Q100,66 110,62 L110,46 Z" },
      { d: "M66,66 Q84,62 90,60 L110,60 Q116,62 134,66 Q150,70 156,80 Q161,92 157,106 L152,124 Q146,150 141,176 Q139,192 143,206 Q138,216 126,220 L100,224 L74,220 Q62,216 57,206 Q61,192 59,176 Q54,150 48,124 L43,106 Q39,92 44,80 Q50,70 66,66 Z" },
      { d: "M42.7,90.8 Q31.7,107.2 27.2,126.7 Q22.8,146.2 22,162.3 L40.3,167.6 Q45.4,150.2 49.9,130.7 Q54,113.1 54.1,101 Z", sym: true },
      { d: "M22.3,160.4 Q12.2,182.9 9.1,206.8 Q7.6,220.7 8.8,231.1 L19.7,233 Q26,219.9 30.8,204.5 Q37.2,185.3 40.3,167.6 Z", sym: true },
      { d: "M9.2,229.1 Q2.5,244.2 2.3,256.3 Q4.9,264.9 11.2,264 Q17.8,255 19.9,243.2 L20,231 Z", sym: true },
      { d: "M58,204 Q53,240 59,276 Q63,296 67,308 L94,308 Q96,290 97,270 Q99,246 100,224 L74,220 Z", sym: true },
      { d: "M67,306 Q61,326 63,348 Q65,368 70,386 L85,386 Q87,366 91,346 Q95,324 93,306 Z", sym: true },
      { d: "M70,384 Q65,392 67,397 L93,397 Q95,392 87,388 L85,384 Z", sym: true }
    ],
    front: {
      ctx: [
        { d: "M92,48 Q94,56 98,64 L100,64 L100,52 Z", sym: true },
        { d: "M70,318 Q67,342 72,368 L79,368 Q79,342 81,318 Z", sym: true },
        { d: "M84,320 Q91,332 90,348 Q89,360 86,366 Q84,344 83,330 Z", sym: true },
        { d: "M74,312 Q74,304 80,304 Q86,304 86,312 Q86,320 80,320 Q74,320 74,312 Z", sym: true, t: "b" },
        { d: "M98.8,72 L101.2,72 L101.2,138 L100,142 L98.8,138 Z", t: "b" }
      ],
      parts: [
        { k: "trap_h", d: "M91,50 Q86,58 70,65 Q82,65 91,62 Z", c: [82, 61.5], f: 143 },
        { k: "d_ant", d: "M68,68 Q58,66 52,72 L48.6,91.9 Q48.1,106 41.1,117 Q51.7,108.7 57.8,97.6 Q62.1,82.9 68,74 Z", c: [57.4, 89.0], f: 115 },
        { k: "d_lat", d: "M52,72 Q42,74 37.8,84.6 Q33.4,97.3 35.6,107.9 L41.1,117 Q48.1,106 48.6,91.9 Z", c: [42.4, 92.8], f: 98 },
        { k: "cla", d: "M98,72 L70,70 Q64,72 62,78 L58,92 L64,96 Q82,92 98,94 Z", c: [80, 83], f: 153 },
        { k: "ste", d: "M98,94 Q82,92 64,96 L58,98 Q56,110 62,120 Q74,130 90,132 L98,132 Z", c: [80, 112], f: 22 },
        { k: "cos", d: "M98,132 L90,132 Q74,130 62,120 Q66,132 76,138 Q88,142 98,141 Z", c: [86, 137], f: 51 },
        { k: "obl", d: "M64,132 Q76,142 90,146 L90,206 Q76,202 61,193 Q60,184 59.5,176 Q58,166 61,160 Q63,146 64,132 Z", c: [75, 178], f: 62 },
        { k: "dorsal", d: "M50,129 Q51.5,140 54,151 Q56,160 58,169 L61,161 Q58,148 57,138 Q56.5,132 55,126 L52,126 Z", c: [56.5, 153], f: 75 },
        { k: "serr", d: "M57,126 L66,130 L64,135 L57,132 Z M58,135 L67,139 L65,144 L58,141 Z M59,144 L68,148 L66,153 L59.5,150 Z", c: [62, 139], f: 22 },
        { k: "abs", d: "M90,146 L99,146 L99,210 L94,210 Q89,180 90,146 Z", c: [94.5, 180], f: 90 },
        { k: "brac", d: "M27.5,136.9 Q22.4,154.3 23.1,167.6 L39.8,170.5 Q44,158.1 46.2,140.2 Q39.4,161.3 31.5,166 Q26.6,159.1 27.5,136.9 Z", c: [38.8, 159.2], f: 102 },
        { k: "bi_long", d: "M42.2,111.1 Q33.6,119.7 28.8,135.1 Q26,150.9 29.7,164.7 L31.6,165 L41.2,110.9 Z", c: [31.8, 135.6], f: 102 },
        { k: "bi_short", d: "M42.2,111.1 L41.2,110.9 L31.6,165 L33.6,165.4 Q41.8,153.6 45.5,138 Q48.3,122.3 42.2,111.1 Z", c: [42.3, 133.4], f: 102 },
        { k: "avb", d: "M26.2,167.1 Q20.7,192.6 13.5,221.8 L20,231 Q27.4,212 32.5,194.6 Q37.3,179.2 39,169.4 Z", c: [26.6, 199.7], f: 105 },
        { k: "brad", d: "M22.3,160.4 Q13.3,177 10.5,198.9 Q10.7,209.1 12.2,217.5 Q18.4,194.2 25.8,175.2 Q28.2,167.5 25.3,160.9 Z", c: [16.8, 185.8], f: 103 },
        { k: "add", d: "M88,222 Q96,222 99,226 Q98,250 92,268 Q86,252 86,236 Z", c: [93, 238], f: 103 },
        { k: "vl", d: "M59,210 Q53,240 58,272 Q62,292 69,301 L71,270 Q69,236 66,214 Z", c: [62, 252], f: 88 },
        { k: "df", d: "M67,216 Q77,212 86,218 Q88,250 82,284 Q78,296 74,296 Q70,276 70,248 Q68,230 67,216 Z", c: [78, 250], f: 90 },
        { k: "vm", d: "M84,268 Q94,276 94,290 Q92,302 82,304 Q76,300 77,290 Q79,278 84,268 Z", c: [86, 290], f: 105 }
      ],
      over: [
        { d: "M98,69 Q84,65 66,67", sym: true, t: "b", line: true },
        { d: "M90,158 L99,158 M90,172 L99,172 M91,188 L99,188", sym: true, line: true },
        { d: "M100,143 L100,214", line: true },
        { d: "M30.8,161.8 L33.5,162.3 L29.8,180 L28.3,179.7 Z", sym: true, t: "t" },
        { d: "M76,298 L83,297 L84,305 L77,305 Z", sym: true, t: "t" },
        { d: "M77,319 L83,319 L82,329 L78,329 Z", sym: true, t: "t" }
      ]
    },
    back: {
      ctx: [
        { d: "M96,226 Q99,236 98,244 Q90,250 82,248 Q90,240 96,226 Z", sym: true },
        { d: "M57,166 Q59.5,178 60,190 Q59,198 58,205 Q64,197 70,192 Q62,182 57,166 Z", sym: true }
      ],
      parts: [
        { k: "trap_h", d: "M100,48 L90,50 Q86,60 72,66 Q62,70 58,72 Q76,76 100,80 Z", c: [84, 66], f: 150 },
        { k: "trap_m", d: "M100,80 Q76,76 58,72 Q60,82 68,92 Q80,104 100,116 Z", c: [84, 92], f: 16 },
        { k: "trap_b", d: "M100,116 Q84,104 74,96 Q82,122 100,150 Z", c: [92, 122], f: 60 },
        { k: "d_post", d: "M58,72 Q48,74 45.2,81.6 L43.3,99.1 Q43.5,109.3 41.1,117 Q50.1,106.4 55.8,97.2 Q61.9,85.2 64.2,76.3 Z", c: [53.0, 90.5], f: 117 },
        { k: "d_lat", d: "M45.2,81.6 Q37.6,86.3 35.4,97.7 Q35.6,107.9 40.2,116.8 L41.1,117 Q43.9,107.3 43.6,97.1 Z", c: [39.3, 98.4], f: 98 },
        { k: "coiffe", d: "M68,92 Q62,100 64,112 Q74,114 86,108 Q78,98 68,92 Z", c: [73, 104], f: 18 },
        { k: "grond", d: "M64,112 Q58,110 54,108 Q52,116 56,122 Q66,124 78,122 Q72,118 64,112 Z", c: [64, 117], f: 31 },
        { k: "dorsal", d: "M52,117 Q49,125 50.5,134 Q52.5,148 56,162 Q60,178 68,190 Q80,202 100,206 L100,150 Q88,130 78,122 Q66,124 56,122 Z", c: [72, 160], f: 61 },
        { k: "lomb", d: "M100,164 L92,166 Q88,186 90,206 L100,208 Z", c: [95, 188], f: 90 },
        { k: "tri_med", d: "M28.5,131 Q23.7,152.5 25.7,164 L39.5,166.4 Q44.4,156.1 47.2,134.3 Q39.2,145.1 35.3,144.4 Q30.5,142.5 28.5,131 Z", c: [27.3, 155.1], f: 102 },
        { k: "tri_lat", d: "M42.2,111.1 L41.2,110.9 Q34.2,115.7 30.2,127.2 Q28.5,137.1 31.2,144.7 L35.3,144.4 L41.2,110.9 Z", c: [33.5, 125.8], f: 102 },
        { k: "tri_long", d: "M42.2,111.1 L41.2,110.9 L34.3,150.3 Q37.2,156.9 41.3,150.5 Q46.5,138.2 48,124.3 Q47.7,114.1 42.2,111.1 Z", c: [42.6, 131.4], f: 102 },
        { k: "avb", d: "M26.2,167.1 Q20.7,192.6 13.5,221.8 L20,231 Q27.4,212 32.5,194.6 Q37.3,179.2 39,169.4 Z", c: [26.6, 199.7], f: 105 },
        { k: "moy", d: "M100,188 Q80,186 66,192 Q58,198 58,208 Q72,202 86,202 Q94,202 100,204 Z", c: [76, 196], f: 138 },
        { k: "gf", d: "M100,204 Q90,200 76,202 Q62,206 58,218 Q58,236 68,244 Q84,252 100,248 Z", c: [80, 226], f: 148 },
        { k: "bf", d: "M61,240 Q57,268 63,294 Q65,302 70,305 L78,305 Q76,276 79,250 Q70,248 61,240 Z", c: [69, 272], f: 92 },
        { k: "st", d: "M79,250 Q90,252 98,246 Q98,270 92,296 L86,305 L78,305 Q76,276 79,250 Z", c: [88, 272], f: 92 },
        { k: "gl", d: "M68,310 Q62,322 65,340 Q70,352 78,352 L78,310 Z", c: [70, 330], f: 90 },
        { k: "gm", d: "M78,310 L78,358 Q88,356 92,342 Q96,322 90,308 Z", c: [86, 332], f: 90 },
        { k: "sol", d: "M65,336 Q64,356 70,370 Q78,376 86,370 Q92,356 92,338 Q88,358 78,360 Q70,356 65,336 Z", c: [84, 366], f: 90 }
      ],
      over: [
        { d: "M100,52 L100,214", line: true },
        { d: "M33,148 L36.2,148.6 L33.7,167.4 L28.9,166.6 Z", sym: true, t: "t" },
        { d: "M28.2,169.5 Q28.7,167 31.2,167.4 Q33.8,167.9 33.3,170.4 Q32.9,173 30.3,172.5 Q27.8,172.1 28.2,169.5 Z", sym: true, t: "b" },
        { d: "M77,366 L83,366 L81.6,388 L78.4,388 Z", sym: true, t: "t" }
      ]
    }
  };

  /* Les parties de muscle : n = nom court (écrit sur le zoom), f = nom complet, a = attaches, j = son boulot, v = ce que ça donne. Anatomie courante. */
  var PART = {
    cla: { n: "Haut des pecs", f: "Faisceau claviculaire du grand pectoral", a: "De la clavicule à l'os du bras (humérus).", j: "Lever le bras vers l'avant et le haut, et le ramener vers le milieu.", v: "Des pecs pleins jusqu'en haut, sous la clavicule." },
    ste: { n: "Milieu des pecs", f: "Faisceau sternal du grand pectoral", a: "Du sternum et des côtes à l'os du bras.", j: "Ramener le bras devant toi (comme pour serrer quelqu'un) et pousser droit devant.", v: "Le gros du volume des pecs." },
    cos: { n: "Bas des pecs", f: "Faisceau abdominal du grand pectoral", a: "Du haut de la gaine des abdos à l'os du bras.", j: "Ramener le bras vers l'avant et vers le bas.", v: "Le contour du bas du pec." },
    d_ant: { n: "Avant d'épaule", f: "Avant de l'épaule (deltoïde antérieur)", a: "Du bout de la clavicule au milieu de l'os du bras, côté extérieur.", j: "Lever le bras vers l'avant. Il aide dans tous les développés.", v: "L'épaule pleine, vue de face." },
    d_lat: { n: "Côté d'épaule", f: "Côté de l'épaule (deltoïde moyen)", a: "De la pointe de l'épaule (acromion) au milieu de l'os du bras.", j: "Lever le bras sur le côté.", v: "La largeur des épaules." },
    d_post: { n: "Arrière d'épaule", f: "Arrière de l'épaule (deltoïde postérieur)", a: "De l'arête de l'omoplate au milieu de l'os du bras.", j: "Tirer le bras vers l'arrière et l'ouvrir sur le côté.", v: "L'épaule ronde, vue de côté et de dos." },
    trap_h: { n: "Haut du trapèze", f: "Haut du trapèze (entre le cou et l'épaule)", a: "De la nuque au bout de la clavicule.", j: "Hausser l'épaule, et faire tourner l'omoplate quand le bras monte.", v: "La pente entre le cou et l'épaule." },
    trap_m: { n: "Milieu du dos", f: "Milieu du dos (trapèze moyen, et rhomboïdes dessous)", a: "De la colonne, en haut du dos, à l'omoplate.", j: "Serrer les omoplates l'une vers l'autre.", v: "L'épaisseur du haut du dos." },
    trap_b: { n: "Bas du trapèze", f: "Bas du trapèze", a: "De la colonne, au milieu du dos, à l'omoplate.", j: "Tirer l'omoplate vers le bas, et la faire tourner quand le bras monte.", v: "La pointe du trapèze, au milieu du dos." },
    coiffe: { n: "Coiffe", f: "Infra-épineux, un des muscles de la coiffe des rotateurs", a: "De l'omoplate à la tête de l'os du bras.", j: "Tourner le bras vers l'extérieur, et tenir l'épaule dans son articulation.", v: "Sur l'omoplate. Peu visible, mais il protège l'épaule." },
    grond: { n: "Grand rond", f: "Grand rond (sous l'omoplate, il aide le grand dorsal)", a: "De la pointe basse de l'omoplate à l'os du bras, à l'avant.", j: "Comme le grand dorsal : ramener le bras vers le corps et vers l'arrière.", v: "La bosse sous l'aisselle, vue de dos." },
    dorsal: { n: "Grand dorsal", f: "Grand dorsal (les « ailes » du dos)", a: "Du bas de la colonne et du bassin à l'os du bras, à l'avant, sous l'aisselle.", j: "Tirer le bras vers le bas et vers l'arrière, coude vers la hanche.", v: "Le dos en V." },
    lomb: { n: "Lombaires", f: "Lombaires (érecteurs du rachis, en bas du dos)", a: "Du bassin aux côtes et aux vertèbres, le long de la colonne.", j: "Redresser le buste et garder le dos droit.", v: "Les 2 colonnes de muscle de chaque côté de la colonne." },
    serr: { n: "Dentelé", f: "Dentelé antérieur (sur les côtes, sous l'aisselle)", a: "Des côtes au bord de l'omoplate, par-dessous.", j: "Plaquer l'omoplate contre les côtes, et l'avancer quand tu pousses.", v: "Les « doigts » sur les côtes, sous l'aisselle." },
    abs: { n: "Abdos", f: "Abdos (grand droit de l'abdomen)", a: "Des côtes et du sternum au pubis.", j: "Enrouler le buste, et gainer le tronc pour que le dos ne bouge pas.", v: "Les tablettes." },
    obl: { n: "Obliques", f: "Obliques de l'abdomen", a: "Des côtes au bassin, sur les côtés du ventre.", j: "Tourner et pencher le buste, gainer le tronc.", v: "Les côtés de la taille." },
    bi_long: { n: "Biceps, chef long", f: "Biceps, chef long (côté extérieur du bras)", a: "De l'omoplate, au-dessus de l'épaule, au radius (os de l'avant-bras, côté pouce).", j: "Plier le coude et tourner la paume vers le haut.", v: "Le côté extérieur du biceps. On lui attribue le « pic »." },
    bi_short: { n: "Biceps, chef court", f: "Biceps, chef court (côté intérieur du bras)", a: "D'une pointe à l'avant de l'omoplate au radius.", j: "Plier le coude et tourner la paume vers le haut.", v: "Le côté intérieur du biceps : l'épaisseur vue de face." },
    brac: { n: "Brachial", f: "Brachial (caché sous le biceps, il dépasse sur les côtés)", a: "De la moitié basse de l'os du bras au cubitus (os de l'avant-bras, côté petit doigt).", j: "Plier le coude, et rien d'autre : la prise ne change rien pour lui.", v: "De l'épaisseur au bras, vu de côté." },
    brad: { n: "Brachio-radial", f: "Brachio-radial (dessus de l'avant-bras)", a: "Du bas de l'os du bras, côté extérieur, au bout du radius, près du poignet.", j: "Plier le coude, surtout pouce en haut.", v: "Le relief du dessus de l'avant-bras, près du coude." },
    avb: { n: "Avant-bras", f: "Avant-bras (muscles de la prise et du poignet)", a: "Du coude à la main et aux doigts.", j: "Serrer la main (la prise) et tenir le poignet.", v: "Des avant-bras épais." },
    tri_long: { n: "Triceps, chef long", f: "Triceps, chef long (intérieur du bras, le plus gros)", a: "De l'omoplate, sous l'épaule, à la pointe du coude.", j: "Tendre le coude, et tirer le bras vers l'arrière : c'est le seul des 3 qui passe par l'épaule.", v: "La plus grosse part du triceps, à l'arrière et à l'intérieur du bras." },
    tri_lat: { n: "Triceps, chef latéral", f: "Triceps, chef latéral (extérieur du bras)", a: "Du haut de l'os du bras, à l'arrière, à la pointe du coude.", j: "Tendre le coude.", v: "Le « fer à cheval » visible sur le côté du bras." },
    tri_med: { n: "Triceps, chef médial", f: "Triceps, chef médial (profond, près du coude)", a: "Du bas de l'os du bras, à l'arrière, à la pointe du coude.", j: "Tendre le coude.", v: "Peu visible : il épaissit le bras juste au-dessus du coude." },
    vl: { n: "Vaste latéral", f: "Vaste latéral du quadriceps (extérieur de la cuisse)", a: "Du haut du fémur à la rotule, puis au tibia.", j: "Tendre le genou.", v: "Le galbe extérieur de la cuisse." },
    df: { n: "Droit fémoral", f: "Droit fémoral du quadriceps (milieu de la cuisse)", a: "Du bassin à la rotule, puis au tibia. Dessous se cache le vaste intermédiaire, 4e chef du quadriceps.", j: "Tendre le genou et lever la cuisse : c'est le seul du quadriceps qui passe par la hanche.", v: "Le milieu de la cuisse." },
    vm: { n: "Vaste médial", f: "Vaste médial du quadriceps (intérieur, au-dessus du genou)", a: "Du fémur à la rotule, puis au tibia.", j: "Tendre le genou.", v: "La « goutte » au-dessus du genou." },
    add: { n: "Adducteurs", f: "Adducteurs (intérieur de la cuisse)", a: "Du bassin (pubis) au fémur.", j: "Serrer les cuisses. Le plus gros aide aussi à tendre la hanche, en bas du squat.", v: "L'intérieur de la cuisse." },
    moy: { n: "Moyen fessier", f: "Moyen fessier (haut et côté de la fesse)", a: "Du haut du bassin au haut du fémur, sur le côté.", j: "Écarter la jambe, et tenir le bassin droit quand tu es sur une jambe.", v: "Le haut de la fesse, sur le côté." },
    gf: { n: "Grand fessier", f: "Grand fessier", a: "De l'arrière du bassin au fémur.", j: "Tendre la hanche : pousser le bassin vers l'avant, se relever.", v: "Le volume de la fesse." },
    bf: { n: "Ischio extérieur", f: "Ischio-jambier extérieur (biceps fémoral)", a: "De l'ischion (l'os sur lequel tu t'assois) au péroné, à l'extérieur du genou.", j: "Tendre la hanche et plier le genou.", v: "L'arrière de la cuisse, côté extérieur." },
    st: { n: "Ischio intérieur", f: "Ischio-jambiers intérieurs (semi-tendineux, semi-membraneux)", a: "De l'ischion au tibia, à l'intérieur du genou.", j: "Tendre la hanche et plier le genou.", v: "L'arrière de la cuisse, côté intérieur." },
    gm: { n: "Mollet, intérieur", f: "Gastrocnémien, chef médial (boule intérieure du mollet, la plus grosse)", a: "Du bas du fémur, au-dessus du genou, au talon par le tendon d'Achille.", j: "Monter sur la pointe du pied. Il passe par le genou : genou plié, il est détendu et travaille moins.", v: "La boule intérieure du mollet." },
    gl: { n: "Mollet, extérieur", f: "Gastrocnémien, chef latéral (boule extérieure du mollet)", a: "Du bas du fémur, au-dessus du genou, au talon par le tendon d'Achille.", j: "Monter sur la pointe du pied. Il passe par le genou : genou plié, il est détendu et travaille moins.", v: "La boule extérieure du mollet." },
    sol: { n: "Soléaire", f: "Soléaire (sous les gastrocnémiens)", a: "Du tibia et du péroné, sous le genou, au talon par le tendon d'Achille.", j: "Monter sur la pointe du pied, genou tendu ou plié.", v: "La largeur du bas du mollet." }
  };

  /* Les zooms : v = vue, crop = cadre [x, y, largeur, hauteur] dans le dessin du corps (bras et jambes pris côté droit de l'écran),
     keys = parties qu'on peut nommer, marks = repères écrits en petit [texte, x, y, alignement], mh = hauteur maxi du zoom. */
  var ZONES = {
    pecs: { v: "front", t: "Pecs, de face", crop: [28, 54, 144, 100], keys: ["cla", "ste", "cos", "d_ant", "d_lat", "serr"], marks: [["clavicule", 119, 63.5, "middle"], ["sternum", 100, 150, "middle"]] },
    epaule: { v: "front", t: "Épaule, de face", crop: [108, 46, 72, 86], keys: ["trap_h", "d_ant", "d_lat", "cla", "serr"] },
    bras: { v: "front", t: "Bras, de face", crop: [138, 98, 58, 136], mh: 340, keys: ["bi_long", "bi_short", "brac", "brad", "avb"], marks: [["coude", 157, 171, "end"]] },
    triceps: { v: "back", t: "Bras, de dos", crop: [138, 98, 58, 136], mh: 340, keys: ["tri_long", "tri_lat", "tri_med"], marks: [["coude", 157, 174, "end"]] },
    dos: { v: "back", t: "Dos", crop: [28, 42, 144, 172], mh: 250, keys: ["trap_h", "trap_m", "trap_b", "d_post", "d_lat", "coiffe", "grond", "dorsal", "lomb", "tri_long"] },
    cuisse: { v: "front", t: "Cuisse, de face", crop: [100, 198, 58, 128], mh: 300, keys: ["vl", "df", "vm", "add"], marks: [["rotule", 128, 314, "start"]] },
    fesses: { v: "back", t: "Fessiers et arrière des cuisses", crop: [50, 160, 100, 150], mh: 260, keys: ["lomb", "moy", "gf", "bf", "st"] },
    mollet: { v: "back", t: "Mollet, de dos", crop: [102, 298, 48, 100], mh: 280, keys: ["gm", "gl", "sol"], marks: [["Achille", 125, 380, "start"]] }
  };

  /* Par exo : z = zooms (1 ou 2), r = rôle de chaque partie (2 travaille fort, 1 aide, 0.5 tient la position),
     t = ce qui travaille, why = la logique du geste, key = le moment clé, feel = pour bien le sentir, err = l'erreur classique,
     hold = ce qui tient la position, vs = différence avec l'exo voisin (vsId = cet exo, pour l'image de comparaison ; vz = zoom de la comparaison),
     n = remarque sur une partie dans cet exo.
     Points tirés d'études : Rodríguez-Ridao 2020 (inclinaison du banc), Maeo 2022 (triceps bras au-dessus de la tête), Kinoshita 2023 (mollets),
     Coratella 2023 (prises du curl), Marchetti 2011 (pull-over). « Le moment clé » : mécanique des leviers (une charge libre pèse le plus quand le segment est à l'horizontale). */
  var CURL_R = { bi_long: 2, bi_short: 2, brac: 1, brad: 1, avb: 0.5, d_ant: 0.5 };
  var CURL_T = "Les 2 chefs du biceps travaillent fort. Le brachial (sous le biceps) et le brachio-radial (avant-bras) aident.";
  var CURL_WHY = "Le biceps a 2 boulots : plier le coude et tourner la main paume vers le haut. Paume en l'air, il fait les deux à la fois : c'est la prise où il travaille le plus (mesuré par Coratella 2023).";
  var CURL_KEY = "À mi-course, avant-bras à l'horizontale : c'est là que la charge pèse le plus. Tout en haut, elle ne pèse presque plus : ne t'y repose pas.";
  var CURL_FEEL = "Coudes collés aux côtes, qui ne bougent pas. Serre le biceps 1 seconde en haut, redescends en 2 à 3 secondes jusqu'au bras presque tendu.";
  var CURL_ERR = "Coudes qui avancent ou buste qui balance : l'avant de l'épaule et le bas du dos font le travail à la place du biceps.";
  var CURL_HOLD = "Les avant-bras tiennent la prise et le poignet ; l'avant de l'épaule empêche le coude de partir.";
  var CURL_VS = "Différence avec le curl marteau : le curl vise le biceps, le marteau le brachial et l'avant-bras. Les deux se complètent.";
  var CURL_N = { brac: "Il plie le coude avec le biceps, sans se voir : il est dessous." };
  var LAT_R = { d_lat: 2, d_ant: 1, trap_h: 1 };
  var LAT_T = "Le côté de l'épaule (deltoïde moyen) travaille fort : c'est lui qui élargit les épaules. L'avant de l'épaule et le haut du trapèze aident.";
  var LAT_WHY = "Lever le bras sur le côté, c'est le vrai boulot du deltoïde moyen : ni les pecs ni le dos ne savent bien le faire.";
  var LAT_N = { trap_h: "S'il brûle plus que l'épaule, tu hausses les épaules." };
  var TRI_R = { tri_long: 2, tri_lat: 2, tri_med: 2, abs: 0.5 };
  var OVH_T = "Les 3 chefs du triceps travaillent fort. Le chef long, le plus gros, est en plus étiré au maximum.";
  var OVH_WHY = "Le chef long part de l'omoplate. Bras au-dessus de la tête, il est étiré : le triceps a grossi nettement plus dans cette position que bras le long du corps (Maeo 2022).";
  var OVH_N = { tri_long: "C'est lui qui profite le plus de la position bras au-dessus de la tête." };
  var PRESS_HOLD = "Le dentelé et la coiffe tiennent l'omoplate et l'épaule en place : avec des haltères, rien ne guide le geste.";
  var ZOOM = {
    db_bench: { z: ["pecs"], r: { ste: 2, cos: 2, cla: 1, d_ant: 1, tri_lat: 1, tri_med: 1, serr: 0.5, coiffe: 0.5 },
      t: "Le milieu et le bas des pecs travaillent fort. Le haut des pecs, l'avant de l'épaule et les triceps aident.",
      why: "Banc à plat, tu pousses droit devant toi : c'est le sens des fibres du milieu des pecs (Rodríguez-Ridao 2020). Les haltères descendent plus bas qu'une barre : plus d'étirement.",
      key: "En bas, haltères à hauteur de poitrine : les pecs sont étirés sous la charge, c'est le moment qui compte le plus. En haut, bras à la verticale, les haltères ne pèsent presque plus sur les pecs.",
      feel: "Omoplates serrées et basses, poitrine sortie. Pense à rapprocher tes bras l'un de l'autre, pas seulement à monter les haltères.",
      err: "Épaules qui roulent vers l'avant en haut du geste : l'avant de l'épaule prend le travail des pecs.",
      hold: PRESS_HOLD,
      vs: "Différence avec le développé incliné : à plat le milieu des pecs, incliné le haut.", vsId: "db_incline" },
    db_incline: { z: ["pecs"], r: { cla: 2, ste: 1, d_ant: 1, tri_lat: 1, tri_med: 1, serr: 0.5, coiffe: 0.5 },
      t: "Le haut des pecs (sous la clavicule) travaille fort. Le milieu des pecs, l'avant de l'épaule et les triceps aident.",
      why: "Banc à 30°, tu pousses vers le haut et l'avant : c'est le sens des fibres du haut des pecs, les plus actives à 30° (Rodríguez-Ridao 2020). Au-delà de 45°, l'épaule prend le relais.",
      key: "En bas, haltères à hauteur du haut de la poitrine : le haut des pecs est étiré sous la charge.",
      feel: "Poitrine haute, omoplates serrées. Coudes à 45° du corps environ, ni collés ni en croix.",
      err: "Banc trop relevé (plus de 45°) : ça devient un exo d'épaules. Fesses qui glissent et dos qui se cambre : tu reviens à un couché à plat.",
      hold: PRESS_HOLD, n: { d_ant: "Plus le banc est relevé, plus il prend du travail aux pecs." },
      vs: "Différence avec le couché : même geste, mais incliné il vise le haut des pecs.", vsId: "db_bench" },
    db_ohp: { z: ["epaule"], r: { d_ant: 2, d_lat: 1, tri_lat: 1, tri_med: 1, trap_h: 1, serr: 1, abs: 0.5 },
      t: "L'avant de l'épaule travaille fort, le côté aide. Les triceps tendent les bras ; le haut du trapèze et le dentelé font tourner l'omoplate.",
      why: "Pousser au-dessus de la tête, c'est lever le bras vers l'avant et le haut : le travail de l'avant de l'épaule.",
      key: "Le passage le plus dur : bras à l'horizontale, coudes à hauteur d'épaules. C'est là que le levier est le plus long.",
      feel: "Coudes un peu en avant du corps (pas en croix), dos calé contre le dossier, abdos serrés.",
      err: "Dos qui se cambre fort : ça devient un développé incliné, le haut des pecs prend la place de l'épaule.",
      hold: "Les abdos gainent pour que le dos ne se cambre pas.", n: { trap_h: "Il fait tourner l'omoplate pour que le bras monte : normal de le sentir un peu." },
      vs: "Différence avec les latérales : le militaire vise l'avant de l'épaule, les latérales le côté.", vsId: "lat_raise" },
    lat_raise: { z: ["epaule"], r: LAT_R, t: LAT_T, why: LAT_WHY,
      key: "En haut, bras à l'horizontale : c'est là que l'haltère pèse le plus. En bas, il ne pèse presque rien.",
      feel: "Monte avec les coudes, pas avec les mains. Coude un peu fléchi, main jamais plus haute que le coude, arrêt à l'horizontale.",
      err: "Hausser les épaules ou donner de l'élan : le haut du trapèze prend le travail. Si ça arrive, baisse la charge.", n: LAT_N,
      vs: "Différence avec le militaire : le militaire vise l'avant de l'épaule, les latérales le côté.", vsId: "db_ohp" },
    skull_ez: { z: ["triceps"], r: { tri_long: 2, tri_lat: 2, tri_med: 2 }, t: "Les 3 chefs du triceps travaillent fort.",
      why: "Seul le coude bouge, et le triceps est le seul muscle qui tend le coude : il fait tout le travail.",
      key: "En bas, barre près du front, coudes pliés à fond : le triceps est étiré sous la charge.",
      feel: "Coudes fixes, à la largeur des épaules. Garde les bras un peu inclinés vers l'arrière : la tension reste jusqu'en haut.",
      err: "Coudes qui s'écartent, ou qui avancent et reculent : ça devient un développé ou un pull-over, d'autres muscles aident et le triceps travaille moins.",
      n: { tri_long: "Bras à la verticale, il est à moitié étiré : moins qu'à l'extension nuque." },
      vs: "Différence avec l'extension nuque : bras au-dessus de la tête, la nuque étire plus le chef long." },
    ext_nuque: { z: ["triceps"], r: TRI_R, t: OVH_T, why: OVH_WHY,
      key: "En bas, haltère derrière la tête, coude plié à fond : c'est l'étirement maximal, le moment qui compte.",
      feel: "Coudes près de la tête, pointés vers le plafond. Descends bien bas, remonte sans bouger le haut du bras.",
      err: "Coudes qui partent sur les côtés ou dos qui se cambre : tu perds l'étirement, et le bas du dos encaisse.",
      hold: "Les abdos gainent pour garder le dos droit.", n: OVH_N,
      vs: "Différence avec les pompes et les développés : là, le triceps aide ; ici, il travaille seul." },
    pushup: { z: ["pecs"], r: { ste: 2, cos: 1, cla: 1, d_ant: 1, tri_lat: 1, tri_med: 1, serr: 0.5, abs: 0.5 },
      t: "Le milieu des pecs travaille fort ; l'avant de l'épaule et les triceps aident. Mains serrées : plus de triceps.",
      why: "C'est un développé couché à l'envers : ton corps est la charge. En fin de séance, il finit les pecs déjà fatigués.",
      key: "En bas, poitrine près du sol : les pecs sont étirés, c'est le passage le plus dur.",
      feel: "Corps droit comme une planche, mains un peu plus larges que les épaules, coudes à 45° du corps.",
      err: "Bassin qui tombe, fesses en l'air ou demi-répétitions : moins d'amplitude, donc moins de pecs.",
      hold: "Les abdos tiennent le corps en planche ; le dentelé plaque les omoplates." },
    db_row: { z: ["dos"], r: { dorsal: 2, grond: 1, trap_m: 1, d_post: 1, bi_long: 1, bi_short: 1, brac: 1, avb: 0.5, lomb: 0.5 },
      t: "Le grand dorsal (les « ailes ») travaille fort. Le milieu du dos, l'arrière de l'épaule et le biceps aident.",
      why: "Coude collé au corps, tu tires vers la hanche : c'est le sens des fibres du grand dorsal, qui montent du bas du dos vers l'aisselle. Un bras à la fois : tu tires plus loin.",
      key: "En haut, coude derrière le corps : le dorsal est contracté à fond. En bas, bras tendu, laisse l'épaule descendre : il s'étire.",
      feel: "Tire avec le coude vers la hanche, pas avec la main vers l'épaule. Imagine que ta main est un crochet.",
      err: "Tirer vers l'épaule, coude écarté : le haut du dos et l'arrière d'épaule prennent le relais. Buste qui tourne : c'est de l'élan.",
      hold: "Les avant-bras tiennent l'haltère ; les lombaires gardent le dos plat.", n: { bi_long: "Si tu le sens plus que le dos, tu tires avec la main : pense « coude »." },
      vs: "Différence avec le rowing 2 haltères : ici les dorsaux surtout, là-bas aussi le milieu du dos.", vsId: "bo_row" },
    ez_row: { z: ["dos"], r: { dorsal: 2, trap_m: 1, grond: 1, d_post: 1, bi_long: 1, bi_short: 1, lomb: 0.5, gf: 0.5, bf: 0.5, st: 0.5, avb: 0.5 },
      t: "Le grand dorsal travaille fort ; le milieu du dos et le biceps aident.",
      why: "Paumes vers le haut, les coudes restent près du corps : le tirage passe plus par les dorsaux que par le haut du dos.",
      key: "En haut, barre contre le ventre : le dos est contracté à fond. Tiens 1 seconde.",
      feel: "Dos plat, buste bien penché. Tire les coudes vers l'arrière, le long du corps.",
      err: "Te redresser à chaque répétition : c'est de l'élan, et ce sont les lombaires qui prennent.",
      hold: "Lombaires, fessiers et ischios tiennent le buste penché ; les avant-bras tiennent la barre.",
      vs: "Différence avec le rowing 1 bras : les deux bras à la fois, plus lourd, mais un peu moins d'amplitude." },
    bo_row: { z: ["dos"], r: { dorsal: 2, trap_m: 2, d_post: 1, grond: 1, bi_long: 1, bi_short: 1, brac: 1, lomb: 0.5, gf: 0.5, bf: 0.5, st: 0.5, avb: 0.5 },
      t: "Le grand dorsal et le milieu du dos (trapèze moyen, rhomboïdes) travaillent fort. L'arrière de l'épaule et le biceps aident.",
      why: "Les deux bras tirent ensemble vers le nombril, puis tu serres les omoplates : ça fait bosser le milieu du dos en plus des dorsaux.",
      key: "En haut, coudes derrière le corps, omoplates serrées 1 seconde : contraction maximale.",
      feel: "Buste penché, dos plat, regard vers le sol un peu devant toi. Tire les coudes vers les hanches.",
      err: "Buste qui se redresse à chaque répétition : c'est de l'élan, et ce sont les lombaires qui prennent. Signe que c'est trop lourd.",
      hold: "Lombaires, fessiers et ischios tiennent le buste penché : c'est ce qui fatigue en plus du dos. Les avant-bras tiennent les haltères.",
      vs: "Différence avec le rowing 1 bras : deux bras à la fois et omoplates serrées, donc plus de milieu du dos ; le 1 bras vise surtout les dorsaux.", vsId: "db_row" },
    chest_row: { z: ["dos"], r: { trap_m: 2, dorsal: 2, d_post: 1, grond: 1, bi_long: 1, bi_short: 1, brac: 1, avb: 0.5 },
      t: "Le milieu du dos et les dorsaux travaillent fort, sans charger le bas du dos.",
      why: "Ventre sur le banc, le dos n'a pas à te tenir : tout passe dans le tirage.",
      key: "En haut, omoplates serrées 1 seconde : contraction maximale.",
      feel: "Poitrine collée au banc du début à la fin, coudes près du corps.",
      err: "Décoller la poitrine du banc pour finir la répétition : c'est de l'élan.",
      hold: "Les avant-bras tiennent les haltères. Le banc tient le buste : le bas du dos se repose." },
    pullover: { z: ["pecs", "dos"], r: { ste: 2, cos: 1, dorsal: 1, grond: 1, tri_long: 1, serr: 0.5, abs: 0.5 },
      t: "Les pecs (milieu et bas) travaillent fort ; le grand dorsal et le chef long du triceps aident.",
      why: "Le bras passe de derrière la tête au-dessus de la poitrine : pecs et dorsaux savent tous deux faire ce geste, mais les mesures donnent plus de travail aux pecs (Marchetti 2011). D'où sa place de complément.",
      key: "En bas, bras derrière la tête : c'est là que l'haltère pèse le plus, pecs et dorsaux étirés. Au-dessus de la poitrine, il ne pèse plus rien : arrête-toi juste avant.",
      feel: "Bras presque tendus et figés, côtes rentrées, bassin bas.",
      err: "Plier les coudes à la descente : ça devient une extension triceps.",
      hold: "Les abdos empêchent les côtes de s'ouvrir ; le dentelé tient l'omoplate.",
      n: { dorsal: "Il participe, mais moins que les pecs d'après les mesures.", tri_long: "Il part de l'omoplate : il aide à ramener le bras et garde le coude fixe." } },
    rear_fly: { z: ["dos"], r: { d_post: 2, d_lat: 1, trap_m: 1, coiffe: 1, lomb: 0.5 },
      t: "L'arrière de l'épaule travaille fort ; le milieu du dos et la coiffe aident. C'est souvent la partie de l'épaule la moins travaillée.",
      why: "Buste penché, tu ouvres les bras sur le côté, coudes hauts : seul l'arrière de l'épaule fait ce geste. Il équilibre les épaules que les développés tirent vers l'avant.",
      key: "En haut, bras à l'horizontale : c'est là que l'haltère pèse le plus.",
      feel: "Buste presque à l'horizontale, coudes un peu fléchis. Écarte les mains loin sur les côtés, sans serrer fort les omoplates.",
      err: "Te redresser ou serrer les omoplates à fond : le milieu du dos et le trapèze font le travail.",
      hold: "Les lombaires tiennent le buste penché." },
    ez_curl: { z: ["bras"], r: CURL_R, t: CURL_T, why: CURL_WHY, key: CURL_KEY, feel: CURL_FEEL, err: CURL_ERR, hold: CURL_HOLD, n: CURL_N, vs: CURL_VS, vsId: "hammer" },
    db_curl: { z: ["bras"], r: CURL_R, t: CURL_T, why: CURL_WHY + " Tourne bien la paume vers le haut en montant.", key: CURL_KEY, feel: CURL_FEEL, err: CURL_ERR, hold: CURL_HOLD, n: CURL_N, vs: CURL_VS, vsId: "hammer" },
    hammer: { z: ["bras"], r: { brac: 2, brad: 2, bi_long: 1, bi_short: 1, avb: 0.5, d_ant: 0.5 },
      t: "Le brachial (caché sous le biceps) et le brachio-radial (dessus de l'avant-bras) travaillent fort. Le biceps aide, moins qu'au curl classique.",
      why: "Pouce en haut, le biceps ne tourne plus la main : il pousse moins. Le brachial, lui, plie le coude quelle que soit la prise, et le brachio-radial tient la main dans cette position. Un brachial plus gros épaissit le bras vu de côté.",
      key: CURL_KEY,
      feel: "Pouce vers le haut du début à la fin, sans tourner le poignet. Coude fixe contre les côtes.",
      err: "Tourner la paume vers le haut en montant : ça redevient un curl classique. Balancer le buste : c'est de l'élan.",
      hold: CURL_HOLD, n: { bi_long: "Pouce en haut, il ne peut plus tourner la main : il travaille moins qu'au curl.", brac: "C'est lui la cible : il prend le relais du biceps." },
      vs: "Différence avec le curl : le curl vise le biceps (c'est la prise où il travaille le plus), le marteau ajoute le brachial et l'avant-bras. Les deux se complètent.", vsId: "db_curl" },
    goblet: { z: ["cuisse", "fesses"], r: { vl: 2, vm: 2, df: 1, add: 1, gf: 1, abs: 0.5, lomb: 0.5 },
      t: "Les quadriceps (avant de la cuisse) travaillent fort, surtout les vastes. Fessiers et adducteurs aident.",
      why: "Haltère devant toi, buste droit : les genoux avancent beaucoup, ça charge l'avant de la cuisse.",
      key: "En bas, cuisses au moins à l'horizontale : quadriceps et fessiers sont étirés sous la charge. C'est le moment qui compte.",
      feel: "Haltère collé à la poitrine, talons au sol, genoux dans l'axe des pieds. Descends entre tes jambes, buste droit.",
      err: "Descendre à moitié : beaucoup moins de travail. Talons qui décollent ou dos qui s'arrondit : descends moins bas, ou plus léger.",
      hold: "Abdos et lombaires tiennent le buste droit.", n: { df: "Il passe par la hanche : au squat, il travaille moins que les vastes." } },
    bulgare: { z: ["cuisse", "fesses"], r: { vl: 2, vm: 2, df: 1, gf: 2, add: 1, moy: 0.5, abs: 0.5 },
      t: "Quadriceps et grand fessier de la jambe avant travaillent fort. Les adducteurs aident ; le moyen fessier tient le bassin droit.",
      why: "Une jambe à la fois : elle porte presque tout le poids. Buste penché = plus de fessier ; buste droit = plus de quadriceps.",
      key: "En bas, genou arrière près du sol : fessier et quadriceps de la jambe avant sont étirés sous la charge.",
      feel: "Presque tout ton poids sur le pied avant, talon bien ancré. La jambe arrière ne sert qu'à l'équilibre.",
      err: "Pousser avec la jambe arrière : la jambe avant travaille moins.",
      hold: "Le moyen fessier empêche le bassin de pencher ; les abdos tiennent le buste." },
    rdl: { z: ["fesses"], r: { bf: 2, st: 2, gf: 2, add: 1, lomb: 0.5, dorsal: 0.5, avb: 0.5 },
      t: "Les ischio-jambiers (arrière de la cuisse) et le grand fessier travaillent fort. Les adducteurs aident.",
      why: "Jambes presque tendues, tu plies seulement aux hanches : l'arrière de la cuisse s'étire à la descente et travaille étiré.",
      key: "En bas, haltères sous les genoux, dos plat : les ischios sont étirés sous la charge. C'est là que tout se joue.",
      feel: "Recule les fesses comme pour fermer une porte derrière toi. Genoux à peine fléchis, haltères qui frôlent les jambes.",
      err: "Dos qui s'arrondit : ce sont les lombaires qui tirent. Genoux qui plient trop : ça devient un squat, les ischios ne s'étirent plus.",
      hold: "Les lombaires gardent le dos plat sans faire le mouvement ; les dorsaux gardent les haltères près des jambes ; les avant-bras tiennent la prise.",
      n: { gf: "Il finit le mouvement : serre les fesses en haut, sans te cambrer." } },
    hip_thrust: { z: ["fesses"], r: { gf: 2, moy: 1, bf: 1, st: 1, abs: 0.5 },
      t: "Le grand fessier travaille fort, au maximum en haut. Le moyen fessier et les ischios aident un peu.",
      why: "Tu tends la hanche genoux pliés : les ischios sont raccourcis et aident moins, le fessier fait le travail.",
      key: "En haut, hanches tendues : contraction maximale du fessier. Tiens 1 seconde.",
      feel: "Menton rentré, côtes basses, tibias à la verticale en haut. Pousse par les talons.",
      err: "Cambrer le bas du dos pour monter plus haut : les lombaires prennent la place du fessier. Pieds trop loin : les ischios prennent le relais.",
      hold: "Les abdos gardent les côtes basses." },
    calf: { z: ["mollet"], r: { gm: 2, gl: 2, sol: 1 },
      t: "Les gastrocnémiens (les 2 boules du mollet) travaillent fort. Le soléaire, dessous, aide.",
      why: "Jambe tendue, le gastrocnémien est étiré : debout, il a grossi bien plus qu'assis genou plié (Kinoshita 2023).",
      key: "Tout en haut, sur la pointe : contraction maximale, tiens 1 seconde. Tout en bas, talon le plus bas possible : le mollet s'étire. Sur une marche, tu descends plus bas.",
      feel: "Jambes tendues, monte droit sur le gros orteil, sans rebondir.",
      err: "Rebondir en bas : c'est le tendon d'Achille qui renvoie, pas le mollet qui travaille. Genoux qui plient : moins de gastrocnémiens.",
      n: { sol: "Il travaille genou tendu comme plié ; ici, il seconde les gastrocnémiens." } },
    g_chest_press: { z: ["pecs"], r: { ste: 2, cos: 1, cla: 1, d_ant: 1, tri_lat: 1, tri_med: 1 },
      t: "Le milieu des pecs travaille fort ; l'avant de l'épaule et les triceps aident.",
      why: "Comme le couché, mais la machine guide le geste : presque rien à stabiliser, tu peux pousser fort.",
      key: "Au départ, poignées près de la poitrine : les pecs sont étirés sous la charge.",
      feel: "Poignées à hauteur du milieu des pecs, omoplates serrées contre le dossier. Ne verrouille pas les coudes d'un coup.",
      err: "Épaules qui décollent du dossier en fin de poussée : l'avant de l'épaule prend le relais.",
      vs: "Différence avec le développé incliné : la presse vise le milieu des pecs, l'incliné le haut.", vsId: "db_incline" },
    g_cable_lat: { z: ["epaule"], r: LAT_R, t: LAT_T, why: LAT_WHY + " La poulie garde la tension en bas du geste, là où l'haltère ne pèse presque rien.",
      key: "La poulie tire dès le départ : il y a de la tension même bras le long du corps.",
      feel: "Poulie en bas, câble qui passe devant toi. Monte le coude sur le côté jusqu'à l'horizontale.",
      err: "Hausser l'épaule, ou te pencher loin de la poulie pour t'aider : trapèze et élan.", n: LAT_N },
    g_ovh_ext: { z: ["triceps"], r: TRI_R, t: OVH_T, why: OVH_WHY + " C'est la version testée dans l'étude, à la poulie.",
      key: "Au départ, mains derrière la tête, coudes pliés à fond : le chef long est étiré au maximum.",
      feel: "Coudes près de la tête et fixes. Écarte la corde en fin d'extension.",
      err: "Coudes qui s'écartent ou buste qui pousse : c'est le poids du corps qui fait le travail.",
      hold: "Les abdos gainent pour garder le dos droit.", n: OVH_N },
    g_cable_fly: { z: ["pecs"], r: { ste: 2, cla: 1, cos: 1, d_ant: 1 },
      t: "Les pecs travaillent presque seuls : les triceps ne font quasi rien. L'avant de l'épaule aide.",
      why: "Le coude reste fixe, seule l'épaule bouge : refermer les bras devant toi, c'est le boulot principal des pecs. La poulie garde la tension bras ouverts, pecs étirés.",
      key: "Bras ouverts, pecs étirés : la poulie tire encore. C'est le moment le plus utile.",
      feel: "Coudes un peu fléchis et figés. Pense à rapprocher tes coudes, pas tes mains ; serre 1 seconde mains devant toi.",
      err: "Plier puis tendre les coudes : ça devient une presse, les triceps aident.",
      vs: "Différence avec la presse : la presse charge lourd avec l'aide des triceps, l'écarté isole les pecs.", vsId: "g_chest_press", vz: "triceps" },
    g_lat_pd: { z: ["dos"], r: { dorsal: 2, grond: 2, trap_m: 1, trap_b: 1, d_post: 1, bi_long: 1, bi_short: 1, brac: 1, avb: 0.5 },
      t: "Le grand dorsal et le grand rond travaillent fort. Le bas du trapèze, le milieu du dos et le biceps aident.",
      why: "Tirer d'en haut vers la poitrine, c'est le geste de la traction : le meilleur pour les dorsaux. C'est ce qui te manque à la maison.",
      key: "En haut, bras tendus : les dorsaux sont étirés. En bas, barre au haut de la poitrine : contraction maximale.",
      feel: "Commence par baisser les épaules, puis tire les coudes vers les hanches. Poitrine haute.",
      err: "Te jeter en arrière : c'est de l'élan. Tirer avec les mains : ce sont les biceps qui travaillent.",
      hold: "Les avant-bras tiennent la barre.", n: { bi_long: "Si tu le sens plus que le dos, tire avec les coudes, pas avec les mains." },
      vs: "Différence avec le tirage horizontal : le vertical vise les dorsaux, l'horizontal aussi le milieu du dos.", vsId: "g_cable_row" },
    g_cable_row: { z: ["dos"], r: { dorsal: 2, trap_m: 2, d_post: 1, grond: 1, bi_long: 1, bi_short: 1, brac: 1, lomb: 0.5, avb: 0.5 },
      t: "Les dorsaux et le milieu du dos travaillent fort ; l'arrière de l'épaule et le biceps aident.",
      why: "Coudes près du corps, tu tires vers le nombril : les dorsaux ; omoplates serrées en fin de geste : le milieu du dos.",
      key: "Bras tendus, épaules qui partent un peu vers l'avant : le dos s'étire. Puis poignée au nombril, omoplates serrées : contraction maximale.",
      feel: "Dos droit. Laisse les omoplates s'écarter à l'aller, serre-les au retour.",
      err: "Te balancer d'avant en arrière : ce sont les lombaires et l'élan qui tirent.",
      hold: "Les lombaires tiennent le buste droit ; les avant-bras tiennent la poignée." },
    g_straight_pd: { z: ["dos"], r: { dorsal: 2, grond: 2, tri_long: 1, d_post: 1, abs: 0.5 },
      t: "Le grand dorsal travaille presque seul : le biceps ne fait rien. Le chef long du triceps et l'arrière de l'épaule aident.",
      why: "Bras tendus, le coude ne plie pas : seul le dorsal (avec le grand rond) ramène le bras vers la cuisse.",
      key: "En haut, bras devant et au-dessus de la tête : les dorsaux sont étirés sous tension.",
      feel: "Bras presque tendus et figés, buste un peu penché. Amène la barre aux cuisses en pensant « coudes vers les hanches ».",
      err: "Plier les coudes : ça devient une extension triceps.",
      hold: "Les abdos empêchent le buste de se redresser.",
      vs: "Différence avec le tirage vertical : là le biceps aide, ici les dorsaux bossent seuls.", vsId: "g_lat_pd", vz: "bras" },
    g_face_pull: { z: ["dos"], r: { d_post: 2, trap_m: 2, coiffe: 1, trap_h: 1 },
      t: "L'arrière de l'épaule et le milieu du dos travaillent fort. La coiffe (qui tourne le bras vers l'extérieur) et le haut du trapèze aident.",
      why: "Tu tires vers le front en écartant les mains : coudes hauts = arrière de l'épaule ; omoplates serrées = milieu du dos.",
      key: "En fin de tirage, mains de chaque côté du visage, coudes hauts : contraction maximale.",
      feel: "Coudes à hauteur d'épaules. Tire vers le front en écartant la corde.",
      err: "Trop lourd : tu te penches en arrière et c'est le bas du dos qui tire. Coudes bas : ça devient un rowing." },
    g_cable_curl: { z: ["bras"], r: CURL_R, t: CURL_T, why: CURL_WHY + " La poulie garde la tension en bas, bras presque tendus.",
      key: "La poulie tire tout le long : il y a de la tension même en bas, bras presque tendu. Descends jusqu'au bout.",
      feel: CURL_FEEL, err: CURL_ERR, hold: CURL_HOLD, n: CURL_N, vs: CURL_VS, vsId: "hammer" }
  };

  /* v2.14 : images 3D des muscles (demande de Killian du 09/12/2026 : « la même chose pour la partie où ça explique quel muscle cela travaille »).
     Rendus faits à partir des modèles anatomiques libres Z-Anatomy (CC BY-SA 4.0), eux-mêmes issus de BodyParts3D (© DBCLS) :
     muscles colorés selon leur rôle, cadrés par zone, étiquettes posées au cœur de chaque partie visible. Outils : dossier m3d/ (gen_jobs.js, r2.py, gen_m3d.py).
     Les images sont dans l'appli (pas de réseau). Un exo sans image (ajouté plus tard) garde le dessin ci-dessous. Données collées ici par build.py. */
  var M3D = /*M3D*/{ s: {}, k: {}, a: {}, p: {}, r: {}, im: [] }/*M3D-FIN*/;
  var M3D_SRC = "Images 3D : Z-Anatomy (CC BY-SA 4.0), d'après BodyParts3D (© DBCLS). Couleurs et cadrage : La Grotte, même licence.";
  function zImg(key) { var i = M3D.k[key]; return typeof i === "number" && M3D.im[i] ? M3D.im[i] : ""; }
  function zMirror(d) {
    return d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, function (m, x, y) { return (Math.round((200 - parseFloat(x)) * 10) / 10) + "," + y; });
  }
  function zPart(view, k) {
    var ps = BODY[view].parts;
    for (var i = 0; i < ps.length; i++) if (ps[i].k === k) return ps[i];
    return null;
  }
  function zRole(r) { return r === 2 ? "travaille fort" : r === 1 ? "aide" : "tient la position"; }
  function zCls(r) { return r === 2 ? "zp2" : r === 1 ? "zp1" : r === 0.5 ? "zps" : "zp0"; }
  function zAttr(r) { return r === 0.5 ? "s" : String(r); }
  function zBox(d) {
    var nums = d.match(/-?\d+(?:\.\d+)?/g).map(Number), xs = [], ys = [];
    for (var i = 0; i + 1 < nums.length; i += 2) { xs.push(nums[i]); ys.push(nums[i + 1]); }
    return [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)];
  }
  function zIn(d, c) {
    var b = zBox(d);
    return b[2] >= c[0] && b[0] <= c[0] + c[2] && b[3] >= c[1] && b[1] <= c[1] + c[3];
  }
  var zSeq = 0;
  // Fibres : traits parallèles dans le sens des fibres, découpés à la forme du muscle
  function zFibers(d, ang, id, cls) {
    var b = zBox(d), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, L = Math.sqrt((b[2] - b[0]) * (b[2] - b[0]) + (b[3] - b[1]) * (b[3] - b[1])) / 2 + 2;
    var a = ang * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, s = "";
    for (var t = -L; t <= L; t += 2.3) {
      var px = cx + nx * t, py = cy + ny * t;
      s += "M" + (px - ux * L).toFixed(1) + "," + (py - uy * L).toFixed(1) + "L" + (px + ux * L).toFixed(1) + "," + (py + uy * L).toFixed(1);
    }
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><path class="' + cls + '" clip-path="url(#' + id + ')" d="' + s + '"/>';
  }
  function zShape(s, base) {
    var cls = s.line ? (s.t === "b" ? "zb-l" : "zx-l") : s.t === "t" ? "zt" : s.t === "b" ? "zb" : base;
    return '<path class="' + cls + '" d="' + s.d + '"/>' + (s.sym ? '<path class="' + cls + '" d="' + zMirror(s.d) + '"/>' : "");
  }
  // Le corps : silhouette, décor, muscles colorés selon leur rôle, puis tendons, os et traits. crop donné = vue de près, avec le sens des fibres.
  function zBody(view, roles, crop) {
    var V = BODY[view], h = "", pre = "zc" + (++zSeq) + "_";
    BODY.sil.forEach(function (s) { h += zShape(s, "zs"); });
    V.ctx.forEach(function (s) { h += zShape(s, "zx"); });
    V.parts.forEach(function (p, i) {
      var r = roles[p.k] || 0, cls = zCls(r), dm = zMirror(p.d);
      h += '<path class="' + cls + '" d="' + p.d + '"/><path class="' + cls + '" d="' + dm + '"/>';
      if (crop) {
        if (zIn(p.d, crop)) h += zFibers(p.d, p.f, pre + i + "a", r ? "zf" : "zf0");
        if (zIn(dm, crop)) h += zFibers(dm, 180 - p.f, pre + i + "b", r ? "zf" : "zf0");
      }
    });
    V.over.forEach(function (s) { h += zShape(s, "zx"); });
    return h;
  }
  // Étiquettes à droite de l'image : une par ligne, chacune reliée par un trait au point posé sur sa partie
  function zLabels(labs, IW, IH) {
    labs = labs.filter(function (l) { return l.ax > 3 && l.ax < IW - 3 && l.ay > 3 && l.ay < IH - 3; }).sort(function (a, b) { return a.ay - b.ay; });
    var gap = 34, H = Math.max(IH, labs.length * gap + 8), x0 = IW + 22;
    labs.forEach(function (l, i) { l.ly = Math.max(l.ay, i ? labs[i - 1].ly + gap : 16); });
    var over = labs.length ? labs[labs.length - 1].ly - (H - 22) : 0;
    if (over > 0) labs.forEach(function (l) { l.ly -= over; });
    for (var i = labs.length - 2; i >= 0; i--) if (labs[i].ly > labs[i + 1].ly - gap) labs[i].ly = labs[i + 1].ly - gap;
    return { H: H, svg: labs.map(function (l) {
      return '<g class="zl" data-r="' + zAttr(l.r) + '"><title>' + esc(PART[l.k].f) + "</title>" +
        '<polyline class="zl-ln" points="' + l.ax.toFixed(1) + "," + l.ay.toFixed(1) + " " + (IW + 8) + "," + l.ly.toFixed(1) + " " + (x0 - 5) + "," + l.ly.toFixed(1) + '"/>' +
        '<circle class="zl-d" cx="' + l.ax.toFixed(1) + '" cy="' + l.ay.toFixed(1) + '" r="3.2"/>' +
        '<text class="zl-n" x="' + x0 + '" y="' + (l.ly - 1).toFixed(1) + '">' + esc(PART[l.k].n) + "</text>" +
        '<text class="zl-r" x="' + x0 + '" y="' + (l.ly + 13).toFixed(1) + '">' + zRole(l.r) + "</text></g>";
    }).join("") };
  }
  // Zoom en 3D : l'image rendue, les étiquettes sur les points calculés au rendu, les repères osseux projetés
  function zPanel3(zn, roles, key, src) {
    var Z = ZONES[zn], sz = M3D.s[zn], IW = sz[0], IH = sz[1], A = M3D.a[key] || {}, cid = "zq" + (++zSeq);
    var L = zLabels(Z.keys.filter(function (k) { return roles[k] && A[k]; }).map(function (k) {
      return { k: k, r: roles[k], ax: A[k][0] * IW, ay: A[k][1] * IH };
    }), IW, IH);
    var marks = (M3D.p[key] || []).map(function (m) {
      var x = m[1] * IW + (m[3] === "start" ? 5 : m[3] === "end" ? -5 : 0);
      return '<text class="zm-mk" x="' + x.toFixed(1) + '" y="' + (m[2] * IH + 3.5).toFixed(1) + '" text-anchor="' + m[3] + '">' + esc(m[0]) + "</text>";
    }).join("");
    return '<figure class="zm-z m3d"><svg class="zm-panel" viewBox="0 0 360 ' + Math.ceil(L.H) + '" role="img" aria-label="Zoom : ' + esc(Z.t) + '">' +
      '<clipPath id="' + cid + '"><rect x="0" y="0" width="' + IW + '" height="' + IH + '" rx="12"/></clipPath>' +
      '<rect class="zm-bg" x="0" y="0" width="' + IW + '" height="' + IH + '" rx="12"/>' +
      '<image href="' + src + '" x="0" y="0" width="' + IW + '" height="' + IH + '" preserveAspectRatio="none" clip-path="url(#' + cid + ')"/>' +
      '<rect class="zm-bd" x="0" y="0" width="' + IW + '" height="' + IH + '" rx="12"/>' + marks + L.svg + "</svg>" +
      "<figcaption>Zoom : " + esc(Z.t.charAt(0).toLowerCase() + Z.t.slice(1)) + "</figcaption></figure>";
  }
  function zPanel(zn, roles, id) {
    var src = id ? zImg(id + "|" + zn) : "";
    if (src) return zPanel3(zn, roles, id + "|" + zn, src);
    var Z = ZONES[zn], c = Z.crop, s = Math.min(206 / c[2], (Z.mh || 240) / c[3]), IW = Math.round(c[2] * s), IH = Math.round(c[3] * s);
    var L = zLabels(Z.keys.filter(function (k) { return roles[k] && zPart(Z.v, k); }).map(function (k) {
      var p = zPart(Z.v, k);
      return { k: k, r: roles[k], ax: (200 - p.c[0] - c[0]) * s, ay: (p.c[1] - c[1]) * s };
    }), IW, IH);
    var marks = (Z.marks || []).map(function (m) {
      return '<text class="zm-mk" x="' + ((m[1] - c[0]) * s).toFixed(1) + '" y="' + ((m[2] - c[1]) * s).toFixed(1) + '" text-anchor="' + (m[3] || "start") + '">' + esc(m[0]) + "</text>";
    }).join("");
    return '<figure class="zm-z"><svg class="zm-panel" viewBox="0 0 360 ' + Math.ceil(L.H) + '" role="img" aria-label="Zoom : ' + esc(Z.t) + '">' +
      '<rect class="zm-bg" x="0" y="0" width="' + IW + '" height="' + IH + '" rx="12"/>' +
      '<svg x="0" y="0" width="' + IW + '" height="' + IH + '" viewBox="' + c.join(" ") + '">' + zBody(Z.v, roles, c) + "</svg>" + marks + L.svg + "</svg>" +
      "<figcaption>Zoom : " + esc(Z.t.charAt(0).toLowerCase() + Z.t.slice(1)) + "</figcaption></figure>";
  }
  // Les vues à montrer : celles où un muscle travaille ; une vue où rien ne travaille n'est montrée que si un muscle qui tient la position ne se voit pas ailleurs
  function zViews(Z) {
    var all = ["front", "back"], on = all.filter(function (v) { return BODY[v].parts.some(function (p) { return Z.r[p.k] >= 1; }); });
    all.forEach(function (v) {
      if (on.indexOf(v) >= 0) return;
      var only = BODY[v].parts.some(function (p) { return Z.r[p.k] && !on.some(function (o) { return zPart(o, p.k); }); });
      if (only) on.push(v);
    });
    return all.filter(function (v) { return on.indexOf(v) >= 0; });
  }
  // Comparaison en image avec l'exo voisin : le même cadre, colorié pour chacun des deux
  function zCompare(id, Z) {
    var O = Z.vsId && ZOOM[Z.vsId];
    if (!O) return "";
    var zn = Z.vz || Z.z[0], zone = ZONES[zn], c = zone.crop, a = zImg(id + "|" + zn), b = zImg(Z.vsId + "|" + zn);
    function mini(roles, cap, me, src) {
      if (a && b) return '<figure class="' + (me ? "me" : "") + '"><img src="' + src + '" alt="' + esc(cap) + '" decoding="async"><figcaption>' + esc(cap) + "</figcaption></figure>";
      return '<figure class="' + (me ? "me" : "") + '"><svg viewBox="' + c.join(" ") + '" role="img" aria-label="' + esc(cap) + '">' + zBody(zone.v, roles, null) + "</svg><figcaption>" + esc(cap) + "</figcaption></figure>";
    }
    return '<p class="small zm-cmp-t"><b>En image</b> (' + esc(zone.t.charAt(0).toLowerCase() + zone.t.slice(1)) + ") :</p>" +
      '<div class="zm-cmp' + (a && b ? " m3d" : "") + '">' + mini(Z.r, getEx(id).n + " (cet exo)", true, a) + mini(O.r, getEx(Z.vsId).n, false, b) + "</div>";
  }
  // Une fiche par muscle qui travaille : attaches, boulot, ce que ça donne, et une remarque propre à l'exo
  function zCards(Z) {
    // dans l'ordre : ceux qui travaillent fort, puis ceux qui aident ; à rôle égal, l'ordre écrit pour l'exo (la cible d'abord)
    var order = Object.keys(Z.r), keys = order.filter(function (k) { return Z.r[k] >= 1; });
    keys.sort(function (a, b) { return Z.r[b] - Z.r[a] || order.indexOf(a) - order.indexOf(b); });
    return keys.map(function (k, i) {
      var P = PART[k], r = Z.r[k];
      return '<details class="zc" data-r="' + zAttr(r) + '"' + (i === 0 ? " open" : "") + '><summary><i class="k' + r + '"></i><b>' + esc(P.n) + "</b> <span>" + zRole(r) + "</span></summary>" +
        '<div class="zc-b"><p class="zc-f">' + esc(P.f) + "</p>" +
        (Z.n && Z.n[k] ? "<p><b>Dans cet exo :</b> " + esc(Z.n[k]) + "</p>" : "") +
        "<p><b>Attaches :</b> " + esc(P.a) + "</p><p><b>Son boulot :</b> " + esc(P.j) + "</p><p><b>Ce que ça donne :</b> " + esc(P.v) + "</p></div></details>";
    }).join("");
  }
  function zoomHtml(id) {
    var Z = ZOOM[id];
    if (!Z) return "";
    var m3 = false, maps = zViews(Z).map(function (v) {
      var key = id + "|map_" + v, src = zImg(key);
      if (src) {
        var sz = M3D.s.map, R = M3D.r[key] || {};
        m3 = true;
        return '<figure class="zm-map m3d"><svg viewBox="0 0 ' + sz[0] + " " + sz[1] + '" role="img" aria-label="' + (v === "front" ? "Corps de face" : "Corps de dos") + '">' +
          '<image href="' + src + '" x="0" y="0" width="' + sz[0] + '" height="' + sz[1] + '" preserveAspectRatio="none"/>' +
          Z.z.filter(function (zn) { return ZONES[zn].v === v && R[zn]; }).map(function (zn) {
            var q = R[zn];
            return '<rect class="zm-crop" x="' + (q[0] * sz[0]).toFixed(1) + '" y="' + (q[1] * sz[1]).toFixed(1) + '" width="' + (q[2] * sz[0]).toFixed(1) + '" height="' + (q[3] * sz[1]).toFixed(1) + '" rx="4"/>';
          }).join("") + "</svg><figcaption>" + (v === "front" ? "Devant" : "Derrière") + "</figcaption></figure>";
      }
      var boxes = Z.z.filter(function (zn) { return ZONES[zn].v === v; }).map(function (zn) {
        var c = ZONES[zn].crop;
        return '<rect class="zm-crop" x="' + c[0] + '" y="' + c[1] + '" width="' + c[2] + '" height="' + c[3] + '" rx="4"/>';
      }).join("");
      return '<figure class="zm-map"><svg viewBox="0 2 200 398" role="img" aria-label="' + (v === "front" ? "Corps de face" : "Corps de dos") + '">' + zBody(v, Z.r, null) + boxes + "</svg><figcaption>" + (v === "front" ? "Devant" : "Derrière") + "</figcaption></figure>";
    });
    function pt(label, txt) { return txt ? '<p class="small"><b>' + label + " :</b> " + esc(txt) + "</p>" : ""; }
    var panels = Z.z.map(function (zn) { if (zImg(id + "|" + zn)) m3 = true; return zPanel(zn, Z.r, id); }).join("");
    return '<section class="zoom"><p class="st">Le muscle, de près</p>' +
      '<div class="zm-top">' + maps.join("") + "</div>" +
      '<ul class="zm-key' + (m3 ? " m3d" : "") + '"><li><i class="k2"></i>travaille fort</li><li><i class="k1"></i>aide</li><li><i class="ks"></i>tient la position</li><li><i class="k0"></i>peu ou pas</li><li><i class="kc"></i>zoom ci-dessous</li></ul>' +
      panels + (m3 ? '<p class="small zm-src">' + esc(M3D_SRC) + "</p>" : "") +
      '<p class="zm-t">' + esc(Z.t) + "</p>" +
      pt("Pourquoi ce geste", Z.why) + pt("Le moment clé", Z.key) + pt("Pour bien le sentir", Z.feel) + pt("L'erreur classique", Z.err) +
      (Z.hold ? '<p class="small zm-hold"><i class="ks"></i><b>Tiennent la position :</b> ' + esc(Z.hold) + "</p>" : "") +
      (Z.vs ? '<p class="small"><b>' + esc(Z.vs.split(" : ")[0]) + " :</b> " + esc(Z.vs.split(" : ").slice(1).join(" : ")) + "</p>" : "") +
      zCompare(id, Z) +
      '<p class="st">Chaque muscle en détail</p><p class="small zm-hint">Touche un muscle pour ouvrir sa fiche.</p>' + zCards(Z) + "</section>";
  }
  // Pour les tests : exos sans zoom, zooms mal remplis, parties mal remplies, rendu de toutes les fiches
  window.__grotte = window.__grotte || {};
  window.__grotte.zoomMissing = function () { return Object.keys(EX).filter(function (id) { return !ZOOM[id]; }); };
  window.__grotte.zoomBad = function () {
    return Object.keys(ZOOM).filter(function (id) {
      var Z = ZOOM[id], keys = Object.keys(Z.r), holds = keys.some(function (k) { return Z.r[k] === 0.5; });
      if (!EX[id] || !Z.t || !Z.why || !Z.key || !Z.feel || !Z.err || !Z.z.length || Z.z.length > 2) return true;
      if (keys.some(function (k) { return !PART[k] || [2, 1, 0.5].indexOf(Z.r[k]) < 0; }) || !keys.some(function (k) { return Z.r[k] === 2; })) return true;
      if (holds !== !!Z.hold) return true;
      if (Z.n && Object.keys(Z.n).some(function (k) { return !(Z.r[k] >= 1); })) return true;
      if (Z.vsId && (!ZOOM[Z.vsId] || !Z.vs)) return true;
      if (Z.vz && !ZONES[Z.vz]) return true;
      return Z.z.some(function (zn) { var zone = ZONES[zn]; return !zone || !zone.keys.some(function (k) { return Z.r[k] && zPart(zone.v, k); }); });
    });
  };
  window.__grotte.partBad = function () {
    var bad = Object.keys(PART).filter(function (k) { var P = PART[k]; return !P.n || !P.f || !P.a || !P.j || !P.v || !(zPart("front", k) || zPart("back", k)); });
    ["front", "back"].forEach(function (v) { BODY[v].parts.forEach(function (p) { if (!PART[p.k]) bad.push(v + ":" + p.k); }); });
    Object.keys(ZONES).forEach(function (zn) { ZONES[zn].keys.forEach(function (k) { if (!zPart(ZONES[zn].v, k)) bad.push(zn + ":" + k); }); });
    return bad;
  };
  // v2.14 : images 3D — ce qui manque (zone, comparaison, carte, étiquettes, cadres) et contrôle de lecture des images
  window.__grotte.M3D = M3D;
  window.__grotte.ZOOM = ZOOM;
  window.__grotte.zoomHtml = zoomHtml;
  window.__grotte.m3dMissing = function () {
    var miss = [];
    Object.keys(ZOOM).forEach(function (id) {
      var Z = ZOOM[id];
      Z.z.forEach(function (zn) {
        var key = id + "|" + zn;
        if (!zImg(key)) miss.push(key);
        else if (!ZONES[zn].keys.some(function (k) { return Z.r[k] && (M3D.a[key] || {})[k]; })) miss.push(key + " (étiquettes)");
      });
      if (Z.vsId) { var vz = Z.vz || Z.z[0]; [id, Z.vsId].forEach(function (x) { if (!zImg(x + "|" + vz)) miss.push(x + "|" + vz + " (comparaison)"); }); }
      zViews(Z).forEach(function (v) {
        var key = id + "|map_" + v;
        if (!zImg(key)) miss.push(key);
        else Z.z.forEach(function (zn) { if (ZONES[zn].v === v && !(M3D.r[key] || {})[zn]) miss.push(key + " (cadre " + zn + ")"); });
      });
    });
    return miss;
  };
  window.__grotte.m3dCheck = function () {
    var size = {};
    Object.keys(M3D.k).forEach(function (key) { var zn = key.split("|")[1]; size[M3D.k[key]] = M3D.s[zn.indexOf("map_") === 0 ? "map" : zn]; });
    return Promise.all(Object.keys(size).map(function (i) {
      return new Promise(function (ok) {
        var im = new Image(), sz = size[i];
        im.onload = function () { ok(sz && im.naturalWidth === 2 * sz[0] && im.naturalHeight === 2 * sz[1] ? null : "image " + i + " : " + im.naturalWidth + " × " + im.naturalHeight); };
        im.onerror = function () { ok("image " + i + " illisible"); };
        im.src = M3D.im[i];
      });
    })).then(function (r) { return r.filter(Boolean); });
  };
  window.__grotte.zoomAll = function () { return Object.keys(ZOOM).map(function (id) { var Z = ZOOM[id]; return [id, zoomHtml(id).length, !!(Z.key && Z.feel && Z.err)]; }); };
