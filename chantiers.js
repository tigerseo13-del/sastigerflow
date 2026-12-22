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

  /* un point de départ par type de chantier : tout se modifie ensuite */
  var MODELES = {
    filet:{n:"Pose de filets", s:"Cour, façade, parking",
      prep:["Mesurer la surface à couvrir","Choisir l’accès en hauteur (nacelle, cordiste, échafaudage)","Demander l’autorisation de voirie si besoin","Commander le filet et les fixations","Prévenir les occupants"],
      pass:[["Nettoyage et désinfection",4],["Pose du filet",7],["Contrôle final",1]],
      dep:["Filet anti-pigeons","Câbles et fixations","Location de nacelle"]},
    pics:{n:"Pose de pics", s:"Corniches, rebords, enseignes",
      prep:["Mesurer les mètres à équiper","Choisir l’accès en hauteur","Commander les pics et la colle"],
      pass:[["Nettoyage des rebords",3],["Pose des pics",6]],
      dep:["Pics inox","Colle et fixations","Location de nacelle"]},
    fientes:{n:"Nettoyage de fientes", s:"Combles, toiture, balcons",
      prep:["Vérifier l’accès et la ventilation","Prévoir les protections (masque, combinaison)","Prévoir l’évacuation des déchets"],
      pass:[["Ramassage et évacuation",6],["Désinfection",3]],
      dep:["Désinfectant","Sacs et évacuation des déchets"]},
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
        type:c.modele === "autre" ? "autre" : "pigeon", typeLibre:c.modele === "autre" ? c.nom : "", mode:"ctr", tech:t, montant:"", chantier:c.ref,
        note:"Chantier " + c.ref + " : " + p.nom + (p.note ? "\n" + p.note : "") + (c.note ? "\nAccès : " + c.note : "")});
    });
    W(KI, L);
  }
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
    var dv = A(J("tigerflow-inbox-devis", [])).filter(function(d){ return d && (d.chantier === c.ref || lie.indexOf(d.ref) > -1); }).map(function(d){ return {ref:d.ref, titre:d.titre || "", date:d.date, ttc:+d.montant || 0, ht:ht(d), st:sd[d.ref] || d.statut || "brouillon"}; });
    var refs = dv.map(function(d){ return d.ref; });
    var S = function(m, r){ return A((m || {})[r]).reduce(function(t, p){ return t + (p.etat === "annonce" ? 0 : +p.m || 0); }, 0); };
    var fa = A(J("tigerflow-inbox-factures", [])).filter(function(f){ return f && (f.chantier === c.ref || lie.indexOf(f.ref) > -1 || refs.indexOf(f.depuis) > -1); }).map(function(f){
      var st = sf[f.ref] || f.statut || "brouillon", t = Math.max(0, (+f.montant || 0) - S(av, f.ref)), mort = st === "annulee";
      return {ref:f.ref, titre:f.titre || "", date:f.date, ttc:t, st:st, compte:!mort && st !== "brouillon" && st !== "proforma", paye:mort ? 0 : st === "payee" ? t : Math.min(t, S(pa, f.ref))}; });
    return {devis:dv, fac:fa};
  }

  /* frais généraux en % ; 10 = exemple tant que rien n'est réglé */
  function frais(v){ if(v != null) W("tigerflow-chantiers-frais", v); var f = J("tigerflow-chantiers-frais", 10); return typeof f === "number" && f >= 0 ? f : 10; }
  /* réserves du PV ; les anciens PV n'avaient qu'un texte libre */
  function reserves(p){ return !p ? [] : p.reserves ? A(p.reserves) : p.res ? [{id:"r1", t:p.res, ok:true}] : []; }
  function bilan(c){
    var D = docs(c), som = function(L, k){ return r2(L.reduce(function(t, x){ return t + (+x[k] || 0); }, 0)); };
    var sig = D.devis.filter(function(d){ return d.st === "gagne"; }), fac = D.fac.filter(function(f){ return f.compte; });
    var b = {devis:D.devis, fac:D.fac, signe:som(sig, "ttc"), signeHT:som(sig, "ht"), nSig:sig.length, facture:som(fac, "ttc"), paye:som(fac, "paye")};
    b.reste = r2(Math.max(0, b.signe - b.facture)); b.du = r2(Math.max(0, b.facture - b.paye));
    var n = function(p){ return Math.max(1, A(p.techs).length); };
    b.hPrev = r2(c.passages.reduce(function(t, p){ return t + (+p.dur || 0) * n(p); }, 0));
    b.hReel = r2(c.passages.reduce(function(t, p){ return t + (p.fait ? +p.reel || 0 : 0); }, 0));
    b.depPrev = som(A(c.dep), "prevu"); b.depReel = som(A(c.dep), "reel");
    b.coutPrev = r2(b.depPrev + b.hPrev * c.taux); b.coutReel = r2(b.depReel + b.hReel * c.taux);
    /* rentabilité : main-d'œuvre + achats + frais généraux (un % du devis HT, le même partout) */
    b.frais = r2(b.signeHT * frais() / 100);
    b.prev = {mo:r2(b.hPrev * c.taux), ach:b.depPrev, fg:b.frais}; b.rl = {mo:r2(b.hReel * c.taux), ach:b.depReel, fg:b.frais};
    [b.prev, b.rl].forEach(function(x){ x.total = r2(x.mo + x.ach + x.fg); });
    b.marge = r2(b.signeHT - b.prev.total); b.margeReel = r2(b.signeHT - b.rl.total);
    b.faits = c.passages.filter(function(p){ return p.fait; }).length; b.total = c.passages.length;
    b.prets = A(c.prep).filter(function(p){ return p.ok; }).length;
    b.accord = c.sansDevis || b.nSig > 0; b.travaux = b.total > 0 && b.faits === b.total;
    b.aRep = reserves(c.pv).filter(function(r){ return !r.ok; }).length; b.fini = !!c.pv && !b.aRep;
    b.solde = b.fini && b.reste === 0 && b.du === 0;
    b.st = b.fini ? "termine" : (b.faits || c.passages.some(function(p){ return p.date; })) ? "cours" : b.accord ? "planifier" : "chiffrer";
    b.act = action(c, b); return b;
  }
  /* LA prochaine chose à faire : une seule, c'est elle qui porte le bouton orange */
  function action(c, b){
    var auj = iso(new Date()), next = c.passages.filter(function(p){ return !p.fait; }), dat = next.filter(function(p){ return p.date; }).sort(function(x, y){ return x.date < y.date ? -1 : 1; }), sans = next.find(function(p){ return !p.date; });
    if(!b.fini && dat[0] && dat[0].date <= auj) return {k:"fait", id:dat[0].id, t:(dat[0].date === auj ? "Aujourd’hui : " : "À confirmer : ") + dat[0].nom, s:dat[0].date === auj ? "Une fois le travail fini, notez-le ici." : "Prévu le " + dfr(dat[0].date) + ". Est-ce que c’est fait ?", b:"Marquer comme fait"};
    if(!b.accord){
      var d = b.devis[0];
      if(!d || d.st === "perdu") return {k:"devis", t:d ? "Le devis a été refusé" : "Faites le devis", s:"Le chantier avance dès que le client a signé.", b:d ? "Faire un autre devis" : "Créer le devis"};
      if(d.st === "brouillon") return {k:"voirdevis", ref:d.ref, t:"Envoyez le devis " + d.ref, s:"Il est encore en brouillon.", b:"Ouvrir le devis"};
      return {k:"voirdevis", ref:d.ref, t:"Le client doit signer le devis", s:d.ref + ", " + eur(d.ttc) + " TTC.", b:"Voir le devis"};
    }
    if(!b.total) return {k:"ajout", t:"Ajoutez le premier passage", s:"Un passage est une venue sur place. Il se met aussi dans le calendrier.", b:"Ajouter un passage"};
    if(sans) return {k:"plan", id:sans.id, t:"Planifiez : " + sans.nom, s:dureeTxt(sans.dur) + " prévues. Le passage se met aussi dans le calendrier.", b:"Choisir la date"};
    if(dat[0]) return {k:"attend", t:"Prochain passage le " + dfr(dat[0].date), s:dat[0].nom + (dat[0].techs.length ? ", avec " + dat[0].techs.join(" et ") : ", sans technicien pour l’instant"), b:"Voir les passages"};
    if(b.aRep) return {k:"reserve", t:b.aRep > 1 ? "Reprenez les " + b.aRep + " réserves" : "Reprenez la réserve", s:c.pv.delai ? "À faire avant le " + dfr(c.pv.delai, 1) + "." : "Notées par le client sur le PV.", b:b.aRep > 1 ? "Voir les réserves" : "Voir la réserve"};
    if(!b.fini) return {k:"pv", t:"Faites signer la fin de chantier", s:"Tous les passages sont faits. Le client signe le PV de réception.", b:"Faire signer le PV"};
    if(b.reste > 0) return {k:"facturer", t:"Il reste " + eur(b.reste) + " à facturer", s:"Le chantier est terminé et signé.", b:"Facturer depuis le devis"};
    if(b.du > 0){ var f = b.fac.find(function(x){ return x.compte && x.ttc > x.paye; }); return {k:"voirfac", ref:f.ref, t:"Il reste " + eur(b.du) + " à encaisser", s:"Facture " + f.ref + ".", b:"Voir la facture"}; }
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
  function exemple(){
    if(localStorage.getItem("tigerflow-chantiers-exemple") === "1") return;
    var l = function(d, q, pu, desc){ return {designation:d, desc:desc || "", qte:q, pu:pu, tva:10, emo:"🕊️", img:""}; };
    var dv = [
      {ref:"DEV-2026-70011", client:"Résidence Les Lilas", payeur:"Foncia Gestion", titre:"Dépigeonnage et pose de filets, cour intérieure", date:jour(-24), valid:jour(20), statut:"gagne", remise:0, montant:4334, lignes:[l("Nettoyage et désinfection des fientes",1,620,"Cour intérieure, 6 balcons."),l("Filet anti-pigeons, fourni et posé",120,24,"Au m², maille 50 mm."),l("Nacelle",1,440)], frais:[]},
      {ref:"DEV-2026-70012", client:"Résidence Belleville", payeur:"Foncia Gestion", titre:"Pics anti-pigeons, façade sur rue", date:jour(-9), valid:jour(21), statut:"gagne", remise:0, montant:1386, lignes:[l("Nettoyage des rebords",1,180),l("Pics inox, fournis et posés",60,18,"Au mètre.")], frais:[]},
      {ref:"DEV-2026-70013", client:"Groupe Immo SA", titre:"Nettoyage de fientes, combles", date:jour(-50), valid:jour(-20), statut:"gagne", remise:0, montant:1078, lignes:[l("Ramassage et évacuation des fientes",1,680),l("Désinfection des combles",1,300)], frais:[]}];
    var fa = [
      {ref:"FAC-2026-70011", client:"Résidence Les Lilas", payeur:"Foncia Gestion", titre:"Acompte 30 % : dépigeonnage et pose de filets", date:jour(-20), valid:jour(-20), statut:"payee", remise:0, montant:1300.2, depuis:"DEV-2026-70011", acompte:{pc:30, base:4334}, deduit:0, lignes:[{designation:"Acompte 30 % sur devis DEV-2026-70011", qte:1, pu:1182, tva:10, emo:"💶"}], frais:[]},
      {ref:"FAC-2026-70013", client:"Groupe Immo SA", titre:"Nettoyage de fientes, combles", date:jour(-28), valid:jour(-2), statut:"envoyee", remise:0, montant:1078, depuis:"DEV-2026-70013", lignes:dv[2].lignes, frais:[]}];
    var pousse = function(k, L){ var B = A(J(k, [])); L.forEach(function(x){ if(!B.some(function(y){ return y && y.ref === x.ref; })) B.push(x); }); W(k, B); };
    pousse("tigerflow-inbox-devis", dv); pousse("tigerflow-inbox-factures", fa);
    var sd = J("tigerflow-devis-statuts", {}); dv.forEach(function(d){ sd[d.ref] = "gagne"; }); W("tigerflow-devis-statuts", sd);
    var sf = J("tigerflow-factures-statuts", {}); sf["FAC-2026-70011"] = "payee"; W("tigerflow-factures-statuts", sf);
    var pa = J("tigerflow-factures-paiements", {}); pa["FAC-2026-70011"] = [{m:1300.2, mode:"Carte en ligne", t:"acompte", d:jour(-20), etat:"recu", note:"Acompte 30 %"}]; W("tigerflow-factures-paiements", pa);

    var P = function(nom, dur, date, h, techs, fait, reel){ return {id:uid(), nom:nom, dur:dur, date:date || "", h:h || 9, techs:techs || [], note:"", fait:!!fait, reel:reel || 0, uids:[]}; };
    var E = function(t, a, b){ return {id:uid(), t:t, prevu:a, reel:b || 0}; };
    var C = function(t, ok){ return {id:uid(), t:t, ok:!!ok}; };
    var an = new Date().getFullYear(), base = tous(), H = function(L){ return L.map(function(x){ return {d:x[0], h:x[1], t:x[2]}; }); };
    var ex = [
      {ref:"CH-" + an + "-004", nom:"Filets cour intérieure", modele:"filet", client:"Résidence Les Lilas", adresse:"12 rue des Lilas, 75019 Paris", note:"Clé chez le gardien, loge à droite. Nacelle : passer par le portail du parking.", cree:jour(-25), taux:TAUX, sansDevis:false, docs:["DEV-2026-70011"],
       prep:[C("Mesurer la surface à couvrir",1),C("Choisir l’accès en hauteur (nacelle, cordiste, échafaudage)",1),C("Demander l’autorisation de voirie si besoin",1),C("Commander le filet et les fixations",1),C("Prévenir les occupants",0)],
       passages:[P("Nettoyage et désinfection",4,jour(-6),8,["Pablo","Otman"],1,9),P("Pose du filet",7,jour(8),8,["Pablo","Otman"]),P("Contrôle final",1)],
       dep:[E("Filet anti-pigeons, 120 m²",780,742),E("Câbles et fixations",190,0),E("Location de nacelle",440,0),E("Désinfectant et sacs",85,92)], photos:[], pv:null,
       histo:H([[jour(-6),"16h20","Passage fait : Nettoyage et désinfection"],[jour(-20),"10h15","Acompte de 1 300,20 € reçu"],[jour(-21),"18h02","Devis DEV-2026-70011 signé"],[jour(-25),"09h30","Chantier créé"]])},
      {ref:"CH-" + an + "-003", nom:"Pics façade sur rue", modele:"pics", client:"Résidence Belleville", adresse:"48 rue de Belleville, 75020 Paris", note:"", cree:jour(-10), taux:TAUX, sansDevis:false, docs:["DEV-2026-70012"],
       prep:[C("Mesurer les mètres à équiper",1),C("Choisir l’accès en hauteur",0),C("Commander les pics et la colle",0)], passages:[P("Nettoyage des rebords",3),P("Pose des pics",6)],
       dep:[E("Pics inox, 60 m",310),E("Colle et fixations",60)], photos:[], pv:null, histo:H([[jour(-3),"11h40","Devis DEV-2026-70012 signé"],[jour(-10),"14h05","Chantier créé"]])},
      {ref:"CH-" + an + "-002", nom:"Filet parking couvert", modele:"filet", client:"Résidence Trudaine", adresse:"15 avenue Trudaine, 75009 Paris", note:"", cree:jour(-2), taux:TAUX, sansDevis:false, docs:[],
       prep:MODELES.filet.prep.map(function(t){ return C(t); }), passages:MODELES.filet.pass.map(function(p){ return P(p[0], p[1]); }), dep:MODELES.filet.dep.map(function(t){ return E(t, 0); }), photos:[], pv:null, histo:H([[jour(-2),"09h12","Chantier créé"]])},
      {ref:"CH-" + an + "-001", nom:"Nettoyage des combles", modele:"fientes", client:"Groupe Immo SA", adresse:"3 avenue Foch, 75016 Paris", note:"", cree:jour(-52), taux:TAUX, sansDevis:false, docs:["DEV-2026-70013"],
       prep:MODELES.fientes.prep.map(function(t){ return C(t, 1); }), passages:[P("Ramassage et évacuation",6,jour(-34),8,["Fredo"],1,7),P("Désinfection",3,jour(-32),9,["Fredo"],1,3)],
       dep:[E("Désinfectant",60,55),E("Sacs et évacuation des déchets",120,148)], photos:[], pv:{nom:"M. Renard", qual:"Gérant", d:jour(-32), h:"12h10", tech:"Fredo", ctrl:["Travaux conformes au devis","Chantier laissé propre","Clés et badges rendus"], reserves:[], sig:""}, histo:H([[jour(-32),"12h10","PV de réception signé par M. Renard"],[jour(-32),"11h55","Passage fait : Désinfection"],[jour(-52),"10h00","Chantier créé"]])}];
    ex = ex.filter(function(c){ return !base.some(function(b){ return b.ref === c.ref; }); });
    W(K, base.concat(ex)); ex.forEach(function(c){ c.passages.forEach(function(p){ if(p.date && !p.fait) poser(c, p); }); garder(c); });
    localStorage.setItem("tigerflow-chantiers-exemple", "1");
  }
  try{ exemple(); }catch(e){}
  return {J:J, W:W, A:A, iso:iso, uid:uid, r2:r2, MODELES:MODELES, ST:ST, tous:tous, lire:lire, garder:garder, noter:noter, creer:creer, poser:poser, retirer:retirer, relire:relire, conflit:conflit, docs:docs, bilan:bilan, frais:frais, reserves:reserves, eur:eur, dfr:dfr, heure:heure, dureeTxt:dureeTxt, esc:esc,
    oter:function(ref){ var c = lire(ref); if(!c) return; c.passages.forEach(function(p){ if(!p.fait) retirer(p); }); W(K, tous().filter(function(x){ return x.ref !== ref; })); }};
})();
