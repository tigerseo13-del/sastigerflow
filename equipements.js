/* TigerFlow : types d'équipements tous métiers (Réglages, Plan du site, appli technicien, rapport).
   Un type = nom, icône, infos notées à la pose, contrôles à chaque passage.
   Les 7 types nuisibles gardent leurs formulaires propres ; les types construits vivent à côté.
   Stockage : tigerflow-types-equip = {types:[...], base:{pa:{off,nom,ic}}}. Sur le plan : x.eq = {nom, ic}, x.infos = [[nom, valeur]]. */
(function(){
  var CLE = "tigerflow-types-equip", T = window.tfEq = {};
  var esc = T.esc = function(v){ return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var REP = {ouinon: "Oui / Non", choix: "Choix", nombre: "Nombre", pct: "Pourcentage", date: "Date", texte: "Texte", photo: "Photo"};
  var LIB = T.LIB = {ok: "Conforme", conso: "À surveiller", alerte: "À traiter"};
  var COUL = T.COUL = {ok: "#1B8A46", conso: "#E8930C", alerte: "#DC2626"};
  var ETAT = "État général|choix|Bon,À surveiller,À remplacer";
  var BASE = [
    ["pa", "Poste d'appâtage", "🐀", "Consommation en %, indices, bloc remplacé"],
    ["div", "DEIV", "💡", "Captures par espèce, entretien des tubes"],
    ["eko", "Ekomille", "🪤", "Captures, bac, liquide, état de l'appareil"],
    ["mec", "Piège mécanique", "🪤", "Capture, réarmé, appât changé"],
    ["glu", "Piège glu blattes", "🪳", "Captures, plaque changée"],
    ["phe", "Piège phéromones", "🦋", "Captures, capsule changée"],
    ["mon", "Monitoring", "📊", "Grignotage en %, bloc remplacé"]];
  var MOD = T.MOD = {
    incendie: {nom: "Sécurité incendie", t: [
      ["extincteur", "Extincteur", "🧯", ["Agent|choix|Eau + additif,Poudre ABC,CO2", "Capacité|texte", "Année de fabrication|nombre"], ["Accessible et signalé|ouinon", "Goupille et plombage en place|ouinon", "Pression correcte|ouinon", ETAT]],
      ["bloc", "Bloc de secours", "💡", ["Marque|texte", "Puissance|texte"], ["S'allume au test|ouinon", "Autonomie correcte|ouinon", ETAT]],
      ["ria", "Robinet d'incendie armé", "💧", ["Diamètre|texte", "Longueur du tuyau|texte"], ["Accessible et signalé|ouinon", "Pression|nombre||bar", "Dévidoir et tuyau en bon état|ouinon"]],
      ["fumee", "Détecteur de fumée", "🚨", ["Marque|texte", "Alimentation|choix|Pile,Secteur"], ["Test sonore réussi|ouinon", "Tête propre|ouinon"]],
      ["declencheur", "Déclencheur manuel", "🔔", ["Zone d'alarme|texte"], ["Accessible et signalé|ouinon", "Test de déclenchement réussi|ouinon"]]]},
    clim: {nom: "Chauffage et clim", t: [
      ["chaudiere", "Chaudière", "🔥", ["Marque|texte", "Modèle|texte", "Année de pose|nombre"], ["Allumage correct|ouinon", "Aucune fuite|ouinon", "Pression du circuit|nombre||bar", ETAT]],
      ["climatiseur", "Climatiseur", "❄️", ["Marque|texte", "Fluide|texte", "Puissance|texte"], ["Filtres propres|ouinon", "Évacuation des condensats correcte|ouinon", "Température de soufflage|nombre||°C", ETAT]],
      ["vmc", "VMC", "🌀", ["Type|choix|Simple flux,Double flux"], ["Aspiration correcte|ouinon", "Bouches propres|ouinon", "Bruit normal|ouinon"]]]},
    assain: {nom: "Assainissement", t: [
      ["bac", "Bac à graisse", "🛢️", ["Volume|texte"], ["Remplissage|pct", "Couvercle en place|ouinon", "Écoulement normal|ouinon"]],
      ["pompe", "Pompe de relevage", "⚙️", ["Marque|texte", "Puissance|texte"], ["Démarre au test|ouinon", "Flotteur libre|ouinon", ETAT]],
      ["fosse", "Fosse septique", "🕳️", ["Volume|texte"], ["Hauteur de boues|pct", "Préfiltre propre|ouinon", "Écoulement normal|ouinon"]]]}
  };
  var ICONES = "🧯 💡 💧 🚨 🔔 🚪 🔧 🔥 ❄️ 🌀 ⚙️ 🛢️ 🕳️ ⚡ 📷 🔒 🛗 🌿 🐀 🪤 🧰".split(" ");
  /* une réponse « À surveiller » passe en orange, « À remplacer » en rouge ; l'utilisateur peut changer la couleur */
  function devine(v){ return /remplac|mauvais|h\.?s\.?$|hors|trait|cass|fuite|danger/i.test(v) ? "alerte" : /surveill|moyen|us[ée]|faible|pr[ée]voir/i.test(v) ? "conso" : "ok"; }
  var opts = function(s){ return String(s || "").split(",").map(function(v){ return v.trim(); }).filter(Boolean).map(function(v){ return {v: v, s: devine(v)}; }); };
  function champ(s, i){ var p = s.split("|"); return {id: "c" + i, n: p[0], t: p[1], o: opts(p[2]), u: p[3] || ""}; }
  function duModele(mk, m){ return {id: "m_" + m[0], nom: m[1], ic: m[2], infos: m[3].map(champ), ctrls: m[4].map(champ), rouge: true, mod: mk}; }

  function lire(){ var v = null; try{ v = JSON.parse(localStorage.getItem(CLE)); }catch(e){} v = v && typeof v === "object" ? v : {}; v.types = v.types || []; v.base = v.base || {}; return v; }
  function ecrire(v){ try{ localStorage.setItem(CLE, JSON.stringify(v)); return true; }catch(e){ return false; } }
  T.est = function(id){ return lire().types.filter(function(t){ return t.id === id; })[0] || null; };
  T.tous = function(){
    var v = lire();
    return BASE.map(function(b){ var o = v.base[b[0]] || {}; return {id: b[0], nom: o.nom || b[1], ic: o.ic || b[2], off: !!o.off, base: true, mod: "nuisibles", res: b[3], perso: !!(o.nom || o.ic)}; })
      .concat(v.types.map(function(t){ t.res = t.ctrls.map(function(c){ return c.n; }).join(", "); return t; }));
  };
  T.actifs = function(){ return T.tous().filter(function(t){ return !t.off; }); };
  T.nuisibles = function(){ return T.actifs().some(function(t){ return t.base; }); };
  T.nomMod = function(k){ return k === "nuisibles" ? "Nuisibles" : MOD[k] ? MOD[k].nom : "Mes types"; };
  T.maj = function(t){ var v = lire(), i = v.types.map(function(z){ return z.id; }).indexOf(t.id); delete t.res; if(i > -1) v.types[i] = t; else v.types.push(t); return ecrire(v); };
  T.modele = function(k){ var v = lire(), n = 0; MOD[k].t.forEach(function(m){ var t = duModele(k, m), d = v.types.filter(function(z){ return z.id === t.id; })[0]; if(!d){ v.types.push(t); n++; } else if(d.off){ delete d.off; n++; } }); ecrire(v); return n; };
  T.masque = function(id, off){ var v = lire(), t = v.types.filter(function(z){ return z.id === id; })[0]; if(!t) t = v.base[id] = v.base[id] || {}; if(off) t.off = 1; else delete t.off; ecrire(v); };
  T.poses = function(){ var n = {}; try{ var P = JSON.parse(localStorage.getItem("tigerflow-plans")) || {}; Object.keys(P).forEach(function(k){ ((P[k] || {}).postes || []).forEach(function(x){ var t = x.type || "pa"; n[t] = (n[t] || 0) + (x.retire ? 0 : 1); if(x.retire) n["r_" + t] = 1; }); }); }catch(e){} return n; };
  T.freq = function(f){ return +f === 365 ? "12 mois" : +f === 180 ? "6 mois" : f + " jours"; };

  /* ---------- infos notées à la pose ---------- */
  T.infosForm = function(t, vals){
    var V = {}; (vals || []).forEach(function(q){ V[q[0]] = q[1]; });
    return '<div class="eqinf">' + t.infos.map(function(c){
      var v = V[c.n] == null ? "" : V[c.n], a = ' data-eqi="' + esc(c.n) + '"';
      return '<label><span>' + esc(c.n) + '</span>' + (c.t === "choix" || c.t === "ouinon"
        ? '<select' + a + '><option value="">—</option>' + (c.t === "choix" ? c.o.map(function(o){ return o.v; }) : ["Oui", "Non"]).map(function(o){ return '<option' + (o === v ? " selected" : "") + '>' + esc(o) + '</option>'; }).join("") + '</select>'
        : '<input' + a + ' type="' + (c.t === "date" ? "date" : c.t === "nombre" || c.t === "pct" ? "number" : "text") + '" step="any" value="' + esc(v) + '">') + '</label>';
    }).join("") + '</div>';
  };
  T.infosLit = function(box){ var o = []; if(box) box.querySelectorAll("[data-eqi]").forEach(function(e){ var v = e.value.trim(); if(v) o.push([e.getAttribute("data-eqi"), v]); }); return o; };
  T.val = function(v){ var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v); return m ? m[3] + "/" + m[2] + "/" + m[1] : v; };
  T.infosTxt = function(x){ return (x.infos || []).map(function(q){ return T.val(q[1]); }).join(" · "); };

  /* ---------- le contrôle du jour, fabriqué à partir du type ---------- */
  var D = null;
  T.oublie = function(){ D = null; };
  T.form = function(x){
    var t = T.est(x.type); if(!t) return '<div class="eqal">Ce type d’équipement n’existe plus dans Réglages.</div>';
    if(!D || D.pid !== x.id) D = {pid: x.id, t: t, r: {}, note: ""};
    D.t = t;
    var h = '<div class="eqf" onclick="event.stopPropagation()"><div class="eqtop"><b>Contrôle du jour</b><a onclick="tfEq.toutOk(this)">✓ Tout est conforme</a></div>';
    h += t.ctrls.map(function(c){
      var v = D.r[c.id], seg = function(L){ return '<span class="eqseg' + (c.t === "choix" ? " l" : "") + '" data-c="' + c.id + '">' + L.map(function(o, i){ return '<b class="' + (v === o.v ? "on " + o.s : "") + '" onclick="tfEq.rep(this,' + i + ')">' + esc(o.v) + '</b>'; }).join("") + '</span>'; };
      var lab = '<span class="eqn">' + esc(c.n) + '</span>';
      if(c.t === "ouinon") return '<div class="eqr">' + lab + seg(reps(c, t)) + '</div>';
      if(c.t === "choix") return '<div class="eqr col">' + lab + seg(c.o) + '</div>';
      if(c.t === "photo") return '<div class="eqr">' + lab + '<a class="eqph' + (v ? " on" : "") + '" onclick="tfEq.phc=\'' + c.id + '\';tfEq.photo(\'' + esc(x.id) + '\')">' + (v ? "✓ Photo ajoutée" : "📷 Ajouter") + '</a></div>';
      return '<div class="eqr">' + lab + '<span class="eqin"><input type="' + (c.t === "date" ? "date" : c.t === "texte" ? "text" : "number") + '" step="any"' + (c.t === "texte" ? "" : ' inputmode="decimal"') + ' value="' + esc(v || "") + '" oninput="tfEq.tape(this,\'' + c.id + '\')">' + (c.t === "pct" ? "%" : esc(c.u || "")) + '</span></div>';
    }).join("");
    h += '<input class="eqnote" type="text" placeholder="Note (facultatif)" value="' + esc(D.note) + '" oninput="tfEq.note(this.value)">'
      + '<div class="eqal" id="relsum"></div><button type="button" class="eqgo" onclick="tfEq.valide(this)">Enregistrer le contrôle</button>'
      + '<div class="eqbas"><a onclick="tfEq.nonacc()">Non accessible aujourd’hui</a>' + (T.annule ? '<a onclick="tfEq.oublie();tfEq.annule()">Annuler</a>' : "") + '</div></div>';
    setTimeout(T.peint, 0);
    return h;
  };
  function reps(c, t){ return c.t === "ouinon" ? [{v: "Oui", s: "ok"}, {v: "Non", s: t.rouge ? "alerte" : "conso"}] : c.o; }
  function etatDe(c, v, t){
    if(v == null || v === "") return "";
    if(c.t === "ouinon" || c.t === "choix") return (reps(c, t).filter(function(o){ return o.v === v; })[0] || {s: "ok"}).s;
    if(c.t === "nombre" || c.t === "pct"){ var n = +v; if((c.min != null && c.min !== "" && n < +c.min) || (c.max != null && c.max !== "" && n > +c.max)) return "conso"; }
    return "ok";
  }
  function bilan(){
    var o = {st: "ok", bad: [], man: [], r: [], mes: []}, t = D.t;
    t.ctrls.forEach(function(c){
      var v = D.r[c.id], s = etatDe(c, v, t);
      if(!s){ if(c.t === "ouinon" || c.t === "choix") o.man.push(c.n); return; }
      var a = c.t === "photo" ? "ajoutée" : T.val(String(v)) + (c.t === "pct" ? " %" : c.u ? " " + c.u : "");
      o.r.push([c.n, a, s]);
      if(s !== "ok"){ o.bad.push(c.n + " : " + a); if(s === "alerte" || o.st === "ok") o.st = s; }
      else if(c.t === "nombre" || c.t === "pct") o.mes.push(c.n + " : " + a);
    });
    o.txt = LIB[o.st] + (o.bad.length || o.mes.length ? " — " + o.bad.concat(o.mes).join(", ") : "") + (D.note.trim() ? " — note : " + D.note.trim() : "");
    return o;
  }
  T.peint = function(){
    if(!D) return; var b = bilan();
    document.querySelectorAll(".eqf").forEach(function(f){
      var e = f.querySelector(".eqal"); e.className = "eqal " + (b.bad.length ? b.st : ""); e.textContent = b.bad.length ? "Cet équipement passera « " + LIB[b.st] + " » : " + b.bad.join(", ") + "." : "";
    });
  };
  T.rep = function(el, i){ var s = el.parentNode, c = D.t.ctrls.filter(function(z){ return z.id === s.getAttribute("data-c"); })[0], o = reps(c, D.t)[i]; D.r[c.id] = o.v;
    s.querySelectorAll("b").forEach(function(b, k){ b.className = k === i ? "on " + o.s : ""; }); s.parentNode.classList.remove("man"); T.peint(); };
  T.tape = function(el, id){ D.r[id] = el.value; T.peint(); };
  T.note = function(v){ D.note = v; };
  T.toutOk = function(el){ D.t.ctrls.forEach(function(c){ if(c.t !== "ouinon" && c.t !== "choix") return; var i = reps(c, D.t).map(function(o){ return o.s; }).indexOf("ok"); if(i < 0) return; var s = el.closest(".eqf").querySelector('[data-c="' + c.id + '"]'); T.rep(s.children[i], i); }); };
  T.photoOk = function(){ if(!D || !T.phc) return; D.r[T.phc] = "ajoutée"; T.phc = ""; document.querySelectorAll(".eqph").forEach(function(a){ if(a.getAttribute("onclick").indexOf("'c") > -1 && D.t.ctrls.some(function(c){ return D.r[c.id] && a.getAttribute("onclick").indexOf("'" + c.id + "'") > -1; })){ a.className = "eqph on"; a.textContent = "✓ Photo ajoutée"; } }); };
  T.valide = function(el){
    var b = bilan(), f = el.closest(".eqf");
    if(b.man.length){ f.querySelectorAll(".eqseg").forEach(function(s){ if(!D.r[s.getAttribute("data-c")]) s.parentNode.classList.add("man"); }); var e = f.querySelector(".eqal"); e.className = "eqal conso"; e.textContent = "Il manque une réponse : " + b.man.join(", ") + "."; return; }
    var pid = D.pid; D = null; T.enregistre({id: pid, st: b.st, txt: b.txt, r: b.r});
  };
  T.nonacc = function(){ var pid = D.pid; D = null; T.enregistre({id: pid, st: "", txt: "Équipement non accessible ce jour", r: []}); };
  T.applique = function(x, o){ if(!o.st) return; x.statut = o.st; x.conso = 0; x.rep = o.r; };
  T.repHTML = function(x){ return (x.rep || []).map(function(q){ return '<div class="d-row"><span class="k">' + esc(q[0]) + '</span><span class="v" style="color:' + (q[2] === "ok" ? "inherit" : COUL[q[2]]) + '">' + esc(q[1]) + '</span></div>'; }).join(""); };

  /* ---------- le constructeur : panneau de droite, dans Réglages et sur le plan ---------- */
  var W = null, FIN = null, pan = null;
  function panneau(h){
    if(!pan){ pan = document.createElement("div"); pan.className = "eqov"; pan.onclick = function(e){ e.stopPropagation(); if(e.target === pan) T.ferme(); }; document.body.appendChild(pan);
      document.addEventListener("keydown", function(e){ if(e.key === "Escape" && pan.classList.contains("on")) T.ferme(); }); }
    var y = pan.firstChild ? pan.firstChild.scrollTop : 0; pan.innerHTML = '<div class="eqpan">' + h + '</div>'; pan.firstChild.scrollTop = y;
    if(!pan.classList.contains("on")) requestAnimationFrame(function(){ pan.classList.add("on"); });
  }
  T.ferme = function(){ if(pan) pan.classList.remove("on"); W = null; };
  var tete = function(t, s){ return '<div class="eqc tt"><div><h2>' + t + '</h2><p>' + s + '</p></div><button type="button" class="eqx" onclick="tfEq.ferme()" aria-label="Fermer">✕</button></div>'; };
  T.nouveau = function(fin){
    FIN = fin || FIN; W = null; var la = {}; T.tous().forEach(function(t){ la[t.id] = !t.off; });
    panneau(tete("Nouveau type d’équipement", "Pars d’un modèle de ton métier, ou de zéro.")
      + '<button type="button" class="eqc zero" onclick="tfEq.zero()"><b>+ Partir de zéro</b><small>Un nom, une icône, tes contrôles.</small></button>'
      + Object.keys(MOD).map(function(k){ var reste = MOD[k].t.some(function(m){ return !la["m_" + m[0]]; });
        return '<div class="eqc"><div class="eqtop"><b>' + MOD[k].nom + '</b>' + (reste ? '<a onclick="tfEq.prends(\'' + k + '\')">Tout ajouter</a>' : '<em>✓ dans ta liste</em>') + '</div>'
          + MOD[k].t.map(function(m, i){ var d = la["m_" + m[0]]; return '<a class="eqm" onclick="tfEq.depuis(\'' + k + '\',' + i + ')"><i>' + m[2] + '</i><b>' + m[1] + '</b><small>' + (d ? "dans ta liste" : "") + '</small></a>'; }).join("") + '</div>'; }).join(""));
  };
  T.prends = function(k){ var n = T.modele(k); T.ferme(); if(FIN) FIN("m_" + MOD[k].t[0][0], n + " type" + (n > 1 ? "s" : "") + " ajouté" + (n > 1 ? "s" : "") + " : " + MOD[k].nom); };
  T.zero = function(){ W = {id: "", nom: "", ic: "🔧", infos: [], ctrls: [{id: "c0", n: "Bon état", t: "ouinon", o: [], u: ""}], rouge: true}; dessine(); };
  T.depuis = function(k, i){ var t = duModele(k, MOD[k].t[i]), d = T.est(t.id); W = d || t; if(!d) W.neuf = MOD[k].t[i][1]; dessine(); };
  T.modifie = function(id, fin){ FIN = fin || FIN; W = T.tous().filter(function(t){ return t.id === id; })[0]; dessine(); };
  function ligne(L, c, i){
    var ctl = L === "ctrls", ks = Object.keys(REP).filter(function(k){ return ctl || k !== "photo"; }), q = "'" + L + "'," + i, sous = "";
    if(c.t === "choix") sous = '<div class="eqo">' + c.o.map(function(o, j){ return '<span>' + (ctl ? '<i style="background:' + COUL[o.s] + '" title="' + LIB[o.s] + ' : cliquer pour changer" onclick="tfEq.coul(' + i + ',' + j + ')"></i>' : "") + esc(o.v) + '<u onclick="tfEq.oSup(' + q + ',' + j + ')">✕</u></span>'; }).join("")
      + '<input placeholder="+ réponse" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur()}" onchange="tfEq.oAdd(' + q + ',this.value)"></div>';
    if(ctl && (c.t === "nombre" || c.t === "pct")) sous = '<div class="eqo nb">Normal entre <input type="number" step="any" value="' + esc(c.min) + '" oninput="tfEq.set(' + q + ',\'min\',this.value)"> et <input type="number" step="any" value="' + esc(c.max) + '" oninput="tfEq.set(' + q + ',\'max\',this.value)">' + (c.t === "nombre" ? ' unité <input value="' + esc(c.u) + '" oninput="tfEq.set(' + q + ',\'u\',this.value)">' : "%") + '</div>';
    return '<div class="eql" data-l="' + L + '" data-i="' + i + '"><div><span class="eqg" title="Glisser pour changer l’ordre" onpointerdown="tfEq.glisse(event,' + q + ')">⋮⋮</span><input class="eqnm" value="' + esc(c.n) + '" placeholder="' + (ctl ? "Ex. : Pression correcte" : "Ex. : Marque") + '" oninput="tfEq.set(' + q + ',\'n\',this.value)">'
      + '<select onchange="tfEq.set(' + q + ',\'t\',this.value,1)">' + ks.map(function(k){ return '<option value="' + k + '"' + (k === c.t ? " selected" : "") + '>' + REP[k] + '</option>'; }).join("") + '</select><button type="button" class="eqd" onclick="tfEq.sup(' + q + ')" aria-label="Retirer">✕</button></div>' + sous + '</div>';
  }
  function dessine(){
    var neuf = !W.id || W.neuf, ics = ICONES.indexOf(W.ic) < 0 ? [W.ic].concat(ICONES) : ICONES;
    panneau(tete(neuf ? "Nouveau type d’équipement" : "Modifier le type", W.neuf ? "Parti du modèle « " + esc(W.neuf) + " ». Tu changes ce que tu veux." : W.base ? "Type du modèle Nuisibles." : "Valable pour tous tes clients.")
      + '<div class="eqc"><label class="eqlb">Nom <b>*</b></label><input class="eqnom" id="eq-nom" value="' + esc(W.nom) + '" placeholder="Ex. : Extincteur" oninput="tfEq.w(\'nom\',this.value)"><label class="eqlb">Icône</label><div class="eqics">' + ics.map(function(k){ return '<a class="' + (k === W.ic ? "on" : "") + '" onclick="tfEq.w(\'ic\',\'' + k + '\',1)">' + k + '</a>'; }).join("") + '</div></div>'
      + (W.base ? '<div class="eqc"><label class="eqlb">Contrôles à chaque passage</label><p class="eqp">' + esc(W.res) + '.<br>Ce formulaire est spécialisé nuisibles : son nom et son icône se changent, ses contrôles sont fixes.</p></div>'
        : '<div class="eqc"><label class="eqlb">Infos notées une fois, à la pose</label>' + W.infos.map(function(c, i){ return ligne("infos", c, i); }).join("") + '<a class="eqadd" onclick="tfEq.add(\'infos\')">+ Ajouter une info</a></div>'
        + '<div class="eqc"><label class="eqlb">Contrôles à chaque passage</label>' + W.ctrls.map(function(c, i){ return ligne("ctrls", c, i); }).join("") + '<a class="eqadd" onclick="tfEq.add(\'ctrls\')">+ Ajouter un contrôle</a>'
        + '<p class="eqp">Écris chaque contrôle pour que « Oui » veuille dire que tout va bien.</p><div class="eqt" onclick="tfEq.w(\'rouge\',' + !W.rouge + ',1)"><span>Un « Non » passe l’équipement en rouge sur le plan<small>' + (W.rouge ? "" : "Désactivé : il passe en orange, « À surveiller ».") + '</small></span><i class="' + (W.rouge ? "on" : "") + '"></i></div></div>')
      + '<div class="eqal alerte" id="eq-err" style="margin:0"></div><div class="eqft"><button type="button" onclick="tfEq.ferme()">Annuler</button><button type="button" class="p" onclick="tfEq.sauve()">Enregistrer</button></div>');
  }
  T.w = function(k, v, r){ W[k] = v; if(r) dessine(); };
  T.set = function(L, i, k, v, r){ var c = W[L][i]; c[k] = v; if(r){ if(v === "choix" && !c.o.length) c.o = L === "ctrls" ? opts("Bon,À surveiller,À remplacer") : []; dessine(); } };
  T.sup = function(L, i){ W[L].splice(i, 1); dessine(); };
  T.add = function(L){ var n = 0; W[L].forEach(function(c){ n = Math.max(n, +c.id.slice(1) + 1); }); W[L].push({id: "c" + n, n: "", t: L === "ctrls" ? "ouinon" : "texte", o: [], u: ""}); dessine(); var e = pan.querySelectorAll('[data-l="' + L + '"] .eqnm'); e[e.length - 1].focus(); };
  T.oAdd = function(L, i, v){ var c = W[L][i]; opts(v).forEach(function(o){ if(!c.o.some(function(z){ return z.v === o.v; })) c.o.push(o); }); dessine(); var e = pan.querySelector('[data-l="' + L + '"][data-i="' + i + '"] .eqo input'); if(e) e.focus(); };
  T.oSup = function(L, i, j){ W[L][i].o.splice(j, 1); dessine(); };
  T.coul = function(i, j){ var o = W.ctrls[i].o[j]; o.s = o.s === "ok" ? "conso" : o.s === "conso" ? "alerte" : "ok"; dessine(); };
  T.glisse = function(e, L, i){ e.preventDefault(); var cible = i;
    var mv = function(ev){ var el = document.elementFromPoint(ev.clientX, ev.clientY), l = el && el.closest('.eql[data-l="' + L + '"]'); pan.querySelectorAll(".eql.vise").forEach(function(z){ z.classList.remove("vise"); }); if(l){ l.classList.add("vise"); cible = +l.getAttribute("data-i"); } };
    var up = function(){ document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); var c = W[L].splice(i, 1)[0]; W[L].splice(cible, 0, c); dessine(); };
    document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up); };
  T.sauve = function(){
    var err = function(m){ document.getElementById("eq-err").textContent = m; }, v = lire(), nom = W.nom.trim(), neuf = !W.id || W.neuf;
    if(!nom){ err("Donne un nom à ce type."); document.getElementById("eq-nom").focus(); return; }
    if(T.tous().some(function(t){ return t.id !== W.id && t.nom.toLowerCase() === nom.toLowerCase(); })){ err("Un autre type porte déjà ce nom."); return; }
    if(W.base){ v.base[W.id] = v.base[W.id] || {}; v.base[W.id].nom = nom; v.base[W.id].ic = W.ic; ecrire(v); }
    else {
      var plein = function(c){ c.n = c.n.trim(); return c.n; }; W.infos = W.infos.filter(plein); W.ctrls = W.ctrls.filter(plein);
      if(!W.ctrls.length){ err("Ajoute au moins un contrôle à faire à chaque passage."); return; }
      var seul = W.infos.concat(W.ctrls).filter(function(c){ return c.t === "choix" && c.o.length < 2; })[0]; if(seul){ err("« " + seul.n + " » : ajoute au moins deux réponses."); return; }
      W.nom = nom; if(!W.id) W.id = "t_" + Date.now(); delete W.neuf; delete W.off; if(!T.maj(W)){ err("Mémoire du navigateur pleine : le type n’est pas enregistré."); return; }
    }
    var id = W.id; T.ferme(); if(FIN) FIN(id, "« " + nom + " » " + (neuf ? "ajouté : il se pose maintenant sur les plans" : "modifié"));
  };

  /* ---------- la liste dans Réglages ---------- */
  T.liste = function(ic){
    var L = T.tous(), n = T.poses(), gr = {}; L.filter(function(t){ return !t.base; }).concat(L.filter(function(t){ return t.base; })).forEach(function(t){ var k = t.mod || "perso"; (gr[k] = gr[k] || []).push(t); });
    return '<div class="card"><div class="card-h">Types d’équipements suivis sur les plans<button class="addbtn" onclick="eqNouveau()">+ Nouveau type</button></div>'
      + '<div class="tscroll"><table class="dt eqdt"><thead><tr><th>Type</th><th>Statut</th><th>Posés</th><th>Contrôles à chaque passage</th><th style="text-align:right">Actions</th></tr></thead><tbody>'
      + Object.keys(gr).map(function(k){ var act = gr[k].some(function(t){ return !t.off; });
        return '<tr class="eqgr"><td colspan="5"><b>' + T.nomMod(k) + '</b><a onclick="eqGroupe(\'' + k + '\',' + act + ')">' + (act ? "Tout masquer" : "Tout réactiver") + '</a></td></tr>'
          + (act ? gr[k] : []).map(function(t){ var q = "'" + t.id + "'", sup = !t.base && !n[t.id] && !n["r_" + t.id];
            return '<tr onclick="eqModifie(' + q + ')"' + (t.off ? ' style="opacity:.55"' : "") + '><td><span class="eqty"><i>' + t.ic + '</i><span><b>' + esc(t.nom) + '</b><small>' + esc((t.infos || []).map(function(c){ return c.n; }).join(", ")) + '</small></span></span></td><td><span class="bdg ' + (t.off ? "b-off" : "b-on") + '">' + (t.off ? "Masqué" : "Actif") + '</span></td><td>' + (n[t.id] || 0) + '</td><td class="eqres">' + esc(t.res) + '</td>'
              + '<td onclick="event.stopPropagation()"><span class="acti"><button class="aic" title="' + (t.off ? "Réactiver" : "Masquer") + '" onclick="tfEq.masque(' + q + ',' + !t.off + ');spRender()">' + ic.eyeoff + '</button><button class="aic" title="Modifier" onclick="eqModifie(' + q + ')">' + ic.pen + '</button>' + (sup ? '<button class="aic del" title="Supprimer" onclick="arm(this,function(){tfEq.supprime(' + q + ');spRender();toast(\'Type supprimé\')})">' + ic.del + '</button>' : "") + '</span></td></tr>'; }).join(""); }).join("")
      + '</tbody></table></div><div class="tfoot"><span>Un type masqué ne se propose plus à la pose. Les équipements déjà posés restent.</span></div><span class="xlink" onclick="location.href=\'plan-appatage.html?exemple=incendie\'">Voir un plan d’exemple avec des extincteurs →</span></div>';
  };
  T.supprime = function(id){ var v = lire(); v.types = v.types.filter(function(t){ return t.id !== id; }); ecrire(v); };

  /* ---------- un plan d'exemple, créé seulement si on le demande ---------- */
  T.exemple = function(){
    var k = "Exemple Boulangerie|", P = {}; try{ P = JSON.parse(localStorage.getItem("tigerflow-plans")) || {}; }catch(e){}
    T.modele("incendie"); if(P[k]) return k;
    var fr = function(j){ var d = new Date(Date.now() - j * 864e5), z = function(n){ return ("0" + n).slice(-2); }; return z(d.getDate()) + "/" + z(d.getMonth() + 1) + "/" + String(d.getFullYear()).slice(2); };
    var l = function(a){ return '<path d="' + a + '" fill="none" stroke="#3D434E" stroke-width="4"/>'; }, tx = function(x, y, t){ return '<text x="' + x + '" y="' + y + '" font-family="sans-serif" font-weight="700" font-size="14" fill="#AEB4C0" text-anchor="middle">' + t + '</text>'; };
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" width="900" height="620"><rect width="900" height="620" fill="#FBFBFC"/><rect x="30" y="30" width="840" height="560" fill="#fff" stroke="#3D434E" stroke-width="5"/>' + l("M360 30V230M360 280V330H210M150 330H30M360 180H480M540 180H620V140M620 90V30M620 590V430H700M760 430H870") + tx(195, 190, "FOURNIL") + tx(490, 110, "PLONGE") + tx(745, 200, "CHAMBRE FROIDE") + tx(195, 470, "RÉSERVE") + tx(500, 400, "BOUTIQUE") + tx(745, 520, "LOCAL DÉCHETS") + '</svg>';
    var pose = fr(380), jour = fr(12), ON = ["Accessible et signalé", "Goupille et plombage en place", "Pression correcte"];
    var L = [[.08, .13, "extincteur", "Fournil — entrée", "Eau + additif", "6 L", "2021"], [.37, .44, "extincteur", "Fournil — près du four", "CO2", "5 kg", "2022"], [.52, .1, "bloc", "Plonge"], [.52, .82, "extincteur", "Boutique — entrée", "Eau + additif", "6 L", "2021"], [.1, .7, "extincteur", "Réserve", "Poudre ABC", "6 kg", "2014"], [.93, .6, "ria", "Boutique — fond"]];
    var fond = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    P[k] = {niveaux: [{nom: "Rez-de-chaussée", fond: fond}], fond: fond, freq: 365, seq: 6, pieces: ["Fournil", "Plonge", "Boutique", "Réserve"], postes: L.map(function(q, i){
      var t = T.est("m_" + q[2]), ko = i === 4, r = (q[2] === "extincteur" ? ON.map(function(n, j){ return [n, ko && j === 1 ? "Non" : "Oui", ko && j === 1 ? "alerte" : "ok"]; }).concat([["État général", "Bon", "ok"]]) : q[2] === "bloc" ? [["S'allume au test", "Oui", "ok"], ["Autonomie correcte", "Oui", "ok"], ["État général", "Bon", "ok"]] : [["Accessible et signalé", "Oui", "ok"], ["Pression", "4 bar", "ok"], ["Dévidoir et tuyau en bon état", "Oui", "ok"]]);
      return {id: "EQ-" + (i + 1), x: q[0], y: q[1], niv: 0, type: t.id, eq: {nom: t.nom, ic: t.ic}, zone: q[3], infos: q[4] ? [["Agent", q[4]], ["Capacité", q[5]], ["Année de fabrication", q[6]]] : [], statut: ko ? "alerte" : "ok", conso: 0, releve: jour, rep: r,
        hist: [[jour, ko ? "À traiter — Goupille et plombage en place : Non" : "Conforme" + (q[2] === "ria" ? " — Pression : 4 bar" : ""), "Karim"], [pose, "Poste installé"]]}; })};
    try{ localStorage.setItem("tigerflow-plans", JSON.stringify(P)); }catch(e){ return ""; }
    return k;
  };

  var css = document.createElement("style");
  css.textContent = ".eqf,.eqpan,.eqinf{font-family:Inter,system-ui,sans-serif;color:#171A20}.eqf{display:grid;gap:7px;width:100%;margin-top:12px}.eqtop{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:.86rem}.eqtop a,.eqbas a,.eqadd{color:#D9480F;font-weight:700;font-size:.78rem;cursor:pointer}.eqtop em{font:600 .74rem Inter;color:#1B8A46}"
    + ".eqr{display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid #E6E9EF;border-radius:11px;padding:7px 8px 7px 12px;background:#fff}.eqr.col{display:block;padding:9px 8px 8px 12px}.eqr.man{border-color:#E8930C;background:#FFFAF0}.eqn{font-size:.8rem;font-weight:600;min-width:0}.eqseg{display:inline-flex;gap:3px;background:#F1F3F7;border-radius:9px;padding:3px;flex:none}.eqseg.l{display:flex;flex-wrap:wrap;margin:7px 0 0 -4px}.eqseg b{flex:1;text-align:center;font-size:.78rem;font-weight:700;color:#5B6373;padding:8px 13px;border-radius:7px;cursor:pointer;white-space:nowrap}.eqseg.l b{padding:8px 8px}.eqseg b.on{color:#fff}.eqseg b.ok{background:#1B8A46}.eqseg b.conso{background:#B86E00}.eqseg b.alerte{background:#DC2626}"
    + ".eqin{display:inline-flex;align-items:center;gap:6px;font-size:.78rem;font-weight:600;color:#6B7280}.eqin input{width:104px;text-align:right}.eqin input[type=text],.eqin input[type=date]{width:140px;text-align:left}.eqf input,.eqinf input,.eqinf select,.eqpan input,.eqpan select{border:1px solid #DFE3EA;border-radius:9px;padding:9px 10px;font:600 .82rem Inter,system-ui,sans-serif;color:#171A20;background:#fff;min-width:0;box-sizing:border-box}.eqf .eqnote{width:100%}.eqf input:focus,.eqinf input:focus,.eqpan input:focus,.eqpan select:focus{outline:2px solid #FFB693;border-color:#FF5A1F}.eqph{font-size:.78rem;font-weight:700;color:#1E3350;border:1px solid #DFE3EA;border-radius:9px;padding:8px 12px;cursor:pointer}.eqph.on{color:#1B8A46;border-color:#BFE5CD}"
    + ".eqal{font-size:.77rem;font-weight:600;line-height:1.45;border-radius:10px;padding:9px 12px}.eqal:empty{display:none}.eqal.alerte{background:#FDF0F0;color:#B42323}.eqal.conso{background:#FFF7E6;color:#8A5300}.eqgo{border:0;border-radius:11px;background:#FF5A1F;color:#fff;font:700 .86rem Inter,system-ui,sans-serif;padding:13px;cursor:pointer;width:100%}.eqbas{display:flex;justify-content:space-between;padding:4px 2px}.eqbas a{color:#5B6373}"
    + ".eqinf{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 10px}.eqinf label{display:block;margin:0!important}.eqinf span{display:block;font-size:.7rem;font-weight:600;color:#6B7280;margin-bottom:3px}.eqinf input,.eqinf select{width:100%!important;margin:0!important}"
    + ".eqov{position:fixed;inset:0;z-index:900;background:rgba(16,18,24,.45);opacity:0;pointer-events:none;transition:opacity .2s}.eqov.on{opacity:1;pointer-events:auto}.eqpan{position:absolute;top:0;right:0;bottom:0;width:min(640px,100%);background:#F4F5F8;padding:18px;box-sizing:border-box;overflow:auto;display:flex;flex-direction:column;gap:13px;transform:translateX(30px);transition:transform .2s}.eqov.on .eqpan{transform:none}.eqc{background:#fff;border:1px solid #E9ECF1;border-radius:14px;padding:16px 18px;flex:none}.eqc.tt{display:flex;justify-content:space-between;align-items:flex-start;border-left:4px solid #FF5A1F}.eqc h2{font-size:1.05rem;margin:0;color:#171A20}.eqc p{font-size:.8rem;color:#6B7280;margin:4px 0 0;line-height:1.5}.eqx{border:1px solid #E3E7EE;background:#fff;border-radius:9px;width:36px;height:36px;cursor:pointer;flex:none}.eqc.zero{text-align:left;cursor:pointer;border:1.5px dashed #FFB693;font-family:inherit}.eqc.zero b{display:block;color:#D9480F;font-size:.92rem}.eqc.zero small{color:#6B7280;font-size:.78rem}"
    + ".eqm{display:flex;align-items:center;gap:11px;padding:8px 6px;border-top:1px solid #F0F1F4;cursor:pointer;font-size:.84rem}.eqm:first-of-type{margin-top:8px}.eqm:hover{background:#FFF8F4}.eqm b{flex:1;font-weight:600}.eqm small{color:#1B8A46;font-weight:600}.eqm i,.eqty i{font-style:normal;width:36px;height:36px;border-radius:10px;background:#F3F5F8;display:inline-flex;align-items:center;justify-content:center;font-size:18px;flex:none}.eqlb{display:block;font-size:.77rem;font-weight:700;color:#3D434E;margin:0 0 7px}.eqlb b{color:#DC2626}.eqnom{width:100%;margin-bottom:14px}.eqics{display:flex;flex-wrap:wrap;gap:6px}.eqics a{width:38px;height:38px;border-radius:10px;border:1.5px solid #E3E7EE;display:flex;align-items:center;justify-content:center;font-size:18px;cursor:pointer}.eqics a.on{border-color:#FF5A1F;background:#FFF3EC}"
    + ".eql{padding:7px 0;border-bottom:1px solid #F0F1F4}.eql.vise{background:#FFF3EC}.eql>div:first-child{display:flex;align-items:center;gap:7px}.eqg{color:#B3BAC6;cursor:grab;padding:8px 2px;letter-spacing:-2px;touch-action:none}.eqnm{flex:1}.eql select{width:122px}.eqd{border:0;background:none;color:#8A91A0;cursor:pointer;padding:9px 6px}.eqo{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:7px 0 3px 22px;font-size:.77rem;font-weight:600;color:#3D434E}.eqo span{display:inline-flex;align-items:center;gap:6px;background:#F3F5F8;border-radius:8px;padding:6px 9px}.eqo i{width:13px;height:13px;border-radius:50%;cursor:pointer}.eqo u{text-decoration:none;color:#8A91A0;cursor:pointer}.eqo input{width:100px;padding:6px 9px;font-size:.77rem}.eqo.nb input{width:68px}.eqadd{display:inline-block;padding:11px 0 2px}.eqt{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:.82rem;font-weight:600;margin-top:12px;cursor:pointer}.eqt small{display:block;color:#6B7280;font-weight:500}.eqt i{width:42px;height:24px;border-radius:20px;background:#CDD3DD;position:relative;flex:none}.eqt i:after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .15s}.eqt i.on{background:#12A66A}.eqt i.on:after{left:21px}.eqft{display:flex;gap:10px;flex:none}.eqft button{flex:1;border:1px solid #E0E4EB;background:#fff;border-radius:11px;padding:13px;font:700 .86rem Inter,system-ui,sans-serif;cursor:pointer}.eqft .p{background:#FF5A1F;border-color:#FF5A1F;color:#fff}"
    + ".eqty{display:flex;align-items:center;gap:12px}.eqty b,.eqty small{display:block}.eqty small,.eqres{color:#6B7280;font-size:.76rem;font-weight:500}.eqdt .eqgr td{background:#F7F8FA;font-size:.76rem;cursor:default}.eqgr a{float:right;color:#D9480F;font-weight:700;cursor:pointer}@media(max-width:560px){.eqpan{padding:10px}.eqc{padding:14px 12px}.eql select{width:104px}}";
  document.head.appendChild(css);
})();
