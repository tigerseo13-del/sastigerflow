/* ═══ CHANTIERS (22/12, patron : « crée-le en bêta, le meilleur d'InterFast et de Costructor, sans le tchat ») ═══
   Les données et les calculs, partagés par chantiers.html (bureau) et chantier-client.html (page de suivi du client).
   - Un chantier = plusieurs passages chez un client. Un passage daté se pose aussi dans le calendrier
     (tigerflow-added-interventions), un par technicien, et relit la date si elle change là-bas.
   - Les devis et factures restent les vrais (tigerflow-inbox-devis / -factures) : liés par le champ « chantier »,
     par ch.docs, ou par « depuis » (facture née d'un devis du chantier).
   - LE STATUT AVANCE SEUL (règle du 24/07) : il se déduit, on ne le choisit jamais.
   - Argent du client en TTC (comme sur les devis), rentabilité en HT.
   Clé : tigerflow-chantiers. Interrupteur : tigerflow-beta-chantiers (absent = actif). */
var CH = (function(){
  var K = "tigerflow-chantiers", KI = "tigerflow-added-interventions", TAUX = 35;
  function J(k, d){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } }
  function W(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
  function A(v){ return Array.isArray(v) ? v : []; }
  function p2(n){ return String(n).padStart(2, "0"); }
  function iso(d){ return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }
  function jour(n){ var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); while(d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + (n < 0 ? -1 : 1)); return iso(d); }
  function r2(n){ return Math.round(n * 100) / 100; }
  function uid(){ return Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }

  /* un point de départ par type de chantier : tout se modifie ensuite.
     22/12 (patron) : « TigerFlow c'est TOUS les métiers » : des types généralistes, jamais ceux d'un seul métier */
  var MODELES = {
    pose:{n:"Installation", s:"Équipement, clôture, filet, clim",
      prep:["Prendre les mesures","Choisir l’accès (échelle, échafaudage, nacelle)","Commander le matériel","Demander les autorisations si besoin","Prévenir les occupants"],
      pass:[["Préparation du chantier",4],["Pose",7],["Contrôle final",1]],
      dep:["Matériel à poser","Fixations et fournitures","Location de matériel"]},
    renov:{n:"Rénovation", s:"Remplacer, refaire, remettre aux normes",
      prep:["Prendre les mesures","Commander les matériaux","Prévoir les coupures (eau, électricité)","Prévoir l’évacuation des déchets","Prévenir les occupants"],
      pass:[["Dépose de l’existant",4],["Travaux",7],["Finitions et contrôle",3]],
      dep:["Matériaux","Fournitures","Évacuation des déchets"]},
    repar:{n:"Réparation", s:"Fuite, panne, dégât",
      prep:["Trouver l’origine du problème","Commander les pièces","Prévoir l’accès"],
      pass:[["Réparation",4],["Contrôle",1]],
      dep:["Pièces","Fournitures"]},
    nett:{n:"Nettoyage", s:"Locaux, façade, canalisations",
      prep:["Vérifier l’accès, l’eau et l’électricité","Prévoir les protections","Prévoir l’évacuation des déchets"],
      pass:[["Préparation et protection",2],["Nettoyage",6]],
      dep:["Produits","Protections","Évacuation des déchets"]},
    trait:{n:"Traitement", s:"Nuisibles, bois, humidité, mousse",
      prep:["Vérifier l’accès","Prévoir les produits et les protections","Donner les consignes aux occupants"],
      pass:[["Premier traitement",3],["Deuxième traitement",2],["Contrôle",1]],
      dep:["Produits","Protections"]},
    autre:{n:"Autre chantier", s:"Vous ajoutez vos passages", prep:[], pass:[], dep:[]}
  };

  function tous(){ return A(J(K, [])); }
  function lire(ref){ return tous().find(function(c){ return c.ref === ref; }) || null; }
  function garder(c){ var L = tous(), i = L.findIndex(function(x){ return x.ref === c.ref; }); if(i < 0) L.unshift(c); else L[i] = c; return W(K, L); }
  function noter(c, t){ c.histo = A(c.histo); c.histo.unshift({d:iso(new Date()), h:p2(new Date().getHours()) + "h" + p2(new Date().getMinutes()), t:t}); c.histo = c.histo.slice(0, 60); }
  function numero(){ var an = new Date().getFullYear(), m = 0; tous().forEach(function(c){ var x = /^CH-(\d{4})-(\d+)$/.exec(c.ref); if(x && +x[1] === an) m = Math.max(m, +x[2]); }); return "CH-" + an + "-" + String(m + 1).padStart(3, "0"); }
  function creer(o){
    var M = MODELES[o.modele] || MODELES.autre;
    var c = {ref:numero(), nom:o.nom, modele:o.modele || "autre", client:o.client || "", adresse:o.adresse || "", note:"", cree:iso(new Date()), taux:TAUX, sansDevis:false, docs:[],
      prep:M.prep.map(function(t){ return {id:uid(), t:t, ok:false}; }),
      passages:M.pass.map(function(p){ return {id:uid(), nom:p[0], dur:p[1], date:"", h:9, techs:[], note:"", fait:false, reel:0, uids:[]}; }),
      dep:M.dep.map(function(t){ return {id:uid(), t:t, prevu:0, reel:0}; }), photos:[], pv:null, histo:[]};
    noter(c, "Chantier créé"); return garder(c) ? c : null;
  }

  /* ── calendrier ── */
  function retirer(p){ var u = A(p.uids); if(u.length) W(KI, A(J(KI, [])).filter(function(x){ return !x || u.indexOf(x.uid) < 0; })); p.uids = []; }
  function poser(c, p){
    retirer(p);
    if(!p.date) return;
    var a = /^(.*?),?\s*(\d{5})\s+(.+)$/.exec(c.adresse || ""), L = A(J(KI, [])), t0 = Date.now();
    (p.techs.length ? p.techs : [""]).forEach(function(t, i){
      /* l'uid commence par une date en millisecondes : le calendrier la relit */
      var u = (t0 + i) + "-ch" + Math.floor(Math.random() * 1e5); p.uids.push(u);
      L.push({uid:u, did:"", client:c.client || c.nom, rue:a ? a[1] : c.adresse || "", cp:a ? a[2] : "", ville:a ? a[3] : "", date:p.date, start:p.h, dur:p.dur,
        type:"autre", typeLibre:c.nom, mode:"ctr", tech:t, montant:"", chantier:c.ref,
        note:"Chantier " + c.ref + " : " + p.nom + (p.note ? "\n" + p.note : "") + (c.note ? "\nAccès : " + c.note : "") + A(c.contacts).map(function(k){ return "\nSur place : " + k.nom + (k.role ? " (" + k.role + ")" : "") + " " + k.tel; }).join("") + (A(p.emp).length ? "\nÀ emporter : " + p.emp.map(function(m){ return m.nom + (m.q ? " " + qte(m) : ""); }).join(", ") : "")});
    });
    W(KI, L);
  }
  /* contacts sur place ou matériel changés : les passages à venir du calendrier suivent */
  function reposer(c){ c.passages.forEach(function(p){ if(p.date && !p.fait) poser(c, p); }); }
  function qte(m){ return m.q ? String(m.q).replace(".", ",") + (m.u ? " " + m.u + (m.q > 1 && m.u === "pièce" ? "s" : "") : "") : ""; }
  /* où est le matériel : chargé, au dépôt, à louer, à acheter. L = articles() */
  function ou(m, L){ if(m.ok) return ["ok", "Chargé"]; if(m.src === "louer") return ["att", "À louer"]; if(m.src === "acheter") return ["att", "À acheter"]; var a = m.art && L.find(function(x){ return x.id === m.art; }); if(!a) return ["", "Au dépôt"]; var r = r2((m.q || 0) - a.q); return r > 0 ? ["non", "Manque " + qte({q:r, u:m.u})] : ["", qte({q:a.q, u:a.u}) + " au dépôt"]; }
  /* le calendrier a pu déplacer ou supprimer le passage : on relit avant d'afficher */
  function relire(c){
    var L = A(J(KI, [])), change = false;
    c.passages.forEach(function(p){
      if(p.fait || !A(p.uids).length) return;
      var v = L.filter(function(x){ return x && p.uids.indexOf(x.uid) > -1; });
      if(!v.length){ p.date = ""; p.uids = []; change = true; return; }
      if(v[0].date !== p.date || +v[0].start !== +p.h || +v[0].dur !== +p.dur){ p.date = v[0].date; p.h = +v[0].start; p.dur = +v[0].dur; change = true; }
    });
    if(change) garder(c); return c;
  }
  function conflit(c, p, date, h, dur, techs){
    return A(J(KI, [])).find(function(x){ return x && x.date === date && techs.indexOf(x.tech) > -1 && A(p.uids).indexOf(x.uid) < 0 && +x.start < h + dur && +x.start + (+x.dur || 2) > h; }) || null;
  }

  /* ── devis et factures ── */
  function ht(d){ return Math.max(0, A(d.lignes).reduce(function(t, l){ return t + (+l.qte || 0) * (+l.pu || 0); }, 0) + A(d.frais).reduce(function(t, f){ return t + (+f.m || 0); }, 0) - (+d.remise || 0)); }
  function docs(c){
    var sd = J("tigerflow-devis-statuts", {}), sf = J("tigerflow-factures-statuts", {}), pa = J("tigerflow-factures-paiements", {}), av = J("tigerflow-factures-avoirs", {}), lie = A(c.docs);
    var dv = A(J("tigerflow-inbox-devis", [])).filter(function(d){ return d && (d.chantier === c.ref || lie.indexOf(d.ref) > -1); }).map(function(d){ return {ref:d.ref, titre:d.titre || "", date:d.date, ttc:+d.montant || 0, ht:ht(d), plus:!!d.avenant, st:sd[d.ref] || d.statut || "brouillon"}; });
    dv = dv.filter(function(d){ return !d.plus; }).concat(dv.filter(function(d){ return d.plus; }));
    var refs = dv.map(function(d){ return d.ref; });
    var S = function(m, r){ return A((m || {})[r]).reduce(function(t, p){ return t + (p.etat === "annonce" ? 0 : +p.m || 0); }, 0); };
    var fa = A(J("tigerflow-inbox-factures", [])).filter(function(f){ return f && (f.chantier === c.ref || lie.indexOf(f.ref) > -1 || refs.indexOf(f.depuis) > -1); }).map(function(f){
      var st = sf[f.ref] || f.statut || "brouillon", t = Math.max(0, (+f.montant || 0) - S(av, f.ref)), mort = st === "annulee";
      return {ref:f.ref, depuis:f.depuis || "", titre:f.titre || "", date:f.date, ttc:t, st:st, compte:!mort && st !== "brouillon" && st !== "proforma", paye:mort ? 0 : st === "payee" ? t : Math.min(t, S(pa, f.ref))}; });
    dv.forEach(function(d){ d.reste = d.st === "gagne" ? r2(Math.max(0, d.ttc - fa.reduce(function(t, f){ return t + (f.compte && f.depuis === d.ref ? f.ttc : 0); }, 0))) : 0; });
    return {devis:dv, fac:fa};
  }

  /* frais généraux en % ; 10 = exemple tant que rien n'est réglé */
  function frais(v){ if(v != null) W("tigerflow-chantiers-frais", v); var f = J("tigerflow-chantiers-frais", 10); return typeof f === "number" && f >= 0 ? f : 10; }
  /* on prévient à partir de ce % des heures ou des achats prévus */
  function seuil(v){ if(v != null) W("tigerflow-chantiers-seuil", v); var s = J("tigerflow-chantiers-seuil", 80); return typeof s === "number" && s >= 10 && s <= 100 ? s : 80; }

  /* ── travaux en plus : signés sur place, ils deviennent un vrai devis signé, donc facturable comme les autres ── */
  function ajouterPlus(c, o){
    var ref; do{ ref = "DEV-" + new Date().getFullYear() + "-" + (10000 + Math.floor(Math.random() * 89999)); }while(A(J("tigerflow-inbox-devis", [])).some(function(d){ return d && d.ref === ref; }));
    var L = A(J("tigerflow-inbox-devis", [])), p = L.find(function(d){ return d && (d.chantier === c.ref || A(c.docs).indexOf(d.ref) > -1) && !d.avenant; }), auj = iso(new Date());
    L.push({ref:ref, client:c.client, payeur:p ? p.payeur : undefined, titre:"Travaux en plus : " + o.t, date:auj, valid:auj, statut:"gagne", remise:0, montant:r2(o.ht * (1 + o.tva / 100)), avenant:true, chantier:c.ref,
      lignes:[{designation:o.t, desc:"Demandé sur place, signé par " + o.nom + ".", qte:1, pu:o.ht, tva:o.tva, emo:"🔧", img:""}], frais:[]});
    if(!W("tigerflow-inbox-devis", L)) return false;
    var sd = J("tigerflow-devis-statuts", {}); sd[ref] = "gagne"; W("tigerflow-devis-statuts", sd);
    c.plus = A(c.plus); c.plus.push({id:uid(), ref:ref, t:o.t, h:o.h, d:auj, qui:o.qui || "", nom:o.nom, sig:o.sig});
    noter(c, "Travaux en plus signés par " + o.nom + " : " + o.t); return garder(c);
  }
  function oterPlus(c, id){
    var x = A(c.plus).find(function(p){ return p.id === id; }); if(!x) return false;
    if(docs(c).fac.some(function(f){ return f.depuis === x.ref && f.st !== "annulee"; })) return false;
    W("tigerflow-inbox-devis", A(J("tigerflow-inbox-devis", [])).filter(function(d){ return !d || d.ref !== x.ref; }));
    c.plus = c.plus.filter(function(p){ return p !== x; }); noter(c, "Travaux en plus retirés : " + x.t); return garder(c);
  }

  /* ── matériel : le stock est celui de stock.html (tigerflow-stock-v7). Tant que cette page n'a jamais été ouverte,
     il n'existe pas : les sorties attendent dans les chantiers et stock.html les reprend (versStock). ── */
  var KS = "tigerflow-stock-v7", ART = [["pg1","Tube PVC","m",50,6.2,200],["pg2","Fixations","pièce",50,2.3,160],["pg3","Bâche de protection","m²",30,1.4,100],["pg4","Sacs à gravats","pièce",30,.6,120]];
  function depot(S){ return S.lieux.find(function(l){ return l.t === "d"; }) || S.lieux[0]; }
  function lireStock(){ var S = J(KS, null); return S && S.produits && S.lieux && S.lieux.length ? S : null; }
  function versStock(S){
    var D = depot(S), n = 0; if(!D) return 0; S.q = S.q || {}; var Q = S.q[D.id] = S.q[D.id] || {}, auj = iso(new Date());
    if(S.pig !== 2){
      /* 22/12 : articles communs à tous les métiers ; ils remplacent ceux de la première version */
      if(S.pig || S.produits.length || S.vide) ART.forEach(function(a){ var p = S.produits.find(function(x){ return x.id === a[0]; }), neuf = !p; if(S.pig && neuf) return; if(neuf) S.produits.push(p = {id:a[0], min:0, fo:"", lot:0, cb:""}); p.nom = a[1]; p.u = a[2]; p.cat = "Chantier"; p.seuil = a[3]; p.pa = a[4]; if(neuf) Q[a[0]] = a[5]; });
      S.pig = 2; n++;
    }
    S.auto = S.auto || {};
    tous().forEach(function(c){ A(c.mat).forEach(function(m){
      var k = "ch|" + m.id, dl = r2(m.q - (S.auto[k] || 0)); if(!dl || !S.produits.some(function(p){ return p.id === m.art; })) return;
      Q[m.art] = Math.max(0, r2((+Q[m.art] || 0) - dl)); S.auto[k] = m.q; n++;
      S.mv = A(S.mv); S.mv.unshift({d:auj, p:m.art, l:D.id, n:-dl, a:Q[m.art], u:m.qui || "", k:"Chantier"});
      S.hist = A(S.hist); S.hist.unshift({d:auj, t:(dl > 0 ? "−" : "+") + String(Math.abs(dl)).replace(".", ",") + " " + m.u + " " + m.nom + " · " + D.nom + " · Chantier " + c.nom, u:m.qui || ""});
    }); });
    return n;
  }
  function majStock(){ var S = lireStock(); if(S && versStock(S)) W(KS, S); }
  function articles(){
    var S = lireStock() || {metier:"nuisibles", produits:[], lieux:[{id:"d1", nom:"Dépôt", t:"d"}], q:{}, vide:1}; versStock(S); var Q = S.q[depot(S).id];
    return S.produits.filter(function(p){ return p.k !== "m"; }).map(function(p){ return {id:p.id, nom:p.nom, u:p.u || "", cat:p.cat || "", pa:+p.pa || 0, seuil:+p.seuil || 0, q:+Q[p.id] || 0}; }).sort(function(a, b){ return (b.cat === "Chantier") - (a.cat === "Chantier"); });
  }
  /* le matériel pris devient une dépense réelle ; il remplit la ligne prévue du même nom si elle est encore vide */
  function majDep(c){
    var T = {}, mot = function(t){ return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
    A(c.mat).forEach(function(m){ var t = T[m.art] = T[m.art] || {q:0, m:0, nom:m.nom, u:m.u}; t.q = r2(t.q + m.q); t.m = r2(t.m + m.q * m.pa); });
    Object.keys(T).forEach(function(a){
      var t = T[a], d = c.dep.find(function(x){ return x.art === a; });
      if(!t.q){ if(d){ if(d.auto) c.dep = c.dep.filter(function(x){ return x !== d; }); else { d.reel = 0; delete d.art; } } return; }
      if(!d){ d = c.dep.find(function(x){ return !x.art && !x.reel && mot(x.t).indexOf(mot(t.nom).split(/[ ,]/)[0]) > -1; }); if(d) d.art = a; else c.dep.push(d = {id:uid(), t:t.nom, prevu:0, reel:0, art:a, auto:true}); }
      d.reel = t.m;
    });
  }
  function prendre(c, L, qui){
    var S = articles(); c.mat = A(c.mat);
    L.forEach(function(l){ var a = S.find(function(x){ return x.id === l.id; }); if(!a || !(l.q > 0)) return; c.mat.push({id:uid(), art:a.id, nom:a.nom, u:a.u, pa:a.pa, q:r2(l.q), d:iso(new Date()), qui:qui || ""}); noter(c, "Matériel pris : " + String(l.q).replace(".", ",") + " " + a.u + " " + a.nom); });
    majDep(c); var ok = garder(c); if(ok) majStock(); return ok;
  }
  function rendre(c, id){ var m = A(c.mat).find(function(x){ return x.id === id; }); if(!m || !m.q) return; noter(c, "Matériel remis en stock : " + String(m.q).replace(".", ",") + " " + m.u + " " + m.nom); m.q = 0; majDep(c); if(garder(c)) majStock(); }

  /* ── contrôle annuel : un contrat « brouillon », qui devient « actif » quand le client signe ── */
  var ENT = {pose:["Contrôle annuel de l’installation", ["Vérifier l’état général","Resserrer les fixations","Faire les petits réglages"]], renov:["Contrôle annuel des travaux", ["Vérifier l’état des travaux","Reprendre les petits défauts"]], repar:["Contrôle annuel", ["Vérifier la réparation","Vérifier ce qui est autour"]], nett:["Nettoyage annuel", ["Vérifier l’accès","Nettoyer","Signaler les points à surveiller"]], trait:["Contrôle annuel du traitement", ["Vérifier les zones traitées","Retraiter si besoin","Signaler les points à protéger"]], autre:["Contrôle annuel", ["Vérifier l’état des travaux"]]};
  function plusAns(d, n, j){ var x = new Date(d + "T12:00:00"); x.setFullYear(x.getFullYear() + n); x.setDate(x.getDate() + (j || 0)); if(!j) while(x.getDay() % 6 === 0) x.setDate(x.getDate() + 1); return iso(x); }
  function contrat(c, o){
    var K2 = "tigerflow-inbox-contrats", L = A(J(K2, [])), e = c.ent || {}, ref = e.ref || "CTR-" + new Date().getFullYear() + "-" + (10000 + Math.floor(Math.random() * 89999));
    c.ent = {ref:ref, titre:o.titre, ht:o.ht, tva:o.tva, ttc:r2(o.ht * (1 + o.tva / 100)), date:o.date, taches:o.taches, tech:o.tech, st:"envoye"};
    L = L.filter(function(x){ return x && x.ref !== ref; });
    L.unshift({ref:ref, client:c.client, ct:"", payeur:o.payeur || undefined, titre:o.titre, type:"", notes:"Suite du chantier " + c.ref + " : " + c.nom, deb:o.date, fin:plusAns(o.date, 1, -1), cree:iso(new Date()), freq:"Annuelle", ht:o.ht, tva:o.tva, montant:c.ent.ttc, cats:[], materiel:[], checklist:o.taches, nbint:1, faits:0, freqint:"Annuelle", jours:[], creneaux:[], renouv:true, renech:12, signature:true, pj:[], statut:"brouillon"});
    if(!W(K2, L)) return false; noter(c, "Contrat de contrôle annuel préparé : " + ref); return garder(c);
  }
  function signerContrat(c, nom, sig){
    var e = c.ent; if(!e || e.st !== "envoye") return false; e.st = "signe"; e.nom = nom; e.sig = sig; e.d = iso(new Date());
    W("tigerflow-inbox-contrats", A(J("tigerflow-inbox-contrats", [])).map(function(x){ if(x && x.ref === e.ref) x.statut = "actif"; return x; }));
    var a = /^(.*?),?\s*(\d{5})\s+(.+)$/.exec(c.adresse || ""), L = A(J(KI, []));
    L.push({uid:Date.now() + "-ct" + Math.floor(Math.random() * 1e5), did:"", client:c.client || c.nom, rue:a ? a[1] : c.adresse || "", cp:a ? a[2] : "", ville:a ? a[3] : "", date:e.date, start:9, dur:2, type:"autre", typeLibre:e.titre, mode:"ctr", tech:e.tech || "", montant:"", note:e.titre + " (" + e.ref + ")\n" + e.taches.join("\n")}); W(KI, L);
    noter(c, "Contrat de contrôle annuel signé par " + nom); return garder(c);
  }

  /* ── passage suivi au téléphone : début, pause, fin ── */
  function pause(p){ var r = p.run; if(!r) return; if(r.arret){ r.perdu = (r.perdu || 0) + Date.now() - r.arret; r.arret = 0; } else r.arret = Date.now(); }
  function ecoule(p){ var r = p.run; return r ? Math.max(0, (r.arret || Date.now()) - r.t0 - (r.perdu || 0)) : 0; }
  function hm(t){ var d = new Date(t); return d.getHours() + "h" + p2(d.getMinutes()); }

  /* zone de signature et photo réduite : partagées par le bureau, le téléphone et la page du client */
  function signe(cv, eff){
    var g, trait = false, bas = false, pose = function(){ cv.width = cv.clientWidth; cv.height = cv.clientHeight; g = cv.getContext("2d"); g.lineWidth = 2.4; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#1E3350"; trait = false; }, pt = function(ev){ var r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    pose(); eff.onclick = pose;
    cv.onpointerdown = function(ev){ bas = true; try{ cv.setPointerCapture(ev.pointerId); }catch(x){} var p = pt(ev); g.beginPath(); g.moveTo(p[0], p[1]); };
    cv.onpointermove = function(ev){ if(!bas) return; var p = pt(ev); g.lineTo(p[0], p[1]); g.stroke(); trait = true; }; cv.onpointerup = cv.onpointercancel = function(){ bas = false; };
    return function(){ return trait ? cv.toDataURL("image/png") : ""; };
  }
  function image(f, cb){ var im = new Image(), u = URL.createObjectURL(f); im.onerror = function(){ URL.revokeObjectURL(u); cb(""); }; im.onload = function(){ var r = Math.min(1, 900 / Math.max(im.width, im.height)), k = document.createElement("canvas"); k.width = Math.round(im.width * r); k.height = Math.round(im.height * r); k.getContext("2d").drawImage(im, 0, 0, k.width, k.height); URL.revokeObjectURL(u); cb(k.toDataURL("image/jpeg", .72)); }; im.src = u; }

  /* ── documents : le contenu va dans IndexedDB (localStorage est trop petit), la fiche {id,nom,o,t,d,tec} reste dans c.fichiers ── */
  function base(mode, f){ return new Promise(function(ok, ko){ var r; try{ r = indexedDB.open("tigerflow-chantiers-docs", 1); }catch(e){ return ko(e); } r.onupgradeneeded = function(){ r.result.createObjectStore("f"); }; r.onerror = function(){ ko(r.error); };
    r.onsuccess = function(){ var b = r.result, t = b.transaction("f", mode), q = f(t.objectStore("f")); t.oncomplete = function(){ b.close(); ok(q && q.result); }; t.onerror = t.onabort = function(){ b.close(); ko(t.error); }; }; }); }
  var DOC = {
    mettre:function(id, f){ return base("readwrite", function(s){ return s.put(f, id); }); }, lire:function(id){ return base("readonly", function(s){ return s.get(id); }); }, oter:function(id){ return base("readwrite", function(s){ return s.delete(id); }); },
    genre:function(n){ var x = (/\.([a-z0-9]+)$/i.exec(n) || ["", ""])[1].toLowerCase(); return x === "pdf" ? "PDF" : /^(jpe?g|png|webp|gif|heic)$/.test(x) ? "Photo" : /^(docx?|odt|txt)$/.test(x) ? "Texte" : /^(xlsx?|csv|ods)$/.test(x) ? "Tableau" : /^(dwg|dxf)$/.test(x) ? "Plan" : ""; },
    taille:function(o){ return o < 1e6 ? Math.max(1, Math.round(o / 1e3)) + " Ko" : (o / 1e6).toFixed(1).replace(".", ",") + " Mo"; },
    /* PDF et photos s'ouvrent dans un onglet, le reste se télécharge */
    ouvrir:function(d, rate){ var ty = {pdf:"application/pdf", jpg:"image/jpeg", jpeg:"image/jpeg", png:"image/png", webp:"image/webp", gif:"image/gif"}[(/\.([a-z0-9]+)$/i.exec(d.nom) || ["", ""])[1].toLowerCase()], w = ty ? window.open("", "_blank") : null;
      DOC.lire(d.id).then(function(f){ if(!f) throw 0; var u = URL.createObjectURL(new Blob([f], {type:ty || "application/octet-stream"})); if(w) w.location = u; else { var a = document.createElement("a"); a.href = u; a.download = d.nom; document.body.appendChild(a); a.click(); a.remove(); } setTimeout(function(){ URL.revokeObjectURL(u); }, 6e4); }).catch(function(){ if(w) w.close(); rate(); }); }
  };
  /* réserves du PV ; les anciens PV n'avaient qu'un texte libre */
  function reserves(p){ return !p ? [] : p.reserves ? A(p.reserves) : p.res ? [{id:"r1", t:p.res, ok:true}] : []; }
  function bilan(c){
    var D = docs(c), som = function(L, k){ return r2(L.reduce(function(t, x){ return t + (+x[k] || 0); }, 0)); };
    var sig = D.devis.filter(function(d){ return d.st === "gagne"; }), fac = D.fac.filter(function(f){ return f.compte; });
    var b = {devis:D.devis, fac:D.fac, signe:som(sig, "ttc"), signeHT:som(sig, "ht"), nSig:sig.length, facture:som(fac, "ttc"), paye:som(fac, "paye")};
    b.reste = r2(Math.max(0, b.signe - b.facture)); b.du = r2(Math.max(0, b.facture - b.paye));
    var n = function(p){ return Math.max(1, A(p.techs).length); };
    b.hPrev = r2(c.passages.reduce(function(t, p){ return t + (+p.dur || 0) * n(p); }, 0) + A(c.plus).reduce(function(t, x){ return t + (+x.h || 0); }, 0));
    b.hReel = r2(c.passages.reduce(function(t, p){ return t + (p.fait ? +p.reel || 0 : 0); }, 0));
    b.depPrev = som(A(c.dep), "prevu"); b.depReel = som(A(c.dep), "reel");
    b.coutPrev = r2(b.depPrev + b.hPrev * c.taux); b.coutReel = r2(b.depReel + b.hReel * c.taux);
    /* rentabilité : main-d'œuvre + achats + frais généraux (un % du devis HT, le même partout) */
    b.frais = r2(b.signeHT * frais() / 100);
    b.prev = {mo:r2(b.hPrev * c.taux), ach:b.depPrev, fg:b.frais}; b.rl = {mo:r2(b.hReel * c.taux), ach:b.depReel, fg:b.frais};
    [b.prev, b.rl].forEach(function(x){ x.total = r2(x.mo + x.ach + x.fg); });
    b.marge = r2(b.signeHT - b.prev.total); b.margeReel = r2(b.signeHT - b.rl.total);
    b.accord = c.sansDevis || b.nSig > 0; b.travaux = c.passages.length > 0 && c.passages.every(function(p){ return p.fait; });
    b.faits = c.passages.filter(function(p){ return p.fait; }).length; b.total = c.passages.length;
    b.prets = A(c.prep).filter(function(p){ return p.ok; }).length;

    /* alerte avant de perdre de l'argent : ce qui est fait + ce qui reste prévu */
    b.hProj = r2(b.hReel + c.passages.reduce(function(t, p){ return t + (p.fait ? 0 : (+p.dur || 0) * n(p)); }, 0) + A(c.plus).reduce(function(t, x){ return t + (c.passages.some(function(p){ return p.fait && p.date >= x.d; }) ? 0 : +x.h || 0); }, 0));
    b.ph = b.hPrev ? Math.round(b.hReel / b.hPrev * 100) : 0; b.pa = b.depPrev ? Math.round(b.depReel / b.depPrev * 100) : 0;
    b.estime = r2(b.signeHT - (Math.max(b.hProj, b.hPrev) * c.taux + Math.max(b.depPrev, b.depReel) + b.frais));
    var se = seuil(), cr = function(l, p){ return p >= 100 ? l + "2" : p >= se ? l + "1" : ""; };
    b.cle = b.accord && !b.travaux && !c.pv ? cr("h", b.ph) + cr("a", b.pa) : ""; b.alerte = !!b.cle && b.cle !== c.vu;
    b.aRep = reserves(c.pv).filter(function(r){ return !r.ok; }).length; b.fini = !!c.pv && !b.aRep;
    b.solde = b.fini && b.reste === 0 && b.du === 0;
    b.st = b.fini ? "termine" : (b.faits || c.passages.some(function(p){ return p.date; })) ? "cours" : b.accord ? "planifier" : "chiffrer";
    b.act = action(c, b); return b;
  }
  /* LA prochaine chose à faire : une seule, c'est elle qui porte le bouton orange */
  function action(c, b){
    var auj = iso(new Date()), next = c.passages.filter(function(p){ return !p.fait; }), dat = next.filter(function(p){ return p.date; }).sort(function(x, y){ return x.date < y.date ? -1 : 1; }), sans = next.find(function(p){ return !p.date; });
    var run = next.find(function(p){ return p.run; });
    if(run) return {k:"fait", id:run.id, t:"En cours : " + run.nom, h:"Terminer : " + run.nom, s:"Commencé à " + hm(run.run.t0) + " sur le téléphone du technicien.", b:"Marquer comme fait"};
    if(!b.fini && dat[0] && dat[0].date <= auj) return {k:"fait", id:dat[0].id, h:"Marquer fait : " + dat[0].nom, t:(dat[0].date === auj ? "Aujourd’hui : " : "À confirmer : ") + dat[0].nom, s:dat[0].date === auj ? "Une fois le travail fini, notez-le ici." : "Prévu le " + dfr(dat[0].date) + ". Est-ce que c’est fait ?", b:"Marquer comme fait"};
    if(!b.accord){
      var d = b.devis[0];
      if(!d || d.st === "perdu") return {k:"devis", t:d ? "Le devis a été refusé" : "Faites le devis", s:"Le chantier avance dès que le client a signé.", b:d ? "Faire un autre devis" : "Créer le devis"};
      if(d.st === "brouillon") return {k:"voirdevis", ref:d.ref, t:"Envoyez le devis " + d.ref, s:"Il est encore en brouillon.", b:"Ouvrir le devis"};
      return {k:"voirdevis", ref:d.ref, t:"Le client doit signer le devis", s:d.ref + ", " + eur(d.ttc) + " TTC.", b:"Voir le devis"};
    }
    if(!b.total) return {k:"ajout", t:"Ajoutez le premier passage", s:"Un passage est une venue sur place. Il se met aussi dans le calendrier.", b:"Ajouter un passage"};
    if(sans) return {k:"plan", id:sans.id, t:"Planifiez : " + sans.nom, h:"Planifier : " + sans.nom, s:dureeTxt(sans.dur) + " prévues. Le passage se met aussi dans le calendrier.", b:"Choisir la date"};
    if(dat[0]) return {k:"attend", id:dat[0].id, t:"Prochain passage le " + dfr(dat[0].date), s:dat[0].nom + (dat[0].techs.length ? ", avec " + dat[0].techs.join(" et ") : ", sans technicien pour l’instant"), b:"Voir les passages"};
    if(b.aRep) return {k:"reserve", t:b.aRep > 1 ? "Reprenez les " + b.aRep + " réserves" : "Reprenez la réserve", s:c.pv.delai ? "À faire avant le " + dfr(c.pv.delai, 1) + "." : "Notées par le client sur le PV.", b:b.aRep > 1 ? "Voir les réserves" : "Voir la réserve"};
    if(!b.fini) return {k:"pv", t:"Faites signer la fin de chantier", s:"Tous les passages sont faits. Le client signe le PV de réception.", b:"Faire signer le PV"};
    if(b.reste > 0) return {k:"facturer", t:"Il reste " + eur(b.reste) + " à facturer", s:"Le chantier est terminé et signé.", b:"Facturer depuis le devis"};
    if(b.du > 0){ var f = b.fac.find(function(x){ return x.compte && x.ttc > x.paye; }); return {k:"voirfac", ref:f.ref, t:"Il reste " + eur(b.du) + " à encaisser", s:"Facture " + f.ref + ".", b:"Voir la facture"}; }
    if(c.pv && c.client && !c.ent && c.modele !== "autre") return {k:"entretien", t:"Proposez le contrôle annuel", h:"Proposer le contrôle annuel", s:"Le contrat est déjà rempli, il reste à l’envoyer.", b:"Voir le contrat"};
    return {k:"fini", t:b.facture ? "Chantier terminé et payé" : "Chantier terminé", s:"Il n’y a plus rien à faire.", b:""};
  }
  var ST = {chiffrer:"À chiffrer", planifier:"À planifier", cours:"En cours", termine:"Terminé"};

  /* ── écriture ── */
  function eur(n){ return (Math.round((+n || 0) * 100) / 100).toLocaleString("fr-FR", {minimumFractionDigits:2, maximumFractionDigits:2}) + " €"; }
  function dfr(d, an){ if(!d) return ""; var x = new Date(d + "T12:00:00"); return x.toLocaleDateString("fr-FR", an ? {day:"numeric", month:"long", year:"numeric"} : {weekday:"short", day:"numeric", month:"short"}); }
  function heure(h){ var m = Math.round((h % 1) * 60); return Math.floor(h) + "h" + (m ? p2(m) : ""); }
  function dureeTxt(d){ return heure(+d || 0).replace("h", " h ").trim(); }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }

  /* ── les 4 exemples, une seule fois par navigateur ── */
  var KE = "tigerflow-chantiers-exemple", VIEUX = {"-004":"Filets cour intérieure", "-003":"Pics façade sur rue", "-002":"Filet parking couvert", "-001":"Nettoyage des combles"};
  /* 22/12 : les premiers exemples étaient tous des chantiers de pigeons. On les remplace ; un chantier créé à la main est gardé. */
  function anciens(){
    var L = tous(), out = L.filter(function(c){ return /^CH-\d{4}-00[1-4]$/.test(c.ref) && VIEUX[c.ref.slice(-4)] === c.nom; }), dv = {}, ct = {};
    out.forEach(function(c){
      A(c.mat).forEach(function(m){ m.q = 0; }); garder(c); c.passages.forEach(retirer);
      A(c.plus).forEach(function(x){ dv[x.ref] = 1; }); A(c.docs).forEach(function(r){ if(/^DEV-2026-7001[1-3]$/.test(r)){ dv[r] = 1; dv[r.replace("DEV", "FAC")] = 1; } }); if(c.ent && c.ent.ref) ct[c.ent.ref] = 1;
    });
    majStock();
    [["tigerflow-inbox-devis", dv], ["tigerflow-inbox-factures", dv], ["tigerflow-inbox-contrats", ct]].forEach(function(x){ var B = J(x[0], null); if(Array.isArray(B)) W(x[0], B.filter(function(d){ return !d || !x[1][d.ref]; })); });
    var R = out.map(function(c){ return c.ref; }), T = {filet:"pose", pics:"pose", fientes:"nett"};
    W(K, L.filter(function(c){ return R.indexOf(c.ref) < 0; }).map(function(c){ c.modele = T[c.modele] || c.modele; return c; })); tous().forEach(function(c){ relire(c); reposer(c); garder(c); });
    return R;
  }
  function exemple(){
    var vu = localStorage.getItem(KE), seul = null; if(vu === "2") return;
    if(vu === "1"){ seul = anciens(); if(!seul.length){ localStorage.setItem(KE, "2"); return; } }
    var l = function(d, q, pu, desc){ return {designation:d, desc:desc || "", qte:q, pu:pu, tva:10, emo:"🔧", img:""}; };
    var dv = [
      {ref:"DEV-2026-70011", client:"Résidence Les Lilas", payeur:"Foncia Gestion", titre:"Remplacement des canalisations, sous-sol", date:jour(-24), valid:jour(20), statut:"gagne", remise:0, montant:4334, lignes:[l("Dépose de l’ancien réseau",1,620,"Sous-sol, deux cages d’escalier."),l("Canalisation PVC, fournie et posée",120,24,"Au mètre."),l("Location d’une carotteuse",1,440)], frais:[]},
      {ref:"DEV-2026-70012", client:"Résidence Belleville", payeur:"Foncia Gestion", titre:"Réparation des joints, façade sur rue", date:jour(-9), valid:jour(21), statut:"gagne", remise:0, montant:1386, lignes:[l("Protection des abords",1,180),l("Joint de façade, fourni et posé",60,18,"Au mètre.")], frais:[]},
      {ref:"DEV-2026-70013", client:"Groupe Immo SA", titre:"Débarras et désinfection des caves", date:jour(-50), valid:jour(-20), statut:"gagne", remise:0, montant:1078, lignes:[l("Ramassage et évacuation des encombrants",1,680),l("Désinfection des caves",1,300)], frais:[]}];
    var fa = [
      {ref:"FAC-2026-70011", client:"Résidence Les Lilas", payeur:"Foncia Gestion", titre:"Acompte 30 % : remplacement des canalisations", date:jour(-20), valid:jour(-20), statut:"payee", remise:0, montant:1300.2, depuis:"DEV-2026-70011", acompte:{pc:30, base:4334}, deduit:0, lignes:[{designation:"Acompte 30 % sur devis DEV-2026-70011", qte:1, pu:1182, tva:10, emo:"💶"}], frais:[]},
      {ref:"FAC-2026-70013", client:"Groupe Immo SA", titre:"Débarras et désinfection des caves", date:jour(-28), valid:jour(-2), statut:"envoyee", remise:0, montant:1078, depuis:"DEV-2026-70013", lignes:dv[2].lignes, frais:[]}];
    var pousse = function(k, L){ var B = A(J(k, [])); L.forEach(function(x){ if(!B.some(function(y){ return y && y.ref === x.ref; })) B.push(x); }); W(k, B); };
    if(seul){ var de = {"DEV-2026-70011":"-004", "DEV-2026-70012":"-003", "DEV-2026-70013":"-001"}, remis = function(r){ return seul.some(function(s){ return s.slice(-4) === de[r]; }); }; dv = dv.filter(function(d){ return remis(d.ref); }); fa = fa.filter(function(f){ return remis(f.depuis); }); }
    var garde = function(c){ return !seul || seul.indexOf(c.ref) > -1; };
    pousse("tigerflow-inbox-devis", dv); pousse("tigerflow-inbox-factures", fa);
    var sd = J("tigerflow-devis-statuts", {}); dv.forEach(function(d){ sd[d.ref] = "gagne"; }); W("tigerflow-devis-statuts", sd);
    var sf = J("tigerflow-factures-statuts", {}); sf["FAC-2026-70011"] = "payee"; W("tigerflow-factures-statuts", sf);
    var pa = J("tigerflow-factures-paiements", {}); pa["FAC-2026-70011"] = [{m:1300.2, mode:"Carte en ligne", t:"acompte", d:jour(-20), etat:"recu", note:"Acompte 30 %"}]; W("tigerflow-factures-paiements", pa);

    var P = function(nom, dur, date, h, techs, fait, reel){ return {id:uid(), nom:nom, dur:dur, date:date || "", h:h || 9, techs:techs || [], note:"", fait:!!fait, reel:reel || 0, uids:[]}; };
    var E = function(t, a, b){ return {id:uid(), t:t, prevu:a, reel:b || 0}; };
    var C = function(t, ok){ return {id:uid(), t:t, ok:!!ok}; };
    var an = new Date().getFullYear(), base = tous(), H = function(L){ return L.map(function(x){ return {d:x[0], h:x[1], t:x[2]}; }); };
    var ex = [
      {ref:"CH-" + an + "-004", nom:"Canalisations du sous-sol", modele:"renov", client:"Résidence Les Lilas", adresse:"12 rue des Lilas, 75019 Paris", note:"Clé chez le gardien, loge à droite. Camion : passer par le portail du parking.", cree:jour(-25), taux:TAUX, sansDevis:false, docs:["DEV-2026-70011"],
       prep:[C("Prendre les mesures",1),C("Commander les tubes et les fixations",1),C("Réserver la carotteuse",1),C("Prévoir l’évacuation des gravats",1),C("Prévenir les occupants de la coupure d’eau",0)],
       passages:[Object.assign(P("Dépose de l’ancien réseau",4,jour(-6),8,["Pablo","Otman"],1,9), {cr:"Ancien réseau déposé dans les deux cages d’escalier. Gravats descendus et évacués. Eau remise à 17 h.\nÀ surveiller : une vanne grippée près de la chaufferie."}),P("Pose des canalisations",7,jour(8),8,["Pablo","Otman"]),P("Contrôle final",1)],
       dep:[E("Tubes PVC, 120 m",780,742),E("Colliers et fixations",190,0),E("Location d’une carotteuse",440,0),E("Sacs et évacuation des gravats",85,92)], photos:[], pv:null,
       histo:H([[jour(-6),"16h20","Passage fait : Dépose de l’ancien réseau"],[jour(-20),"10h15","Acompte de 1 300,20 € reçu"],[jour(-21),"18h02","Devis DEV-2026-70011 signé"],[jour(-25),"09h30","Chantier créé"]])},
      {ref:"CH-" + an + "-003", nom:"Joints de façade sur rue", modele:"repar", client:"Résidence Belleville", adresse:"48 rue de Belleville, 75020 Paris", note:"", cree:jour(-10), taux:TAUX, sansDevis:false, docs:["DEV-2026-70012"],
       prep:[C("Mesurer les joints à refaire",1),C("Choisir l’accès en hauteur",0),C("Commander le mastic",0)], passages:[P("Protection et dépose des vieux joints",3),P("Pose des nouveaux joints",6)],
       dep:[E("Mastic de façade, 60 m",310),E("Protections",60)], photos:[], pv:null, histo:H([[jour(-3),"11h40","Devis DEV-2026-70012 signé"],[jour(-10),"14h05","Chantier créé"]])},
      {ref:"CH-" + an + "-002", nom:"Climatisation des bureaux", modele:"pose", client:"Résidence Trudaine", adresse:"15 avenue Trudaine, 75009 Paris", note:"", cree:jour(-2), taux:TAUX, sansDevis:false, docs:[],
       prep:MODELES.pose.prep.map(function(t){ return C(t); }), passages:MODELES.pose.pass.map(function(p){ return P(p[0], p[1]); }), dep:MODELES.pose.dep.map(function(t){ return E(t, 0); }), photos:[], pv:null, histo:H([[jour(-2),"09h12","Chantier créé"]])},
      {ref:"CH-" + an + "-001", nom:"Débarras et désinfection des caves", modele:"nett", client:"Groupe Immo SA", adresse:"3 avenue Foch, 75016 Paris", note:"", cree:jour(-52), taux:TAUX, sansDevis:false, docs:["DEV-2026-70013"],
       prep:MODELES.nett.prep.map(function(t){ return C(t, 1); }), passages:[P("Débarras et évacuation",6,jour(-34),8,["Fredo"],1,7),P("Désinfection",3,jour(-32),9,["Fredo"],1,3)],
       dep:[E("Désinfectant",60,55),E("Sacs et évacuation des déchets",120,148)], photos:[], pv:{nom:"M. Renard", qual:"Gérant", d:jour(-32), h:"12h10", tech:"Fredo", ctrl:["Travaux conformes au devis","Chantier laissé propre","Clés et badges rendus"], reserves:[], sig:""}, histo:H([[jour(-32),"12h10","PV de réception signé par M. Renard"],[jour(-32),"11h55","Passage fait : Désinfection"],[jour(-52),"10h00","Chantier créé"]])}];
    ex[0].contacts = [{id:uid(), nom:"M. Bernard", role:"Gardien, loge à droite", tel:"01 99 00 12 34"}, {id:uid(), nom:"Mme Leroy", role:"Conseil syndical", tel:"01 99 00 56 78"}];
    ex[0].passages[1].emp = [{id:uid(), nom:"Tube PVC", q:120, u:"m", art:"pg1"}, {id:uid(), nom:"Fixations", q:40, u:"pièce", art:"pg2"}, {id:uid(), nom:"Bâche de protection", q:60, u:"m²", art:"pg3"}, {id:uid(), nom:"Carotteuse", q:1, u:"", src:"louer"}];
    ex = ex.filter(function(c){ return garde(c) && !base.some(function(b){ return b.ref === c.ref; }); });
    W(K, base.concat(ex)); ex.forEach(function(c){ c.passages.forEach(function(p){ if(p.date && !p.fait) poser(c, p); }); garder(c); });
    localStorage.setItem(KE, "2");
  }
  try{ exemple(); }catch(e){}
  return {J:J, W:W, A:A, iso:iso, uid:uid, r2:r2, MODELES:MODELES, ST:ST, tous:tous, lire:lire, garder:garder, noter:noter, creer:creer, DOC:DOC, poser:poser, reposer:reposer, qte:qte, ou:ou, retirer:retirer, relire:relire, conflit:conflit, docs:docs, bilan:bilan, frais:frais, seuil:seuil, reserves:reserves, ajouterPlus:ajouterPlus, oterPlus:oterPlus, versStock:versStock, articles:articles, prendre:prendre, rendre:rendre, ENT:ENT, plusAns:plusAns, contrat:contrat, signerContrat:signerContrat, pause:pause, ecoule:ecoule, hm:hm, signe:signe, image:image, eur:eur, dfr:dfr, heure:heure, dureeTxt:dureeTxt, esc:esc,
    oter:function(ref){ var c = lire(ref); if(!c) return; A(c.fichiers).forEach(function(d){ DOC.oter(d.id).catch(function(){}); }); c.passages.forEach(function(p){ if(!p.fait) retirer(p); }); W(K, tous().filter(function(x){ return x.ref !== ref; })); }};
})();
