/* TigerFlow : types d'équipements tous métiers (Réglages, Plan du site, appli technicien, rapport).
   Un type = nom, icône, infos notées à la pose, contrôles à chaque passage.
   Les 7 types nuisibles gardent leurs formulaires propres ; les types construits vivent à côté.
   Stockage : tigerflow-types-equip = {types:[...], base:{pa:{off,nom,ic}}}. Sur le plan : x.eq = {nom, ic}, x.infos = [[nom, valeur]]. */
(function(){
  var CLE = "tigerflow-types-equip", T = window.tfEq = {};
  var esc = T.esc = function(v){ return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var REP = {ouinon: "Oui / Non", choix: "Choix", nombre: "Nombre", pct: "Pourcentage", date: "Date", texte: "Texte", photo: "Photo", titre: "Titre"};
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
  var PU_PA = [["idx", "Indices"], ["abm", "Poste abîmé / disparu"], ["rmp", "Bloc remplacé"], ["reco", "Conseil au client"], ["note", "Note interne"], ["ph", "Photo"]];
  var PUCES = {pa: PU_PA, mon: PU_PA, mec: [["rea", "Réarmé"], ["apc", "Appât changé"], ["vide", "Déclenché à vide"], ["abm", "Piège abîmé / disparu"], ["note", "Note interne"], ["ph", "Photo"]]};
  var MOD = T.MOD = {
    incendie: {nom: "Sécurité incendie", ic: "🧯", t: [
      ["extincteur", "Extincteur", "🧯", ["Agent|choix|Eau + additif,Poudre ABC,CO2", "Capacité|texte", "N° de série|texte", "Année de fabrication|nombre"], ["Accès|titre", "Accessible et signalé|ouinon", "Bien fixé, à la bonne hauteur|ouinon", "Appareil|titre", "Goupille et plombage en place|ouinon", "Pression correcte (aiguille dans le vert)|ouinon", "Flexible et diffuseur en bon état|ouinon", "Étiquette de vérification à jour|ouinon", ETAT],
        ["Rechargé|lot", "Scellé changé", "Remplacé par un neuf", "Manquant ou déplacé|texte|1"], ["Poids relevé|kg"]],
      ["bloc", "Bloc de secours", "💡", ["Marque|texte", "Puissance|texte"], ["S'allume au test|ouinon", "Autonomie correcte|ouinon", ETAT]],
      ["ria", "Robinet d'incendie armé", "💧", ["Diamètre|texte", "Longueur du tuyau|texte"], ["Accessible et signalé|ouinon", "Pression|nombre||bar", "Dévidoir et tuyau en bon état|ouinon"]],
      ["fumee", "Détecteur de fumée", "🚨", ["Marque|texte", "Alimentation|choix|Pile,Secteur"], ["Test sonore réussi|ouinon", "Tête propre|ouinon"]],
      ["declencheur", "Déclencheur manuel", "🔔", ["Zone d'alarme|texte"], ["Accessible et signalé|ouinon", "Test de déclenchement réussi|ouinon"]]]},
    plomberie: {nom: "Plomberie", ic: "🚿", t: [
      ["chauffeeau", "Chauffe-eau", "🚿", ["Marque|texte", "Capacité|texte", "Année de pose|nombre"], ["Groupe de sécurité fonctionne|ouinon", "Aucune fuite|ouinon", "Température de l'eau|nombre||°C", ETAT]],
      ["adoucisseur", "Adoucisseur", "🧂", ["Marque|texte", "Volume de résine|texte"], ["Niveau de sel|pct", "Dureté de l'eau|nombre||°f", "Réglage correct|ouinon"]],
      ["reducteur", "Réducteur de pression", "🧭", ["Diamètre|texte"], ["Pression après réducteur|nombre||bar", "Aucune fuite|ouinon"]],
      ["disconnecteur", "Disconnecteur", "🔩", ["Marque|texte", "Diamètre|texte", "N° de série|texte"], ["Test d'étanchéité réussi|ouinon", "Vidange libre|ouinon", ETAT]],
      ["vanne", "Vanne d'arrêt", "🚰", ["Diamètre|texte", "Ce qu'elle coupe|texte"], ["Accessible et repérée|ouinon", "Se manœuvre bien|ouinon", "Aucune fuite|ouinon"]]]},
    clim: {nom: "Chauffage et clim", ic: "🔥", t: [
      ["chaudiere", "Chaudière", "🔥", ["Marque|texte", "Modèle|texte", "N° de série|texte", "Énergie|choix|Gaz,Fioul,Bois ou granulés", "Puissance (kW)|nombre", "Année de pose|nombre"], ["Sécurité|titre", "Aucune fuite de gaz ou de fioul|ouinon", "Ventilation du local correcte|ouinon", "Conduit de fumée en bon état|ouinon", "Fonctionnement|titre", "Allumage correct|ouinon", "Aucune fuite d'eau|ouinon", "Vase d'expansion correct|ouinon", ETAT],
        ["Brûleur nettoyé", "Ramonage fait", "Pièce remplacée|texte", "Fuite constatée|texte|1"], ["Pression du circuit|bar", "Température des fumées|°C", "CO ambiant|ppm", "Rendement|%"]],
      ["pac", "Pompe à chaleur", "♨️", ["Marque|texte", "Modèle|texte", "N° de série|texte", "Type|choix|Air / eau,Air / air,Géothermie", "Fluide|texte", "Charge de fluide (kg)|nombre", "Année de pose|nombre"], ["Étanchéité|titre", "Contrôle d'étanchéité fait|ouinon", "Aucune trace d'huile|ouinon", "Fonctionnement|titre", "Dégivrage correct|ouinon", "Évacuation des condensats correcte|ouinon", "Bruit normal|ouinon", ETAT],
        ["Filtres nettoyés", "Unité extérieure nettoyée", "Appoint de fluide|lot", "Fuite détectée|texte|1"], ["Température de départ|°C", "Température de retour|°C", "Pression du circuit|bar"]],
      ["climatiseur", "Climatiseur", "❄️", ["Marque|texte", "Fluide|texte", "Puissance|texte"], ["Filtres propres|ouinon", "Évacuation des condensats correcte|ouinon", "Température de soufflage|nombre||°C", ETAT]],
      ["vmc", "VMC", "🌀", ["Type|choix|Simple flux,Double flux"], ["Aspiration correcte|ouinon", "Bouches propres|ouinon", "Bruit normal|ouinon"]]]},
    assain: {nom: "Assainissement", ic: "🛢️", t: [
      ["bac", "Bac à graisse", "🛢️", ["Volume|texte"], ["Remplissage|pct", "Couvercle en place|ouinon", "Écoulement normal|ouinon"]],
      ["pompe", "Pompe de relevage", "⚙️", ["Marque|texte", "Puissance|texte"], ["Démarre au test|ouinon", "Flotteur libre|ouinon", ETAT]],
      ["fosse", "Fosse septique", "🕳️", ["Volume|texte"], ["Hauteur de boues|pct", "Préfiltre propre|ouinon", "Écoulement normal|ouinon"]]]},
    elec: {nom: "Électricité", ic: "⚡", t: [
      ["tableau", "Tableau électrique", "⚡", ["Marque|texte", "Puissance|texte", "Année de pose|nombre"], ["Différentiels testés|ouinon", "Circuits repérés|ouinon", "Aucun échauffement|ouinon", ETAT]],
      ["borne", "Prise de recharge", "🔌", ["Marque|texte", "Puissance|texte", "N° de série|texte"], ["Charge au test|ouinon", "Câble et prise en bon état|ouinon", "Protection testée|ouinon"]],
      ["groupe", "Groupe électrogène", "🔋", ["Marque|texte", "Puissance|texte"], ["Démarre au test|ouinon", "Niveau de carburant|pct", "Batterie correcte|ouinon", ETAT]]]},
    ascenseurs: {nom: "Ascenseurs", ic: "🛗", t: [
      ["ascenseur", "Ascenseur", "🛗", ["Marque|texte", "Charge maximale|texte", "Niveaux desservis|nombre", "Année de pose|nombre"], ["Portes fonctionnent|ouinon", "Arrêt précis aux étages|ouinon", "Appel de secours testé|ouinon", "Éclairage de cabine correct|ouinon", ETAT]],
      ["montecharge", "Monte-charge", "📦", ["Marque|texte", "Charge maximale|texte"], ["Portes fonctionnent|ouinon", "Arrêt d'urgence testé|ouinon", ETAT]],
      ["escalier", "Escalier mécanique", "↗️", ["Marque|texte", "Hauteur|texte"], ["Arrêt d'urgence testé|ouinon", "Main courante synchrone|ouinon", "Marches et peignes en bon état|ouinon"]]]},
    portes: {nom: "Portes et portails", ic: "🚪", t: [
      ["porteauto", "Porte piétonne automatique", "🚪", ["Marque|texte", "Année de pose|nombre"], ["Ouverture et fermeture correctes|ouinon", "Détection de présence testée|ouinon", "Ouverture de secours testée|ouinon", ETAT]],
      ["portail", "Portail motorisé", "🚧", ["Marque|texte", "Type|choix|Battant,Coulissant"], ["Cellules testées|ouinon", "Arrêt sur obstacle|ouinon", "Déverrouillage manuel correct|ouinon", ETAT]],
      ["rideau", "Rideau métallique", "🏪", ["Marque|texte", "Dimensions|texte"], ["Monte et descend bien|ouinon", "Arrêt antichute en bon état|ouinon", "Manœuvre de secours correcte|ouinon"]]]},
    piscines: {nom: "Piscines", ic: "🏊", t: [
      ["filtration", "Pompe et filtre", "🌀", ["Marque|texte", "Débit|texte"], ["Pression du filtre|nombre||bar", "Aucune fuite|ouinon", "Panier propre|ouinon", ETAT]],
      ["eau", "Qualité de l'eau", "🏊", ["Volume du bassin|texte", "Traitement|choix|Chlore,Sel,Brome"], ["pH|nombre", "Chlore libre|nombre||mg/L", "Température|nombre||°C", "Eau claire|ouinon"]],
      ["localpiscine", "Local technique", "🧰", ["Emplacement de la clé|texte"], ["Propre et ventilé|ouinon", "Produits rangés|ouinon", "Coffret électrique en bon état|ouinon"]]]},
    /* 25/12 (Jo : « pourquoi ici j'ai pas le truc Ekomille comme on a vu ») : l'Ekomille construit brique par brique, tout se modifie.
       Le type nuisible d'origine « Ekomille » garde sa fiche fixe pour les appareils déjà posés. */
    nuisplus: {nom: "Nuisibles", ic: "🪤", t: [
      ["appatage", "Poste d'appâtage", "🐀", ["Produit posé|texte"], ["Consommation|pct", "Indices de présence|choix|Aucun,Crottes,Grignotage,Rongeur vu", ETAT],
        ["Bloc remplacé|prod", "Poste nettoyé", "Poste déplacé|texte", "Poste abîmé ou disparu|texte|1"], []],
      ["deiv", "DEIV", "💡", ["Nombre de tubes|nombre"], ["Captures|titre", "Mouches|nombre", "Moucherons|nombre", "Guêpes|nombre", "Autres insectes|nombre", "Entretien|titre", "Plaque de glu changée|ouinon", "Tubes changés|ouinon", ETAT],
        ["Appareil nettoyé", "Appareil en panne|texte|1"], []],
      ["mecanique", "Piège mécanique", "🪤", [], ["Capture|choix|Aucune,Souris,Rat,Autre", "Réarmé|ouinon", "Appât changé|ouinon", ETAT],
        ["Déclenché à vide", "Piège déplacé|texte", "Piège abîmé ou disparu|texte|1"], []],
      ["glu", "Piège glu blattes", "🪳", [], ["Plaque changée|ouinon", "Stade observé|choix|Aucun,Larves,Adultes,Les deux", ETAT],
        ["Piège déplacé|texte", "Piège abîmé ou disparu|texte|1"], ["Blattes capturées"]],
      ["pheromones", "Piège phéromones", "🦋", ["Insecte ciblé|texte"], ["Capsule changée|ouinon", "Plaque changée|ouinon", ETAT],
        ["Piège déplacé|texte", "Piège abîmé ou disparu|texte|1"], ["Insectes capturés"]],
      ["monitoring", "Monitoring", "📊", [], ["Grignotage|pct", "Indices de présence|choix|Aucun,Crottes,Grignotage,Rongeur vu", ETAT],
        ["Bloc remplacé|prod", "Poste déplacé|texte", "Poste abîmé ou disparu|texte|1"], []],
      ["ekomille", "Ekomille", "🪤", ["N° de série|texte", "Emplacement précis|texte"], ["Espèce|choix|Souris,Rat,Autre", "Entretien de l’appareil|titre", "Bac de collecte vidé|ouinon", "Liquide conservateur (Ekofix)|choix|RAS,Complété,Changé", "Graines / appât rechargés|ouinon", ETAT],
        ["Appareil nettoyé", "Déplacé|texte", "Appareil abîmé|texte|1"], ["Rongeurs capturés"]]]}
  };
  var ICONES = "🧯 💡 💧 🚨 🔔 🚪 🔧 🔥 ❄️ 🌀 ⚙️ 🛢️ 🕳️ ⚡ 📷 🔒 🛗 🌿 🐀 🪤 🧰".split(" ");
  /* une réponse « À surveiller » passe en orange, « À remplacer » en rouge ; l'utilisateur peut changer la couleur */
  function devine(v){ return /remplac|mauvais|h\.?s\.?$|hors|trait|cass|fuite|danger/i.test(v) ? "alerte" : /surveill|moyen|us[ée]|faible|pr[ée]voir/i.test(v) ? "conso" : "ok"; }
  var opts = function(s){ return String(s || "").split(",").map(function(v){ return v.trim(); }).filter(Boolean).map(function(v){ return {v: v, s: devine(v)}; }); };
  function champ(s, i){ var p = s.split("|"); return {id: "c" + i, n: p[0], t: p[1], o: opts(p[2]), u: p[3] || ""}; }
  /* 25/12 (Jo : « sur tous les matériels, marque et modèle ») : les 3 infos communes à tout matériel, d'office, supprimables */
  var COM = T.COM = ["Marque", "Modèle", "N° de série"], COMRX = T.COMRX = /^(marque|mod[èe]le|n° de s[ée]rie)$/i;
  function avecCom(L){ return COM.filter(function(n){ return !L.some(function(s){ return s.split("|")[0].toLowerCase() === n.toLowerCase(); }); }).map(function(n){ return n + "|texte"; }).concat(L)
    .sort(function(a, b){ var ia = COM.indexOf(a.split("|")[0]), ib = COM.indexOf(b.split("|")[0]); return (ia < 0 ? 9 : ia) - (ib < 0 ? 9 : ib); }); }
  function duModele(mk, m){ var t = {id: "m_" + m[0], com: 1, nom: m[1], ic: m[2], infos: avecCom(m[3]).map(champ), ctrls: m[4].map(champ), rouge: true, mod: mk};
    if(m[5]){ t.cst = {on: 1, ok: "Conforme", su: "À surveiller", na: "Non accessible"}; t.past = m[5].map(function(z, i){ var p = z.split("|"); return {id: "p" + i, n: p[0], f: p[1] || "", w: p[2] ? 1 : 0}; }); t.cpt = (m[6] || []).map(function(z, i){ var p = z.split("|"); return {id: "k" + i, n: p[0], u: p[1] || "", max: p[2] || ""}; }); }
    return t; }

  function lire(){ var v = null; try{ v = JSON.parse(localStorage.getItem(CLE)); }catch(e){} v = v && typeof v === "object" ? v : {}; v.types = v.types || []; v.base = v.base || {};
    var ch = false; v.types.forEach(function(t){ if(!t || t.com) return; t.com = 1; ch = true; t.infos = t.infos || [];
      var mx = 0; t.infos.forEach(function(c){ var n = +String(c.id).slice(1); if(n > mx) mx = n; });
      ["Marque", "Modèle", "N° de série"].slice().reverse().forEach(function(n){ if(!t.infos.some(function(c){ return String(c.n).toLowerCase() === n.toLowerCase(); })) t.infos.unshift({id: "c" + (++mx), n: n, t: "texte", o: [], u: ""}); }); });
    /* 30/12 (patron : « c'est pas cohérent », « fais le ») : plus de verrou. Les 7 équipements nuisibles prennent d'office la fiche réglable (celle des Réglages), sous le même nom ; l'ancien type fixe est masqué, ses équipements déjà posés gardent leur fiche. Une seule fois. */
    if(!v.mig7){ v.mig7 = 1; ch = true; var N7 = {pa: "appatage", div: "deiv", eko: "ekomille", mec: "mecanique", glu: "glu", phe: "pheromones", mon: "monitoring"};
      BASE.forEach(function(b){ var o = v.base[b[0]] = v.base[b[0]] || {}; if(o.rpl) return; var m = MOD.nuisplus.t.filter(function(z){ return z[0] === N7[b[0]]; })[0]; if(!m) return;
        var t = duModele("nuisplus", m), d = v.types.filter(function(z){ return z.id === t.id; })[0];
        if(!d){ t.nom = o.nom || b[1]; t.ic = o.ic || b[2]; if(o.prix) t.prix = o.prix; if(o.pose) t.pose = o.pose; if(o.off) t.off = 1;
          (o.ctrls || []).forEach(function(c, i){ var c2 = JSON.parse(JSON.stringify(c)); c2.id = "x" + i; t.ctrls.push(c2); }); v.types.push(t); }
        o.off = 1; o.rpl = 1; }); }
    if(ch){ try{ localStorage.setItem(CLE, JSON.stringify(v)); }catch(e){} }
    return v; }
  function ecrire(v){ try{ localStorage.setItem(CLE, JSON.stringify(v)); return true; }catch(e){ return false; } }
  T.est = function(id){ return lire().types.filter(function(t){ return t.id === id; })[0] || null; };
  T.tous = function(){
    var v = lire();
    return BASE.map(function(b){ var o = v.base[b[0]] || {}; return {id: b[0], nom: o.nom || b[1], ic: o.ic || b[2], off: !!o.off, rpl: !!o.rpl, base: true, mod: "nuisibles", res: b[3] + ((o.ctrls || []).length ? " + " + o.ctrls.map(function(c){ return c.n; }).join(", ") : ""), res0: b[3], perso: !!(o.nom || o.ic), prix: o.prix || "", pose: o.pose || "", ctrls: JSON.parse(JSON.stringify(o.ctrls || [])), puces: JSON.parse(JSON.stringify(o.puces || {})), infos: []}; })
      .concat(v.types.map(function(t){ t.res = (t.past || []).concat(t.cpt || [], t.ctrls.filter(function(c){ return c.t !== "titre"; })).map(function(c){ return c.n; }).join(", ") || "Constat en 3 boutons"; return t; }));
  };
  T.prm = function(id){ return T.est(id) || T.tous().filter(function(t){ return t.id === (id || "pa"); })[0] || {}; };
  T.actifs = function(){ return T.tous().filter(function(t){ return !t.off; }); };
  T.nuisibles = function(){ return T.actifs().some(function(t){ return t.base; }); };
  T.nomMod = function(k){ return k === "nuisibles" ? "Nuisibles" : MOD[k] ? MOD[k].nom : "Mes équipements"; };
  T.maj = function(t){ var v = lire(), i = v.types.map(function(z){ return z.id; }).indexOf(t.id); delete t.res; if(i > -1) v.types[i] = t; else v.types.push(t); return ecrire(v); };
  T.modele = function(k){ var v = lire(), n = 0; MOD[k].t.forEach(function(m){ var t = duModele(k, m), d = v.types.filter(function(z){ return z.id === t.id; })[0]; if(!d){ v.types.push(t); n++; } else if(d.off){ delete d.off; n++; } }); ecrire(v); return n; };
  T.masque = function(id, off){ var v = lire(), t = v.types.filter(function(z){ return z.id === id; })[0]; if(!t) t = v.base[id] = v.base[id] || {}; if(off) t.off = 1; else delete t.off; ecrire(v); };
  T.poses = function(){ var n = {}; try{ var P = JSON.parse(localStorage.getItem("tigerflow-plans")) || {}; Object.keys(P).forEach(function(k){ ((P[k] || {}).postes || []).forEach(function(x){ var t = x.type || "pa"; n[t] = (n[t] || 0) + (x.retire ? 0 : 1); if(x.retire) n["r_" + t] = 1; }); }); }catch(e){} return n; };
  T.freq = function(f){ return +f === 365 ? "12 mois" : +f === 180 ? "6 mois" : f + " jours"; };

  /* ---------- infos notées à la pose ---------- */
  T.infosForm = function(t, vals){
    var V = {}; (vals || []).forEach(function(q){ V[q[0]] = q[1]; });
    return '<div class="eqinf">' + ((t.hid || {}).infos ? [] : t.infos).map(function(c){
      var v = V[c.n] == null ? "" : V[c.n], a = ' data-eqi="' + esc(c.n) + '"';
      return '<label><span>' + esc(c.n) + '</span>' + (c.t === "choix" || c.t === "ouinon"
        ? '<select' + a + '><option value="">—</option>' + (c.t === "choix" ? c.o.map(function(o){ return o.v; }) : ["Oui", "Non"]).map(function(o){ return '<option' + (o === v ? " selected" : "") + '>' + esc(o) + '</option>'; }).join("") + '</select>'
        : '<input' + a + ' type="' + (c.t === "date" ? "date" : c.t === "nombre" || c.t === "pct" ? "number" : "text") + '" step="any" value="' + esc(v) + '">') + '</label>';
    }).join("") + '</div>';
  };
  /* 30/12 : les 4 champs communs à toute pose (bureau, plan, téléphone) et à « Modifier » : mêmes champs partout */
  T.FX = [["ref", "Référence", "text"], ["achat", "Date d’achat", "date"], ["service", "Date de mise en service", "date"], ["gar", "Date de fin de garantie", "date"]];
  T.fxForm = function(fx, js){ fx = fx || {}; return '<div class="eqinf"' + (js ? ' oninput="' + esc(js) + '" onchange="' + esc(js) + '"' : "") + '>' + T.FX.map(function(q){ return '<label><span>' + q[1] + '</span><input type="' + q[2] + '" data-fx="' + q[0] + '" value="' + esc(fx[q[0]] || "") + '"></label>'; }).join("") + '</div>'; };
  T.fxLit = function(box){ var o = {}; if(box) box.querySelectorAll("[data-fx]").forEach(function(e){ var v = e.value.trim(); if(v) o[e.getAttribute("data-fx")] = v; }); return o; };
  T.infosLit = function(box){ var o = []; if(box) box.querySelectorAll("[data-eqi]").forEach(function(e){ var v = e.value.trim(); if(v) o.push([e.getAttribute("data-eqi"), v]); }); return o; };
  T.val = function(v){ var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v); return m ? m[3] + "/" + m[2] + "/" + m[1] : v; };
  T.infosTxt = function(x){ return (x.infos || []).map(function(q){ return T.val(q[1]); }).join(" · "); };

  /* ---------- le contrôle du jour, fabriqué à partir du type ---------- */
  var D = null;
  T.oublie = function(){ D = null; };
  T.form = function(x){
    var t = T.est(x.type); if(!t) return '<div class="eqal">Ce type d’équipement n’existe plus dans Réglages.</div>';
    if(!D || D.pid !== x.id) D = {pid: x.id, t: t, r: {}, note: "", k: "ok", p: {}, c: {}};
    D.t = t; D.av = x.statut;
    var HI = t.hid || {}, K = t.cst && t.cst.on ? t.cst : null, PA = HI.past ? [] : t.past || [], CP = HI.cpt ? [] : t.cpt || [], CT = HI.ctrls ? [] : t.ctrls, CAT = Object.keys(window.PRODCAT || {}), aCtl = CT.some(function(c){ return c.t === "ouinon" || c.t === "choix"; });
    var h = '<div class="eqf" onclick="event.stopPropagation()"><div class="eqtop"><b>Contrôle du jour</b>' + (aCtl ? '<a onclick="tfEq.toutOk(this)">✓ Tout est conforme</a>' : "") + '</div>';
    if(K) h += '<div class="eqk3">' + [["ok", "✓", K.ok || "Conforme"], ["su", "⚠️", K.su || "À surveiller"], ["na", "🚫", K.na || "Non accessible"]].map(function(q){ return '<a class="' + (D.k === q[0] ? "on " + q[0] : "") + '" onclick="tfEq.kst(this,\'' + q[0] + '\')"><i>' + q[1] + '</i>' + esc(q[2]) + '</a>'; }).join("") + '</div>';
    if(PA.length) h += '<div class="eqpa">' + PA.map(function(q){ return '<a class="' + (D.p[q.id] ? "on" : "") + (q.w ? " w" : "") + '" onclick="tfEq.pst(this,\'' + q.id + '\')">' + esc(q.n) + '</a>'; }).join("") + '</div>'
      + PA.filter(function(q){ return q.f; }).map(function(q){ var v = D.p[q.id + "_v"] || "", g = D.p[q.id + "_q"] || "", ev = ' onclick="event.stopPropagation()" oninput="tfEq.pv(\'' + q.id;
        return '<div class="eqpf" data-p="' + q.id + '"' + (D.p[q.id] ? "" : " hidden") + '>' + (q.f === "lot" || q.f === "prod" ? '<label>' + (q.f === "lot" ? "N° de lot" : "Produit") + '<input value="' + esc(v) + '"' + (q.f === "prod" ? ' list="eqprods" placeholder="' + (CAT.length ? "Choisis dans le catalogue" : "Nom du produit") + '"' : "") + ev + '_v\',this.value)"></label><label>Quantité<input value="' + esc(g) + '"' + ev + '_q\',this.value)"></label>' : '<label class="l1">' + esc(q.n) + '<input value="' + esc(v) + '" placeholder="Précise…"' + ev + '_v\',this.value)"></label>') + '</div>'; }).join("");
    if(PA.some(function(q){ return q.f === "prod"; })) h += '<datalist id="eqprods">' + CAT.map(function(n){ return '<option value="' + esc(n) + '">'; }).join("") + '</datalist>';
    if(CP.length) h += '<div class="eqcp">' + CP.map(function(q){ return '<label><input type="number" step="any" inputmode="decimal" value="' + esc(D.c[q.id] == null ? "" : D.c[q.id]) + '" placeholder="—" onclick="event.stopPropagation()" oninput="tfEq.cv(\'' + q.id + '\',this.value)"><span>' + esc(q.n) + (q.u ? " (" + esc(q.u) + ")" : "") + '</span></label>'; }).join("") + '</div>';
    h += CT.map(function(c){
      var v = D.r[c.id], seg = function(L){ return '<span class="eqseg' + (c.t === "choix" ? " l" : "") + '" data-c="' + c.id + '">' + L.map(function(o, i){ return '<b class="' + (v === o.v ? "on " + o.s : "") + '" onclick="tfEq.rep(this,' + i + ')">' + esc(o.v) + '</b>'; }).join("") + '</span>'; };
      var lab = '<span class="eqn">' + esc(c.n) + '</span>';
      if(c.t === "titre") return '<div class="eqtt">' + esc(c.n) + '</div>';
      if(c.t === "ouinon") return '<div class="eqr">' + lab + seg(reps(c, t)) + '</div>';
      if(c.t === "choix") return '<div class="eqr col">' + lab + seg(c.o) + '</div>';
      if(c.t === "photo") return '<div class="eqr">' + lab + '<a class="eqph' + (v ? " on" : "") + '" onclick="tfEq.phc=\'' + c.id + '\';tfEq.photo(\'' + esc(x.id) + '\')">' + (v ? "✓ Photo ajoutée" : "📷 Ajouter") + '</a></div>';
      return '<div class="eqr">' + lab + '<span class="eqin"><input type="' + (c.t === "date" ? "date" : c.t === "texte" ? "text" : "number") + '" step="any"' + (c.t === "texte" ? "" : ' inputmode="decimal"') + ' value="' + esc(v || "") + '" oninput="tfEq.tape(this,\'' + c.id + '\')">' + (c.t === "pct" ? "%" : esc(c.u || "")) + '</span></div>';
    }).join("");
    h += '<input class="eqnote" type="text" placeholder="Note (facultatif)" value="' + esc(D.note) + '" oninput="tfEq.note(this.value)">'
      + '<div class="eqal" id="relsum"></div><button type="button" class="eqgo" onclick="tfEq.valide(this)">Enregistrer le contrôle</button>'
      + '<div class="eqbas">' + (K ? "" : '<a onclick="tfEq.nonacc()">Non accessible aujourd’hui</a>') + (T.annule ? '<a onclick="tfEq.oublie();tfEq.annule()">Annuler</a>' : "") + '</div></div>';
    setTimeout(T.peint, 0);
    return h;
  };
  /* pastilles du relevé nuisibles : masquées ou renommées dans Réglages */
  T.puces = function(h, type){
    var P = T.prm(type).puces || {}; if(!Object.keys(P).length) return h;
    var d = document.createElement("template"); d.innerHTML = h;
    d.content.querySelectorAll(".relchips a[data-c], .pbchips a[data-c]").forEach(function(a){ var q = P[a.getAttribute("data-c")]; if(!q) return; if(q.off) a.remove(); else if(q.n) a.textContent = q.n; });
    return d.innerHTML;
  };
  T.puce = function(c, k, v){ var q = W.puces[c] = W.puces[c] || {}; if(v) q[k] = v; else delete q[k]; if(k === "off") dessine(); };
  var PV = {};
  T.plusForm = function(x){
    if(x.eq) return ""; var cs = T.prm(x.type).ctrls || []; if(!cs.length) return "";
    var V = PV[x.id] = PV[x.id] || {}, q = "'" + esc(x.id) + "'";
    return '<div class="eqf eqplus" onclick="event.stopPropagation()"><div class="eqtop"><b>Tes contrôles</b></div>' + cs.map(function(c){
      var v = V[c.id], lab = '<span class="eqn">' + esc(c.n) + '</span>', L = c.t === "choix" ? c.o.map(function(o){ return o.v; }) : ["Oui", "Non"];
      if(c.t === "ouinon" || c.t === "choix" || c.t === "photo") return '<div class="eqr' + (c.t === "choix" ? " col" : "") + '">' + lab + '<span class="eqseg' + (c.t === "choix" ? " l" : "") + '">' + L.map(function(o){ return '<b class="' + (v === o ? "on ok" : "") + '" onclick="tfEq.plusRep(this,' + q + ',\'' + c.id + '\')">' + esc(o) + '</b>'; }).join("") + '</span></div>';
      return '<div class="eqr">' + lab + '<span class="eqin"><input type="' + (c.t === "date" ? "date" : c.t === "texte" ? "text" : "number") + '" step="any" value="' + esc(v || "") + '" oninput="tfEq.plusSet(' + q + ',\'' + c.id + '\',this.value)">' + (c.t === "pct" ? "%" : esc(c.u || "")) + '</span></div>';
    }).join("") + '</div>';
  };
  T.plusSet = function(pid, cid, v){ (PV[pid] = PV[pid] || {})[cid] = v; };
  T.plusRep = function(el, pid, cid){ var on = el.classList.contains("on"); el.parentNode.querySelectorAll("b").forEach(function(b){ b.className = ""; }); if(!on) el.className = "on ok"; T.plusSet(pid, cid, on ? "" : el.textContent); };
  T.plusPrend = function(x){
    var V = PV[x.id] || {}, r = []; delete PV[x.id]; if(x.eq) return {r: [], txt: ""};
    (T.prm(x.type).ctrls || []).forEach(function(c){ var v = String(V[c.id] == null ? "" : V[c.id]).trim(); if(v) r.push([c.n, T.val(v) + (c.t === "pct" ? " %" : c.u ? " " + c.u : ""), "ok"]); });
    return {r: r, txt: r.length ? " — " + r.map(function(q){ return q[0] + " : " + q[1]; }).join(", ") : ""};
  };
  function reps(c, t){ return c.t === "ouinon" ? [{v: "Oui", s: "ok"}, {v: "Non", s: t.rouge ? "alerte" : "conso"}] : c.o; }
  function etatDe(c, v, t){
    if(v == null || v === "") return "";
    if(c.t === "ouinon" || c.t === "choix") return (reps(c, t).filter(function(o){ return o.v === v; })[0] || {s: "ok"}).s;
    if(c.t === "nombre" || c.t === "pct"){ var n = +v; if((c.min != null && c.min !== "" && n < +c.min) || (c.max != null && c.max !== "" && n > +c.max)) return "conso"; }
    return "ok";
  }
  function bilan(){
    var o = {st: "ok", bad: [], man: [], r: [], mes: [], bi: []}, t = D.t, HI = t.hid || {}, pire = function(s){ if(s === "alerte" || (s === "conso" && o.st === "ok")) o.st = s; };
    if(t.cst && t.cst.on && D.k === "su"){ var sk = t.cst.r ? "alerte" : "conso", nk = t.cst.su || "À surveiller"; o.r.push(["Constat", nk, sk]); o.bad.push(nk); pire(sk); }
    (HI.past ? [] : t.past || []).forEach(function(q){ if(!D.p[q.id]) return; var v = String(D.p[q.id + "_v"] || "").trim(), g = String(D.p[q.id + "_q"] || "").trim(), a = q.f === "lot" ? [v ? "lot " + v : "", g ? "quantité " + g : ""].filter(Boolean).join(", ") : q.f === "prod" ? [v + (v && ((window.PRODCAT || {})[v] || {}).tox ? " (toxique)" : ""), g ? "quantité " + g : ""].filter(Boolean).join(", ") : v;
      o.r.push([q.n, a || "oui", q.w ? "alerte" : "ok", q.int ? 1 : 0]); if(q.w){ o.bad.push(q.n + (a ? " : " + a : "")); if(q.int) o.bi.push(o.bad[o.bad.length - 1]); pire("alerte"); } else if(!q.int) o.mes.push(q.n.toLowerCase() + (a ? " (" + a + ")" : "")); });
    (HI.cpt ? [] : t.cpt || []).forEach(function(q){ var v = D.c[q.id]; if(v == null || v === "") return; var sc = q.max !== "" && q.max != null && +v > +q.max ? "conso" : "ok", a = v + (q.u ? " " + q.u : "");
      o.r.push([q.n, a, sc, q.int ? 1 : 0]); if(sc !== "ok"){ o.bad.push(q.n + " : " + a); if(q.int) o.bi.push(o.bad[o.bad.length - 1]); pire(sc); } else if(!q.int) o.mes.push(q.n + " : " + a); });
    (HI.ctrls ? [] : t.ctrls).forEach(function(c){
      if(c.t === "titre") return;
      var v = D.r[c.id], s = etatDe(c, v, t);
      if(!s){ if(c.ob == null ? (c.t === "ouinon" || c.t === "choix") : c.ob) o.man.push(c.n); return; }
      var a = c.t === "photo" ? "ajoutée" : T.val(String(v)) + (c.t === "pct" ? " %" : c.u ? " " + c.u : "");
      o.r.push([c.n, a, s, c.int ? 1 : 0]);
      if(s !== "ok"){ o.bad.push(c.n + " : " + a); if(c.int) o.bi.push(o.bad[o.bad.length - 1]); if(s === "alerte" || o.st === "ok") o.st = s; }
      else if((c.t === "nombre" || c.t === "pct") && !c.int) o.mes.push(c.n + " : " + a);
    });
    if(t.auto && o.st === "conso" && D.av === "conso"){ o.st = "alerte"; o.bad.push("2 passages de suite à surveiller"); }
    var bc = o.bad.filter(function(b){ return o.bi.indexOf(b) < 0 && b !== LIB[o.st]; });
    o.txt = LIB[o.st] + (bc.length || o.mes.length ? " — " + bc.concat(o.mes).join(", ") : "") + (D.note.trim() ? " — note : " + D.note.trim() : "");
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
  T.kst = function(el, k){ if(k === "na"){ T.nonacc(); return; } D.k = k; el.parentNode.querySelectorAll("a").forEach(function(a){ a.className = ""; }); el.className = "on " + k; T.peint(); };
  T.pst = function(el, id){ D.p[id] = !D.p[id]; el.classList.toggle("on", D.p[id]); var f = el.closest(".eqf").querySelector('.eqpf[data-p="' + id + '"]'); if(f){ f.hidden = !D.p[id]; if(D.p[id]) f.querySelector("input").focus(); } T.peint(); };
  T.pv = function(k, v){ D.p[k] = v; T.peint(); };
  T.cv = function(id, v){ D.c[id] = v; T.peint(); };
  T.tape = function(el, id){ D.r[id] = el.value; T.peint(); };
  T.note = function(v){ D.note = v; };
  T.toutOk = function(el){ ((D.t.hid || {}).ctrls ? [] : D.t.ctrls).forEach(function(c){ if(c.t !== "ouinon" && c.t !== "choix") return; var i = reps(c, D.t).map(function(o){ return o.s; }).indexOf("ok"); if(i < 0) return; var s = el.closest(".eqf").querySelector('[data-c="' + c.id + '"]'); T.rep(s.children[i], i); }); };
  T.photoOk = function(){ if(!D || !T.phc) return; D.r[T.phc] = "ajoutée"; T.phc = ""; document.querySelectorAll(".eqph").forEach(function(a){ if(a.getAttribute("onclick").indexOf("'c") > -1 && D.t.ctrls.some(function(c){ return D.r[c.id] && a.getAttribute("onclick").indexOf("'" + c.id + "'") > -1; })){ a.className = "eqph on"; a.textContent = "✓ Photo ajoutée"; } }); };
  T.valide = function(el){
    var b = bilan(), f = el.closest(".eqf");
    if(b.man.length){ f.querySelectorAll(".eqseg[data-c]").forEach(function(s){ var cc = D.t.ctrls.filter(function(z){ return z.id === s.getAttribute("data-c"); })[0]; if(!D.r[s.getAttribute("data-c")] && cc && (cc.ob == null || cc.ob)) s.parentNode.classList.add("man"); }); var e = f.querySelector(".eqal"); e.className = "eqal conso"; e.textContent = "Il manque une réponse : " + b.man.join(", ") + "."; return; }
    var pid = D.pid; D = null; T.enregistre({id: pid, st: b.st, txt: b.txt, r: b.r});
  };
  T.nonacc = function(){ var pid = D.pid; D = null; T.enregistre({id: pid, st: "", txt: "Équipement non accessible ce jour", r: []}); };
  T.applique = function(x, o){ if(!o.st) return; x.statut = o.st; x.conso = 0; x.rep = o.r; if(o.st === "ok") delete x.devis; };
  T.repHTML = function(x){ return (x.rep || []).map(function(q){ return '<div class="d-row"><span class="k">' + esc(q[0]) + '</span><span class="v" style="color:' + (q[2] === "ok" ? "inherit" : COUL[q[2]]) + '">' + esc(q[1]) + '</span></div>'; }).join(""); };

  /* ---------- le constructeur : panneau de droite, dans Réglages et sur le plan ---------- */
  var W = null, FIN = null, pan = null;
  function panneau(h, c){
    if(!pan){ pan = document.createElement("div"); pan.className = "eqov"; pan.onclick = function(e){ e.stopPropagation(); if(e.target === pan) T.ferme(); }; document.body.appendChild(pan);
      document.addEventListener("keydown", function(e){ if(e.key === "Escape" && pan.classList.contains("on")) T.ferme(); }); }
    var y = pan.firstChild ? pan.firstChild.scrollTop : 0; pan.innerHTML = '<div class="eqpan' + (c ? " " + c : "") + '">' + h + '</div>'; pan.firstChild.scrollTop = y;
    if(!pan.classList.contains("on")) requestAnimationFrame(function(){ pan.classList.add("on"); });
  }
  T.ferme = function(){ if(pan) pan.classList.remove("on"); W = null; };
  var tete = function(t, s){ return '<div class="eqc tt"><div><h2>' + t + '</h2><p>' + s + '</p></div><button type="button" class="eqx" onclick="tfEq.ferme()" aria-label="Fermer">✕</button></div>'; };
  T.nouveau = function(fin){
    FIN = fin || FIN; W = null; var la = {}; T.tous().forEach(function(t){ la[t.id] = !t.off; });
    panneau(tete("Nouvel équipement", "Tape son nom : on te propose un modèle prêt. Tu pourras le personnaliser plus tard.")
      + '<div class="eqc eqch"><label for="eq-q">Quel équipement veux-tu suivre ?</label><input type="text" id="eq-q" autocomplete="off" placeholder="ex. chauffe-eau, extincteur, portail…" oninput="tfEq.cherche(this.value)" onkeydown="if(event.key===\'Enter\'){var a=document.querySelector(\'#eq-sug a\');if(a)a.click()}"><div id="eq-sug"></div></div>'
      + '<p class="eqou">ou choisis dans ton métier</p>'
      + Object.keys(MOD).map(function(k){ var reste = MOD[k].t.some(function(m){ return !la["m_" + m[0]]; });
        return '<details class="eqc eqmet"><summary><i>' + MOD[k].ic + '</i><b>' + MOD[k].nom + '</b><small>' + (reste ? MOD[k].t.length + ' modèles' : '✓ dans ta liste') + '</small></summary>' + (reste ? '<a class="eqadd" onclick="tfEq.prends(\'' + k + '\')">Tout ajouter</a>' : "")
          + MOD[k].t.map(function(m, i){ var d = la["m_" + m[0]]; return '<a class="eqm" onclick="tfEq.ajoute(\'' + k + '\',' + i + ')"><i>' + m[2] + '</i><b>' + m[1] + '</b><small>' + (d ? "dans ta liste" : "") + '</small></a>'; }).join("") + '</details>'; }).join(""));
  };
  /* 27/12 : on tape le nom, on ajoute. Le constructeur reste derrière « Personnaliser ». */
  var sansAcc = function(x){ return String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, ""); };
  T.cherche = function(q){ var box = document.getElementById("eq-sug"); if(!box) return; var n = sansAcc(q).trim(), h = "", la = {}, exact = false; T.tous().forEach(function(t){ la[t.id] = !t.off; if(sansAcc(t.nom) === n && !t.off) exact = true; });
    if(n.length > 1){ var L = [], nm = {}; T.tous().forEach(function(t){ if(t.base) nm[t.id] = t; });
      Object.keys(MOD).forEach(function(k){ MOD[k].t.forEach(function(m, i){ if(sansAcc(m[1]).indexOf(n) > -1) L.push([k, i, m[2], m[1], MOD[k].nom, la["m_" + m[0]]]); }); });
      T.tous().forEach(function(t){ if(!t.base && !/^m_/.test(t.id) && sansAcc(t.nom).indexOf(n) > -1) L.push(["", "", t.ic, t.nom, "Mes équipements", true]); });
      h = L.slice(0, 6).map(function(r){ return r[5] ? '<span class="eqm la"><i>' + r[2] + '</i><b>' + esc(r[3]) + '</b><small>déjà dans ta liste</small></span>' : '<a class="eqm" onclick="tfEq.ajoute(\'' + r[0] + '\',' + r[1] + ')"><i>' + r[2] + '</i><b>' + esc(r[3]) + '</b><em>' + esc(r[4]) + '</em><u>Ajouter</u></a>'; }).join("");
      if(!exact && !L.some(function(r){ return sansAcc(r[3]) === n; })) h += '<a class="eqm cree" onclick="tfEq.creeStd()"><i>+</i><b>Créer « ' + esc(q.trim()) + ' »</b><em>fiche standard</em></a>'; }
    box.innerHTML = h; };
  T.ajoute = function(k, i){ var id, nom;
    if(k === "base"){ id = i; var t0 = T.tous().filter(function(z){ return z.id === i; })[0]; if(!t0) return; nom = t0.nom; if(t0.off) T.masque(i, false); }
    else { var t = duModele(k, MOD[k].t[i]), d = T.est(t.id); id = t.id; nom = t.nom; if(d){ if(d.off) T.masque(id, false); } else if(!T.maj(t)) return; }
    T.ferme(); if(FIN) FIN(id, "« " + nom + " » ajouté : prêt à poser. « Personnaliser » si tu veux le changer"); };
  T.creeStd = function(){ var el = document.getElementById("eq-q"), nom = el ? el.value.trim() : ""; if(!nom) return; nom = nom.charAt(0).toUpperCase() + nom.slice(1);
    var t = {id: "t_" + Date.now(), com: 1, nom: nom, ic: "🔧", infos: COM.map(function(n, i){ return {id: "c" + i, n: n, t: "texte", o: [], u: ""}; }), ctrls: [], rouge: true, cst: {on: 1, ok: "Conforme", su: "À surveiller", na: "Non accessible"}, past: [], cpt: []};
    if(!T.maj(t)) return; T.ferme(); if(FIN) FIN(t.id, "« " + nom + " » créé avec la fiche standard. « Personnaliser » si tu veux le changer"); };
  T.prends = function(k){ var n = T.modele(k); T.ferme(); if(FIN) FIN("m_" + MOD[k].t[0][0], n + " type" + (n > 1 ? "s" : "") + " ajouté" + (n > 1 ? "s" : "") + " : " + MOD[k].nom); };
  T.prendsBase = function(){ var n = 0; T.tous().forEach(function(t){ if(t.base && t.off && !t.rpl){ T.masque(t.id, false); n++; } }); T.ferme(); if(FIN) FIN(BASE[0][0], n + " type" + (n > 1 ? "s" : "") + " ajouté" + (n > 1 ? "s" : "") + " : Nuisibles"); };
  T.depuisBase = function(id){ var t = T.tous().filter(function(z){ return z.id === id; })[0]; if(t && t.off) T.masque(id, false); T.modifie(id); };
  T.zero = function(){ OUV = false; OUC = ""; SEL = null; MENU = false; W = {id: "", com: 1, nom: "", ic: "🔧", infos: COM.map(function(n, i){ return {id: "c" + i, n: n, t: "texte", o: [], u: ""}; }), ctrls: [{id: "c0", n: "Bon état", t: "ouinon", o: [], u: ""}], rouge: true, cst: {on: 1, ok: "Conforme", su: "À surveiller", na: "Non accessible"}, past: [], cpt: []}; dessine(); };
  var NPL = {pa: "appatage", div: "deiv", eko: "ekomille", mec: "mecanique", glu: "glu", phe: "pheromones", mon: "monitoring"};
  /* 28/12 (patron : « fais tout ») : un seul Ekomille. Déverrouiller ouvre la version libre sous le MÊME nom ; à l'enregistrement elle prend la place du type d'origine (masqué, ses équipements déjà posés restent). */
  T.libere = function(base, c){ var b = T.tous().filter(function(t){ return t.id === base; })[0]; T.depuisCle("nuisplus", c); if(!W || !b) return; W.remplace = base; if(W.neuf){ W.nom = b.nom; W.ic = b.ic; } dessine(); };
  T.depuisCle = function(k, c){ var i = -1; MOD[k].t.forEach(function(m, j){ if(m[0] === c) i = j; }); if(i > -1) T.depuis(k, i); };
  T.depuis = function(k, i){ OUV = false; OUC = ""; SEL = null; MENU = false; var t = duModele(k, MOD[k].t[i]), d = T.est(t.id); W = d || t; if(!d) W.neuf = MOD[k].t[i][1]; dessine(); };
  T.modifie = function(id, fin){ OUV = false; OUC = ""; SEL = null; MENU = false; FIN = fin || FIN; W = T.tous().filter(function(t){ return t.id === id; })[0]; dessine(); };
  function ligne(L, c, i){
    var ctl = L === "ctrls", ks = Object.keys(REP).filter(function(k){ return k === "titre" ? ctl && !W.base : ctl || k !== "photo"; }), q = "'" + L + "'," + i, sous = "";
    if(c.t === "choix") sous = '<div class="eqo">' + c.o.map(function(o, j){ return '<span>' + (ctl ? '<i style="background:' + COUL[o.s] + '" title="' + LIB[o.s] + ' : cliquer pour changer" onclick="tfEq.coul(' + i + ',' + j + ')"></i>' : "") + esc(o.v) + '<u onclick="tfEq.oSup(' + q + ',' + j + ')">✕</u></span>'; }).join("")
      + '<input placeholder="+ réponse" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur()}" onchange="tfEq.oAdd(' + q + ',this.value)"></div>';
    if(ctl && (c.t === "nombre" || c.t === "pct")) sous = '<div class="eqo nb">Normal entre <input type="number" step="any" value="' + esc(c.min) + '" oninput="tfEq.set(' + q + ',\'min\',this.value)"> et <input type="number" step="any" value="' + esc(c.max) + '" oninput="tfEq.set(' + q + ',\'max\',this.value)">' + (c.t === "nombre" ? ' unité <input value="' + esc(c.u) + '" oninput="tfEq.set(' + q + ',\'u\',this.value)">' : "%") + '</div>';
    return '<div class="eql" data-l="' + L + '" data-i="' + i + '"><div><span class="eqg" title="Glisser pour changer l’ordre" onpointerdown="tfEq.glisse(event,' + q + ')">⋮⋮</span><input class="eqnm" value="' + esc(c.n) + '" placeholder="' + (ctl ? "Ex. : Pression correcte" : "Ex. : Marque") + '" oninput="tfEq.set(' + q + ',\'n\',this.value)">'
      + '<select onchange="tfEq.set(' + q + ',\'t\',this.value,1)">' + ks.map(function(k){ return '<option value="' + k + '"' + (k === c.t ? " selected" : "") + '>' + REP[k] + '</option>'; }).join("") + '</select><button type="button" class="eqd" onclick="tfEq.sup(' + q + ')" aria-label="Retirer">✕</button></div>' + sous
      + (ctl && !W.base && c.t !== "titre" ? '<div class="eqopt">' + sw(c.ob == null ? (c.t === "ouinon" || c.t === "choix") : c.ob, "tfEq.set(" + q + ",'ob'," + ((c.ob == null ? (c.t === "ouinon" || c.t === "choix") : c.ob) ? 0 : 1) + ",1)", "Obligatoire") + sw(!c.int, "tfEq.set(" + q + ",'int'," + (c.int ? 0 : 1) + ",1)", "Visible par le client") + '</div>' : "") + '</div>';
  }
  T.bAdd = function(L){ var n = 0; W[L].forEach(function(c){ n = Math.max(n, +String(c.id).slice(1) + 1); }); W[L].push(L === "past" ? {id: "p" + n, n: "", f: "", w: 0} : {id: "k" + n, n: "", u: "", max: ""}); dessine(); var e = pan.querySelectorAll('[data-b="' + L + '"] .eqnm'); e[e.length - 1].focus(); };
  T.bSet = function(L, i, k, v, r){ W[L][i][k] = v; if(r) dessine(); };
  T.cSet = function(k, v, r){ W.cst[k] = v; if(r) dessine(); };
  T.hSet = function(k){ W.hid = W.hid || {}; if(W.hid[k]) delete W.hid[k]; else W.hid[k] = 1; dessine(); };
  var sw = function(on, js, lib){ return '<span class="eqsw' + (on ? " on" : "") + '" onclick="' + js + '"><i></i>' + lib + '</span>'; };
  var SEL = null, MENU = false, OUR = false;
  T.sel = function(L, i){ MENU = false; SEL = SEL && SEL[0] === L && SEL[1] === i ? null : [L, i]; dessine(); };
  T.menu = function(){ SEL = null; MENU = !MENU; dessine(); };
  T.plus = function(k){ MENU = false; var L = k === "titre" ? "ctrls" : k, n = 0;
    if(k === "cst"){ W.cst.on = 1; SEL = ["cst", 0]; dessine(); return; }
    W[L].forEach(function(c){ n = Math.max(n, +String(c.id).slice(1) + 1); });
    W[L].push(L === "past" ? {id: "p" + n, n: "", f: "", w: 0} : L === "cpt" ? {id: "k" + n, n: "", u: "", max: ""} : {id: "c" + n, n: "", t: k === "titre" ? "titre" : L === "ctrls" ? "ouinon" : "texte", o: [], u: ""});
    if(W.hid) delete W.hid[L]; SEL = [L, W[L].length - 1]; dessine(); var e = pan.querySelector(".eqbu .eqnm"); if(e) e.focus(); };
  T.mv = function(L, i, d){ var j = i + d; if(j < 0 || j >= W[L].length) return; var c = W[L].splice(i, 1)[0]; W[L].splice(j, 0, c); SEL = [L, j]; dessine(); };
  T.ourg = function(o){ OUR = o; };
  function fiche(){
    W.cst = W.cst || {on: 0, ok: "Conforme", su: "À surveiller", na: "Non accessible"}; W.past = W.past || []; W.cpt = W.cpt || [];
    var K = W.cst, HI = W.hid || {}, est = function(L, i){ return SEL && SEL[0] === L && SEL[1] === i; }, nm = function(c, d){ return '<span class="nmx">' + esc(c.n || d || "Sans nom") + '</span>'; },
      cl = function(L, i){ return ' class="eqe' + (est(L, i) ? " sel" : "") + '" onclick="tfEq.sel(\'' + L + '\',' + i + ')"'; },
      x = function(L, i){ return '<button type="button" class="eqd" onclick="tfEq.sup(\'' + L + '\',' + i + ')" aria-label="Supprimer">✕</button>'; },
      pied = function(L, i){ return '<div class="eqbp"><a onclick="tfEq.mv(\'' + L + '\',' + i + ',-1)">↑ Monter</a><a onclick="tfEq.mv(\'' + L + '\',' + i + ',1)">↓ Descendre</a><a class="r" onclick="tfEq.sup(\'' + L + '\',' + i + ')">Supprimer</a></div>'; },
      bu = function(L){ if(!SEL || SEL[0] !== L) return ""; var i = SEL[1], q = W[L] && W[L][i], h = ""; if(L !== "cst" && !q) return "";
        if(L === "cst") h = '<div class="eqk3 ed"><input data-kk="ok" value="' + esc(K.ok) + '" oninput="tfEq.cSet(\'ok\',this.value)"><input data-kk="su" value="' + esc(K.su) + '" oninput="tfEq.cSet(\'su\',this.value)"><input data-kk="na" value="' + esc(K.na) + '" oninput="tfEq.cSet(\'na\',this.value)"></div>'
          + '<div class="eqopt">' + sw(K.r, "tfEq.cSet('r'," + (K.r ? 0 : 1) + ",1)", "Le bouton du milieu met l’équipement en rouge" + (K.r ? "" : " (sinon en orange)")) + '</div><div class="eqbp"><a class="r" onclick="tfEq.cSet(\'on\',0);tfEq.sel(\'cst\',0)">Retirer ces 3 boutons de la fiche</a></div>';
        else if(L === "past") h = '<div class="eql"><div><input class="eqnm" value="' + esc(q.n) + '" placeholder="Ex. : Recharge faite" oninput="tfEq.bSet(\'past\',' + i + ',\'n\',this.value)"><select onchange="tfEq.bSet(\'past\',' + i + ',\'f\',this.value)">' + [["", "rien de plus"], ["texte", "il écrit un commentaire"], ["lot", "il note le n° de lot et la quantité"], ["prod", "il choisit le produit et la quantité"]].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === (q.f || "") ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select></div>'
          + '<div class="eqopt">' + sw(q.w, "tfEq.bSet('past'," + i + ",'w'," + (q.w ? 0 : 1) + ",1)", "C’est un problème : équipement en rouge") + sw(!q.int, "tfEq.bSet('past'," + i + ",'int'," + (q.int ? 0 : 1) + ",1)", "Le client le voit") + '</div></div>' + pied(L, i);
        else if(L === "cpt") h = '<div class="eql"><div><input class="eqnm" value="' + esc(q.n) + '" placeholder="Ex. : Pression" oninput="tfEq.bSet(\'cpt\',' + i + ',\'n\',this.value)"><input class="eqmi" value="' + esc(q.u) + '" placeholder="unité" oninput="tfEq.bSet(\'cpt\',' + i + ',\'u\',this.value)"><input class="eqmi" type="number" step="any" value="' + esc(q.max) + '" placeholder="alerte au-dessus de" title="Au-dessus de ce nombre, l’équipement passe « À surveiller »" oninput="tfEq.bSet(\'cpt\',' + i + ',\'max\',this.value)"></div>'
          + '<div class="eqopt">' + sw(!q.int, "tfEq.bSet('cpt'," + i + ",'int'," + (q.int ? 0 : 1) + ",1)", "Le client le voit") + '</div></div>' + pied(L, i);
        else h = ligne(L, q, i) + pied(L, i);
        return '<div class="eqbu" onclick="event.stopPropagation()">' + h + '</div>'; },
      masq = function(L, lib){ return HI[L] ? '<a class="eqrv" onclick="tfEq.hSet(\'' + L + '\')">' + lib + ' : masqué sur la fiche. Réafficher</a>' : ""; };
    var h = '<div class="eqc"><label class="eqlb">La fiche du technicien <small>clique un élément pour le régler</small></label><div class="eqfi">';
    if(W.infos.length) h += '<div class="eqtt">Noté une fois, à la pose</div>' + masq("infos", "Infos à la pose") + W.infos.map(function(c, i){ return '<div' + cl("infos", i).replace('eqe', 'eqe eqr' + (HI.infos ? " off" : "")) + '><span class="eqn">' + nm(c) + '</span><span class="eqgh">' + REP[c.t] + '</span></div>' + (est("infos", i) ? bu("infos") : ""); }).join("") + '<div class="eqtt">À chaque passage</div>';
    if(K.on) h += '<div' + cl("cst", 0).replace('eqe', 'eqe eqk3') + '><a class="on ok"><i>✓</i><span data-kk="ok">' + esc(K.ok || "Conforme") + '</span></a><a><i>⚠️</i><span data-kk="su">' + esc(K.su || "À surveiller") + '</span></a><a><i>🚫</i><span data-kk="na">' + esc(K.na || "Non accessible") + '</span></a></div>' + bu("cst");
    if(W.past.length) h += masq("past", "Pastilles") + '<div class="eqpa' + (HI.past ? " off" : "") + '">' + W.past.map(function(q, i){ return '<a' + cl("past", i).replace('eqe', 'eqe' + (q.w ? " w" : "")) + '>' + nm(q) + '</a>'; }).join("") + '</div>' + bu("past");
    if(W.cpt.length) h += masq("cpt", "Compteurs") + '<div class="eqcp' + (HI.cpt ? " off" : "") + '">' + W.cpt.map(function(q, i){ return '<label' + cl("cpt", i) + '><b>—</b><span>' + nm(q) + (q.u ? " (" + esc(q.u) + ")" : "") + '</span></label>'; }).join("") + '</div>' + bu("cpt");
    h += masq("ctrls", "Questions") + W.ctrls.map(function(c, i){ var d = HI.ctrls ? " off" : "";
      return (c.t === "titre" ? '<div' + cl("ctrls", i).replace('eqe', 'eqe eqtt' + d) + '>' + nm(c, "Titre") + '</div>'
        : '<div' + cl("ctrls", i).replace('eqe', 'eqe eqr' + (c.t === "choix" ? " col" : "") + d) + '><span class="eqn">' + nm(c) + (c.int ? ' <em>interne</em>' : "") + '</span>' + (c.t === "ouinon" || c.t === "choix" ? '<span class="eqseg' + (c.t === "choix" ? " l" : "") + '">' + reps(c, W).map(function(o){ return '<b>' + esc(o.v) + '</b>'; }).join("") + '</span>' : '<span class="eqgh">' + (c.t === "photo" ? "📷 Ajouter" : REP[c.t] + (c.u ? " (" + esc(c.u) + ")" : "")) + '</span>') + '</div>') + (est("ctrls", i) ? bu("ctrls") : ""); }).join("");
    h += '<a class="eqpl" onclick="tfEq.menu()">+ Ajouter quelque chose</a>';
    if(MENU) h += '<div class="eqmn">' + [["past", "🔘", "Une pastille à cocher", "ex. Recharge faite"], ["cpt", "🔢", "Un nombre à relever", "ex. Pression"], ["ctrls", "✅", "Une question", "ex. Bon état ?"], ["titre", "🔤", "Un titre", "ex. Entretien de l’appareil"], ["infos", "📝", "Une info à la pose", "ex. Marque"]].concat(K.on ? [] : [["cst", "🚦", "Les 3 gros boutons du constat", "Conforme…"]]).map(function(m){ return '<a onclick="tfEq.plus(\'' + m[0] + '\')"><i>' + m[1] + '</i>' + m[2] + '<small>' + m[3] + '</small></a>'; }).join("") + '</div>';
    return h + '</div></div>'
      + '<details class="eqc eqmet"' + (OUR ? " open" : "") + ' ontoggle="tfEq.ourg(this.open)"><summary><b>Règles automatiques</b><small>' + ((W.rouge ? 1 : 0) + (W.auto ? 1 : 0)) + ' active' + ((W.rouge ? 1 : 0) + (W.auto ? 1 : 0) > 1 ? "s" : "") + '</small></summary>'
      + '<div class="eqt" onclick="tfEq.w(\'rouge\',' + !W.rouge + ',1)"><span>Un « Non » passe l’équipement en rouge sur le plan<small>' + (W.rouge ? "" : "Désactivé : il passe en orange, « À surveiller ».") + '</small></span><i class="' + (W.rouge ? "on" : "") + '"></i></div>'
      + '<div class="eqt" onclick="tfEq.w(\'auto\',' + !W.auto + ',1)"><span>« À surveiller » 2 passages de suite : passe tout seul en « À traiter »</span><i class="' + (W.auto ? "on" : "") + '"></i></div></details>';
  }

  /* 27/12 (patron : « ça ira comme sur le Figma ») : l'équipement se règle sur l'écran de Saigon —
     Informations, puis les sections du rapport, un champ par carte avec ses interrupteurs et ses options. Mêmes données qu'avant. */
  var MENU2 = "", OUC = ""; /* 31/12 : la carte ouverte a SA variable (avant : la même que « Prix et échéances », la carte se refermait) */
  /* 30/12 (patron : « rendre le plus simple du monde », solution A) : une ligne par champ, on clique pour ouvrir ses options, une seule ouverte à la fois */
  T.ouv2 = function(h, ev){ var c = h.parentNode, k = c.getAttribute("data-k"), t = ev && ev.target;
    if(c.classList.contains("ouv")){ if(t && t.closest && t.closest("input,button,select,.eqsw,.fgmv")) return; c.classList.remove("ouv"); OUC = ""; return; }
    [].forEach.call(pan.querySelectorAll(".fgc.ouv"), function(e){ e.classList.remove("ouv"); }); c.classList.add("ouv"); OUC = k; };
  T.mv2 = function(L, i, d){ var j = i + d; if(j < 0 || j >= W[L].length) return; OUC = L + ":" + j; T.mv(L, i, d); };
  /* 31/12 : l’aperçu d’une case à cocher suit le nom pendant qu’on le tape */
  T.apn = function(e){ var c = e.closest(".fgc"); if(c) [].forEach.call(c.querySelectorAll(".fgvu .eqpa a"), function(x){ x.textContent = e.value.trim() || "…"; }); };
  T.menu2 = function(k){ MENU2 = MENU2 === k ? "" : k; dessine(); };
  T.plus2 = function(k){ MENU2 = ""; var L = k === "titre" ? "ctrls" : k; T.plus(k); SEL = null; MENU = false; OUC = k === "cst" ? "cst:" : k === "titre" ? "" : L + ":" + (W[L].length - 1); dessine(); if(k !== "cst"){ var e = pan.querySelector('[data-l="' + L + '"][data-i="' + (W[L].length - 1) + '"] .eqnm'); if(e) e.focus(); } };
  function figma(X, ro){
    X.cst = X.cst || {on: 0, ok: "Conforme", su: "À surveiller", na: "Non accessible"}; X.past = X.past || []; X.cpt = X.cpt || []; X.infos = X.infos || []; X.ctrls = X.ctrls || [];
    var K = X.cst, HI = X.hid || {}, dis = ro ? " disabled" : "",
      tg = function(on, js, lib){ return ro ? '<span class="eqsw' + (on ? " on" : "") + ' ro"><i></i>' + lib + '</span>' : sw(on, js, lib); },
      ap = function(t, h){ return '<div class="fgl"><b>Aperçu</b> · ' + t + '</div><div class="fgpv">' + h + '</div>'; },
      carte = function(L, i, nom, ph, toggles, corps, setn, chip){ var q = "'" + L + "'," + i, k = L + ":" + i;
        return '<div class="fgc' + (OUC === k ? " ouv" : "") + '" data-l="' + (ro ? "ro" : L) + '" data-i="' + i + '" data-k="' + k + '"><div class="fgh" onclick="tfEq.ouv2(this,event)"><input class="eqnm" value="' + esc(nom) + '" placeholder="' + ph + '"' + (ro ? " disabled" : ' oninput="' + setn + '"') + '>' + (chip || "") + toggles
          + (ro ? "" : '<span class="fgmv"><a title="Monter" onclick="tfEq.mv2(' + q + ',-1)">↑</a><a title="Descendre" onclick="tfEq.mv2(' + q + ',1)">↓</a></span><button type="button" class="fgx" title="Supprimer ce champ" aria-label="Supprimer ce champ" onclick="tfEq.sup(' + q + ')">✕</button>') + '<i class="fgch">›</i></div><div class="fgb">' + corps + '</div></div>'; },
      puce = function(t, r){ return '<span class="fgty' + (r ? " r" : "") + '">' + t + '</span>'; },
      champ = function(L, c, i){ var ctl = L === "ctrls", q = "'" + L + "'," + i, ks = Object.keys(REP).filter(function(k){ return k !== "titre" && (ctl || k !== "photo"); }), ob = c.ob == null ? (c.t === "ouinon" || c.t === "choix") : c.ob, corps;
        if(c.t === "titre") return '<div class="fgti" data-l="' + (ro ? "ro" : L) + '" data-i="' + i + '"><input class="eqnm" value="' + esc(c.n) + '" placeholder="Titre"' + (ro ? " disabled" : ' oninput="tfEq.set(' + q + ',\'n\',this.value)"') + '>' + (ro ? "" : '<button type="button" class="fgx" aria-label="Supprimer ce titre" onclick="tfEq.sup(' + q + ')">✕</button>') + '</div>';
        corps = '<div class="fgl"><b>' + (c.t === "choix" || c.t === "ouinon" ? "Options" : "Réponse") + '</b> · <select' + dis + ' onchange="tfEq.set(' + q + ',\'t\',this.value,1)">' + ks.map(function(k){ return '<option value="' + k + '"' + (k === c.t ? " selected" : "") + '>' + REP[k] + '</option>'; }).join("") + '</select></div>';
        if(c.t === "choix") corps += '<div class="eqo">' + c.o.map(function(o, j){ return '<span>' + (ctl ? '<i style="background:' + COUL[o.s] + '" title="' + LIB[o.s] + (ro ? "" : " : cliquer pour changer") + '"' + (ro ? "" : ' onclick="tfEq.coul(' + i + ',' + j + ')"') + '></i>' : "") + esc(o.v) + (ro ? "" : '<u onclick="tfEq.oSup(' + q + ',' + j + ')">✕</u>') + '</span>'; }).join("")
          + (ro ? "" : '<input placeholder="+ Ajouter une option" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur()}" onchange="tfEq.oAdd(' + q + ',this.value)">') + '</div>';
        else if(c.t === "ouinon") corps += '<div class="eqo"><span>' + (ctl ? '<i style="background:' + COUL.ok + '"></i>' : "") + 'Oui</span><span>' + (ctl ? '<i style="background:' + COUL[X.rouge ? "alerte" : "conso"] + '"></i>' : "") + 'Non</span></div>';
        else if(ctl && (c.t === "nombre" || c.t === "pct")) corps += '<div class="eqo nb">Normal entre <input type="number" step="any"' + dis + ' value="' + esc(c.min) + '" oninput="tfEq.set(' + q + ',\'min\',this.value)"> et <input type="number" step="any"' + dis + ' value="' + esc(c.max) + '" oninput="tfEq.set(' + q + ',\'max\',this.value)">' + (c.t === "nombre" ? ' unité <input' + dis + ' value="' + esc(c.u) + '" oninput="tfEq.set(' + q + ',\'u\',this.value)">' : " %") + '</div>';
        else corps += '<div class="fgpv">' + (c.t === "photo" ? "📷 Ajouter une photo" : c.t === "date" ? "jj/mm/aaaa" : c.t === "pct" ? "%" : c.t === "nombre" ? "0" : "Texte libre") + '</div>';
        return carte(L, i, c.n, ctl ? "Ex. : Pression correcte" : "Ex. : Marque", "", /* 30/12 (patron) : « Affiché au client » retiré ; « Obligatoire » sorti de l’en-tête, rangé dans les options */ (ctl ? '<div class="fgob">' + tg(ob, "tfEq.set(" + q + ",'ob'," + (ob ? 0 : 1) + ",1)", "Le technicien doit répondre") + '<div class="fgaide">' + (ob ? "Il ne peut pas enregistrer sans avoir répondu." : "Il peut laisser vide.") + '</div></div>' : "") + corps, "tfEq.set(" + q + ",'n',this.value)", puce(REP[c.t] || "Texte")); },
      plus = function(k, choix){ if(ro) return ""; if(!choix) return '<a class="fgadd" onclick="tfEq.plus2(\'' + k + '\')">+ Ajouter un champ</a>';
        return '<div class="fgadd' + (MENU2 === k ? " ouv" : "") + '"><a onclick="tfEq.menu2(\'' + k + '\')">+ Ajouter un champ</a>' + (MENU2 === k ? '<div class="fgmn">' + choix.map(function(m){ return '<a onclick="tfEq.plus2(\'' + m[0] + '\')"><i>' + m[1] + '</i>' + m[2] + '<small>' + m[3] + '</small></a>'; }).join("") + '</div>' : "") + '</div>'; },
      sec = function(n, t, sous, droite, cartes){ return '<div class="fgs"><b>' + n + '</b><div><span>' + t + ' <small>' + sous + '</small></span>' + (droite || "") + '</div></div><div class="fgg">' + cartes + '</div>'; };
    var h = '<div class="eqc"><div class="fgtt">Sections du rapport de l’équipement</div>';
    h += sec(1, "Infos en plus pour cet équipement", "· remplies une fois, à la pose", tg(!HI.infos, "tfEq.hSet('infos')", "Affiché"), '<div class="fgdeja">Déjà demandés pour tous les équipements, rien à régler ici : <b>marque, modèle, n° de série, référence, date d’achat, date de mise en service, fin de garantie</b>. Ajoute ici seulement ce qui est particulier à cet équipement (ex. produit posé, énergie, capacité).</div>' + X.infos.map(function(c, i){ return COMRX.test(c.n || "") ? "" : champ("infos", c, i); }).join("") + plus("infos"));
    h += sec(2, "Contrôle", "· rempli par le technicien à chaque passage", "",
      '<div class="fgc' + (OUC === "cst:" ? " ouv" : "") + '" data-l="cst" data-k="cst:"><div class="fgh" onclick="tfEq.ouv2(this,event)"><div class="fgnf">État de l’appareil</div>' + puce(K.on ? "3 boutons" : "Masqué") + '<i class="fgch">›</i>' + tg(K.on, "tfEq.cSet('on'," + (K.on ? 0 : 1) + ",1)", "Affiché") + '</div><div class="fgb' + (K.on ? "" : " off") + '"><div class="fgl"><b>Le technicien appuie sur un de ces 3 boutons</b> · clique sur un mot pour le changer</div><div class="eqo k3"><span><i style="background:' + COUL.ok + '"></i><input' + dis + ' value="' + esc(K.ok) + '" oninput="tfEq.cSet(\'ok\',this.value)"></span><span><i style="background:' + COUL[K.r ? "alerte" : "conso"] + '"></i><input' + dis + ' value="' + esc(K.su) + '" oninput="tfEq.cSet(\'su\',this.value)"></span><span><i style="background:#9AA0AC"></i><input' + dis + ' value="' + esc(K.na) + '" oninput="tfEq.cSet(\'na\',this.value)"></span></div>'
        + '<div class="eqopt">' + tg(K.r, "tfEq.cSet('r'," + (K.r ? 0 : 1) + ",1)", "« " + (K.su || "À surveiller") + " » signale un problème") + '</div><div class="fgaide">' + (K.r ? "S’il appuie dessus, l’équipement passe en rouge « À traiter »." : "S’il appuie dessus, l’équipement passe en orange : à revoir au prochain passage.") + '</div></div></div>'
      + X.past.map(function(q, i){ var a = "'past'," + i, nv = esc(q.n || "") || "…", w = q.w ? 1 : 0,
          sup = q.f === "lot" ? ["N° de lot", "Quantité"] : q.f === "prod" ? ["Produit", "Quantité"] : q.f === "texte" ? ["Commentaire"] : [];
        /* 31/12 (patron : « case à cocher mais quoi, je comprends rien, simplifie, rends ça plus intuitif ») — on MONTRE ce que voit le technicien
           (pas coché, puis coché) ; les 2 réglages sont des phrases : ce que ça veut dire quand c’est coché, et ce qu’il doit ajouter. Même carte Figma. */
        return carte("past", i, q.n, "Ex. : Recharge faite", "",
          '<div class="fgl"><b>Ce que voit le technicien sur son téléphone</b></div>'
          + '<div class="fgvu"><span><small>Pas coché</small><span class="eqpa"><a class="' + (w ? "w" : "") + '">' + nv + '</a></span></span><em>→</em><span><small>Coché, il a appuyé dessus</small><span class="eqpa"><a class="on' + (w ? " w" : "") + '">' + nv + '</a>' + sup.map(function(t){ return '<u>' + t + '</u>'; }).join("") + '</span></span></div>'
          + '<div class="fgl fgq"><b>Quand c’est coché :</b><span class="fgk2">' + [[0, COUL.ok, "Tout va bien"], [1, COUL.alerte, "C’est un problème"]].map(function(o){ return '<a class="' + (w === o[0] ? "on" : "") + '"' + (ro ? "" : ' onclick="tfEq.bSet(' + a + ',\'w\',' + o[0] + ',1)"') + '><i style="background:' + o[1] + '"></i>' + o[2] + '</a>'; }).join("") + '</span></div>'
          + '<div class="fgaide">' + (w ? "L’équipement passe en rouge « À traiter »." : "C’est noté dans le rapport, l’équipement reste vert.") + '</div>'
          + '<div class="fgl fgq"><b>Et le technicien doit aussi :</b> <select' + dis + ' onchange="tfEq.bSet(' + a + ',\'f\',this.value,1)">' + [["", "rien d’autre"], ["texte", "écrire un commentaire"], ["lot", "noter le n° de lot et la quantité"], ["prod", "choisir le produit et la quantité"]].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === (q.f || "") ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select></div>',
          "tfEq.bSet(" + a + ",'n',this.value);tfEq.apn(this)", puce("À cocher si oui") + (w ? puce("Problème", 1) : "")); }).join("")
      + X.cpt.map(function(q, i){ var a = "'cpt'," + i; return carte("cpt", i, q.n, "Ex. : Pression", "",
          '<div class="fgl"><b>Nombre à relever</b></div><div class="eqo nb">unité <input' + dis + ' value="' + esc(q.u) + '" oninput="tfEq.bSet(' + a + ',\'u\',this.value)"> à surveiller au-dessus de <input type="number" step="any"' + dis + ' value="' + esc(q.max) + '" oninput="tfEq.bSet(' + a + ',\'max\',this.value)"></div>', "tfEq.bSet(" + a + ",'n',this.value)", puce("Nombre")); }).join("")
      + X.ctrls.map(function(c, i){ return champ("ctrls", c, i); }).join("")
      + plus("ctrls", [["ctrls", "❓", "Une question", "oui / non, choix, nombre, date, texte, photo"], ["past", "✅", "Une case à cocher", "le technicien coche si oui · ex. Recharge faite"], ["titre", "🔤", "Un titre", "pour ranger les questions"]]));
    h += sec(3, "Photos et note", "· toujours proposées au technicien", "", '<div class="fgc fx"><div class="fgh"><div class="fgnf">Photos</div>' + puce("Toujours proposé") + '</div><div class="fgb">' + ap("ajout de photos", "📷 Ajouter une photo") + '</div></div><div class="fgc fx"><div class="fgh"><div class="fgnf">Note du technicien</div>' + puce("Toujours proposé") + '</div><div class="fgb">' + ap("texte", "Écrire ici") + '</div></div>');
    h += '</div>';
    if(ro) return h;
    return h + '<details class="eqc eqmet"' + (OUR ? " open" : "") + ' ontoggle="tfEq.ourg(this.open)"><summary><b>Règles automatiques</b><small>' + ((W.rouge ? 1 : 0) + (W.auto ? 1 : 0)) + ' active' + ((W.rouge ? 1 : 0) + (W.auto ? 1 : 0) > 1 ? "s" : "") + '</small></summary>'
      + '<div class="eqt" onclick="tfEq.w(\'rouge\',' + !W.rouge + ',1)"><span>Un « Non » passe l’équipement en rouge sur le plan<small>' + (W.rouge ? "" : "Désactivé : il passe en orange, « À surveiller ».") + '</small></span><i class="' + (W.rouge ? "on" : "") + '"></i></div>'
      + '<div class="eqt" onclick="tfEq.w(\'auto\',' + !W.auto + ',1)"><span>« À surveiller » 2 passages de suite : passe tout seul en « À traiter »</span><i class="' + (W.auto ? "on" : "") + '"></i></div></details>';
  }
  /* un type nuisible : ses champs d'origine sont montrés sur le même écran, verrouillés ; ce qu'on ajoute se règle dessous */
  function figBase(){
    var i = -1, k = NPL[W.id]; if(k) MOD.nuisplus.t.forEach(function(m, j){ if(m[0] === k) i = j; });
    var q = function(c, j){ var a = "'ctrls'," + j; return '<div class="fgc" data-l="ctrls" data-i="' + j + '"><div class="fgh"><input class="eqnm" value="' + esc(c.n) + '" placeholder="Ex. : Pression correcte" oninput="tfEq.set(' + a + ',\'n\',this.value)"><button type="button" class="fgx" aria-label="Supprimer ce champ" onclick="tfEq.sup(' + a + ')">✕</button></div><div class="fgb">'
      + '<div class="fgl"><b>' + (c.t === "choix" || c.t === "ouinon" ? "Options" : "Réponse") + '</b> · <select onchange="tfEq.set(' + a + ',\'t\',this.value,1)">' + Object.keys(REP).filter(function(z){ return z !== "titre"; }).map(function(z){ return '<option value="' + z + '"' + (z === c.t ? " selected" : "") + '>' + REP[z] + '</option>'; }).join("") + '</select></div>'
      + (c.t === "choix" ? '<div class="eqo">' + c.o.map(function(o, n){ return '<span><i style="background:' + COUL[o.s] + '" title="' + LIB[o.s] + ' : cliquer pour changer" onclick="tfEq.coul(' + j + ',' + n + ')"></i>' + esc(o.v) + '<u onclick="tfEq.oSup(' + a + ',' + n + ')">✕</u></span>'; }).join("") + '<input placeholder="+ Ajouter une option" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur()}" onchange="tfEq.oAdd(' + a + ',this.value)"></div>' : c.t === "ouinon" ? '<div class="eqo"><span>Oui</span><span>Non</span></div>' : '<div class="fgpv">' + REP[c.t] + '</div>') + '</div></div>'; };
    return (i > -1 ? '<div class="fgro"><span>🔒 Les champs d’origine sont verrouillés.</span><a onclick="tfEq.libere(\'' + W.id + '\',\'' + k + '\')">Déverrouiller pour tout modifier →</a></div>' + figma(duModele("nuisplus", MOD.nuisplus.t[i]), true)
        : '<div class="eqc"><div class="fgtt">Contrôles à chaque passage</div><p class="eqp">' + esc(W.res0) + '.<br>Ces contrôles nuisibles sont fixes.</p></div>')
      + '<div class="eqc"><div class="fgtt">Tes champs en plus</div><div class="fgg">' + W.ctrls.map(q).join("") + '<a class="fgadd" onclick="tfEq.add(\'ctrls\')">+ Ajouter un champ</a></div>'
      + '<p class="eqp">Le technicien les voit sous les contrôles nuisibles. Les réponses sont notées dans l’historique de l’équipement.</p></div>';
  }
  function dessine(){
    var neuf = !W.id || W.neuf, ics = ICONES.indexOf(W.ic) < 0 ? [W.ic].concat(ICONES) : ICONES;
    panneau(tete(W.remplace ? "Modifier l’équipement" : neuf ? "Nouvel équipement" : "Modifier l’équipement", W.remplace ? "Tout est déverrouillé. En enregistrant, cette fiche remplace l’ancienne : il n’y aura qu’un seul « " + esc(W.nom) + " »." : W.neuf ? "Parti du modèle « " + esc(W.neuf) + " ». Tu changes ce que tu veux." : W.base ? "Type du modèle Nuisibles. Tu changes le nom, l’icône, le prix, et tu ajoutes tes contrôles." : "Valable pour tous tes clients.")
      + '<div class="eqc"><div class="fgtt">Informations</div><label class="eqlb">Nom <b>*</b></label><input class="eqnom" id="eq-nom" value="' + esc(W.nom) + '" placeholder="Ex. : Extincteur" oninput="tfEq.w(\'nom\',this.value)"><label class="eqlb">Icône</label><div class="eqics">' + ics.map(function(k){ return '<a class="' + (k === W.ic ? "on" : "") + '" onclick="tfEq.w(\'ic\',\'' + k + '\',1)">' + k + '</a>'; }).join("") + '</div></div>'
      + (W.base ? figBase()
        + (PUCES[W.id] ? '<div class="eqc"><label class="eqlb">Pastilles du relevé</label>' + PUCES[W.id].map(function(q){ var o = W.puces[q[0]] || {};
            return '<div class="eqpu' + (o.off ? " off" : "") + '"><i class="' + (o.off ? "" : "on") + '" role="switch" aria-checked="' + !o.off + '" title="' + (o.off ? "Afficher" : "Masquer") + '" onclick="tfEq.puce(\'' + q[0] + '\',\'off\',' + (o.off ? 0 : 1) + ')"></i><input value="' + esc(o.n || "") + '" placeholder="' + esc(q[1]) + '"' + (o.off ? " disabled" : "") + ' oninput="tfEq.puce(\'' + q[0] + '\',\'n\',this.value.trim())"></div>'; }).join("")
          + '<p class="eqp">Éteins une pastille pour la masquer au technicien. Écris dans la case pour changer son nom.</p></div>' : "")
        + '<details class="eqc eqmet"' + (OUV || +W.prix || +W.pose ? " open" : "") + ' ontoggle="tfEq.ouv(this.open)"><summary><b>Prix</b><small>facultatif</small></summary>'
        + '<div class="eqpe"><label>Prix du remplacement (HT)<span><input type="number" min="0" step="any" value="' + esc(W.prix) + '" oninput="tfEq.w(\'prix\',this.value)"> €</span></label><label>Pose et mise en service (HT)<span><input type="number" min="0" step="any" value="' + esc(W.pose) + '" oninput="tfEq.w(\'pose\',this.value)"> €</span></label></div>'
        + '<p class="eqp">Le prix remplit le devis tout seul quand l’équipement est à remplacer.</p></details>'
        : figma(W, false))
      + (W.base ? "" : '<details class="eqc eqmet"' + (OUV || +W.prix || +W.pose || +W.tous || +W.ans || +W.gar || W.rapcli ? " open" : "") + ' ontoggle="tfEq.ouv(this.open)"><summary><b>Prix et échéances</b><small>facultatif</small></summary>'
        + '<div class="eqpe"><label>Prix du remplacement (HT)<span><input type="number" min="0" step="any" value="' + esc(W.prix) + '" oninput="tfEq.w(\'prix\',this.value)"> €</span></label><label>Pose et mise en service (HT)<span><input type="number" min="0" step="any" value="' + esc(W.pose) + '" oninput="tfEq.w(\'pose\',this.value)"> €</span></label>'
        + '<label>À contrôler tous les<select onchange="tfEq.w(\'tous\',this.value)">' + [["", "Comme le site"], [1, "Mois"], [3, "3 mois"], [6, "6 mois"], [12, "12 mois"], [24, "2 ans"]].map(function(o){ return '<option value="' + o[0] + '"' + (String(W.tous || "") === String(o[0]) ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select></label>'
        + '<label>À remplacer après<span><input type="number" min="0" value="' + esc(W.ans) + '" oninput="tfEq.w(\'ans\',this.value)"> ans</span></label><label>Me prévenir avant<select onchange="tfEq.w(\'prev\',this.value)">' + [[30, "1 mois"], [60, "2 mois"], [90, "3 mois"]].map(function(o){ return '<option value="' + o[0] + '"' + ((+W.prev || 30) === o[0] ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select></label>'
        + '<label>Garantie<span><input type="number" min="0" value="' + esc(W.gar) + '" oninput="tfEq.w(\'gar\',this.value)"> ans</span></label></div>'
        + '<label class="eqrc"><input type="checkbox"' + (W.rapcli ? " checked" : "") + ' onchange="tfEq.w(\'rapcli\',this.checked?1:0)"> Prévenir le client par e-mail 1 mois avant le prochain contrôle</label>'
        + '<p class="eqp">Le prix remplit le devis tout seul. La durée se compte depuis l’année notée à la pose, sinon depuis la pose. Vérifie les durées obligatoires de ton métier.</p></details>')
      + '<div class="eqal alerte" id="eq-err" style="margin:0"></div><div class="eqft"><button type="button" onclick="tfEq.ferme()">Annuler</button><button type="button" class="p" onclick="tfEq.sauve()">Enregistrer</button></div>', "lg");
    pan.oninput = function(e){ var t = e.target, z; if(!t.closest || !t.closest(".eqbu")) return;
      if(t.classList.contains("eqnm")){ z = pan.querySelector(".eqe.sel .nmx"); if(z) z.textContent = t.value || "Sans nom"; }
      if(t.getAttribute("data-kk")){ z = pan.querySelector('.eqe.sel span[data-kk="' + t.getAttribute("data-kk") + '"]'); if(z) z.textContent = t.value; } };
  }
  var OUV = false; T.ouv = function(o){ OUV = o; };
  T.w = function(k, v, r){ W[k] = v; if(r) dessine(); };
  T.set = function(L, i, k, v, r){ var c = W[L][i]; c[k] = v; if(r){ dessine(); if(v === "choix"){ var e = pan.querySelector(".eqbu .eqo input") || pan.querySelector('[data-l="' + L + '"][data-i="' + i + '"] .eqo input'); if(e) e.focus(); } } };
  T.sup = function(L, i){ W[L].splice(i, 1); SEL = null; dessine(); };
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
    var rpl = W.remplace || ""; if(T.tous().some(function(t){ return t.id !== W.id && t.id !== rpl && !(t.base && t.off) && t.nom.toLowerCase() === nom.toLowerCase(); })){ err("Un autre type porte déjà ce nom."); return; }
    if(W.base){
      W.ctrls = W.ctrls.filter(function(c){ c.n = c.n.trim(); return c.n; });
      var seul0 = W.ctrls.filter(function(c){ return c.t === "choix" && c.o.length < 2; })[0]; if(seul0){ err("« " + seul0.n + " » : ajoute au moins deux réponses."); return; }
      var o = v.base[W.id] = v.base[W.id] || {}; o.nom = nom; o.ic = W.ic; o.ctrls = W.ctrls; o.puces = W.puces || {}; o.prix = W.prix || ""; o.pose = W.pose || ""; ecrire(v); }
    else {
      var plein = function(c){ c.n = c.n.trim(); return c.n; }; W.infos = W.infos.filter(plein); W.ctrls = W.ctrls.filter(plein);
      W.past = (W.past || []).filter(plein); W.cpt = (W.cpt || []).filter(plein);
      if(!W.ctrls.length && !(W.cst && W.cst.on) && !W.past.length && !W.cpt.length){ err("Ajoute au moins un contrôle, une pastille, un compteur, ou active le constat."); return; }
      var seul = W.infos.concat(W.ctrls).filter(function(c){ return c.t === "choix" && c.o.length < 2; })[0]; if(seul){ err("« " + seul.n + " » : ajoute au moins deux réponses."); return; }
      W.nom = nom; if(!W.id) W.id = "t_" + Date.now(); delete W.neuf; delete W.off; delete W.remplace; if(!T.maj(W)){ err("Mémoire du navigateur pleine : le type n’est pas enregistré."); return; }
      if(rpl){ T.masque(rpl, 1); var v2 = lire(); (v2.base[rpl] = v2.base[rpl] || {}).rpl = 1; ecrire(v2); }
    }
    var id = W.id; T.ferme(); if(FIN) FIN(id, "« " + nom + " » " + (rpl ? "modifié : il remplace l’ancien" : neuf ? "ajouté : il se pose maintenant sur les plans" : "modifié"));
  };

  /* ---------- la liste dans Réglages ---------- */
  T.liste = function(ic){
    var L = T.tous().filter(function(t){ return !(t.base && t.off && t.rpl); }), n = T.poses(), gr = {}; L.filter(function(t){ return !t.base; }).concat(L.filter(function(t){ return t.base; })).forEach(function(t){ var k = t.mod || "perso"; (gr[k] = gr[k] || []).push(t); });
    return '<div class="card"><div class="card-h">Équipements suivis chez tes clients<button class="addbtn" onclick="eqNouveau()">+ Nouvel équipement</button></div>'
      + '<div class="tscroll"><table class="dt eqdt"><thead><tr><th>Équipement</th><th>Statut</th><th>Posés</th><th>Contrôles à chaque passage</th><th style="text-align:right">Actions</th></tr></thead><tbody>'
      + Object.keys(gr).map(function(k){ var act = gr[k].some(function(t){ return !t.off; });
        return '<tr class="eqgr"><td colspan="5"><b>' + T.nomMod(k) + '</b><a onclick="eqGroupe(\'' + k + '\',' + act + ')">' + (act ? "Tout masquer" : "Tout réactiver") + '</a></td></tr>'
          + (act ? gr[k] : []).map(function(t){ var q = "'" + t.id + "'", sup = !t.base && !n[t.id] && !n["r_" + t.id];
            return '<tr onclick="eqModifie(' + q + ')"' + (t.off ? ' style="opacity:.55"' : "") + '><td><span class="eqty"><i>' + t.ic + '</i><span><b>' + esc(t.nom) + '</b><small>' + esc((t.infos || []).map(function(c){ return c.n; }).join(", ")) + '</small></span></span></td><td><span class="bdg ' + (t.off ? "b-off" : "b-on") + '">' + (t.off ? "Masqué" : "Actif") + '</span></td><td>' + (n[t.id] || 0) + '</td><td class="eqres">' + esc(t.res) + '</td>'
              + '<td onclick="event.stopPropagation()"><span class="acti"><button class="aic" title="' + (t.off ? "Réactiver" : "Masquer") + '" onclick="tfEq.masque(' + q + ',' + !t.off + ');spRender()">' + ic.eyeoff + '</button><button class="eqperso" onclick="eqModifie(' + q + ')">Personnaliser</button>' + (sup ? '<button class="aic del" title="Supprimer" onclick="arm(this,function(){tfEq.supprime(' + q + ');spRender();toast(\'Type supprimé\')})">' + ic.del + '</button>' : "") + '</span></td></tr>'; }).join(""); }).join("")
      + '</tbody></table></div><div class="tfoot"><span>Un équipement masqué ne se propose plus à la pose. Les équipements déjà posés restent.</span></div><span class="xlink" onclick="location.href=\'plan-appatage.html?exemple=incendie\'">Voir un plan d’exemple avec des extincteurs →</span> <span class="xlink" onclick="location.href=\'equipements.html\'">Tous les équipements posés →</span></div>';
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

  /* ---------- 23/12 : échéances, devis, import Excel (les réglages vivent dans le type, tout est facultatif) ----------
     Sur un type : prix, pose (HT), tous (mois entre deux contrôles), ans (remplacement), prev (jours d'avance).
     Sur un équipement : devis = référence du devis créé. Sur un plan : aposer = la liste importée qui reste à placer. */
  var J = 864e5, NEUF = /remplacé par un neuf|^Poste installé|^Équipement installé/;
  function jour(s){ var m = /^(\d\d)\/(\d\d)\/(\d{2,4})$/.exec(s || ""); if(m) return new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], m[2] - 1, +m[1]); m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }
  function jj(d){ var z = function(n){ return ("0" + n).slice(-2); }; return z(d.getDate()) + "/" + z(d.getMonth() + 1) + "/" + String(d.getFullYear()).slice(2); }
  var AN = T.AN = /ann[ée]e|fabrication|mise en service|date de pose/i, SERIE = T.SERIE = /s[ée]rie|matricule/i;
  T.jj = jj;
  T.ech = function(x, f){
    var t = T.est(x.type) || {}, o = {ctl: null, rem: null}, d = jour(x.releve), n0 = new Date(); n0.setHours(0, 0, 0, 0);
    if(d){ o.ctl = new Date(d); if(+t.tous) o.ctl.setMonth(d.getMonth() + +t.tous); else o.ctl.setDate(d.getDate() + (+f || 60)); o.tard = o.ctl < n0; }
    if(+t.ans){
      var q = (x.infos || []).filter(function(z){ return AN.test(z[0]); })[0], v = q ? String(q[1]).trim() : "", b, p = (+t.prev || 30) * J;
      /* seule l'année est connue : on prévient dès le début de l'année, en retard seulement quand elle est finie */
      if(/^\d{4}$/.test(v)){ var an = +v + +t.ans; o.rem = new Date(an, 11, 31); o.quand = "en " + an; o.du = n0 >= new Date(+new Date(an, 0, 1) - p); }
      else { b = jour(v) || jour(((x.hist || []).filter(function(h){ return NEUF.test(String(h[1] || "")); })[0] || [])[0]);
        if(b){ o.rem = new Date(b); o.rem.setFullYear(b.getFullYear() + +t.ans); o.quand = "avant le " + jj(o.rem); o.du = +n0 >= +o.rem - p; } }
      o.passe = !!o.rem && o.rem < n0;
    }
    /* 25/12 : fin de garantie (depuis l'année notée à la pose, sinon depuis la pose) et rappel au client 1 mois avant le contrôle */
    if(+t.gar){ var qg = (x.infos || []).filter(function(z){ return AN.test(z[0]); })[0], vg = qg ? String(qg[1]).trim() : "", bg = /^\d{4}$/.test(vg) ? new Date(+vg, 11, 31) : (jour(vg) || jour(((x.hist || []).filter(function(h){ return NEUF.test(String(h[1] || "")); })[0] || [])[0]));
      if(bg){ o.gar = new Date(bg); o.gar.setFullYear(bg.getFullYear() + +t.gar); o.sousgar = o.gar >= n0; } }
    if(t.rapcli && o.ctl){ o.rap = new Date(+o.ctl - 30 * J); o.rapfait = o.rap <= n0; }
    return o;
  };
  /* ce qu'il y a à faire sur cet équipement, en une ligne */
  T.afaire = function(x, f){
    var e = T.ech(x, f), r = {k: "", txt: "", ech: e};
    if(x.statut === "alerte"){ r.k = "r"; r.devis = true; r.txt = x.eq ? (x.rep || []).filter(function(q){ return q[2] === "alerte"; }).map(function(q){ return q[0] + " : " + q[1]; })[0] || "À traiter" : "À remplacer"; }
    else if(e.du){ r.k = "o"; r.devis = true; r.txt = e.passe ? "Remplacement dépassé (" + e.quand + ")" : "À remplacer " + e.quand; }
    else if(!e.ctl || e.tard){ r.k = "o"; r.txt = "À contrôler"; }
    return r;
  };
  var boite = function(){ try{ return JSON.parse(localStorage.getItem("tigerflow-inbox-devis")) || []; }catch(e){ return []; } };
  T.intervDe = function(x){ if(!x.interv) return null; var L = []; try{ L = JSON.parse(localStorage.getItem("tigerflow-added-interventions")) || []; }catch(e){}
    var i = L.filter(function(q){ return q && q.uid === x.interv; })[0]; if(!i || !i.date) return null; var d = new Date(i.date + "T12:00"), n0 = new Date(); n0.setHours(0, 0, 0, 0); if(d < n0) return null;
    return {d: d, txt: jj(d) + " à " + i.start + " h" + (i.tech ? " · " + i.tech : " · technicien à choisir"), date: i.date}; };
  T.garTxt = function(x, f){ var e = T.ech(x, f); return e.gar ? (e.sousgar ? "Sous garantie jusqu’au " : "Garantie finie le ") + jj(e.gar) : ""; };
  T.rapTxt = function(x, f){ var e = T.ech(x, f); return e.rap ? (e.rapfait ? "E-mail de rappel envoyé au client le " : "E-mail de rappel au client le ") + jj(e.rap) : ""; };
  /* 25/12 : une vraie intervention dans le Calendrier, pour CET équipement (même boîte que les autres pages : tigerflow-added-interventions) */
  T.planif = function(cle, id, fin){
    var P = JSON.parse(localStorage.getItem("tigerflow-plans")), pl = P[cle], x = (pl.postes || []).filter(function(q){ return q.id === id; })[0]; if(!x) return;
    var t = T.prm(x.type), eq = x.eq || {nom: t.nom || "Équipement"}, n = x.nom || x.id.split("-")[1], af = T.afaire(x, pl.freq).txt, i = cle.indexOf("|");
    var d0 = new Date(Date.now() + J), z = function(v){ return ("0" + v).slice(-2); }, iso = d0.getFullYear() + "-" + z(d0.getMonth() + 1) + "-" + z(d0.getDate());
    var o = document.createElement("div"); o.className = "eqdv"; o.onclick = function(e){ if(e.target === o) o.remove(); };
    o.innerHTML = '<div><b>Planifier une intervention</b><small class="eqdp">' + T.esc(eq.nom + " n° " + n + (af ? " · " + af : "")) + '</small>'
      + '<label>Date<input type="date" id="eqpl-d" value="' + iso + '"></label>'
      + '<label>Heure<select id="eqpl-h">' + [8, 9, 10, 11, 13, 14, 15, 16, 17].map(function(h){ return '<option value="' + h + '"' + (h === 9 ? " selected" : "") + '>' + h + ' h</option>'; }).join("") + '</select></label>'
      + '<label>Technicien<select id="eqpl-t"><option value="">À choisir plus tard</option>' + ["Pablo", "Otman", "Fredo", "Babacar", "Wissam", "Enzo", "Éric", "Mahamadou"].map(function(q){ return '<option>' + q + '</option>'; }).join("") + '</select></label>'
      + '<button type="button" class="eqplgo">Planifier</button><u>Annuler</u></div>';
    o.querySelector("u").onclick = function(){ o.remove(); };
    o.querySelector(".eqplgo").onclick = function(){
      var d = o.querySelector("#eqpl-d").value, h = +o.querySelector("#eqpl-h").value, te = o.querySelector("#eqpl-t").value; if(!d) return;
      var uid = Date.now() + "-eq" + Math.floor(Math.random() * 1e5), pour = eq.nom + " n° " + n + (af ? " : " + af : ""), L = [];
      try{ L = JSON.parse(localStorage.getItem("tigerflow-added-interventions")) || []; }catch(e){}
      var cf = {}; ["tigerflow-inbox-clients", "tigerflow-clients-cache"].forEach(function(k){ try{ (JSON.parse(localStorage.getItem(k)) || []).forEach(function(q){ if(q && q.nom === cle.slice(0, i) && !cf.nom) cf = q; }); }catch(e){} });
      L.push({uid: uid, did: "", client: cle.slice(0, i), site: cle.slice(i + 1) || undefined, rue: cf.adresse || "", cp: cf.cp || "", ville: cf.ville || "", date: d, start: h, dur: 1, type: "autre", typeLibre: eq.nom + " n° " + n, mode: "equip", tech: te, montant: "", note: pour + (x.zone ? "\n" + x.zone : "")});
      pl.rdv = {d: d, cr: h < 12 ? "Matin" : "Après-midi", src: "bureau", pour: pour}; x.interv = uid;
      try{ localStorage.setItem("tigerflow-added-interventions", JSON.stringify(L)); localStorage.setItem("tigerflow-plans", JSON.stringify(P)); }catch(e){ return; }
      o.remove(); if(fin) fin(te ? "Intervention planifiée : elle est dans le Calendrier de " + te + "." : "Intervention créée : elle attend dans « À planifier » du Calendrier.", d);
    };
    document.body.appendChild(o);
  };
  T.devisDe = function(x){ return x.devis && boite().some(function(d){ return d && d.ref === x.devis && d.statut !== "perdu"; }) ? x.devis : ""; };
  T.ouvreDevis = function(ref){ try{ sessionStorage.setItem("tigerflow-devis-ref", ref); }catch(e){} location.href = "devis.html?draft=" + encodeURIComponent(ref); };
  /* un devis brouillon déjà rempli : une ligne par équipement, puis la pose si son prix est réglé */
  T.devis = function(cle, ids, mode){
    var P = JSON.parse(localStorage.getItem("tigerflow-plans")), pl = P[cle], i = cle.indexOf("|"), xs = pl.postes.filter(function(x){ return ids.indexOf(x.id) > -1; }), L = [], pose = {};
    /* un rouge n'est pas toujours un remplacement : pour un équipement construit, on demande */
    if(!mode && xs.some(function(x){ return x.eq && x.statut === "alerte" && !/remplac/i.test(T.afaire(x, pl.freq).txt); })){
      var o = document.createElement("div"); o.className = "eqdv"; o.onclick = function(e){ if(e.target === o) o.remove(); };
      o.innerHTML = '<div><b>Ce devis, c’est pour…</b><a data-m="rep"><i>🔧</i><span>Réparer<small>Tu mets ton prix dans le devis</small></span></a><a data-m="rem"><i>🔁</i><span>Remplacer<small>Au prix réglé dans le type d’équipement</small></span></a><u>Annuler</u></div>';
      o.querySelectorAll("a").forEach(function(a){ a.onclick = function(){ o.remove(); T.devis(cle, ids, a.getAttribute("data-m")); }; }); o.querySelector("u").onclick = function(){ o.remove(); };
      document.body.appendChild(o); return; }
    var REPA = mode === "rep", MOT = REPA ? "Réparation " : "Remplacement ";
    xs.forEach(function(x){
      var t = T.prm(x.type), eq = x.eq || {nom: t.nom || "équipement", ic: t.ic || "🔧"}, d = (x.infos || []).filter(function(q){ return !AN.test(q[0]) && !SERIE.test(q[0]) && !/marque/i.test(q[0]); }).slice(0, 2).map(function(q){ return T.val(q[1]); }).join(" ");
      L.push({designation: MOT + eq.nom.charAt(0).toLowerCase() + eq.nom.slice(1) + (d ? " " + d : ""), desc: "N° " + (x.nom || x.id.split("-")[1]) + (x.zone ? " · " + x.zone : "") + " · " + T.afaire(x, pl.freq).txt + (T.ech(x, pl.freq).sousgar ? " · " + T.garTxt(x, pl.freq).toLowerCase() : ""), qte: 1, pu: REPA ? 0 : +t.prix || 0, tva: 20, emo: eq.ic, img: ""});
      if(+t.pose && !REPA) pose[t.pose] = (pose[t.pose] || 0) + 1;
    });
    Object.keys(pose).forEach(function(p){ L.push({designation: "Pose et mise en service", desc: "", qte: pose[p], pu: +p, tva: 20, emo: "🔧", img: ""}); });
    var ref = "DEV-2026-" + (10000 + Math.floor(Math.random() * 89999)), iso = function(j){ return new Date(Date.now() + j * J).toISOString().slice(0, 10); };
    var b = boite(); b.unshift({ref: ref, pro: false, client: cle.slice(0, i), ct: "", tech: "", inter: "", titre: xs.length > 1 ? MOT + "de " + xs.length + " équipements" : L[0].designation, montant: Math.round(L.reduce(function(s, l){ return s + l.qte * l.pu * 1.2; }, 0) * 100) / 100, statut: "brouillon", date: iso(0), valid: iso(30), lignes: L, frais: [], remise: 0, site: cle.slice(i + 1) || undefined});
    xs.forEach(function(x){ x.devis = ref; });
    try{ localStorage.setItem("tigerflow-inbox-devis", JSON.stringify(b.slice(0, 30))); localStorage.setItem("tigerflow-plans", JSON.stringify(P)); }catch(e){ return; }
    T.ouvreDevis(ref);
  };
  /* l'équipement a été changé : il repart à neuf, son historique reste */
  T.neuf = function(x){
    var n = new Date(); x.statut = "ok"; x.conso = 0; x.rep = []; delete x.devis; x.releve = jj(n);
    x.infos = (x.infos || []).filter(function(q){ return !SERIE.test(q[0]); }).map(function(q){ return AN.test(q[0]) ? [q[0], /^\d{4}$/.test(q[1]) ? String(n.getFullYear()) : jj(n)] : q; });
    x.hist = [[jj(n), "Équipement remplacé par un neuf", window.TF_USER || "Jo"]].concat(x.hist || []);
  };

  /* ---------- importer une liste (.xlsx, .csv ou copier-coller) : on lit, on montre, puis chaque clic sur le plan place le suivant ---------- */
  var IMP = null;
  var nor = function(s){ return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/s\b/g, ""); };
  function texteLignes(s){
    s = s.replace(/^\ufeff/, ""); var l1 = s.split("\n")[0], sep = l1.indexOf("\t") > -1 ? "\t" : l1.indexOf(";") > -1 ? ";" : l1.indexOf(",") > -1 ? "," : "\t", R = [[""]], g = false;
    for(var i = 0; i < s.length; i++){ var c = s[i], r = R[R.length - 1], k = r.length - 1;
      if(c === '"' && (g || !r[k])){ if(g && s[i + 1] === '"'){ r[k] += c; i++; } else g = !g; }
      else if(c === sep && !g) r.push(""); else if(c === "\n" && !g) R.push([""]); else if(c !== "\r") r[k] += c; }
    return R;
  }
  function xlsx(buf){
    var v = new DataView(buf), e = buf.byteLength - 22, F = {}, de = new TextDecoder(); while(e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if(e < 0) return Promise.reject();
    for(var i = 0, p = v.getUint32(e + 16, true), n = v.getUint16(e + 10, true); i < n; i++){ var nl = v.getUint16(p + 28, true); F[de.decode(new Uint8Array(buf, p + 46, nl))] = {m: v.getUint16(p + 10, true), z: v.getUint32(p + 20, true), o: v.getUint32(p + 42, true)}; p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
    var lit = function(nom){ var f = F[nom]; if(!f) return Promise.resolve(""); var d = buf.slice(f.o + 30 + v.getUint16(f.o + 26, true) + v.getUint16(f.o + 28, true)).slice(0, f.z);
      return f.m ? new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text() : Promise.resolve(de.decode(d)); };
    var tag = function(d, t){ return [].slice.call(d.getElementsByTagNameNS("*", t)); }, xml = function(s){ return new DOMParser().parseFromString(s || "<a/>", "text/xml"); }, txt = function(d){ return tag(d, "t").map(function(t){ return t.textContent; }).join(""); };
    var f1 = Object.keys(F).filter(function(k){ return /^xl\/worksheets\/[^/]+\.xml$/.test(k); }).sort(function(a, b){ return a.length - b.length || (a < b ? -1 : 1); })[0];
    return Promise.all([lit("xl/sharedStrings.xml"), lit(f1)]).then(function(q){ var S = tag(xml(q[0]), "si").map(txt);
      return tag(xml(q[1]), "row").map(function(r){ var L = []; tag(r, "c").forEach(function(c, k){ var a = (c.getAttribute("r") || "").replace(/\d/g, ""), n = 0; for(var z = 0; z < a.length; z++) n = n * 26 + a.charCodeAt(z) - 64; n = a ? n - 1 : k;
        var w = tag(c, "v")[0], ty = c.getAttribute("t"); L[n] = ty === "s" ? S[+w.textContent] : ty === "inlineStr" ? txt(c) : w ? w.textContent : ""; }); return L; }); });
  }
  function trouveType(v){ var n = nor(v), L = T.tous().filter(function(t){ return !t.off; }), m = null; if(!n) return null;
    Object.keys(MOD).forEach(function(k){ MOD[k].t.forEach(function(q){ if(!L.some(function(t){ return t.id === "m_" + q[0]; })) L.push(duModele(k, q)); }); });
    L.forEach(function(t){ var a = nor(t.nom); if((n === a || (" " + n + " ").indexOf(" " + a + " ") > -1) && (!m || a.length > nor(m.nom).length)) m = t; }); return m; }
  function analyse(R){
    R = R.map(function(r){ var o = []; for(var i = 0; i < r.length; i++) o.push(String(r[i] == null ? "" : r[i]).trim()); return o; }).filter(function(r){ return r.some(Boolean); });
    if(!R.length) return {L: []};
    var c = {t: -1, z: -1, n: -1}, reT = /^(type|equipement|designation|materiel|appareil|article)/, reZ = /emplacement|lieu|piece|zone|locali|^local$|endroit|situation/, reN = /^(n|no|numero|repere|num)$/, tet = R[0].map(nor), titres = tet.some(function(h, i){ return !trouveType(R[0][i]) && (reT.test(h) || reZ.test(h)); });
    if(titres){ tet.forEach(function(h, i){ if(c.z < 0 && reZ.test(h)) c.z = i; else if(c.t < 0 && reT.test(h)) c.t = i; else if(c.n < 0 && reN.test(h)) c.n = i; }); }
    else { c.t = R[0].map(function(v){ return !!trouveType(v); }).indexOf(true); c.z = c.t === 0 || R[0].length > 1 ? (c.t < 0 ? 0 : c.t === 0 ? 1 : 0) : c.t < 0 ? 0 : -1; }
    var O = {L: [], sansType: c.t < 0, neufs: {}};
    (titres ? R.slice(1) : R).forEach(function(r){
      var v = c.t < 0 ? "" : r[c.t] || "", t = trouveType(v), zone = c.z < 0 ? "" : r[c.z] || ""; if(!v && !zone) return;
      var inf = []; if(titres) tet.forEach(function(h, i){ if(i !== c.t && i !== c.z && i !== c.n && h && r[i]) inf.push([R[0][i], r[i]]); });
      O.L.push({v: v, t: t, zone: zone, nom: c.n < 0 ? "" : r[c.n] || "", infos: inf});
    });
    O.libre = !titres && R[0].length > 2; return O;
  }
  T.importe = function(fin){ IMP = {fin: fin, O: null, err: ""}; vueImport(); };
  function vueImport(){
    var O = IMP.O, h = "";
    if(O && O.L.length){
      var G = {}; O.L.forEach(function(q){ var k = O.sansType ? "?" : q.t ? q.t.id : "+" + q.v; (G[k] = G[k] || {q: q, n: 0}).n++; });
      h = '<div class="eqc"><div class="eqtop"><b>' + O.L.length + ' équipement' + (O.L.length > 1 ? "s" : "") + ' dans ta liste</b><a onclick="tfEq.impRaz()">Changer</a></div>'
        + (O.sansType ? '<label class="eqlb" style="margin-top:12px">Quel équipement ?</label><select class="eqnom" id="imp-t" style="margin:0"><option value="">Choisir…</option>' + T.actifs().map(function(t){ return '<option value="' + t.id + '">' + esc(t.nom) + '</option>'; }).join("") + '</select>'
          : Object.keys(G).map(function(k){ var g = G[k], t = g.q.t; return '<div class="eqm" style="cursor:default"><i>' + (t ? t.ic : "🔧") + '</i><b>' + esc(t ? t.nom : g.q.v || "Sans nom") + '</b>' + (t ? "" : '<small style="color:#8A5300">nouveau type</small>') + '<b style="flex:none">' + g.n + '</b></div>'; }).join(""))
        + (O.libre ? '<p class="eqp">Pour garder aussi les autres colonnes, copie la liste avec sa ligne de titres.</p>' : "") + '</div>'
        + '<div class="eqal alerte" id="imp-err" style="margin:0"></div><div class="eqft"><button type="button" class="p" onclick="tfEq.impOk()">Placer sur le plan</button></div>';
    } else h = '<label class="eqc zero" style="display:block"><b>Choisir mon fichier Excel</b><small>.xlsx ou .csv</small><input type="file" accept=".xlsx,.csv,.txt" hidden onchange="tfEq.impFichier(this)"></label>'
      + '<div class="eqc"><label class="eqlb">Ou colle ta liste ici</label><textarea id="imp-txt" rows="7" class="eqtxt" placeholder="Type&#9;Emplacement&#10;Extincteur&#9;Accueil&#10;Extincteur&#9;Réserve" oninput="if(event.inputType === \'insertFromPaste\') tfEq.impTexte()"></textarea><button type="button" class="eqgo" style="margin-top:8px" onclick="tfEq.impTexte()">Lire ma liste</button><p class="eqp">Une ligne par équipement, avec son type et son emplacement. Les autres colonnes (marque, année…) sont gardées dans la fiche.</p></div>'
      + '<div class="eqal alerte" style="margin:0">' + IMP.err + '</div>';
    panneau(tete("Importer une liste", "Ensuite, un clic sur le plan place chaque équipement.") + h);
  }
  var lu = function(R){ IMP.O = analyse(R); IMP.err = IMP.O.L.length ? "" : "Aucun équipement trouvé dans cette liste."; vueImport(); };
  T.impRaz = function(){ IMP.O = null; vueImport(); };
  T.impTexte = function(){ lu(texteLignes(document.getElementById("imp-txt").value)); };
  T.impFichier = function(i){ var f = i.files[0]; if(!f) return; var rate = function(){ IMP.err = "Ce fichier ne se lit pas. Enregistre-le en .xlsx, ou copie et colle la liste."; vueImport(); };
    (/\.xlsx$/i.test(f.name) ? f.arrayBuffer().then(xlsx) : f.arrayBuffer().then(function(b){ var s = new TextDecoder().decode(b); return texteLignes(s.indexOf("\ufffd") > -1 ? new TextDecoder("windows-1252").decode(b) : s); })).then(lu).catch(rate); };
  T.impOk = function(){
    var O = IMP.O, s = document.getElementById("imp-t"), neufs = {};
    if(O.sansType && !s.value){ document.getElementById("imp-err").textContent = "Choisis l’équipement de cette liste."; return; }
    var L = O.L.map(function(q){
      var t = O.sansType ? T.tous().filter(function(z){ return z.id === s.value; })[0] : q.t || neufs[nor(q.v)];
      if(!t) t = neufs[nor(q.v)] = {id: "t_" + Date.now() + "_" + Object.keys(neufs).length, nom: q.v || "Équipement", ic: "🔧", infos: q.infos.map(function(z, i){ return {id: "c" + i, n: z[0], t: "texte", o: [], u: ""}; }), ctrls: [{id: "c0", n: "Bon état", t: "ouinon", o: [], u: ""}], rouge: true};
      if(!t.base && !T.est(t.id)) T.maj(t);
      var inf = q.infos.map(function(z){ var n = nor(z[0]), c = (t.infos || []).filter(function(c){ var m = nor(c.n); return m === n || (" " + m + " ").indexOf(" " + n + " ") > -1 || (" " + n + " ").indexOf(" " + m + " ") > -1; })[0], v = z[1];
        if((c ? c.t === "date" : /date/.test(n)) && /^\d{5}$/.test(v)) v = new Date(Math.round((+v - 25569) * J)).toISOString().slice(0, 10);
        if(c && c.t === "choix") c.o.forEach(function(o){ if(nor(o.v) === nor(v)) v = o.v; });
        return [c ? c.n : z[0], v]; });
      if(q.t && nor(q.v) !== nor(q.t.nom) && !O.sansType) inf.unshift(["Modèle", q.v]);
      return {type: t.id, zone: q.zone, nom: q.nom, infos: inf};
    });
    T.ferme(); IMP.fin(L);
  };

  var css = document.createElement("style");
  css.textContent = ".eqf,.eqpan,.eqinf{font-family:Inter,system-ui,sans-serif;color:#171A20}.eqf{display:grid;gap:7px;width:100%;margin-top:12px}.eqtop{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:.86rem}.eqtop a,.eqbas a,.eqadd{color:#D9480F;font-weight:700;font-size:.78rem;cursor:pointer}.eqtop em{font:600 .74rem Inter;color:#1B8A46}"
    + ".eqr{display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid #E6E9EF;border-radius:11px;padding:7px 8px 7px 12px;background:#fff}.eqr.col{display:block;padding:9px 8px 8px 12px}.eqr.man{border-color:#E8930C;background:#FFFAF0}.eqn{font-size:.8rem;font-weight:600;min-width:0}.eqseg{display:inline-flex;gap:3px;background:#F1F3F7;border-radius:9px;padding:3px;flex:none}.eqseg.l{display:flex;flex-wrap:wrap;margin:7px 0 0 -4px}.eqseg b{flex:1;text-align:center;font-size:.78rem;font-weight:700;color:#5B6373;padding:8px 13px;border-radius:7px;cursor:pointer;white-space:nowrap}.eqseg.l b{padding:8px 8px}.eqk3{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.eqk3 a{border:1.5px solid #E5E8EE;border-radius:12px;padding:10px 4px;text-align:center;font:700 .8rem Inter,sans-serif;color:#3A404B;cursor:pointer;background:#fff}.eqk3 a i{display:block;font-style:normal;font-size:1.15rem;margin-bottom:2px}.eqk3 a.on.ok{border-color:#1B8A46;background:#E8F6EE;color:#1B8A46}.eqk3 a.on.su{border-color:#E8930C;background:#FEF6E7;color:#A16207}.eqk3.ed{margin:10px 0}[data-b=past] .eql select{width:200px;flex:none}.eqk3.ed input{min-width:0;border:1.5px solid #E5E8EE;border-radius:10px;padding:9px 10px;font:700 .82rem Inter,sans-serif;text-align:center}"
    + ".eqpa{display:flex;flex-wrap:wrap;gap:6px}.eqpa a{border:1.5px dashed #C9CDD6;border-radius:999px;padding:6px 12px;font:700 .76rem Inter,sans-serif;color:#3A404B;cursor:pointer}.eqpa a:before{content:\"+ \"}.eqpa a.on{border-style:solid;border-color:#1E3350;background:#EEF1F6;color:#1E3350}.eqpa a.on:before{content:\"✓ \"}.eqpa a.w{border-color:#F3B4AE;color:#B3261E}.eqpa a.w.on{border-color:#DC2626;background:#FBE5E3}"
    + ".eqpf{display:grid;grid-template-columns:1fr 1fr;gap:8px;border:1.5px solid #1E3350;background:#F7F9FC;border-radius:12px;padding:9px 11px}.eqpf[hidden]{display:none}.eqpf label{font:700 .68rem Inter,sans-serif;color:#6B7280;display:block}.eqpf label.l1{grid-column:1/3}.eqpf input{display:block;width:100%;margin-top:4px;border:1.5px solid #E5E8EE;border-radius:9px;padding:7px 9px;font:600 .82rem Inter,sans-serif;background:#fff}"
    + ".eqcp{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.eqcp label{border:1.5px solid #E5E8EE;border-radius:12px;padding:7px 6px;text-align:center;background:#fff}.eqcp input{width:100%;border:0;outline:0;text-align:center;font:800 1.05rem Inter,sans-serif;color:#16181D;background:transparent}.eqcp span{display:block;font:700 .66rem Inter,sans-serif;color:#6B7280}"
    + ".eqdv{position:fixed;inset:0;z-index:950;background:rgba(16,18,24,.45);display:flex;align-items:center;justify-content:center;padding:16px}.eqdv>div{background:#fff;border-radius:18px;padding:22px;width:380px;max-width:100%;display:flex;flex-direction:column;gap:10px;font-family:Inter,sans-serif}.eqdv b{font-size:1rem;font-weight:800;color:#16181D}.eqdv a{display:flex;align-items:center;gap:12px;border:1.5px solid #E5E8EE;border-radius:13px;padding:13px 14px;cursor:pointer;font-weight:700;font-size:.9rem;color:#16181D}.eqdv a:hover{border-color:#FF5A1F;background:#FFF8F4}.eqdv a i{font-style:normal;font-size:1.3rem}.eqdv a small{display:block;font-weight:500;font-size:.74rem;color:#6B7280;margin-top:2px}.eqdv .eqdp{font-size:.78rem;font-weight:600;color:#6B7280;margin-top:-6px}.eqdv label{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:.82rem;font-weight:700;color:#16181D}.eqdv label input,.eqdv label select{font:inherit;font-weight:600;border:1.5px solid #E5E8EE;border-radius:10px;padding:8px 10px;width:190px;background:#fff}.eqdv .eqplgo{border:0;border-radius:12px;background:#FF5A1F;color:#fff;font:inherit;font-weight:800;font-size:.9rem;padding:12px;cursor:pointer;margin-top:4px}.eqrc{display:flex;align-items:center;gap:8px;font-size:.8rem;font-weight:600;color:#16181D;margin:10px 0 0;cursor:pointer}.eqrc input{width:16px;height:16px;accent-color:#FF5A1F}.eqdv u{text-decoration:none;text-align:center;font-weight:700;font-size:.8rem;color:#6B7280;cursor:pointer;padding-top:4px}.eqfi{display:flex;flex-direction:column;gap:8px;border:1.5px solid #E6E9EF;border-radius:16px;padding:14px;background:#FBFCFD}.eqe{cursor:pointer}.eqfi .eqe:hover{outline:2px dashed #FFB79A;outline-offset:2px}.eqfi .eqe.sel{outline:2.5px solid #FF5A1F;outline-offset:2px}.eqfi .off{opacity:.4}.eqfi .eqk3 a{cursor:pointer}.eqfi .eqcp label{cursor:pointer}.eqfi .eqcp b{display:block;font:800 1.05rem Inter,sans-serif;color:#B3BAC6}.eqgh{color:#9AA0AC;font:600 .76rem Inter,sans-serif;flex:none}.eqn em{font-style:normal;font:700 .64rem Inter,sans-serif;background:#EEF1F6;color:#1E3350;border-radius:99px;padding:2px 7px;margin-left:4px}.eqtt{font:700 .74rem Inter,sans-serif;color:#3D434E;margin-top:6px}"
    + ".eqbu{border:1.5px solid #1E3350;background:#F7F9FC;border-radius:14px;padding:6px 12px 8px}.eqbu .eql{border:0}.eqbu .eqg,.eqbu .eqd{display:none}.eqbp{display:flex;gap:16px;padding:6px 2px 2px;font:700 .74rem Inter,sans-serif}.eqbp a{color:#1E3350;cursor:pointer}.eqbp a.r{color:#B3261E;margin-left:auto}.eqrv{font:700 .74rem Inter,sans-serif;color:#D9480F;cursor:pointer}"
    + ".eqpl{display:block;border:2px dashed #FF5A1F;color:#D9480F;background:#FFF8F4;font:800 .86rem Inter,sans-serif;text-align:center;border-radius:13px;padding:12px;cursor:pointer;margin-top:4px}.eqmn{background:#fff;border:1px solid #E6E9EF;border-radius:14px;box-shadow:0 10px 28px rgba(16,18,24,.16);padding:6px}.eqmn a{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:9px;font:700 .84rem Inter,sans-serif;color:#16181D;cursor:pointer}.eqmn a:hover{background:#FFF3EC}.eqmn a i{font-style:normal}.eqmn a small{margin-left:auto;font-weight:600;color:#9AA0AC}"
    + ".eqlb.f{display:flex;align-items:center;justify-content:space-between;gap:10px}.eqlb.f .eqsw{font-weight:600;color:#6B7280}.eqc.hid>*:not(.eqlb){display:none}.eqc.hid{background:#F6F7F9}.eqc.hid .eqlb{margin:0;color:#9AA0AC}.eqsw{display:inline-flex;align-items:center;gap:8px;font:600 .76rem Inter,sans-serif;color:#3A404B;cursor:pointer;user-select:none}.eqsw i{flex:none;width:30px;height:17px;border-radius:9px;background:#CDD2DB;position:relative;transition:.15s}.eqsw i:after{content:\"\";position:absolute;left:2px;top:2px;width:13px;height:13px;border-radius:50%;background:#fff;transition:.15s}.eqsw.on i{background:#16A34A}.eqsw.on i:after{left:15px}.eqopt{display:flex;flex-wrap:wrap;gap:6px 18px;padding:7px 0 2px 2px}.eqlb small{font-weight:600;color:#9AA0AC;margin-left:6px}.eqmi{width:92px;flex:none;border:1.5px solid #E5E8EE;border-radius:10px;padding:9px 8px;font:600 .8rem Inter,sans-serif}.eqmi[type=number]{width:150px}"
    + ".eqpu{display:flex;align-items:center;gap:12px;padding:7px 0;border-top:1px solid #F0F1F4}.eqpu:first-of-type{border-top:0}.eqpu i{flex:none;width:36px;height:20px;border-radius:11px;background:#CDD2DB;position:relative;cursor:pointer;transition:.15s}.eqpu i:after{content:\"\";position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:.15s}.eqpu i.on{background:#16A34A}.eqpu i.on:after{left:18px}.eqpu input{flex:1;min-width:0;border:1.5px solid #E5E8EE;border-radius:10px;padding:9px 12px;font:600 .86rem Inter,sans-serif;color:#16181D;background:#fff}.eqpu input::placeholder{color:#16181D;opacity:1}.eqpu.off input{background:#F6F7F9;text-decoration:line-through}.eqpu.off input::placeholder{color:#9AA0AC}.eqplus .eqseg b.on.ok{background:#1E3350;color:#fff;border-color:#1E3350}.eqseg b.on{color:#fff}.eqseg b.ok{background:#1B8A46}.eqseg b.conso{background:#B86E00}.eqseg b.alerte{background:#DC2626}"
    + ".eqin{display:inline-flex;align-items:center;gap:6px;font-size:.78rem;font-weight:600;color:#6B7280}.eqin input{width:104px;text-align:right}.eqin input[type=text],.eqin input[type=date]{width:140px;text-align:left}.eqf input,.eqinf input,.eqinf select,.eqpan input,.eqpan select{border:1px solid #DFE3EA;border-radius:9px;padding:9px 10px;font:600 .82rem Inter,system-ui,sans-serif;color:#171A20;background:#fff;min-width:0;box-sizing:border-box}.eqf .eqnote{width:100%}.eqf input:focus,.eqinf input:focus,.eqpan input:focus,.eqpan select:focus{outline:2px solid #FFB693;border-color:#FF5A1F}.eqph{font-size:.78rem;font-weight:700;color:#1E3350;border:1px solid #DFE3EA;border-radius:9px;padding:8px 12px;cursor:pointer}.eqph.on{color:#1B8A46;border-color:#BFE5CD}"
    + ".eqal{font-size:.77rem;font-weight:600;line-height:1.45;border-radius:10px;padding:9px 12px}.eqal:empty{display:none}.eqal.alerte{background:#FDF0F0;color:#B42323}.eqal.conso{background:#FFF7E6;color:#8A5300}.eqgo{border:0;border-radius:11px;background:#FF5A1F;color:#fff;font:700 .86rem Inter,system-ui,sans-serif;padding:13px;cursor:pointer;width:100%}.eqbas{display:flex;justify-content:space-between;padding:4px 2px}.eqbas a{color:#5B6373}"
    + ".eqinf{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 10px}.eqinf label{display:block;margin:0!important}.eqinf span{display:block;font-size:.7rem;font-weight:600;color:#6B7280;margin-bottom:3px}.eqinf input,.eqinf select{width:100%!important;margin:0!important}"
    + ".eqov{position:fixed;inset:0;z-index:900;background:rgba(16,18,24,.45);opacity:0;pointer-events:none;transition:opacity .2s}.eqov.on{opacity:1;pointer-events:auto}.eqpan{position:absolute;top:0;right:0;bottom:0;width:min(640px,100%);background:#F4F5F8;padding:18px;box-sizing:border-box;overflow:auto;display:flex;flex-direction:column;gap:13px;transform:translateX(30px);transition:transform .2s}.eqov.on .eqpan{transform:none}.eqc{background:#fff;border:1px solid #E9ECF1;border-radius:14px;padding:16px 18px;flex:none}.eqc.tt{display:flex;justify-content:space-between;align-items:flex-start;border-left:4px solid #FF5A1F}.eqc h2{font-size:1.05rem;margin:0;color:#171A20}.eqc p{font-size:.8rem;color:#6B7280;margin:4px 0 0;line-height:1.5}.eqx{border:1px solid #E3E7EE;background:#fff;border-radius:9px;width:36px;height:36px;cursor:pointer;flex:none}.eqc.zero{text-align:left;cursor:pointer;border:1.5px dashed #FFB693;font-family:inherit}.eqc.zero b{display:block;color:#D9480F;font-size:.92rem}.eqc.zero small{color:#6B7280;font-size:.78rem}"
    + ".eqch label{display:block;font-weight:700;font-size:.92rem;margin-bottom:9px}.eqch input{width:100%;border:2px solid #FF5A1F;border-radius:11px;padding:12px 14px;font:600 .95rem Inter,sans-serif;outline:none}#eq-sug:not(:empty){margin-top:8px}.eqm em{font-style:normal;color:#8A90A0;font-size:.76rem;font-weight:500}.eqm u{text-decoration:none;background:#FF5A1F;color:#fff;font-weight:700;font-size:.76rem;border-radius:8px;padding:6px 11px}.eqm.la{cursor:default;opacity:.7}.eqm.cree{border:1.5px dashed #FFB79A;background:#FFF6F1;border-radius:10px;margin-top:8px;padding:10px;color:#D9480F}.eqm.cree i{background:#FFE5D8;color:#D9480F;font-weight:700}.eqou{margin:14px 4px 8px;color:#8A90A0;font-size:.78rem;font-weight:600}.eqperso{border:1.5px solid #CCD3E0;background:#fff;color:#1E3350;font:700 .74rem Inter,sans-serif;border-radius:8px;padding:6px 10px;cursor:pointer;white-space:nowrap}.eqperso:hover{background:#EEF2F8}"
    + ".eqm{display:flex;align-items:center;gap:11px;padding:8px 6px;border-top:1px solid #F0F1F4;cursor:pointer;font-size:.84rem}.eqm:first-of-type{margin-top:8px}.eqm:hover{background:#FFF8F4}.eqm b{flex:1;font-weight:600}.eqm small{color:#1B8A46;font-weight:600}.eqm i,.eqty i{font-style:normal;width:36px;height:36px;border-radius:10px;background:#F3F5F8;display:inline-flex;align-items:center;justify-content:center;font-size:18px;flex:none}.eqlb{display:block;font-size:.77rem;font-weight:700;color:#3D434E;margin:0 0 7px}.eqlb b{color:#DC2626}.eqnom{width:100%;margin-bottom:14px}.eqics{display:flex;flex-wrap:wrap;gap:6px}.eqics a{width:38px;height:38px;border-radius:10px;border:1.5px solid #E3E7EE;display:flex;align-items:center;justify-content:center;font-size:18px;cursor:pointer}.eqics a.on{border-color:#FF5A1F;background:#FFF3EC}"
    + ".eql{padding:7px 0;border-bottom:1px solid #F0F1F4}.eql.vise{background:#FFF3EC}.eql>div:first-child{display:flex;align-items:center;gap:7px}.eqg{color:#B3BAC6;cursor:grab;padding:8px 2px;letter-spacing:-2px;touch-action:none}.eqnm{flex:1}.eql select{width:122px}.eqd{border:0;background:none;color:#8A91A0;cursor:pointer;padding:9px 6px}.eqo{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:7px 0 3px 22px;font-size:.77rem;font-weight:600;color:#3D434E}.eqo span{display:inline-flex;align-items:center;gap:6px;background:#F3F5F8;border-radius:8px;padding:6px 9px}.eqo i{width:13px;height:13px;border-radius:50%;cursor:pointer}.eqo u{text-decoration:none;color:#8A91A0;cursor:pointer}.eqo input{width:100px;padding:6px 9px;font-size:.77rem}.eqo.nb input{width:68px}.eqadd{display:inline-block;padding:11px 0 2px}.eqt{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:.82rem;font-weight:600;margin-top:12px;cursor:pointer}.eqt small{display:block;color:#6B7280;font-weight:500}.eqt i{width:42px;height:24px;border-radius:20px;background:#CDD3DD;position:relative;flex:none}.eqt i:after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .15s}.eqt i.on{background:#12A66A}.eqt i.on:after{left:21px}.eqft{display:flex;gap:10px;flex:none}.eqft button{flex:1;border:1px solid #E0E4EB;background:#fff;border-radius:11px;padding:13px;font:700 .86rem Inter,system-ui,sans-serif;cursor:pointer}.eqft .p{background:#FF5A1F;border-color:#FF5A1F;color:#fff}"
    + ".eqty{display:flex;align-items:center;gap:12px}.eqty b,.eqty small{display:block}.eqty small,.eqres{color:#6B7280;font-size:.76rem;font-weight:500}.eqdt .eqgr td{background:#F7F8FA;font-size:.76rem;cursor:default}.eqgr a{float:right;color:#D9480F;font-weight:700;cursor:pointer}.eqmet summary{display:flex;align-items:center;gap:11px;cursor:pointer;list-style:none;font-size:.9rem}.eqmet summary::-webkit-details-marker{display:none}.eqmet summary b{flex:1}.eqmet summary i{font-style:normal;font-size:20px}.eqmet summary small{color:#6B7280;font-size:.76rem;font-weight:600}.eqmet summary:after{content:'›';color:#8A91A0;font-weight:700;transition:transform .15s}.eqmet[open] summary:after{transform:rotate(90deg)}.eqpe{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}.eqpe label{font-size:.77rem;font-weight:600;color:#3D434E;display:grid;gap:5px}.eqpe span{display:flex;align-items:center;gap:7px}.eqpe input{flex:1;width:100%}.eqtxt{width:100%;box-sizing:border-box;border:1px solid #DFE3EA;border-radius:9px;padding:10px;font:500 .82rem Inter,system-ui,sans-serif;resize:vertical}@media(max-width:560px){.eqpan{padding:10px}.eqc{padding:14px 12px}.eql select{width:104px}}"
    + ".eqpan.lg{width:min(1240px,100%)}.fgtt{font:800 .86rem Inter,sans-serif;color:#171A20;border-left:3px solid #FF5A1F;margin:0 0 14px -18px;padding-left:15px}"
    + ".fgs{display:flex;align-items:center;gap:10px;margin:16px 0 10px}.fgs:first-of-type{margin-top:0}.fgs>b{flex:none;width:30px;height:30px;border-radius:8px;background:#FF5A1F;color:#fff;display:grid;place-items:center;font:800 .82rem Inter,sans-serif}.fgs>div{flex:1;display:flex;align-items:center;justify-content:space-between;gap:10px;background:#F4F5F8;border-radius:9px;padding:8px 13px;font:700 .88rem Inter,sans-serif;color:#171A20}.fgs small{font:500 .74rem Inter,sans-serif;color:#7A8090}"
    + ".fgg{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}.fgc{border:1px solid #E7E9EE;border-radius:12px;background:#fff;min-width:0}.fgh{display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap;padding:10px 12px;border-bottom:1px solid #E7E9EE}.fgh .eqnm,.fgnf{flex:1;min-width:150px;background:#F4F5F8;border:1px solid transparent;border-radius:9px;padding:9px 12px;font:600 .84rem Inter,sans-serif;color:#171A20}.fgh .eqnm:focus{background:#fff;border-color:#FF5A1F;outline:0}.fgh .eqnm:disabled{color:#3D434E}"
    + ".fgx{border:0;background:none;color:#9AA0AC;cursor:pointer;font-size:.8rem;padding:6px}.fgx:hover{color:#DC2626}.fgb{padding:11px 12px 13px}.fgb.off{opacity:.4}.fgaide{font:500 .78rem Inter,sans-serif;color:#7A8699;margin:5px 0 0 2px}.fgc .fgh{cursor:pointer;border-bottom:0}.fgg{align-items:start}.fgob{margin-bottom:10px}.fgc .fgb{display:none}.fgc.ouv{border-color:#FF5A1F;box-shadow:0 0 0 3px #FFE9DF}.fgc.ouv .fgh{border-bottom:1px solid #E7E9EE}.fgc.ouv .fgb{display:block}.fgc:not(.ouv) .fgh .fgmv{display:none}.fgty{flex:none;font:700 .7rem Inter,sans-serif;background:#EEF1F6;color:#5b6b82;border-radius:20px;padding:4px 10px;white-space:nowrap}.fgty.r{background:#FDECEC;color:#C62828}.fgch{flex:none;font-style:normal;color:#B6BFCC;font-size:1.1rem;transition:transform .15s;order:9}.fgc.ouv .fgch{transform:rotate(90deg)}.fgc.fx .fgh{cursor:default}.fgmv{display:inline-flex;gap:4px}.fgmv a{width:28px;height:28px;border:1px solid #E2E5EB;border-radius:8px;display:grid;place-items:center;font-size:.8rem;color:#5b6b82;cursor:pointer;background:#fff}.fgmv a:hover{border-color:#FF5A1F;color:#D9480F}.fgdeja{grid-column:1/-1;font:500 .84rem/1.5 Inter,sans-serif;color:#5b6b82;background:#F3F4F8;border-radius:12px;padding:12px 15px}.fgdeja b{color:#1E3350;font-weight:600}.fgl{font:500 .78rem Inter,sans-serif;color:#6B7180;display:flex;align-items:center;gap:6px}.fgl b{color:#171A20;font-weight:700;white-space:nowrap}.eqpan .fgl select{width:auto;flex:none;min-width:150px;border:1px solid #E7E9EE;border-radius:8px;padding:5px 8px;font:600 .76rem Inter,sans-serif;background:#fff}"
    + ".fgc .eqo{padding:9px 0 0}.fgc .eqo.k3 input{width:118px;border:0;background:none;padding:0;font:600 .77rem Inter,sans-serif}.fgc .eqo input{width:150px}.fgc .eqo.nb input{width:70px}.fgpv{margin-top:9px;background:#F4F5F8;border-radius:9px;padding:10px 12px;font:500 .78rem Inter,sans-serif;color:#9AA0AC}.fgc .eqopt{padding:9px 0 0}"
    + ".fgti{grid-column:1/-1;display:flex;align-items:center;gap:8px}.fgti .eqnm{flex:1;border:0;border-bottom:1.5px dashed #CDD2DB;background:none;padding:7px 2px;font:800 .8rem Inter,sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#3D434E}"
    + ".fgadd{border:1.5px dashed #CDD2DB;border-radius:12px;min-height:74px;display:grid;place-items:center;font:700 .82rem Inter,sans-serif;color:#D9480F;cursor:pointer;background:#fff}.fgadd:hover{border-color:#FF5A1F}div.fgadd{display:block;padding:0;cursor:default}div.fgadd>a{display:grid;place-items:center;min-height:74px;cursor:pointer}.fgmn{border-top:1px dashed #CDD2DB;padding:6px}.fgmn a{display:grid;grid-template-columns:26px 1fr;gap:0 8px;padding:8px 9px;border-radius:9px;font:700 .8rem Inter,sans-serif;color:#171A20;cursor:pointer}.fgmn a:hover{background:#FFF4EE}.fgmn i{font-style:normal;grid-row:1/3}.fgmn small{font:500 .72rem Inter,sans-serif;color:#7A8090}"
    + ".fgc.fx{background:#FAFBFC}.eqsw.ro{cursor:default;opacity:.75}.fgro{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;justify-content:space-between;background:#E9EEF5;border-radius:12px;padding:11px 15px;font:600 .8rem Inter,sans-serif;color:#1E3350;flex:none}.fgro a{color:#D9480F;cursor:pointer;font-weight:700}"
    + ".fgvu{display:flex;align-items:flex-end;flex-wrap:wrap;gap:8px 12px;margin-top:8px;background:#F4F5F8;border-radius:10px;padding:10px 12px}.fgvu>span{display:flex;flex-direction:column;gap:5px;min-width:0}.fgvu small{font:600 .68rem Inter,sans-serif;color:#7A8699}.fgvu>em{font-style:normal;color:#9AA0AC;font-size:1rem;padding-bottom:5px}.fgvu .eqpa{align-items:center}.fgvu .eqpa a{cursor:default;background:#fff}.fgvu .eqpa a.on{background:#EEF1F6}.fgvu .eqpa a.w.on{background:#FBE5E3}.fgvu u{text-decoration:none;border:1.5px solid #E5E8EE;background:#fff;border-radius:8px;padding:5px 10px;font:600 .72rem Inter,sans-serif;color:#9AA0AC;white-space:nowrap}"
    + ".fgq{margin-top:12px;flex-wrap:wrap}.fgk2{display:inline-flex;flex-wrap:wrap;gap:6px}.fgk2 a{display:inline-flex;align-items:center;gap:7px;border:1.5px solid #E2E5EB;border-radius:9px;padding:6px 11px;font:600 .78rem Inter,sans-serif;color:#6B7180;background:#fff;cursor:pointer}.fgk2 a i{width:11px;height:11px;border-radius:50%;flex:none;opacity:.45}.fgk2 a.on{border-color:#1E3350;color:#171A20;font-weight:700;background:#F7F9FC}.fgk2 a.on i{opacity:1}"
    + "@media(max-width:820px){.fgg{grid-template-columns:1fr}}";
  document.head.appendChild(css);
  /* 30/12 (patron : « quand tu cliques dessus, un truc comme InterFast ») : la fiche d'UN équipement, à onglets. S'ouvre depuis la fiche client. */
  T.ficheEq = function(cle, id, ong){
    var P, pl, x; try{ P = JSON.parse(localStorage.getItem("tigerflow-plans")) || {}; }catch(e){ P = {}; }
    pl = P[cle]; x = pl && (pl.postes || []).filter(function(q){ return q.id === id; })[0]; if(!x) return;
    var t = T.prm(x.type) || {}, eq = x.eq || {nom: t.nom || "Équipement", ic: t.ic || "🔧"}, n = x.nom || x.id.split("-")[1], i = cle.indexOf("|"), cli = cle.slice(0, i), site = cle.slice(i + 1);
    var sauve = function(){ try{ localStorage.setItem("tigerflow-plans", JSON.stringify(P)); return true; }catch(e){ return false; } };
    var url = "plan-appatage.html?plan=" + encodeURIComponent(cle) + "&poste=" + encodeURIComponent(id);
    var o = document.querySelector(".eqfi") || document.createElement("div"); o.className = "eqfi"; o.onclick = function(e){ if(e.target === o) o.remove(); };
    var hist = x.hist || [], ph = x.photos || [], docs = x.docs || [], iv = T.intervDe(x), e = T.ech(x, pl.freq), pose = (hist.filter(function(h){ return NEUF.test(String(h[1] || "")); }).slice(-1)[0] || [])[0];
    /* le rapport d'intervention du même client, le même jour : chaque ligne de l'historique y mène */
    var RAP = {}; try{ var rp = JSON.parse(localStorage.getItem("tigerflow-reports")) || {}; Object.keys(rp).forEach(function(k){ var v = rp[k] && rp[k].iv, d = v && jour(v.date); if(d && v.client === cli && (!site || !v.site || v.site === site)) RAP[jj(d)] = k; }); }catch(e){}
    var coul = function(v){ return /traiter|remplacer|abîmé|HS/i.test(v) ? "r" : /surveiller|consomm|captur/i.test(v) && !/: 0\b/.test(v) ? "o" : "g"; };
    var st = x.statut === "alerte" ? "r" : x.statut === "conso" ? "o" : "g";
    var r = function(a, b, c){ return b ? '<div class="fr"><span>' + esc(a) + '</span><b' + (c ? ' class="' + c + '"' : "") + '>' + esc(b) + '</b></div>' : ""; };
    var H = function(L){ return L.length ? L.map(function(h){ var tx = String(h[1] || ""), k = tx.indexOf(" — "); return '<div class="fh"><i class="' + coul(tx) + '"></i><time>' + esc(h[0]) + '</time><div><b>' + esc(k > 0 ? tx.slice(0, k) : tx) + '</b>' + (k > 0 ? '<small>' + esc(tx.slice(k + 3)) + '</small>' : "") + '</div>' + (RAP[h[0]] && !NEUF.test(tx) ? '<a href="rapport-client.html?id=' + encodeURIComponent(RAP[h[0]]) + '">Voir le rapport ›</a>' : h[2] ? '<em>' + esc(h[2]) + '</em>' : "") + '</div>'; }).join("") : '<p class="fv">Rien pour l’instant.</p>'; };
    var PH = function(){ return '<div class="fp">' + ph.map(function(p, k){ return '<a style="background-image:url(' + esc(p.img) + ')" title="' + esc(p.d || "") + '"><u data-dp="' + k + '">✕</u></a>'; }).join("") + docs.map(function(d, k){ return '<a class="d" title="' + esc(d.n) + '">📄<small>' + esc(d.n) + '</small><u data-dd="' + k + '">✕</u></a>'; }).join("") + '<label class="add">+ Ajouter<input type="file" accept="image/*,.pdf" hidden></label></div>'; };
    var IV = iv ? '<div class="fh"><i class="o"></i><time>' + esc(jj(iv.d)) + '</time><div><b>Intervention prévue</b><small>' + esc(iv.txt) + '</small></div><a href="calendrier.html">Voir au Calendrier ›</a></div>' : '<p class="fv">Aucune intervention prévue pour cet équipement.</p>';
    var fx = x.fx || {}, adr = ""; ["tigerflow-inbox-clients", "tigerflow-clients-cache"].forEach(function(k){ try{ (JSON.parse(localStorage.getItem(k)) || []).forEach(function(q){ if(q && !adr && (q.nom === (site || cli) || q.nom === cli) && q.adresse) adr = [q.adresse, [q.cp, q.ville].filter(Boolean).join(" ")].filter(Boolean).join(", "); }); }catch(e){} });
    var FX = [["ref", "Référence", "text"], ["achat", "Date d’achat", "date"], ["service", "Date de mise en service", "date"], ["gar", "Date de fin de garantie", "date"]];
    var infos = (x.infos || []).filter(function(q){ return q[1] !== "" && q[1] != null; }).map(function(q){ return r(q[0], T.val(q[1])); }).join("");
    var kc = function(a, b, c){ return '<div><small>' + esc(a) + '</small><b' + (c ? ' class="' + c + '"' : "") + '>' + esc(b) + '</b></div>'; };
    var G = '<div class="fg"><div class="fk">' + kc("Dernier contrôle", x.releve ? x.releve + " · " + (LIB[x.statut] || "Conforme") : "pas encore contrôlé", x.statut === "alerte" ? "rd" : "") + kc("Prochain contrôle", e.ctl ? (e.tard ? "en retard, prévu le " : "avant le ") + jj(e.ctl) : "non réglé", e.ctl && e.tard ? "rd" : "") + kc("Intervention prévue", iv ? iv.txt : "aucune", iv ? "or" : "") + '</div>'
      + '<div class="fc"><h3>Derniers passages</h3>' + H(hist.slice(0, 3)) + (hist.length > 3 ? '<a class="ft" data-o="hist">Tout l’historique (' + hist.length + ') ›</a>' : "") + '</div>'
      + '<div class="fc"><h3>Fiche de l’appareil</h3>' + r("Équipement", eq.nom + " n° " + n) + infos + r("Référence", fx.ref) + r("Emplacement", x.zone || "à préciser") + r("Adresse", adr) + r("Date d’achat", T.val(fx.achat || "")) + r("Date de mise en service", T.val(fx.service || "")) + r("Date de pose", pose) + (fx.gar ? r("Fin de garantie", T.val(fx.gar)) : r("Garantie", T.garTxt(x, pl.freq))) + r("Rappel client", T.rapTxt(x, pl.freq)) + '</div></div>';
    var O = {gen: G, hist: '<div class="fc">' + H(hist) + '</div>', prev: '<div class="fc">' + IV + '</div>', docs: '<div class="fc">' + PH() + '<p class="fv">Photo de la plaque, notice, facture d’achat.</p></div>'};
    var aplan = !pl.sansplan && (pl.fond || ((pl.niveaux || [])[0] || {}).fond);
    if(ong === "ctl") O.ctl = '<div class="fc fctl"><h3>Contrôle de l’équipement</h3>' + T.form(x) + '<a class="ft" data-o="gen">‹ Annuler</a></div>';
    if(ong === "mod") O.mod = '<div class="fc fmod"><h3>Modifier l’équipement</h3><div class="eqinf"><label><span>Emplacement</span><input type="text" id="fi-zone" value="' + esc(x.zone || "") + '"></label></div>' + (T.est(x.type) ? T.infosForm(T.est(x.type), x.infos) : "") + '<div class="eqinf">' + FX.map(function(q){ return '<label><span>' + q[1] + '</span><input type="' + q[2] + '" data-fx="' + q[0] + '" value="' + esc(fx[q[0]] || "") + '"></label>'; }).join("") + '</div><div class="fact"><button type="button" class="fbt p" data-a="modok">Enregistrer</button><a class="ft" data-o="gen">Annuler</a><span class="fs"></span><a class="fsup" data-a="sup">🗑 Supprimer l’équipement</a></div></div>';
    ong = O[ong] ? ong : "gen";
    var tab = function(k, l, c){ return '<a data-o="' + k + '"' + (k === ong ? ' class="on"' : "") + '>' + l + (c ? ' <i>' + c + '</i>' : "") + '</a>'; };
    o.innerHTML = '<div class="fb"><div class="fbc">Clients › ' + esc(site || cli) + ' › <b>' + esc(eq.nom + " n° " + n) + '</b><button type="button" class="fx" aria-label="Fermer">✕</button></div>'
      + '<div class="fhd"><div class="fic">' + esc(eq.ic || "🔧") + '</div><div><h2>' + esc(eq.nom + " n° " + n) + ' <span class="bdg ' + st + '">' + esc(LIB[x.statut] || "Conforme") + '</span></h2><small>' + esc([x.zone, site || cli, pose ? "posé le " + pose : ""].filter(Boolean).join(" · ")) + '</small></div><span class="fs"></span>'
      + '<button type="button" class="fbt" data-a="planif">Planifier une intervention</button><button type="button" class="fbt p" data-o="ctl">+ Contrôler</button><span class="fmw"><button type="button" class="fbt fm3" data-a="menu" title="Plus d’actions">⋯</button><div class="fmnu" hidden>' + (aplan ? '<a class="fpm" href="' + url + '">🗺 Voir sur le plan</a>' : "") + '<a data-o="mod">✏️ Modifier</a><a data-o="mod" class="rd">🗑 Supprimer</a></div></span></div>'
      + '<div class="ftabs">' + tab("gen", "Général") + tab("hist", "Historique", hist.length) + tab("prev", "Interventions prévues", iv ? 1 : 0) + tab("docs", "Photos et documents", ph.length + docs.length) + '</div>'
      + '<div class="fbd">' + O[ong] + '</div></div>';
    o.querySelector(".fx").onclick = function(){ o.remove(); };
    var maj = function(){ if(typeof window.planCarte === "function") try{ window.planCarte(); }catch(e){} };
    if(ong === "ctl"){ o.querySelector(".fbd").onclick = null; T.enregistre = function(r){ var auj = jj(new Date()); T.applique(x, r); x.releve = auj; x.hist = [[auj, r.txt, window.TF_USER || "Jo"]].concat(x.hist || []); sauve(); maj(); T.ficheEq(cle, id, "hist"); }; }
    var sp = o.querySelector('[data-a="sup"]'); if(sp) sp.onclick = function(){ if(!sp.className.match(/ok/)){ sp.className = "fsup ok"; sp.textContent = "Confirmer la suppression ? L’historique est gardé."; return; }
      var auj = jj(new Date()); x.retire = auj; x.hist = [[auj, "Équipement supprimé — l’historique est conservé", window.TF_USER || "Jo"]].concat(x.hist || []); sauve(); maj(); o.remove(); };
    var mk = o.querySelector('[data-a="modok"]'); if(mk) mk.onclick = function(){ var bx = o.querySelector(".fmod"), nv = T.infosLit(bx), noms = {}; [].forEach.call(bx.querySelectorAll("[data-eqi]"), function(e2){ noms[e2.getAttribute("data-eqi")] = 1; });
      x.infos = nv.concat((x.infos || []).filter(function(q){ return !noms[q[0]]; })); x.zone = o.querySelector("#fi-zone").value.trim(); var f2 = {}; [].forEach.call(bx.querySelectorAll("[data-fx]"), function(e3){ if(e3.value.trim()) f2[e3.getAttribute("data-fx")] = e3.value.trim(); }); x.fx = f2; sauve(); maj(); T.ficheEq(cle, id, "gen"); };
    [].forEach.call(o.querySelectorAll("[data-o]"), function(a){ a.onclick = function(){ T.ficheEq(cle, id, a.getAttribute("data-o")); }; });
    o.querySelector('[data-a="menu"]').onclick = function(ev){ ev.stopPropagation(); var m = o.querySelector(".fmnu"); m.hidden = !m.hidden; };
    o.querySelector(".fb").onclick = function(){ var m = o.querySelector(".fmnu"); if(m) m.hidden = true; };
    o.querySelector('[data-a="planif"]').onclick = function(){ T.planif(cle, id, function(m){ T.ficheEq(cle, id, "prev"); if(window.tst) window.tst(m); }); };
    [].forEach.call(o.querySelectorAll("[data-dp],[data-dd]"), function(u){ u.onclick = function(ev){ ev.stopPropagation(); if(u.hasAttribute("data-dp")) ph.splice(+u.getAttribute("data-dp"), 1); else docs.splice(+u.getAttribute("data-dd"), 1); x.photos = ph; x.docs = docs; sauve(); T.ficheEq(cle, id, ong); }; });
    [].forEach.call(o.querySelectorAll('input[type=file]'), function(inp){ inp.onchange = function(){ var fi = inp.files[0]; if(!fi) return; var auj = jj(new Date());
      if(!/^image\//.test(fi.type)){ docs.push({n: fi.name, d: auj}); x.docs = docs; sauve(); T.ficheEq(cle, id, ong); return; }
      var rd = new FileReader(); rd.onload = function(){ var im = new Image(); im.onload = function(){ var k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        ph.push({d: auj, img: c.toDataURL("image/jpeg", .8)}); x.photos = ph; if(!sauve()) ph.pop(); T.ficheEq(cle, id, ong); }; im.src = rd.result; }; rd.readAsDataURL(fi); }; });
    if(!o.parentNode) document.body.appendChild(o);
  };
  (function(){ var c2 = document.createElement("style"); c2.textContent = ".eqfi{position:fixed;inset:0;z-index:940;background:rgba(16,18,24,.45);display:flex;align-items:stretch;justify-content:flex-end;padding:0;overflow:hidden;font-family:Inter,sans-serif;color:#1E3350}"
    + ".eqfi .fb{background:#fff;border-radius:0;border-left:4px solid #FF5A1F;width:760px;max-width:100%;height:100vh;margin:0 0 0 auto;flex:none;position:static;box-shadow:-12px 0 40px rgba(16,18,24,.25);overflow:auto;animation:eqfiin .18s ease-out}@keyframes eqfiin{from{transform:translateX(40px);opacity:.4}to{transform:none;opacity:1}}"
    + ".eqfi .fbc{display:flex;align-items:center;padding:12px 22px;font-size:.8rem;color:#7a879a;background:linear-gradient(90deg,#FFF3EC,#fff)}.eqfi .fbc b{color:#1E3350;margin-left:4px}.eqfi .fx{margin-left:auto;border:0;background:#fff;width:32px;height:32px;border-radius:9px;font-size:.95rem;cursor:pointer;color:#5b6b82;box-shadow:0 1px 4px rgba(30,51,80,.15)}"
    + ".eqfi .fhd{display:flex;align-items:center;gap:14px;padding:18px 22px;border-bottom:1px solid #EDF0F5;flex-wrap:wrap}.eqfi .fic{width:52px;height:52px;border-radius:13px;background:#F3F4F8;display:grid;place-items:center;font-size:1.6rem}.eqfi h2{font-size:1.3rem;font-weight:800;margin:0;color:#16181D}.eqfi .fhd small{font-size:.82rem;color:#5b6b82;display:block;margin-top:3px}.eqfi .fs{flex:1}"
    + ".eqfi .bdg{font-size:.72rem;font-weight:700;padding:4px 10px;border-radius:20px;margin-left:8px;vertical-align:middle}.eqfi .bdg.g{background:#E9F7EF;color:#1B8A4B}.eqfi .bdg.o{background:#FFF4E0;color:#B26A00}.eqfi .bdg.r{background:#FDECEC;color:#C62828}"
    + ".eqfi .fbt{font:700 .86rem Inter,sans-serif;border-radius:11px;padding:10px 16px;border:1.5px solid #DDE2EA;background:#fff;color:#1E3350;cursor:pointer;text-decoration:none}.eqfi .fbt.p{background:#FF5A1F;border-color:#FF5A1F;color:#fff}.eqfi .fhd{flex-wrap:nowrap!important}.eqfi .fhd>div:nth-child(2){min-width:0;flex:1}.eqfi .fhd>div:nth-child(2) small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.eqfi .fhd .fs{display:none}.eqfi .fhd .fbt{white-space:nowrap;flex:none;padding:10px 13px}.eqfi .fmw{position:relative;flex:none}.eqfi .fm3{font-size:1.1rem;line-height:1;padding:9px 12px!important}.eqfi .fmnu{position:absolute;right:0;top:calc(100% + 6px);background:#fff;border:1px solid #E6EAF0;border-radius:12px;box-shadow:0 10px 30px rgba(16,18,24,.18);padding:6px;min-width:190px;z-index:6}.eqfi .fmnu[hidden]{display:none}.eqfi .fmnu a{display:block;padding:10px 12px;border-radius:8px;font-size:.88rem;font-weight:600;cursor:pointer;color:#1E3350}.eqfi .fmnu a:hover{background:#F3F4F8}.eqfi .fmnu a.rd{color:#C62828}.eqfi .fmnu a.fpm{text-decoration:none}@media(max-width:640px){.eqfi .fhd{flex-wrap:wrap!important}}"
    + ".eqfi .ftabs{display:flex;gap:4px;padding:0 22px;border-bottom:1px solid #EDF0F5;overflow:auto}.eqfi .ftabs a{font-size:.88rem;font-weight:600;color:#7a879a;padding:13px 12px;border-bottom:3px solid transparent;cursor:pointer;white-space:nowrap}.eqfi .ftabs a.on{color:#1E3350;border-color:#FF5A1F}.eqfi .ftabs i{font-style:normal;background:#EEF1F6;border-radius:9px;font-size:.7rem;padding:1px 7px;margin-left:3px}"
    + ".eqfi .fbd{padding:20px 22px 24px}.eqfi .fg{display:grid;grid-template-columns:1fr;gap:18px}.eqfi .fg>.fc{display:block!important}.eqfi .fk{display:grid!important;grid-template-columns:repeat(3,1fr);gap:10px}.eqfi .fk>div{background:#F7F8FB;border-radius:12px;padding:11px 13px;min-width:0}.eqfi .fk small{display:block;font-size:.72rem;color:#7a879a;margin-bottom:2px}.eqfi .fk b{font-size:.9rem;font-weight:700}.eqfi .fk b.rd{color:#C62828}.eqfi .fk b.or{color:#D9480F}@media(max-width:560px){.eqfi .fk{grid-template-columns:1fr}}.eqfi .fg>div{display:flex;flex-direction:column;gap:18px;min-width:0}@media(max-width:820px){.eqfi .fg{grid-template-columns:1fr}}"
    + ".eqfi .fc{border:1px solid #E6EAF0;border-radius:14px;padding:16px 18px}.eqfi h3{font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;color:#7a879a;margin:0 0 6px;font-weight:700}"
    + ".eqfi .fr{display:flex;justify-content:space-between;gap:14px;font-size:.88rem;padding:9px 0;border-bottom:1px dashed #E6EAF0}.eqfi .fr:last-child{border:0}.eqfi .fr span{color:#5b6b82}.eqfi .fr b{font-weight:600;text-align:right}.eqfi .fr b.or{color:#D9480F}"
    + ".eqfi .fh{display:flex;gap:11px;align-items:flex-start;padding:10px 0;border-bottom:1px dashed #E6EAF0;font-size:.88rem}.eqfi .fh:last-of-type{border:0}.eqfi .fh time{color:#7a879a;width:66px;flex:none}.eqfi .fh b{display:block;font-weight:600}.eqfi .fh small{color:#5b6b82;font-size:.8rem}.eqfi .fh em,.eqfi .fh>a{margin-left:auto;font-style:normal;font-size:.78rem;color:#7a879a;white-space:nowrap}.eqfi .fh>a{color:#D9480F;font-weight:700;text-decoration:none}"
    + ".eqfi .fh i{width:9px;height:9px;border-radius:50%;margin-top:6px;flex:none;background:#1B8A4B}.eqfi .fh i.o{background:#E8A21A}.eqfi .fh i.r{background:#C62828}"
    + ".eqfi .fpl{margin-left:auto;color:#D9480F !important;font-weight:700 !important;text-decoration:none}.eqfi .fctl,.eqfi .fmod{max-width:560px;margin:0 auto}.eqfi .fmod .eqinf{margin-top:8px}.eqfi .fact{display:flex;align-items:center;gap:16px;margin-top:14px}.eqfi .fact .ft{margin:0}.eqfi .fsup{font-size:.82rem;font-weight:600;color:#7a879a;cursor:pointer}.eqfi .fsup.ok{color:#C62828;font-weight:700}"
    + ".eqfi .ft{display:inline-block;margin-top:8px;font-size:.82rem;font-weight:700;color:#D9480F;cursor:pointer}.eqfi .fv{font-size:.84rem;color:#7a879a;margin:8px 0 0}"
    + ".eqfi .fp{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}.eqfi .fp>a,.eqfi .fp>label{position:relative;width:96px;height:74px;border-radius:11px;background:#EEF1F6 center/cover;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:1.3rem;overflow:hidden}.eqfi .fp small{font-size:.62rem;color:#5b6b82;max-width:86px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
    + ".eqfi .fp .add{border:1.5px dashed #C9D1DC;background:#fff;color:#7a879a;font-size:.8rem;font-weight:600;cursor:pointer}.eqfi .fp u{position:absolute;top:3px;right:3px;width:18px;height:18px;border-radius:50%;background:rgba(16,18,24,.6);color:#fff;font-size:.6rem;display:grid;place-items:center;text-decoration:none;cursor:pointer}";
    document.head.appendChild(c2); })();
  /* 30/12 (patron : « ça marche pas, essaye ») : les équipements nuisibles DÉJÀ posés passent eux aussi sur la fiche des Réglages (historique gardé). Une seule fois. */
  try{ var v7 = lire(); if(!v7.mig7p){ var N7p = {pa: "appatage", div: "deiv", eko: "ekomille", mec: "mecanique", glu: "glu", phe: "pheromones", mon: "monitoring"}, P7 = JSON.parse(localStorage.getItem("tigerflow-plans") || "{}"), ch7 = false;
    Object.keys(P7).forEach(function(k){ ((P7[k] || {}).postes || []).forEach(function(x){ var t = x.type || "pa"; if(x.eq || !N7p[t]) return; var n = T.est("m_" + N7p[t]); if(!n) return;
      x.type = n.id; x.eq = {nom: n.nom, ic: n.ic}; x.infos = x.infos || []; if(x.statut === "div") x.statut = "ok"; ch7 = true; }); });
    if(ch7) localStorage.setItem("tigerflow-plans", JSON.stringify(P7)); v7 = lire(); v7.mig7p = 1; ecrire(v7); } }catch(e7){}
})();
