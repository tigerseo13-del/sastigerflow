/* ═══ CLIENT EXEMPLE (29/10, patron : « mets le client exemple dans la maquette, que je voie tout ») ═══
   François Durand (particulier, payé par sa SCI) + Cabinet Vernet Syndic et ses 3 résidences :
   4 devis, 3 factures, paiements, 7 interventions, 1 contrat, les relations.
   - Chargé UNE fois par navigateur (drapeau tigerflow-exemple-v1) : si on supprime l'exemple, il ne revient pas.
   - FUSIONNE avec ce qui existe (jamais d'écrasement, dédoublonné par ref / uid / nom).
   - Les clients portent sb:1 : la page Clients ne les verse PAS dans la base Supabase.
   Pour retirer l'exemple de la maquette : enlever la ligne <script src="exemple-client.js"> des pages. */
(function(){
  try{
    var S = window.localStorage;
    /* v4 (13/11, patron : « que Van les voie aussi ») : les 3 cas des RELATIONS
       pour tout le monde, nouveaux ET anciens visiteurs. Fusion, jamais d'écrasement. */
    if(S.getItem("tigerflow-exemple-v4") !== "1"){
      try{
        var mg = function(k, v, same){ var L = []; try{ L = JSON.parse(S.getItem(k)) || []; }catch(e){}
          v.forEach(function(x){ if(!L.some(function(y){ return y && same(x, y); })) L.push(x); }); S.setItem(k, JSON.stringify(L)); };
        mg("tigerflow-inbox-clients", [
          {sb:1,nom:"Foncia Gestion",type:"entreprise",adresse:"8 rue de Rome",cp:"75008",ville:"Paris",tel:"0144556677",mail:"gestion@foncia-exemple.fr",siret:"301 245 778 00021"},
          {sb:1,nom:"Résidence Les Lilas",type:"particulier",adresse:"12 rue des Lilas",cp:"75019",ville:"Paris",tel:"0142001122",mail:""},
          {sb:1,nom:"Résidence Belleville",type:"particulier",adresse:"48 rue de Belleville",cp:"75020",ville:"Paris",tel:"0142003344",mail:""},
          {sb:1,nom:"Groupe Immo SA",type:"entreprise",adresse:"3 avenue Foch",cp:"75016",ville:"Paris",tel:"0145001020",mail:"compta@groupe-immo-exemple.fr",siret:"412 330 905 00018"},
          {sb:1,nom:"Cabinet Vernet Syndic",type:"syndic",adresse:"22 rue de Clichy",cp:"75009",ville:"Paris",tel:"0148740000",mail:"gestion@vernet-syndic.fr",siret:"552 081 317 00042"},
          {sb:1,nom:"Boulangerie Martin",type:"entreprise",adresse:"15 rue Oberkampf",cp:"75011",ville:"Paris",tel:"0143550011",mail:"contact@boulangerie-martin.fr"},
          {sb:1,nom:"SCI Martin Patrimoine",type:"entreprise",adresse:"15 rue Oberkampf",cp:"75011",ville:"Paris",tel:"0612003344",mail:"sci.martin@gmail.com"}
        ], function(x, y){ return x.nom === y.nom; });
        mg("tigerflow-relations", [
          {a:"Foncia Gestion",t:"gere",b:"Résidence Les Lilas"},
          {a:"Foncia Gestion",t:"gere",b:"Résidence Belleville"},
          {a:"Groupe Immo SA",t:"possede",b:"Cabinet Vernet Syndic"},
          {a:"SCI Martin Patrimoine",t:"possede",b:"Boulangerie Martin"},
          {a:"Foncia Gestion",t:"gere",b:"Boulangerie Martin"}
        ], function(x, y){ return x.a === y.a && x.b === y.b; });
      }catch(e){}
      S.setItem("tigerflow-exemple-v4", "1");
    }
    /* v2 (29/10) : la remise est en EUROS dans l'appli — l'exemple avait 10 (lu
       comme 10 %) au lieu de 28 € sur DEV/FAC-2026-70004. Corrigé une fois. */
    if(S.getItem("tigerflow-exemple-v1") === "1"){
      if(S.getItem("tigerflow-exemple-v2") !== "1"){
        ["tigerflow-inbox-devis","tigerflow-inbox-factures"].forEach(function(k){
          try{ var L = JSON.parse(S.getItem(k)) || [];
            L.forEach(function(x){ if(x && /-70004$/.test(x.ref) && +x.remise === 10) x.remise = 28; });
            S.setItem(k, JSON.stringify(L)); }catch(e){}
        });
        S.setItem("tigerflow-exemple-v2", "1");
      }
      /* v3 (29/10) : la SCI devient le payeur par défaut (★) de François Durand */
      if(S.getItem("tigerflow-exemple-v3") !== "1"){
        try{ var RL = JSON.parse(S.getItem("tigerflow-relations")) || [];
          var aDef = RL.some(function(z){ return z && z.b === "François Durand" && z.def; });
          if(!aDef) RL.forEach(function(z){ if(z && z.a === "SCI Durand Patrimoine" && z.b === "François Durand") z.def = true; });
          S.setItem("tigerflow-relations", JSON.stringify(RL)); }catch(e){}
        S.setItem("tigerflow-exemple-v3", "1");
      }
      return;
    }

  
  const s=(k,v)=>{ let cur=null; try{cur=JSON.parse(S.getItem(k));}catch(e){}
    if(Array.isArray(v)){ const base=Array.isArray(cur)?cur:[]; const key=x=>x&&(x.ref||x.uid||x.nom||JSON.stringify(x)); const seen=new Set(base.map(key)); v.forEach(x=>{ if(!seen.has(key(x))) base.push(x); }); S.setItem(k,JSON.stringify(base)); }
    else if(v&&typeof v==='object'){ const base=(cur&&typeof cur==='object'&&!Array.isArray(cur))?cur:{}; Object.assign(base,v); S.setItem(k,JSON.stringify(base)); }
    else S.setItem(k,JSON.stringify(v)); };
  s('tigerflow-inbox-clients',[
   {sb:1,nom:"François Durand",type:"particulier",adresse:"7 rue des Martyrs, 3e étage gauche",cp:"75009",ville:"Paris",tel:"0612457890",mail:"f.durand@gmail.com"},
   {sb:1,nom:"SCI Durand Patrimoine",type:"entreprise",adresse:"7 rue des Martyrs",cp:"75009",ville:"Paris",tel:"0612457890",mail:"sci.durand@gmail.com",siret:"842 115 673 00014"},
   {sb:1,nom:"Cabinet Vernet Syndic",type:"syndic",adresse:"22 rue de Clichy",cp:"75009",ville:"Paris",tel:"0148740000",mail:"gestion@vernet-syndic.fr",siret:"552 081 317 00042"},
   {sb:1,nom:"Résidence Les Martyrs",type:"pro",adresse:"7 rue des Martyrs",cp:"75009",ville:"Paris",tel:"0148740000",mail:"gestion@vernet-syndic.fr"},
   {sb:1,nom:"Résidence Trudaine",type:"pro",adresse:"15 avenue Trudaine",cp:"75009",ville:"Paris",tel:"0148740000",mail:"gestion@vernet-syndic.fr"},
   {sb:1,nom:"Résidence Rochechouart",type:"pro",adresse:"40 boulevard de Rochechouart",cp:"75009",ville:"Paris",tel:"0148740000",mail:"gestion@vernet-syndic.fr"}]);
  s('tigerflow-relations',[{a:"Cabinet Vernet Syndic",t:"gere",b:"Résidence Les Martyrs"},{a:"Cabinet Vernet Syndic",t:"gere",b:"Résidence Trudaine"},{a:"Cabinet Vernet Syndic",t:"gere",b:"Résidence Rochechouart"},{a:"Cabinet Vernet Syndic",t:"gere",b:"François Durand",site:"Résidence Les Martyrs"},{a:"SCI Durand Patrimoine",t:"possede",b:"François Durand",def:true}]);
  const L=(d,desc,pu,tva,emo,qte=1)=>({designation:d,desc,qte,pu,tva,emo,img:""});
  const devis=[
   {ref:"DEV-2026-70001",client:"François Durand",payeur:"SCI Durand Patrimoine",titre:"Traitement punaises de lit — 2 passages, 3 pièces",date:"2026-10-06",statut:"gagne",remise:0,montant:528,lignes:[L("Traitement punaises de lit — 1er passage","Pulvérisation + vapeur, 3 pièces.",300,10,"🛏️"),L("2e passage à J+15","Contrôle.",150,10,"🔁")],frais:[{n:"Déplacement",m:30,tva:10,img:""}]},
   {ref:"DEV-2026-70002",client:"Résidence Les Martyrs",payeur:"Cabinet Vernet Syndic",titre:"Dératisation des parties communes — Résidence Les Martyrs",date:"2026-10-20",statut:"envoye",remise:0,montant:528,lignes:[L("Dératisation caves et local poubelles","8 postes.",360,20,"🐀"),L("Contrôle à 15 jours","Relevé.",80,20,"📋")],frais:[]},
   {ref:"DEV-2026-70003",client:"Résidence Trudaine",payeur:"Cabinet Vernet Syndic",titre:"Destruction nid de guêpes — toiture",date:"2026-09-15",statut:"gagne",remise:0,montant:216,lignes:[L("Destruction nid de guêpes","Toiture.",180,20,"🐝")],frais:[]},
   {ref:"DEV-2026-70004",client:"Résidence Rochechouart",payeur:"Cabinet Vernet Syndic",titre:"Traitement cafards — local poubelles et gaines",date:"2026-10-13",statut:"gagne",remise:28,montant:302.4,lignes:[L("Traitement cafards — gel + pulvérisation","2 passages.",280,20,"🪳")],frais:[]}];
  s('tigerflow-inbox-devis',devis);
  s('tigerflow-devis-statuts',{"DEV-2026-70001":"gagne","DEV-2026-70002":"envoye","DEV-2026-70003":"gagne","DEV-2026-70004":"gagne"});
  s('tigerflow-inbox-factures',[
   {ref:"FAC-2026-70001",client:"François Durand",payeur:"SCI Durand Patrimoine",titre:"Traitement punaises de lit — 2 passages, 3 pièces",date:"2026-10-25",valid:"2026-11-24",statut:"payee",remise:0,montant:528,acompte:158.4,deduit:true,depuis:"DEV-2026-70001",lignes:devis[0].lignes,frais:devis[0].frais},
   {ref:"FAC-2026-70003",client:"Résidence Trudaine",payeur:"Cabinet Vernet Syndic",titre:"Destruction nid de guêpes — toiture",date:"2026-09-19",valid:"2026-10-19",statut:"envoyee",remise:0,montant:216,depuis:"DEV-2026-70003",lignes:devis[2].lignes,frais:[]},
   {ref:"FAC-2026-70004",client:"Résidence Rochechouart",payeur:"Cabinet Vernet Syndic",titre:"Traitement cafards — local poubelles et gaines",date:"2026-10-16",valid:"2026-11-15",statut:"envoyee",remise:28,montant:302.4,depuis:"DEV-2026-70004",lignes:devis[3].lignes,frais:[]}]);
  s('tigerflow-factures-paiements',{"FAC-2026-70001":[{m:158.4,mode:"CB",t:"acompte",d:"2026-10-07",note:"Acompte 30 %",pj:""},{m:369.6,mode:"CB",t:"solde",d:"2026-10-25",note:"Solde",pj:""}]});
  s('tigerflow-factures-statuts',{"FAC-2026-70001":"payee"});
  const I=(uid,client,rue,cp,ville,date,start,dur,type,mode,tech,note)=>({uid,did:"",client,rue,cp,ville,date,start,dur,type,typeLibre:type==='punaise'?'Punaises de lit':'',mode,tech,montant:"",note});
  s('tigerflow-added-interventions',[
   I("1793100000000-0","François Durand","7 rue des Martyrs","75009","Paris","2026-10-03",10,1,"punaise","devis","Pablo","Visite devis"),
   I("1793100000000-1","François Durand","7 rue des Martyrs","75009","Paris","2026-10-10",9,3,"punaise","encais","Pablo","1er passage"),
   I("1793100000000-2","François Durand","7 rue des Martyrs","75009","Paris","2026-10-24",9,2,"punaise","suite","Pablo","2e passage"),
   I("1793100000000-3","Résidence Trudaine","15 avenue Trudaine","75009","Paris","2026-09-18",14,2,"guepe","encais","Otman","Nid"),
   I("1793100000000-4","Résidence Rochechouart","40 boulevard de Rochechouart","75009","Paris","2026-10-15",8,2,"cafard","encais","Fredo","Local poubelles"),
   I("1793100000000-5","Résidence Rochechouart","40 boulevard de Rochechouart","75009","Paris","2026-10-29",8,1,"cafard","suite","Fredo","2e passage"),
   I("1793100000000-6","Résidence Les Martyrs","7 rue des Martyrs","75009","Paris","2026-11-04",9,2,"rongeur","encais","Pablo","Dératisation caves")]);
  s('tigerflow-inbox-contrats',[{ref:"CTR-2026-70001",client:"Cabinet Vernet Syndic",titre:"Contrat dératisation parties communes — 3 résidences",statut:"actif",deb:"2026-11-01",fin:"2027-10-31",freq:"Trimestrielle",ht:1800,tva:20,montant:2160,cats:[],materiel:[],checklist:[],nbint:12,freqint:"",jours:[],creneaux:[],renouv:true,renech:12,notes:""}]);

    S.setItem("tigerflow-exemple-v1", "1"); S.setItem("tigerflow-exemple-v2", "1"); S.setItem("tigerflow-exemple-v3", "1");
  }catch(e){}
})();


/* ═══ MENU : onglet « Stock » (07/12, patron : « ajoute actif / inactif, et activé tu mets l'onglet Stock dans le menu ») ═══
   Éteint par défaut. Réglages › Bêta › « Stock (dépôt et camions) » : actif → l'onglet apparaît dans le menu de
   toutes les pages (avant « Tâches »). Rien n'est effacé quand on coupe : le stock reste dans tigerflow-stock-v7. */
(function(){
  function actif(){ try{ return localStorage.getItem("tigerflow-beta-stock")==="1"; }catch(e){ return false; } }
  function poser(){
    var on=actif();
    Array.prototype.forEach.call(document.querySelectorAll('a[href="taches.html"]'), function(t){
      var p=t.parentNode; if(!p||!p.querySelector('a[href="reglages.html"]')||!(p.querySelector('a[href="clients.html"]')||p.querySelector('a[href="calendrier.html"]'))) return; /* un vrai menu, pas un lien « Voir la tâche » (31/12 : sur la page Clients, le lien Clients est « # » : le lien Calendrier compte aussi) */
      var deja=p.querySelector('a[href="stock.html"]');
      if(deja&&!deja.hasAttribute("data-tfstock")) return; /* la page Stock a déjà son lien en dur */
      if(!on){ if(deja) p.removeChild(deja); return; }
      if(deja) return;
      var a=document.createElement("a"); a.href="stock.html"; a.setAttribute("data-tfstock","1");
      a.innerHTML=t.querySelector("svg")
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-6 9 6v11a1 1 0 01-1 1H4a1 1 0 01-1-1z"/><path d="M8 21v-7h8v7M8 14h8"/></svg>Stock<span style="margin-left:auto;font-size:.6rem;font-weight:800;background:rgba(255,255,255,.16);border-radius:6px;padding:2px 6px">BÊTA</span>'
        : '<span class="i">&#128230;</span>Stock';
      p.insertBefore(a,t);
    });
  }
  window.tfMenuStock=poser;
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", poser); else poser();
})();

/* ═══ MENU : onglet « Chantiers » (22/12, patron : « crée-le-moi en bêta ») ═══
   ALLUMÉ par défaut (clé absente). Réglages › Bêta › « Chantiers » le coupe. Posé juste après « Paiements ». */
(function(){
  function poser(){
    var on=true; try{ on=localStorage.getItem("tigerflow-beta-chantiers")!=="0"; }catch(e){}
    Array.prototype.forEach.call(document.querySelectorAll('.nav a[href="paiements.html"],.bnvgrid a[href="paiements.html"]'), function(t){
      var p=t.parentNode, deja=p.querySelector('a[href="chantiers.html"]');
      if(deja&&!deja.hasAttribute("data-tfch")) return; /* la page Chantiers a son lien en dur */
      if(!on){ if(deja) p.removeChild(deja); return; }
      if(deja) return;
      var a=document.createElement("a"); a.href="chantiers.html"; a.setAttribute("data-tfch","1");
      a.innerHTML=t.querySelector("svg")
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 18h20M4 18v-3a8 8 0 0116 0v3M10 7.3V13M14 7.3V13"/></svg>Chantiers<span style="margin-left:auto;font-size:.6rem;font-weight:800;background:rgba(255,255,255,.16);border-radius:6px;padding:2px 6px">BÊTA</span>'
        : '<span class="i">&#127959;</span>Chantiers';
      p.insertBefore(a,t.nextSibling);
    });
  }
  window.tfMenuChantiers=poser;
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", poser); else poser();
})();

/* ═══ MENU : « Réduire le menu » (31/12, patron : « tu mets un toggle et quand on clique ça réduit le menu là ») ═══
   Éteint par défaut. Réglages › Bêta › « Réduire le menu (bouton Réduire) » : actif → le menu de gauche se replie
   sur les icônes, sur toutes les pages, et un bouton « Réduire » reste collé en bas du menu pour le rouvrir ou le
   replier. Deux clés : tigerflow-beta-menu-reduit = "1" (la fonction est active) et tigerflow-menu-mini = "1"
   (le menu est replié en ce moment). Ce fichier est chargé dans le <head> : la classe est posée sur <html> avant
   l'affichage, donc le menu ne « saute » pas à chaque changement de page. Rien ne s'applique sous la largeur où
   la page cache déjà son menu (téléphone), ni à l'impression. Les pages sans menu ne sont pas touchées. */
(function(){
  var KA="tigerflow-beta-menu-reduit", KM="tigerflow-menu-mini", H=document.documentElement, tm=0, tip=null, cur=null;
  function lit(k){ try{ return localStorage.getItem(k)==="1"; }catch(e){ return false; } }
  function ecrit(k,v){ try{ if(v) localStorage.setItem(k,"1"); else localStorage.removeItem(k); }catch(e){} }
  /* les fiches devis et facture cachent leur menu plus tôt que les autres pages (860 px au lieu de 760) */
  var pg=location.pathname.split("/").pop().replace(/\.html$/,"");
  var bp=/^(?:devis|facture)-detail$/.test(pg)?861:761;
  /* les 4 pages qui ont une barre d'actions collée en bas, calée sur la largeur du menu */
  var barre=/^(?:client-nouveau|intervention-nouvelle)$/.test(pg)?".savebar":/^(?:devis|facture)$/.test(pg)?".vfoot":"";
  /* le menu défile partout quand il est plus haut que l'écran (4 pages ne le faisaient pas : le bas était coupé) */
  var M="html.tfmini .sidebar", css=
    "aside.sidebar{overflow-y:auto;scrollbar-width:none}aside.sidebar::-webkit-scrollbar{width:0;height:0}"
   +".tfmr{position:sticky;bottom:0;z-index:3;display:flex;align-items:center;gap:11px;flex:none;width:100%;margin:0;padding:11px 25px;background:inherit;border:0;border-top:1px solid rgba(255,255,255,.07);color:#7E8593;font-family:inherit;font-size:.78rem;font-weight:600;cursor:pointer;text-align:left;transition:color .13s}"
   +".tfmr:hover{color:#fff}"
   +".tfmr svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}"
   +"#tfmtip{position:fixed;left:80px;top:0;z-index:500;transform:translateY(-50%);background:#171A20;color:#fff;font:600 12.5px/1 Inter,system-ui,sans-serif;padding:8px 11px;border-radius:9px;box-shadow:0 10px 26px -8px rgba(0,0,0,.5);white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .12s}"
   +"#tfmtip.on{opacity:1}"
   +"@media screen and (min-width:"+bp+"px){"
   +"html.tfmanim .sidebar{transition:width .2s ease;overflow-x:hidden}"
   +"html.tfmanim .sidebar .nav > a,html.tfmanim .sidebar .side-user,html.tfmanim .tfmr{white-space:nowrap;overflow:hidden}"
   +"html.tfmanim .sidebar ~ .main{transition:margin-left .2s ease}"
   +M+"{width:72px;overflow-x:hidden}"
   +M+" ~ .main{margin-left:72px}"
   +(barre?"html.tfmanim "+barre+"{transition:left .2s ease}html.tfmini "+barre+"{left:72px}":"")
   +M+" .brand{padding:16px 0 12px;justify-content:center}"
   +M+" .brand .blogo{display:none}"
   +M+" .brand .bmini{display:block;width:40px;height:40px;border-radius:50%}"
   +M+" .nav{padding-left:0;padding-right:0;align-items:center}"
   +M+" .nav > a{width:44px;height:42px;padding:0;gap:0;justify-content:center;font-size:0;flex:none}"
   +M+" .nav > a > span:not(.i){display:none}"
   +M+" .nav > a > svg{width:19px;height:19px;margin:0}"
   +M+" .nav > a > .i{font-size:1.05rem;margin:0}"
   +M+" .lprow{padding:4px 0;gap:4px;justify-content:center}"
   +M+" .lprow > svg,"+M+" .lprow > .i,"+M+" .lprow .lpl{display:none}"
   +M+" .lprow a{min-width:34px;height:26px;padding:0 5px;font-size:.66rem}"
   +M+" .side-user{justify-content:center;padding:12px 0}"
   +M+" .side-user > div:not(.umenu),"+M+" .side-user .uchev{display:none}"
   +M+" .side-user .umenu{position:fixed;left:80px;right:auto;bottom:10px;width:232px}"
   +M+" .tfmr{justify-content:center;padding:12px 0}"
   +M+" .tfmr span{display:none}"
   +M+" .tfmr svg{transform:rotate(180deg)}"
   +"}";
  var st=document.createElement("style"); st.id="tfmr-css"; st.textContent=css; (document.head||H).appendChild(st);
  function etat(){ H.classList.toggle("tfmini", lit(KA)&&lit(KM)); }
  etat();

  /* le nom de l'onglet, affiché à droite de l'icône quand le menu est replié */
  function libelle(a){
    if(a.id==="tfmr") return "Agrandir le menu";
    if(a.classList.contains("side-user")) return a.classList.contains("open")?"":"Mon compte";
    var t=""; Array.prototype.forEach.call(a.childNodes, function(n){ if(n.nodeType===3) t+=n.nodeValue; });
    t=t.replace(/\s+/g," ").trim();
    if(a.parentNode&&a.parentNode.classList.contains("lprow")) t=a.getAttribute("title")||a.getAttribute("data-tft")||t;
    return t||a.getAttribute("title")||a.getAttribute("data-tft")||"";
  }
  function cache(){
    if(cur&&cur.hasAttribute("data-tft")){ cur.setAttribute("title", cur.getAttribute("data-tft")); cur.removeAttribute("data-tft"); }
    cur=null; if(tip) tip.classList.remove("on");
  }
  function montre(a){
    if(!H.classList.contains("tfmini")||H.classList.contains("tfmanim")||!document.body) return;
    var tx=libelle(a); if(!tx) return;
    /* le titre du navigateur ferait une 2e bulle par-dessus : on le range le temps du survol */
    if(a.hasAttribute("title")){ a.setAttribute("data-tft", a.getAttribute("title")); a.removeAttribute("title"); }
    if(!tip){ tip=document.createElement("div"); tip.id="tfmtip"; tip.setAttribute("aria-hidden","true"); document.body.appendChild(tip); }
    var r=a.getBoundingClientRect(); tip.textContent=tx; tip.style.top=Math.round(r.top+r.height/2)+"px"; tip.classList.add("on"); cur=a;
  }
  document.addEventListener("mouseover", function(e){
    var a=e.target&&e.target.closest?e.target.closest(".sidebar .nav > a,.sidebar .lprow a,.sidebar .side-user,#tfmr"):null;
    if(a===cur) return; cache(); if(a) montre(a);
  });
  document.addEventListener("click", cache, true);
  document.addEventListener("scroll", cache, true);

  function bouton(){
    var sb=document.querySelector("aside.sidebar"); if(!sb) return;
    var b=document.getElementById("tfmr");
    if(!lit(KA)){ if(b) b.parentNode.removeChild(b); return; }
    if(!b){
      b=document.createElement("button"); b.type="button"; b.id="tfmr"; b.className="tfmr";
      b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg><span>Réduire</span>';
      b.onclick=function(e){ e.stopPropagation(); ecrit(KM, !lit(KM)); poser(true); };
      var u=sb.querySelector(".side-user"); if(u&&u.parentNode===sb) sb.insertBefore(b,u); else sb.appendChild(b);
    }
    var m=lit(KM); b.setAttribute("aria-label", m?"Agrandir le menu":"Réduire le menu"); b.setAttribute("aria-expanded", m?"false":"true");
  }
  /* anim = true quand on vient de cliquer : le menu glisse, puis on prévient la page que sa largeur a changé
     (agenda, cartes). Au chargement d'une page, pas d'animation. */
  function poser(anim){
    cache();
    if(anim===true){
      H.classList.add("tfmanim"); clearTimeout(tm);
      tm=setTimeout(function(){ H.classList.remove("tfmanim"); try{ window.dispatchEvent(new Event("resize")); }catch(e){} }, 260);
    }
    etat(); bouton();
  }
  window.tfMenuReduit=poser;
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", function(){ poser(); }); else poser();
  /* un autre onglet du navigateur a changé le réglage : on suit */
  window.addEventListener("storage", function(e){ if(e.key===KA||e.key===KM||e.key===null) poser(); });
})();
