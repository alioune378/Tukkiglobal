"use strict";
// My African Network V2 — private prototype for founder review (Milestone A).
// Real data: approved guides, official resources, Play selections, reference countries.
// There are no real business, organization, event or opportunity listings yet: those areas show
// honest empty states. Illustrative examples (clearly flagged, generic names, never real
// businesses) can be switched on in the preview ribbon to show layouts; they are never published.
// Submissions, saves and preferences stay in this browser only (no backend in this preview).

const AFRICA = {{AFRICA_JSON}};
const PRIORITY = {{PRIORITY_JSON}};
const OTHER = {{OTHER_JSON}};
const PHOTOS = {{PHOTOS_JSON}};
const ARTICLES = {{ARTICLES_JSON}};
const RESOURCES = {{RESOURCES_JSON}};
const ALL = AFRICA.concat(PRIORITY, OTHER);
// "live" on adunyaa.netlify.app: no illustrative examples, no review tools, submissions not yet open.
const LIVE = "{{MODE}}" === "live";

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const L10N = {{L10N_JSON}};   // every interface language: own name, regional format, direction (prototype/src/i18n)
let savedLang = (() => { try { const v = (localStorage.getItem("adunyaa.lang") || "").replace(/"/g, ""); return L10N[v] ? v : ""; } catch (e) { return ""; } })();
// The choice kept on this device, or the first browser language we have. Never the visitor's location.
let lang = savedLang || (navigator.languages && navigator.languages.length ? [...navigator.languages] : [navigator.language || "en"]).map(l => String(l).slice(0, 2).toLowerCase()).find(l => L10N[l]) || "en";
let me = store.get("adunyaa.v2.me", {origin: "", dest: "", city: "", situation: "", interests: []});
let place = store.get("adunyaa.v2.place", {country: me.dest || "", city: me.city || ""});
let pref = {...place};   // the visitor's own city; "place" can point elsewhere while browsing
let saved = store.get("adunyaa.v2.saved", []);
let subs = store.get("adunyaa.v2.submissions", []);
let illusOn = !LIVE && store.get("adunyaa.v2.illus", true);
const TODAY = new Date().toISOString().slice(0, 10);

const T = {
en: {
  pvText:"Private prototype for founder review — not the live site.", pvJourneys:"The 4 journeys", illusOn:"Illustrative examples: shown", illusOff:"Illustrative examples: hidden",
  navHome:"Home", navExplore:"Explore", navOpp:"Opportunities", navCommunity:"Community", navMe:"My space", searchAria:"Search",
  everywhere:"Everywhere", choosePlace:"Your city",
  tagline:"Connect. Work. Belong.", heroIn:"Everything you need to live, connect and succeed in {place}.", brandLine:"For Africans living abroad", metaDesc:"Jobs, African-owned businesses, services, community and opportunities for Africans living abroad.", heroAny:"Jobs, businesses, services, community and opportunities for Africans living abroad.",
  searchPh:"Search guides, businesses, organizations, opportunities…", searchHint:"Try “braids Laval”, “bank account”, “scholarship”, “mosque Montréal”.",
  lookingFor:"What are you looking for today?",
  n_newhere:"New here", n_immigration:"Immigration", n_housing:"Housing", n_money:"Money & banking", n_study:"Study", n_work:"Find work",
  n_business:"Start a business", n_services:"Find a business", n_community:"Community & faith", n_events:"Events", n_play:"Culture & Play", n_africa:"Back home in Africa",
  forYou:"For you", forYouSub:"{situation} · {route}", makeYours:"Make My African Network yours", makeYoursP:"Tell us where you are from, where you live and what you are working on. Your page will show what matters to you. No account needed; it stays on this device.", personalize:"Personalize",
  startHere:"Start here in {place}", startHereAny:"Start here", seeAll:"See all",
  nearYou:"Local directory", nearYouIn:"Local directory · {place}",
  dirEmpty:"No listing here yet.", dirEmptyP:"Screened means we checked it with the owner. Public listing means we added it from public information. Basic listings are free and will never be ranked by payment.", listBiz:"List your business — free", addOrg:"Add your organization",
  oppT:"Opportunities", oppEmpty:"No opportunity has been posted here yet.", oppEmptyP:"Jobs, contracts, scholarships, mentorship, commercial spaces and community requests appear here after moderation. Each listing has a place, a category and an expiry date.", postOpp:"Post an opportunity", postReq:"Ask the community",
  commT:"Community & events", commEmpty:"No organization or event is listed here yet.", commEmptyP:"Student and professional associations, cultural associations, places of worship and charities can create a free profile and announce their events.", addEvent:"Announce an event",
  storiesT:"Stories & Play", resT:"Official resources", resIn:"Official resources · {place}",
  illusFlag:"Illustrative example — not a real listing", illusNote:"Shown to preview the layout. Generic name; never published.", screenedN:"{n} screened", exN:"{n} illustrative",
  guide:"Guide", listing:"Business", org:"Organization", opp:"Opportunity", event:"Event", play:"Play", res:"Official resource", story:"Story",
  minRead:"{n} min read", expires:"Expires {date}", on:"{date}", save:"Save", saved:"Saved", share:"Share", copied:"Link copied",
  inquiry:"Send an inquiry", report:"Report", website:"Website",
  services:"Services", area:"Area served", languages:"Languages", hours:"Opening hours", quals:"Licences and qualifications", screening:"Screening", notScreened:"Example only — not screened", contactVia:"Contact goes through My African Network; personal contact details are never shown by default.",
  inqT:"Send an inquiry", inqP:"Your message goes to the business. Your email is shared only with them.", inqName:"Your name", inqEmail:"Your email (private)", inqMsg:"Message", send:"Send", cancel:"Cancel", close:"Close",
  previewSent:"Preview only: nothing was sent. In the live version this reaches the business and is counted as an inquiry in its dashboard.",
  repT:"Report this listing", repP:"Tell moderators what is wrong. Reports are reviewed before any action.", repWhy:"Reason", rep1:"Information is wrong or outdated", rep2:"Scam or suspicious", rep3:"Discriminatory content", rep4:"Other",
  exploreT:"Explore", exploreP:"Choose a country and, if you like, a city. Everything on My African Network follows your choice.", country:"Country", city:"City (optional)", apply:"Apply", clear:"Show everywhere",
  packT:"Starter pack", packNone:"Not researched yet", cov:"{k} of 12 starter-pack topics covered",
  pack_settling:"Moving and settling in", pack_banking:"Bank accounts and money", pack_housing:"Finding accommodation", pack_transport:"Public transport", pack_driving:"Driving and vehicles", pack_health:"Healthcare", pack_education:"Education and schools", pack_work:"Finding work", pack_business:"Starting a business", pack_community:"Community resources", pack_government:"Government services", pack_culture:"Culture and local life",
  cat_grocery:"African groceries", cat_restaurant:"Restaurants", cat_beauty:"Beauty & hair", cat_fashion:"Fashion & tailoring", cat_pro:"Professional services", cat_construction:"Construction & renovation", cat_realestate:"Real estate", cat_travel:"Shipping & travel", cat_health:"Health services", cat_training:"Education & training", cat_tech:"Tech & media", cat_other:"Other",
  org_student:"Student associations", org_professional:"Professional networks", org_cultural:"Cultural associations", org_worship:"Places of worship", org_charity:"Charities", org_support:"Support groups", org_education:"Educational institutions",
  opp_employment:"Jobs", opp_contract:"Contracts", opp_space:"Commercial space", opp_partnership:"Partnerships", opp_scholarship:"Scholarships", opp_mentorship:"Mentorship", opp_supplier:"Suppliers", opp_training:"Training", opp_request:"Community requests",
  ev_cultural:"Cultural", ev_networking:"Networking", ev_religious:"Faith", ev_education:"Education", ev_family:"Family",
  regulated:"Stronger review for screened businesses: licence or registration checked. For unconfirmed listings, ask to see it yourself.",
  situations:"I am…", s_newcomer:"Newcomer", s_student:"Student", s_entrepreneur:"Entrepreneur", s_jobseeker:"Job seeker", s_professional:"Established professional", s_returning:"Returning to Africa", s_established:"Settled diaspora member",
  meT:"My space", meP:"Optional. Your choices stay on this device and only change what My African Network shows first; everything remains open to everyone.", origin:"I am originally from", dest:"I live in or plan to move to", interests:"Interests (optional)",
  savePrefs:"Save my choices", prefsSaved:"Saved. Your home page now shows what matters to you.", resetPrefs:"Forget my choices",
  savedT:"Saved", savedNone:"Nothing saved yet. Use “Save” on any guide or listing.", subsT:"My submissions", subsNone:"You have not submitted anything yet.",
  pending:"Pending screening", previewOnly:"Preview: kept on this device, not sent",
  addT:"Add to My African Network", addP:"Free. Every submission is screened before it appears. Paying never buys a verification badge or a better ranking.",
  k_business:"Business profile", k_organization:"Organization profile", k_event:"Event", k_opportunity:"Opportunity", k_request:"Community request",
  kp_business:"Shops, salons, restaurants, contractors, professionals — in Africa or abroad.", kp_organization:"Associations, places of worship, charities, student and professional groups.", kp_event:"Cultural, faith, networking, education or family events.", kp_opportunity:"Jobs, contracts, scholarships, mentorship, commercial space, partnerships.", kp_request:"Tell the community what you need: a space, a contractor, a mentor, an association.",
  f_name:"Name", f_category:"Category", f_type:"Type", f_desc:"Description", f_country:"Country", f_city:"City", f_area:"Area served", f_services:"Products and services (comma-separated)", f_langs:"Languages spoken", f_site:"Website", f_phone:"Public phone", f_email:"Public email", f_hours:"Opening hours (only if confirmed)", f_quals:"Licence or registration number", f_contact:"Your contact email (private, for screening only)",
  f_owner:"I own this business or I am authorized to represent it.", f_accurate:"The information is accurate and I may publish it.", f_photos:"Logo and photos", f_photosNote:"Uploads arrive with accounts (Milestone B). Only photos you own or are allowed to use.",
  f_title:"Title", f_org:"Organizer", f_date:"Date", f_time:"Start time", f_venue:"Venue or online link", f_link:"Link for details or registration", f_price:"Price (e.g. free, 10 $)",
  f_activities:"Main activities", f_links:"Public links (website, social pages)", f_expiry:"Expiry date", f_apply:"How to apply or respond", f_comp:"Pay or terms (optional)", f_elig:"Who can apply",
  f_nondisc:"This listing does not restrict applicants by origin, religion, gender, disability, family status or any other protected ground.", f_need:"What do you need?",
  r_quals:"This category is regulated. We check the licence or registration with the official register before publishing.", r_nofund:"My African Network does not host fundraising or donation campaigns.",
  r_blocked:"Not accepted in this phase: listings that promise visas or immigration outcomes, loans, investment returns or money transfers. For immigration help, see official resources or licensed professionals.", r_housing:"Housing rentals open after a compliance review. Commercial spaces open later too.",
  required:"Required", submit:"Submit for screening", submitted:"Received. It is now pending screening.", submittedP:"Preview only: kept on this device, not sent. In the live version it goes to the moderation queue and nothing is public until a moderator approves it.", viewSubs:"See my submissions",
  searchT:"Search", resultsFor:"Results for “{q}”", noResults:"Nothing found for “{q}”.", intentBiz:"Looking for {cat}{where}? Browse the local directory", inWhere:" in {place}",
  labels:"Screened: checked with the owner. Public listing: added from public information, not confirmed by the owner. Paid placement is always labelled; there is none today.",
  sourcesT:"Sources", heldSrc:"link paused: the site shows signs of tampering", changeNote:"Rules, dates and fees can change. Sources were researched on {date}; check the official sources below before you act.",
  approvedOn:"Approved by {name} on {date}", awaiting:"Awaiting editorial approval", fmt_guide:"Practical guide researched by My African Network from official sources", fmt_business:"Business guide researched by My African Network from official sources", fmt_resource:"Resource guide researched by My African Network", fmt_explainer:"Explainer based on institutional sources", fmt_curated:"Curated summary of reporting by another publication", fmt_interview:"My African Network interview", fmt_play:"My African Network Play selection: watch on the provider’s site",
  watch:"Watch on the official site", back:"Back", loading:"Loading…", loadErr:"This article could not be loaded.",
  playT:"My African Network Play", playP:"African cinema, documentaries, interviews and culture. We link to the official providers; nothing is copied or embedded.",
  jT:"The four journeys", jP:"Each journey starts from a real situation and uses real approved My African Network content. Directory and opportunity results are empty or illustrative until real listings are screened.",
  j1:"A newcomer from Senegal arriving in Montréal", j2:"A student from Cameroon starting in Paris", j3:"A consumer looking for a braiding salon in Laval", j4:"A business owner and an association adding themselves",
  jStart:"Start this journey",
  screenedMark:"Screened", rawMark:"Unconfirmed", rawOn:"Added by My African Network from public information on {date}. Nobody has confirmed these details yet: call before you go. Free listing; My African Network does not rank by payment.", rawN:"{n} unconfirmed", rawReg:"We have not checked a licence or registration for this business. Ask to see it before you pay.", moreN:"Show more ({n})", cityAll:"All cities", cityPick:"City", publicMark:"Public listing", publicOn:"Added by My African Network from public information, checked on {date}. The owner has not joined or confirmed this listing. Free listing; My African Network does not rank by payment.", publicOwner:"Is this your business? Correct, claim or remove this listing, free.", publicN:"{n} public listings", onMap:"Find on map", screenedOn:"Screened by My African Network on {date}. Free listing; My African Network does not rank by payment.", greet:"Hi, I found you on My African Network.", c_whatsapp:"WhatsApp", c_phone:"Call", c_email:"Email", c_website:"Website", c_instagram:"Instagram", c_facebook:"Facebook", address:"Address", contactT:"Contact",
  claimBtn:"Claim this business", claimP:"This page was made from public information. If this is your business, claim it to confirm the details, add your services and send your logo. It is free.", k_claim:"Claim your business", kp_claim:"Free. We confirm that you control the business before anything changes.", claimHow:"We check through the phone or email the business already shows publicly. We never ask for a password, a bank card or a payment.", f_claimBiz:"Business", f_proof:"How can we confirm it is you?", pf_phone:"Call or message the business phone", pf_email:"Write to the business email", pf_site:"I can post a short code on the business website or social page", pf_other:"Another way (explain below)", f_changes:"What should we correct or add?", f_changesHelp:"Services, opening hours, address, new phone, description…", f_logoOk:"I have a logo or photos I own and want to send them. We will ask for them by email.", claimSend:"Send my claim", claimReceived:"Claim received.", claimReceivedP:"We will confirm that you control the business, then update the page. Until then, the page stays as it is.", claimUnknown:"Choose your business in the directory first, then press “Claim this business”.", reportWrong:"Report incorrect information",
  jobs:"Jobs", job:"Job", postJob:"Post a job", k_job:"Job posting", kp_job:"Employers: post a real, paid job for free. A person reviews it before it appears.", jobNote:"Jobs pilot: New York, Houston, Montréal, Laval, Paris and London. Free for employers and job seekers.", jobsEmpty:"No job has been posted here yet.", jobsEmptyP:"Jobs from screened employers appear here, with the pay, the languages needed and an end date. Job seekers contact the employer directly; My African Network never charges candidates.", f_jobTitle:"Job title", f_employer:"Business name", f_jobtype:"Type of job", jt_fulltime:"Full-time", jt_parttime:"Part-time", jt_temporary:"Temporary", jt_contract:"Contract", f_pay:"Pay", f_payHelp:"Required: a real amount or range and the period, e.g. $18–20/hour.", f_schedule:"Schedule", f_langsReq:"Languages needed for the job", f_langsReqHelp:"Only languages the work truly requires, e.g. to serve customers.", f_langsPlus:"Languages that are a plus", f_jobDesc:"Tasks and requirements", f_applyT:"How candidates apply (public)", f_applyP:"At least one: WhatsApp, phone, email or an application link.", f_applyLink:"Application link", f_jobExpiry:"Posting ends on", f_jobExpiryHelp:"60 days maximum.", f_bizreg:"Business registration number", f_bizregHelp:"EIN, NEQ, SIRET, Companies House number… Used only for screening.", f_frHint:"Jobs in France: write the posting in French.", j_lawful:"This is a real, paid job that follows local minimum wage and labour law.", j_nofee:"Candidates will never be asked to pay anything to apply, train or start.", j_nondisc:"I choose candidates on skills and job needs only, never on origin, nationality, religion, sex, age, disability, family situation or any other protected ground. A language is listed only if the work requires it.", jobConsent:"I confirm that I am the employer or authorized to post for this business. I allow My African Network to publish, free of charge, the information above that is not marked private, until the end date. Private information is used only for screening, kept privately and never published or sold. I can ask for correction or removal at any time.", needApply:"Add at least one way to apply: WhatsApp, phone, email or application link.", jobBlocked:"Please rewrite: a posting cannot restrict candidates by origin, nationality, religion, sex or age, and candidates can never be charged to apply.", employerL:"Employer", payL:"Pay", scheduleL:"Schedule", langsReqL:"Languages needed", langsPlusL:"A plus", endsOn:"Open until {date}", applyT:"Apply", c_link:"Apply online", greetJob:"Hello, I saw your job posting on My African Network: {title}.", neverPay:"My African Network never charges candidates. A real employer will not ask you to pay to apply, train or start. If someone does, report it.", reportJob:"Report this job", jobScreened:"Employer screened by My African Network on {date}. Free posting; My African Network does not rank by payment.",
  privTag:"private", pilotNote:"Founding partners: Montréal and Laval for now. Free. Every profile is reviewed by a person before it appears.", later:"opens later", k_correction:"Correction or removal request", kp_correction:"Ask us to correct or remove a profile or event, or report a problem. We answer by email.",
  f_whatsapp:"WhatsApp number", f_intl:"International format, e.g. +1 514 555 1234.", f_address:"Street address (optional)", f_addressPublic:"Show this address on the public profile", f_photosLater:"Logo and photos: after approval we will ask you for images you own or may use.",
  privT:"Private — for screening only", privP:"Never shown on My African Network and never sold.", f_ownerName:"Your name", f_ownerRole:"Your role (owner, president, manager…)", f_ownerPhone:"Your phone", f_neq:"Québec enterprise number (NEQ), if registered", f_neqHelp:"Used only to check the business exists.", f_registration:"Registration number, if registered", f_registrationHelp:"Used only to check the organization exists.", f_heard:"How did you hear about My African Network?",
  consentT:"Consent", consentText:"I confirm that I own this business or organization, or am authorized to represent it. I allow My African Network to publish, free of charge, the information above that is not marked private, and later the photos I own or may use. Private information is used only for screening and is never published or sold. I will report changes, and I can ask for the profile to be corrected or removed at any time through My African Network’s correction form; it will be removed within 7 days. My African Network may refuse or remove a profile that breaks its rules. The profile is free and no payment improves its ranking.",
  f_consent:"I agree", needContact:"Add at least one public contact: WhatsApp, phone, email, website or social page.", submittedLive:"Thank you. A person at My African Network will review it, usually within a few days, and contact you by email. Nothing is public until it is approved.", sendErr:"It could not be sent. Check your connection and try again.",
  f_profile:"Profile or event (name or link)", f_requestType:"Request", rq_correction:"Correct information", rq_removal:"Remove the profile or event", rq_report:"Report a problem", f_details:"Details", f_replyEmail:"Your email, for our answer (private)", corrReceived:"Request received.", corrReceivedP:"We will answer by email. Removals are done within 7 days.",
  liveTag:"BETA", liveText:"My African Network is opening city by city. The directory and opportunities fill up as listings are added.",
  closedT:"Submissions open soon", closedP:"This section is not open yet. Today you can post a job, list your business or announce an event.", oppSoon:"Not open yet", oppSoonP:"Contracts, spaces, partnerships, scholarships and mentorship will open after jobs. Jobs are open now.",
  footLive:"My African Network — Connect. Work. Belong. Guides researched from official sources; every listing says whether it is screened or public; sponsored content is always labelled.",
  foot:"My African Network — Connect. Work. Belong. V2 private preview built from the live platform's approved content."
},
fr: {
  pvText:"Prototype privé pour validation par le fondateur — pas le site en ligne.", pvJourneys:"Les 4 parcours", illusOn:"Exemples illustratifs : affichés", illusOff:"Exemples illustratifs : masqués",
  navHome:"Accueil", navExplore:"Explorer", navOpp:"Opportunités", navCommunity:"Communauté", navMe:"Mon espace", searchAria:"Rechercher",
  everywhere:"Partout", choosePlace:"Votre ville",
  tagline:"Créer des liens. Travailler. Trouver sa place.", heroIn:"Tout ce qu’il faut pour vivre, créer des liens et réussir à : {place}.", brandLine:"Pour les Africains de l’étranger", metaDesc:"Emplois, entreprises africaines, services, communauté et opportunités pour les Africains qui vivent à l’étranger.", heroAny:"Emplois, entreprises, services, communauté et opportunités pour les Africains qui vivent à l’étranger.",
  searchPh:"Chercher guides, entreprises, associations, opportunités…", searchHint:"Essayez « tresses Laval », « compte bancaire », « bourse », « mosquée Montréal ».",
  lookingFor:"Que cherchez-vous aujourd’hui ?",
  n_newhere:"Nouvel arrivant", n_immigration:"Immigration", n_housing:"Logement", n_money:"Argent et banque", n_study:"Études", n_work:"Trouver un emploi",
  n_business:"Créer une entreprise", n_services:"Trouver une entreprise", n_community:"Communauté et foi", n_events:"Événements", n_play:"Culture et Play", n_africa:"Retour en Afrique",
  forYou:"Pour vous", forYouSub:"{situation} · {route}", makeYours:"Faites de My African Network le vôtre", makeYoursP:"Dites-nous d’où vous venez, où vous vivez et ce que vous préparez. Votre page mettra en avant ce qui compte pour vous. Sans compte ; tout reste sur cet appareil.", personalize:"Personnaliser",
  startHere:"Commencer ici : {place}", startHereAny:"Pour commencer", seeAll:"Tout voir",
  nearYou:"Annuaire local", nearYouIn:"Annuaire local · {place}",
  dirEmpty:"Aucune fiche ici pour l’instant.", dirEmptyP:"« Vérifiée » : contrôlée avec le propriétaire. « Fiche publique » : ajoutée à partir d’informations publiques. La fiche de base est gratuite et le classement ne s’achète jamais.", listBiz:"Inscrire votre entreprise — gratuit", addOrg:"Ajouter votre organisation",
  oppT:"Opportunités", oppEmpty:"Aucune opportunité publiée ici pour l’instant.", oppEmptyP:"Emplois, contrats, bourses, mentorat, locaux commerciaux et demandes de la communauté apparaissent ici après modération. Chaque annonce a un lieu, une catégorie et une date d’expiration.", postOpp:"Publier une opportunité", postReq:"Demander à la communauté",
  commT:"Communauté et événements", commEmpty:"Aucune organisation ni aucun événement ici pour l’instant.", commEmptyP:"Associations étudiantes et professionnelles, associations culturelles, lieux de culte et organismes caritatifs peuvent créer une fiche gratuite et annoncer leurs événements.", addEvent:"Annoncer un événement",
  storiesT:"Récits et Play", resT:"Ressources officielles", resIn:"Ressources officielles · {place}",
  illusFlag:"Exemple illustratif — pas une vraie fiche", illusNote:"Affiché pour montrer la mise en page. Nom générique ; jamais publié.", screenedN:"{n} vérifiée(s)", exN:"{n} illustratif(s)",
  guide:"Guide", listing:"Entreprise", org:"Organisation", opp:"Opportunité", event:"Événement", play:"Play", res:"Ressource officielle", story:"Récit",
  minRead:"{n} min de lecture", expires:"Expire le {date}", on:"{date}", save:"Enregistrer", saved:"Enregistré", share:"Partager", copied:"Lien copié",
  inquiry:"Envoyer une demande", report:"Signaler", website:"Site web",
  services:"Services", area:"Zone desservie", languages:"Langues", hours:"Horaires", quals:"Permis et qualifications", screening:"Vérification", notScreened:"Exemple seulement — non vérifié", contactVia:"Le contact passe par My African Network ; les coordonnées personnelles ne sont jamais affichées par défaut.",
  inqT:"Envoyer une demande", inqP:"Votre message est transmis à l’entreprise. Votre courriel n’est communiqué qu’à elle.", inqName:"Votre nom", inqEmail:"Votre courriel (privé)", inqMsg:"Message", send:"Envoyer", cancel:"Annuler", close:"Fermer",
  previewSent:"Aperçu seulement : rien n’a été envoyé. Dans la version en ligne, la demande parvient à l’entreprise et est comptée dans son tableau de bord.",
  repT:"Signaler cette fiche", repP:"Expliquez le problème aux modérateurs. Chaque signalement est examiné avant toute mesure.", repWhy:"Motif", rep1:"Information fausse ou périmée", rep2:"Arnaque ou suspect", rep3:"Contenu discriminatoire", rep4:"Autre",
  exploreT:"Explorer", exploreP:"Choisissez un pays et, si vous le souhaitez, une ville. Tout My African Network suit votre choix.", country:"Pays", city:"Ville (facultatif)", apply:"Appliquer", clear:"Afficher partout",
  packT:"Les essentiels", packNone:"Pas encore documenté", cov:"{k} thèmes essentiels sur 12 couverts",
  pack_settling:"S’installer", pack_banking:"Compte bancaire et argent", pack_housing:"Se loger", pack_transport:"Transports en commun", pack_driving:"Conduire et véhicules", pack_health:"Santé", pack_education:"Éducation et écoles", pack_work:"Trouver un emploi", pack_business:"Créer une entreprise", pack_community:"Ressources communautaires", pack_government:"Services publics", pack_culture:"Culture et vie locale",
  cat_grocery:"Épiceries africaines", cat_restaurant:"Restaurants", cat_beauty:"Beauté et coiffure", cat_fashion:"Mode et couture", cat_pro:"Services professionnels", cat_construction:"Construction et rénovation", cat_realestate:"Immobilier", cat_travel:"Expédition et voyages", cat_health:"Services de santé", cat_training:"Éducation et formation", cat_tech:"Tech et médias", cat_other:"Autres",
  org_student:"Associations étudiantes", org_professional:"Réseaux professionnels", org_cultural:"Associations culturelles", org_worship:"Lieux de culte", org_charity:"Organismes caritatifs", org_support:"Groupes d’entraide", org_education:"Établissements d’enseignement",
  opp_employment:"Emplois", opp_contract:"Contrats", opp_space:"Locaux commerciaux", opp_partnership:"Partenariats", opp_scholarship:"Bourses", opp_mentorship:"Mentorat", opp_supplier:"Fournisseurs", opp_training:"Formations", opp_request:"Demandes de la communauté",
  ev_cultural:"Culture", ev_networking:"Réseautage", ev_religious:"Foi", ev_education:"Éducation", ev_family:"Famille",
  regulated:"Vérification renforcée pour les entreprises vérifiées : permis ou inscription contrôlé. Pour les fiches à confirmer, demandez à les voir vous-même.",
  situations:"Je suis…", s_newcomer:"Nouvel arrivant", s_student:"Étudiant(e)", s_entrepreneur:"Entrepreneur(e)", s_jobseeker:"En recherche d’emploi", s_professional:"Professionnel(le) établi(e)", s_returning:"De retour en Afrique", s_established:"Membre installé de la diaspora",
  meT:"Mon espace", meP:"Facultatif. Vos choix restent sur cet appareil et changent seulement ce que My African Network montre en premier ; tout reste ouvert à tous.", origin:"Je suis originaire de", dest:"Je vis ou je compte m’installer à", interests:"Centres d’intérêt (facultatif)",
  savePrefs:"Enregistrer mes choix", prefsSaved:"Enregistré. Votre accueil montre maintenant ce qui compte pour vous.", resetPrefs:"Oublier mes choix",
  savedT:"Enregistrés", savedNone:"Rien d’enregistré pour l’instant. Utilisez « Enregistrer » sur un guide ou une fiche.", subsT:"Mes soumissions", subsNone:"Vous n’avez encore rien soumis.",
  pending:"En attente de vérification", previewOnly:"Aperçu : conservé sur cet appareil, non envoyé",
  addT:"Ajouter à My African Network", addP:"Gratuit. Chaque soumission est vérifiée avant d’apparaître. Payer n’achète jamais un badge de vérification ni un meilleur classement.",
  k_business:"Fiche entreprise", k_organization:"Fiche organisation", k_event:"Événement", k_opportunity:"Opportunité", k_request:"Demande à la communauté",
  kp_business:"Commerces, salons, restaurants, entrepreneurs, professionnels — en Afrique ou à l’étranger.", kp_organization:"Associations, lieux de culte, organismes caritatifs, groupes étudiants et professionnels.", kp_event:"Événements culturels, religieux, de réseautage, éducatifs ou familiaux.", kp_opportunity:"Emplois, contrats, bourses, mentorat, locaux commerciaux, partenariats.", kp_request:"Dites à la communauté ce dont vous avez besoin : un local, un entrepreneur, un mentor, une association.",
  f_name:"Nom", f_category:"Catégorie", f_type:"Type", f_desc:"Description", f_country:"Pays", f_city:"Ville", f_area:"Zone desservie", f_services:"Produits et services (séparés par des virgules)", f_langs:"Langues parlées", f_site:"Site web", f_phone:"Téléphone public", f_email:"Courriel public", f_hours:"Horaires (seulement s’ils sont confirmés)", f_quals:"Numéro de permis ou d’inscription", f_contact:"Votre courriel de contact (privé, pour la vérification)",
  f_owner:"Je suis propriétaire de cette entreprise ou autorisé(e) à la représenter.", f_accurate:"Les informations sont exactes et je peux les publier.", f_photos:"Logo et photos", f_photosNote:"Le téléversement arrive avec les comptes (étape B). Uniquement des photos qui vous appartiennent ou que vous pouvez utiliser.",
  f_title:"Titre", f_org:"Organisateur", f_date:"Date", f_time:"Heure de début", f_venue:"Lieu ou lien en ligne", f_link:"Lien pour les détails ou l’inscription", f_price:"Prix (ex. gratuit, 10 $)",
  f_activities:"Activités principales", f_links:"Liens publics (site, pages sociales)", f_expiry:"Date d’expiration", f_apply:"Comment postuler ou répondre", f_comp:"Rémunération ou conditions (facultatif)", f_elig:"Qui peut postuler",
  f_nondisc:"Cette annonce ne restreint pas les candidatures selon l’origine, la religion, le genre, le handicap, la situation familiale ni aucun autre motif protégé.", f_need:"De quoi avez-vous besoin ?",
  r_quals:"Catégorie réglementée. Nous vérifions le permis ou l’inscription auprès du registre officiel avant publication.", r_nofund:"My African Network n’héberge pas de collectes de fonds ni de campagnes de dons.",
  r_blocked:"Non accepté à ce stade : les annonces promettant des visas ou un résultat d’immigration, des prêts, des rendements d’investissement ou des transferts d’argent. Pour l’immigration, consultez les ressources officielles ou des professionnels agréés.", r_housing:"Les locations résidentielles ouvriront après un examen de conformité. Les locaux commerciaux ouvriront aussi plus tard.",
  required:"Obligatoire", submit:"Soumettre pour vérification", submitted:"Reçu. En attente de vérification.", submittedP:"Aperçu seulement : conservé sur cet appareil, non envoyé. Dans la version en ligne, la soumission part en file de modération et rien n’est public avant l’approbation d’un modérateur.", viewSubs:"Voir mes soumissions",
  searchT:"Recherche", resultsFor:"Résultats pour « {q} »", noResults:"Aucun résultat pour « {q} ».", intentBiz:"Vous cherchez : {cat}{where} ? Parcourez l’annuaire local", inWhere:" à {place}",
  labels:"Vérifiée : contrôlée avec le propriétaire. Fiche publique : ajoutée à partir d’informations publiques, non confirmée par le propriétaire. Tout placement payé est signalé ; il n’y en a aucun aujourd’hui.",
  heldSrc:"lien suspendu : le site montre des signes de piratage", sourcesT:"Sources", changeNote:"Les règles, dates et frais peuvent changer. Sources consultées le {date} ; vérifiez les sources officielles ci-dessous avant d’agir.",
  approvedOn:"Approuvé par {name} le {date}", awaiting:"En attente de validation éditoriale", fmt_guide:"Guide pratique documenté par My African Network à partir de sources officielles", fmt_business:"Guide entreprise documenté par My African Network à partir de sources officielles", fmt_resource:"Guide de ressources documenté par My African Network", fmt_explainer:"Article explicatif fondé sur des sources institutionnelles", fmt_curated:"Résumé d’un reportage publié par un autre média", fmt_interview:"Entretien My African Network", fmt_play:"Sélection My African Network Play : à regarder sur le site du diffuseur",
  watch:"Regarder sur le site officiel", back:"Retour", loading:"Chargement…", loadErr:"Impossible de charger cet article.",
  playT:"My African Network Play", playP:"Cinéma africain, documentaires, entretiens et culture. Nous renvoyons vers les diffuseurs officiels ; rien n’est copié ni intégré.",
  jT:"Les quatre parcours", jP:"Chaque parcours part d’une situation réelle et utilise du contenu My African Network réel et approuvé. Les résultats d’annuaire et d’opportunités sont vides ou illustratifs tant qu’aucune vraie fiche n’est vérifiée.",
  j1:"Un nouvel arrivant du Sénégal qui s’installe à Montréal", j2:"Une étudiante camerounaise qui commence à Paris", j3:"Une personne qui cherche un salon de tresses à Laval", j4:"Une entrepreneure et une association qui s’inscrivent",
  jStart:"Commencer ce parcours",
  screenedMark:"Vérifiée", rawMark:"À confirmer", rawOn:"Ajoutée par My African Network à partir d’informations publiques le {date}. Personne n’a encore confirmé ces informations : appelez avant de vous déplacer. Fiche gratuite ; My African Network ne classe pas selon un paiement.", rawN:"{n} à confirmer", rawReg:"Nous n’avons contrôlé ni permis ni inscription pour cette entreprise. Demandez à les voir avant de payer.", moreN:"Voir plus ({n})", cityAll:"Toutes les villes", cityPick:"Ville", publicMark:"Fiche publique", publicOn:"Ajoutée par My African Network à partir d’informations publiques, contrôlées le {date}. Le propriétaire n’a pas rejoint la plateforme ni confirmé cette fiche. Fiche gratuite ; My African Network ne classe pas selon un paiement.", publicOwner:"C’est votre entreprise ? Corrigez, réclamez ou retirez cette fiche, gratuitement.", publicN:"{n} fiches publiques", onMap:"Voir sur la carte", screenedOn:"Vérifiée par My African Network le {date}. Fiche gratuite ; My African Network ne classe pas selon un paiement.", greet:"Bonjour, je vous ai trouvé sur My African Network.", c_whatsapp:"WhatsApp", c_phone:"Appeler", c_email:"Courriel", c_website:"Site web", c_instagram:"Instagram", c_facebook:"Facebook", address:"Adresse", contactT:"Contact",
  claimBtn:"Réclamer cette entreprise", claimP:"Cette page a été créée à partir d’informations publiques. Si c’est votre entreprise, réclamez-la pour confirmer les informations, ajouter vos services et envoyer votre logo. C’est gratuit.", k_claim:"Réclamer votre entreprise", kp_claim:"Gratuit. Nous confirmons que l’entreprise est bien la vôtre avant toute modification.", claimHow:"Nous vérifions par le téléphone ou le courriel déjà affiché publiquement par l’entreprise. Nous ne demandons jamais de mot de passe, de carte bancaire ni de paiement.", f_claimBiz:"Entreprise", f_proof:"Comment confirmer que c’est bien vous ?", pf_phone:"Appeler ou écrire au téléphone de l’entreprise", pf_email:"Écrire au courriel de l’entreprise", pf_site:"Je peux publier un petit code sur le site ou la page de l’entreprise", pf_other:"Autre moyen (expliquez ci-dessous)", f_changes:"Que faut-il corriger ou ajouter ?", f_changesHelp:"Services, horaires, adresse, nouveau téléphone, description…", f_logoOk:"J’ai un logo ou des photos qui m’appartiennent et je veux les envoyer. Nous vous les demanderons par courriel.", claimSend:"Envoyer ma demande", claimReceived:"Demande reçue.", claimReceivedP:"Nous confirmerons que l’entreprise est bien la vôtre, puis nous mettrons la page à jour. D’ici là, la page reste telle quelle.", claimUnknown:"Choisissez d’abord votre entreprise dans l’annuaire, puis appuyez sur « Réclamer cette entreprise ».", reportWrong:"Signaler une erreur",
  jobs:"Emplois", job:"Emploi", postJob:"Publier un emploi", k_job:"Offre d’emploi", kp_job:"Employeurs : publiez gratuitement un vrai emploi rémunéré. Une personne la relit avant qu’elle apparaisse.", jobNote:"Pilote emplois : New York, Houston, Montréal, Laval, Paris et Londres. Gratuit pour les employeurs et les candidats.", jobsEmpty:"Aucun emploi publié ici pour l’instant.", jobsEmptyP:"Les emplois d’employeurs vérifiés apparaissent ici, avec le salaire, les langues demandées et une date de fin. Les candidats contactent directement l’employeur ; My African Network ne fait jamais payer les candidats.", f_jobTitle:"Intitulé du poste", f_employer:"Nom de l’entreprise", f_jobtype:"Type d’emploi", jt_fulltime:"Temps plein", jt_parttime:"Temps partiel", jt_temporary:"Temporaire", jt_contract:"Contrat", f_pay:"Rémunération", f_payHelp:"Obligatoire : un montant ou une fourchette réels et la période, ex. 18–20 $/heure.", f_schedule:"Horaires", f_langsReq:"Langues nécessaires au poste", f_langsReqHelp:"Seulement les langues vraiment nécessaires au travail, ex. pour servir la clientèle.", f_langsPlus:"Langues appréciées", f_jobDesc:"Tâches et exigences", f_applyT:"Comment postuler (public)", f_applyP:"Au moins un : WhatsApp, téléphone, courriel ou lien de candidature.", f_applyLink:"Lien de candidature", f_jobExpiry:"Fin de l’annonce", f_jobExpiryHelp:"60 jours maximum.", f_bizreg:"Numéro d’immatriculation de l’entreprise", f_bizregHelp:"EIN, NEQ, SIRET, Companies House… Utilisé seulement pour la vérification.", f_frHint:"Emplois en France : rédigez l’annonce en français.", j_lawful:"C’est un vrai emploi rémunéré, conforme au salaire minimum et au droit du travail local.", j_nofee:"Les candidats ne paieront jamais rien pour postuler, se former ou commencer.", j_nondisc:"Je choisis les candidats uniquement selon les compétences et les besoins du poste, jamais selon l’origine, la nationalité, la religion, le sexe, l’âge, le handicap, la situation familiale ou tout autre motif protégé. Une langue n’est indiquée que si le travail l’exige.", jobConsent:"Je confirme être l’employeur ou autorisé(e) à publier pour cette entreprise. J’autorise My African Network à publier gratuitement les informations ci-dessus qui ne sont pas marquées privées, jusqu’à la date de fin. Les informations privées servent uniquement à la vérification, restent privées et ne sont jamais publiées ni vendues. Je peux demander une correction ou un retrait à tout moment.", needApply:"Ajoutez au moins un moyen de postuler : WhatsApp, téléphone, courriel ou lien.", jobBlocked:"Merci de reformuler : une annonce ne peut pas restreindre les candidats selon l’origine, la nationalité, la religion, le sexe ou l’âge, et les candidats ne paient jamais pour postuler.", employerL:"Employeur", payL:"Rémunération", scheduleL:"Horaires", langsReqL:"Langues nécessaires", langsPlusL:"Un plus", endsOn:"Ouvert jusqu’au {date}", applyT:"Postuler", c_link:"Postuler en ligne", greetJob:"Bonjour, j’ai vu votre offre d’emploi sur My African Network : {title}.", neverPay:"My African Network ne fait jamais payer les candidats. Un vrai employeur ne vous demandera pas de payer pour postuler, vous former ou commencer. Si quelqu’un le fait, signalez-le.", reportJob:"Signaler cette offre", jobScreened:"Employeur vérifié par My African Network le {date}. Annonce gratuite ; My African Network ne classe pas selon un paiement.",
  privTag:"privé", pilotNote:"Partenaires fondateurs : Montréal et Laval pour l’instant. Gratuit. Chaque fiche est relue par une personne avant d’apparaître.", later:"ouvre plus tard", k_correction:"Demande de correction ou de retrait", kp_correction:"Demandez-nous de corriger ou de retirer une fiche ou un événement, ou signalez un problème. Nous répondons par courriel.",
  f_whatsapp:"Numéro WhatsApp", f_intl:"Format international, ex. +1 514 555 1234.", f_address:"Adresse (facultatif)", f_addressPublic:"Afficher cette adresse sur la fiche publique", f_photosLater:"Logo et photos : après approbation, nous vous demanderons des images qui vous appartiennent ou que vous pouvez utiliser.",
  privT:"Privé — pour la vérification seulement", privP:"Jamais affiché sur My African Network et jamais vendu.", f_ownerName:"Votre nom", f_ownerRole:"Votre rôle (propriétaire, président, gérant…)", f_ownerPhone:"Votre téléphone", f_neq:"Numéro d’entreprise du Québec (NEQ), si immatriculée", f_neqHelp:"Sert uniquement à vérifier que l’entreprise existe.", f_registration:"Numéro d’enregistrement, s’il y en a un", f_registrationHelp:"Sert uniquement à vérifier que l’organisation existe.", f_heard:"Comment avez-vous connu My African Network ?",
  consentT:"Consentement", consentText:"Je confirme être propriétaire de cette entreprise ou organisation, ou autorisé(e) à la représenter. J’autorise My African Network à publier gratuitement les informations ci-dessus qui ne sont pas marquées privées, et plus tard les photos qui m’appartiennent ou que je peux utiliser. Les informations privées servent uniquement à la vérification et ne sont jamais publiées ni vendues. Je signalerai tout changement, et je peux demander la correction ou le retrait de la fiche à tout moment grâce au formulaire de correction de My African Network ; elle sera retirée sous 7 jours. My African Network peut refuser ou retirer une fiche qui ne respecte pas ses règles. La fiche est gratuite et aucun paiement n’en améliore le classement.",
  f_consent:"J’accepte", needContact:"Ajoutez au moins un contact public : WhatsApp, téléphone, courriel, site ou page sociale.", submittedLive:"Merci. Une personne de My African Network va l’examiner, en général sous quelques jours, et vous contactera par courriel. Rien n’est public avant l’approbation.", sendErr:"L’envoi a échoué. Vérifiez votre connexion et réessayez.",
  f_profile:"Fiche ou événement (nom ou lien)", f_requestType:"Demande", rq_correction:"Corriger une information", rq_removal:"Retirer la fiche ou l’événement", rq_report:"Signaler un problème", f_details:"Détails", f_replyEmail:"Votre courriel, pour notre réponse (privé)", corrReceived:"Demande reçue.", corrReceivedP:"Nous vous répondrons par courriel. Les retraits sont faits sous 7 jours.",
  liveTag:"BÊTA", liveText:"My African Network ouvre ville par ville. L’annuaire et les opportunités se remplissent au fil des ajouts.",
  closedT:"Les inscriptions ouvrent bientôt", closedP:"Cette section n’est pas encore ouverte. Aujourd’hui, vous pouvez publier un emploi, inscrire votre entreprise ou annoncer un événement.", oppSoon:"Pas encore ouvert", oppSoonP:"Contrats, locaux, partenariats, bourses et mentorat ouvriront après les emplois. Les emplois sont déjà ouverts.",
  footLive:"My African Network — Créer des liens. Travailler. Trouver sa place. Guides documentés à partir de sources officielles ; chaque fiche indique si elle est vérifiée ou publique ; contenu sponsorisé toujours indiqué.",
  foot:"My African Network — Créer des liens. Travailler. Trouver sa place. Aperçu privé V2 construit avec le contenu approuvé de la plateforme en ligne."
}};
const t = k => (T[lang] || T.en)[k] ?? T.en[k] ?? k;
const DN = {}, LOC = () => L10N[lang].loc;
const nameOf = iso => { if (!iso) return ""; const c = (ALL.find(c => c.iso2 === iso) || {})[lang]; if (c) return c; try { return (DN[lang] = DN[lang] || new Intl.DisplayNames([lang], {type: "region"})).of(iso) || iso; } catch (e) { return iso; } };
const placeName = p => p && p.country ? [p.city || (p.adm ? p.region : ""), nameOf(p.country)].filter(Boolean).join(", ") : t("everywhere");
const fmtDate = d => new Date(d + "T12:00:00").toLocaleDateString(LOC(), {day: "numeric", month: "long", year: "numeric"});
const tt = a => a.t[lang] || a.t.en, ttLang = a => a.t[lang] ? lang : "en";
const CONT = {CA:"North America",US:"North America",FR:"Europe",GB:"Europe",ES:"Europe",IT:"Europe",TR:"Europe",AE:"Middle East",CN:"Asia"};
OTHER.forEach(c => { CONT[c.iso2] = CONT[c.iso2] || c.cont; });
const contOf = iso => !iso ? null : AFRICA.some(c => c.iso2 === iso) ? "Africa" : CONT[iso] || null;

// --- taxonomy -------------------------------------------------------------------------------
const BIZ_CATS = ["grocery","restaurant","beauty","fashion","pro","construction","realestate","travel","health","training","tech","other"];
const REGULATED = new Set(["realestate","health","construction","pro"]);
const ORG_TYPES = ["student","professional","cultural","worship","charity","support","education"];
const OPP_TYPES = ["employment","contract","space","partnership","scholarship","mentorship","supplier","training","request"];
const EV_TYPES = ["cultural","networking","religious","education","family","fundraiser"];
const NEEDS = {
  newhere:   {packs:["settling","banking","housing","transport","health","government"], orgs:["worship","cultural","support"], biz:["grocery"], opps:["request"]},
  immigration:{packs:["settling","government"], cats:["mobility"], orgs:[], biz:[], opps:[]},
  housing:   {packs:["housing"], orgs:[], biz:["realestate"], opps:["space","request"]},
  money:     {packs:["banking"], cats:["money"], subj:["remittance","remittances","bank","credit"], orgs:[], biz:["pro"], opps:[]},
  study:     {packs:["education"], cats:["education"], orgs:["student","education"], biz:["training"], opps:["scholarship","mentorship","training"]},
  work:      {packs:["work"], cats:["careers"], orgs:["professional"], biz:[], opps:["employment","contract","training"]},
  business:  {packs:["business"], cats:["business"], orgs:["professional"], biz:["pro"], opps:["partnership","supplier","space","contract"]},
  services:  {packs:[], orgs:[], biz:BIZ_CATS, opps:[]},
  community: {packs:["community"], cats:["community"], orgs:ORG_TYPES, biz:[], opps:["request","mentorship"], events:true},
  events:    {packs:[], orgs:[], biz:[], opps:[], events:true},
  play:      {packs:["culture"], sections:["play","stories"], orgs:["cultural"], biz:[], opps:[]},
  africa:    {packs:[], sections:["return"], africa:true, orgs:[], biz:[], opps:["partnership","supplier"]}
};
const NEED_ORDER = {
  "":           ["newhere","immigration","housing","money","study","work","business","services","community","events","play","africa"],
  newcomer:     ["newhere","immigration","housing","money","work","community","services","study","events","business","play","africa"],
  student:      ["study","housing","work","newhere","community","money","events","services","immigration","business","play","africa"],
  entrepreneur: ["business","services","money","work","community","events","newhere","housing","study","immigration","play","africa"],
  jobseeker:    ["work","study","newhere","money","housing","community","business","services","events","immigration","play","africa"],
  professional: ["work","business","community","events","study","money","services","africa","play","housing","newhere","immigration"],
  returning:    ["africa","business","money","community","work","events","services","play","newhere","study","housing","immigration"],
  established:  ["community","events","services","play","business","work","africa","money","study","housing","newhere","immigration"]
};
const ICON = {
  newhere:'<path d="M3 20h18M5 20V9l7-5 7 5v11"/><path d="M10 20v-5h4v5"/>',
  immigration:'<rect x="5" y="3" width="14" height="18"/><circle cx="12" cy="10" r="3"/><path d="M8.5 17h7"/>',
  housing:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>',
  money:'<rect x="3" y="6" width="18" height="13"/><path d="M3 10h18"/><path d="M7 15h4"/>',
  study:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  work:'<rect x="3" y="7" width="18" height="13"/><path d="M9 7V4h6v3"/>',
  business:'<path d="M4 20V10l8-6 8 6v10"/><path d="M4 14h16"/><path d="M10 20v-6"/>',
  services:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/>',
  community:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M14 14c3.3 0 6 2.7 6 6"/>',
  events:'<rect x="3" y="5" width="18" height="16"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  play:'<rect x="3" y="5" width="18" height="14"/><path d="M10 9l5 3-5 3z"/>',
  africa:'<path d="M9 3c2 0 3 1 5 1l2 3 3 2-1 4-3 3-1 5h-2l-2-6-3-2-2-5 2-3z"/>'
};
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${ICON[k]}</svg>`;

// Illustrative examples: generic names, flagged, only in this preview, never counted as real.
const EXAMPLES = [
  {kind:"biz", id:"ex-salon", cat:"beauty", country:"CA", city:"Laval", name:{en:"Example braiding salon", fr:"Exemple de salon de tresses"}, desc:{en:"Shows what a free business profile looks like: services, area served, languages, hours and contact through My African Network.", fr:"Montre à quoi ressemble une fiche entreprise gratuite : services, zone desservie, langues, horaires et contact via My African Network."}, services:{en:["Knotless braids","Natural hair care","Children's styles"], fr:["Tresses sans nœuds","Soins des cheveux naturels","Coiffures pour enfants"]}, area:{en:"Laval and north Montréal", fr:"Laval et le nord de Montréal"}, langs:"Français · English · Wolof", hours:{en:"Shown only when the owner confirms them", fr:"Affichés seulement si le propriétaire les confirme"}, kw:"braids tresses hair coiffure salon braiding"},
  {kind:"biz", id:"ex-grocery", cat:"grocery", country:"US", city:"New York City", name:{en:"Example African grocery", fr:"Exemple d’épicerie africaine"}, desc:{en:"Layout example for a grocery: products, delivery area and languages.", fr:"Exemple de mise en page pour une épicerie : produits, zone de livraison et langues."}, services:{en:["West African staples","Spices","Delivery"], fr:["Produits d’Afrique de l’Ouest","Épices","Livraison"]}, area:{en:"Bronx and Harlem", fr:"Bronx et Harlem"}, langs:"English · Français", kw:"grocery épicerie food nourriture market"},
  {kind:"biz", id:"ex-contractor", cat:"construction", country:"US", city:"Columbus", name:{en:"Example renovation contractor", fr:"Exemple d’entrepreneur en rénovation"}, desc:{en:"Layout example for a regulated trade: licence checked before publication, portfolio and service area.", fr:"Exemple pour un métier réglementé : permis vérifié avant publication, portfolio et zone desservie."}, services:{en:["Kitchens","Bathrooms","Flooring"], fr:["Cuisines","Salles de bain","Planchers"]}, area:{en:"Central Ohio", fr:"Centre de l’Ohio"}, langs:"English · Wolof", kw:"contractor renovation rénovation construction remodeling"},
  {kind:"biz", id:"ex-tailor", cat:"fashion", country:"SN", city:"Dakar", name:{en:"Example tailor in Dakar", fr:"Exemple de tailleur à Dakar"}, desc:{en:"An Africa-side business reaching diaspora customers: made-to-measure, international shipping.", fr:"Une entreprise côté Afrique qui vise la diaspora : sur mesure, expédition internationale."}, services:{en:["Made-to-measure","Wedding outfits","International shipping"], fr:["Sur mesure","Tenues de mariage","Expédition internationale"]}, area:{en:"Dakar; ships abroad", fr:"Dakar ; expédie à l’étranger"}, langs:"Français · Wolof · English", kw:"tailor tailleur couture fashion mode boubou"},
  {kind:"org", id:"ex-students", type:"student", country:"FR", city:"Paris", name:{en:"Example African student association", fr:"Exemple d’association d’étudiants africains"}, desc:{en:"Layout example for an organization: activities, events and public links.", fr:"Exemple pour une organisation : activités, événements et liens publics."}, kw:"student étudiant association university université"},
  {kind:"org", id:"ex-cultural", type:"cultural", country:"CA", city:"Montréal", name:{en:"Example cultural association", fr:"Exemple d’association culturelle"}, desc:{en:"Cultural association profile with membership information and upcoming events.", fr:"Fiche d’association culturelle avec adhésion et événements à venir."}, kw:"association culturelle cultural community communauté"},
  {kind:"event", id:"ex-welcome", type:"cultural", country:"CA", city:"Montréal", date:"2027-02-13", name:{en:"Example: newcomers' welcome evening", fr:"Exemple : soirée d’accueil des nouveaux arrivants"}, desc:{en:"Event layout: date, place, organizer, price and registration link. Expires after the date.", fr:"Mise en page d’un événement : date, lieu, organisateur, prix et lien d’inscription. Expire après la date."}, kw:"event événement welcome accueil"},
  {kind:"opp", id:"ex-chair", type:"space", country:"CA", city:"Laval", expires:"2027-01-31", name:{en:"Example: salon chair available to rent", fr:"Exemple : fauteuil de salon à louer"}, desc:{en:"Commercial-space listing layout with expiry date and contact through My African Network.", fr:"Annonce de local commercial avec date d’expiration et contact via My African Network."}, kw:"salon chair fauteuil space local commercial braids tresses"},
  {kind:"opp", id:"ex-reno", type:"request", country:"US", city:"New York City", expires:"2027-01-15", name:{en:"Example request: looking for a renovation contractor", fr:"Exemple de demande : cherche un entrepreneur en rénovation"}, desc:{en:"Community request layout: the need, the place and an expiry; responses go through My African Network.", fr:"Demande de la communauté : le besoin, le lieu et une expiration ; les réponses passent par My African Network."}, kw:"contractor renovation rénovation request demande"},
  {kind:"opp", id:"ex-mentor", type:"mentorship", country:"FR", city:"Paris", expires:"2027-03-01", name:{en:"Example: mentoring for engineering students", fr:"Exemple : mentorat pour étudiants en ingénierie"}, desc:{en:"Mentorship listing layout: who can apply, how and until when.", fr:"Annonce de mentorat : qui peut postuler, comment et jusqu’à quand."}, kw:"mentor mentorat student étudiant engineering ingénierie"}
];
const examples = () => illusOn ? EXAMPLES.filter(x => x.kind !== "event" || x.date >= TODAY).filter(x => !x.expires || x.expires >= TODAY) : [];
const LISTINGS = {{LISTINGS_JSON}};   // screened listings (content/listings, public fields only)

// --- screened listings ---
const realIn = (p, f) => LISTINGS.filter(x => (x.kind !== "event" || x.date >= TODAY) && (!x.expires || x.expires >= TODAY) && (x.kind !== "ask" || Date.now() - new Date(x.screened_on) < 60 * 864e5) && inPlace(x, p) && (!f || f(x)));
const JOB_TYPES = ["fulltime", "parttime", "temporary", "contract"];
const JOB_CITIES = [["New York", "US"], ["Houston", "US"], ["Montréal", "CA"], ["Laval", "CA"], ["Paris", "FR"], ["London", "GB"]];
const jobsIn = p => realIn(p, x => x.kind === "job").sort((a, b) => String(b.screened_on).localeCompare(String(a.screened_on)));
const jobsBlock = (p, max) => { const j = jobsIn(p); return j.length ? `<ul class="cards">${j.slice(0, max || 50).map(realItem).join("")}</ul><div class="btns" style="margin:10px 0">${submitBtn("job", t("postJob"))}</div>` : emptyBox(t("jobsEmpty"), t("jobsEmptyP"), submitBtn("job", t("postJob"), true)); };
const isRaw = x => x.status === "unconfirmed", isPub = x => x.status === "public" || isRaw(x), lvl = x => isRaw(x) ? 2 : isPub(x) ? 1 : 0;
const rows = (l, first = () => 0) => { const s = [...l].sort((a, b) => first(b) - first(a) || lvl(a) - lvl(b) || (a.auto || 0) - (b.auto || 0) || (b.srcs || []).length - (a.srcs || []).length || !!(b.contact && b.contact.phone) - !!(a.contact && a.contact.phone)).slice(0, 400), n = 30; return s.slice(0, n).map(realItem).join("") + s.slice(n).map(x => realItem(x).replace("<li>", "<li hidden>")).join("") + (s.length > n ? `<li class="more" style="border:0"><button class="btn" type="button" data-more>${esc(fmt(t("moreN"), {n: s.length - n}))}</button></li>` : ""); };
const mark = x => x.owner ? t("claimed") : t(["screenedMark", "publicMark", "rawMark"][lvl(x)]);
// "3 screened · 12 public listings"
const countLine = l => { const n = l.filter(x => lvl(x) === 0).length; return (l.length === 1 ? t("nBiz1") : fmt(t("nBiz"), {n: l.length})) + (n ? " · " + fmt(t("screenedN"), {n}) : ""); };
// Home: screened first; without a chosen country, one business per city so the list shows the whole network.
const homePick = (l, p) => { const s = [...l].sort((a, b) => lvl(a) - lvl(b)); if (p.country) return s; const seen = new Set(); return s.filter(x => !isPub(x) || (!seen.has(x.city) && seen.add(x.city))); };
const nBiz = (c, p) => realIn(p, x => x.kind === "biz" && (!c || x.cat === c)).length;
const nOrg = (o, p) => realIn(p, x => x.kind === "org" && (!o || x.type === o)).length;
const ltx = (x, k) => k === "desc" && x.auto && lang !== "en" && lang !== "fr" ? autoDesc(x) : x[k] ? (x[k][lang] || x[k].en || x[k].fr || x[k][Object.keys(x[k])[0]]) : null;
const initials = n => (n.normalize("NFD").match(/[A-Za-z0-9][A-Za-z0-9\u0300-\u036f'’]*/g) || ["•"]).filter((w, i, a) => a.length < 3 || !/^(the|de|la|le|and|of|et)$/i.test(w)).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const avatar = x => x.logo ? `<img class="ini lg" src="${imgUrl(x.logo)}" alt="">` : x.kind === "biz" ? `<span class="ini" aria-hidden="true">${esc(initials(x.name))}</span>` : "";

// --- geography ------------------------------------------------------------------------------
function applies(a, p){
  if (!p || !p.country) return true;
  if (a.country === p.country || (a.relatedCountries || []).includes(p.country)) return !p.city || !a.city || a.scope !== "city" || a.city === p.city || a.city.includes(p.city) || p.city.includes(a.city);
  return a.scope === "global" || (a.scope === "regional" && !a.country && a.region === contOf(p.country));
}
const specific = (a, p) => p && p.country && (a.country === p.country || (a.relatedCountries || []).includes(p.country));
const inPlace = (x, p) => !p || !p.country || (x.country === p.country && (p.adm ? inArea(x, p) : !p.city || inArea(x, p) || !x.city || x.city === p.city || (x.kind === "biz" && (p.city.startsWith(x.city + " ") || p.city.startsWith(x.city + "-") || p.city.startsWith(x.city + "–"))) || x.city + " City" === p.city || x.city === p.city + " City" || x.city === "Montréal" && p.city === "Laval" || x.city === "Laval" && p.city === "Montréal"));
const PRI = {high:3, standard:2, low:1};
const rank = (a, p) => (specific(a, p) ? 10 : 0) + (PRI[a.priority] || 1);
const guidesFor = (p, f) => ARTICLES.filter(a => applies(a, p) && (!f || f(a))).sort((x, y) => rank(y, p) - rank(x, p));
function needGuides(k, p){
  const n = NEEDS[k];
  return guidesFor(p, a => (n.packs || []).includes(a.pack) || (n.cats || []).includes(a.category) || (n.sections || []).includes(a.section)
    || (n.subj || []).some(w => (a.subject || []).includes(w)) || (n.africa && contOf(a.country) === "Africa" && a.section !== "play"));
}

// --- small render helpers -------------------------------------------------------------------
const isSaved = (kind, id) => saved.some(s => s.kind === kind && s.id === id);
const saveBtn = (kind, id) => `<button class="btn" type="button" data-save="${kind}:${id}" aria-pressed="${isSaved(kind, id)}">${isSaved(kind, id) ? "✓ " + esc(t("saved")) : esc(t("save"))}</button>`;
const where = a => a.scope === "global" ? t("everywhere") : a.city && a.scope === "city" ? `${a.city}, ${nameOf(a.country)}` : a.country ? nameOf(a.country) : (a.region || "");
const guideItem = a => `<li><a class="item" href="#guide/${a.slug}"><b>${esc(tt(a).title)}</b><span class="meta"><span>${esc(a.section === "play" ? t("play") : a.format === "curated" ? t("story") : t("guide"))}</span><span>${esc(where(a))}</span><span>${esc(fmt(t("minRead"), {n: tt(a).minutes || 1}))}</span></span></a></li>`;
const exTitle = x => x.name[lang] || x.name.en;
const exType = x => x.kind === "biz" ? `<span class="type biz">${esc(t("listing"))}</span>` : x.kind === "org" ? `<span class="type org">${esc(t("org"))}</span>` : x.kind === "event" ? `<span class="type event">${esc(t("event"))}</span>` : `<span class="type opp">${esc(t("opp"))}</span>`;
const exSub = x => x.kind === "biz" ? t("cat_" + x.cat) : x.kind === "org" ? t("org_" + x.type) : x.kind === "event" ? `${t("ev_" + x.type)} · ${fmtDate(x.date)}` : `${t("opp_" + x.type)} · ${fmt(t("expires"), {date: fmtDate(x.expires)})}`;
const exItem = x => `<li class="illus"><span class="flag">${esc(t("illusFlag"))}</span><a class="item" href="#listing/${x.id}">${exType(x)}<b>${esc(exTitle(x))}</b><span class="meta"><span>${esc([x.city, nameOf(x.country)].join(", "))}</span><span>${esc(exSub(x))}</span></span></a></li>`;
const resItem = x => `<li><a class="item" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><span class="type res">${esc(t("res"))}</span><b>${esc(lang === "fr" ? x.title_fr : x.title_en)} ↗</b><span class="meta"><span>${esc(x.organization)}</span><span>${esc(x.country ? nameOf(x.country) : "")}</span></span></a></li>`;
const secH = (title, link) => `<div class="sec-h"><h2>${esc(title)}</h2>${link ? `<a href="${link}">${esc(t("seeAll"))} →</a>` : ""}</div>`;
// counts shown only for categories that have something in them
const catGrid = items => { const l = items.filter(x => x[2] > 0).sort((a, b) => b[2] - a[2]); return l.length ? `<div class="cats">${l.map(([h, n, c]) => `<a href="${h}"><span>${esc(n)}</span><span>${c}</span></a>`).join("")}</div>` : ""; };
const bizGrid = (cats, p) => cats.map(c => ["#find/" + c, t("cat_" + c), nBiz(c, p)]), orgGrid = (o, p) => o.map(k => ["#community/" + k, t("org_" + k), nOrg(k, p)]);
const oppBox = () => emptyBox(t("o_none"), t("o_noneP"), submitBtn("opportunity", t("k_opportunity"), true) + submitBtn("job", t("postJob")));
// official resources that match the need on screen
const RES_FOR = {business:["business"], services:["business"], work:["careers"], study:["education"], money:["remittance"], newhere:["community"], community:["community"], africa:["return","business"]};
const resCat = x => /remittance/.test(x.url) ? "remittance" : x.category;
const resFor = (k, p) => RESOURCES.filter(x => (RES_FOR[k] || []).includes(resCat(x)) && (!p.country || !x.country || x.country === p.country) && (k !== "africa" || ["SN","CI","GH","NG","KE","CM"].includes(x.country)));
const emptyBox = (title, p, btns) => `<div class="empty"><b>${esc(title)}</b><p>${esc(p)}</p><div class="btns">${btns}</div></div>`;
const submitBtn = (kind, label, solid) => `<a class="btn${solid ? " solid" : ""}" href="#submit/${kind}">${esc(label)}</a>`;

// --- v3: home, cards, jobs, community, city picker (founder brief, 22 Dec 2026) --------------
Object.assign(T.en, {
  h1:"Your African community. Wherever you are.", h1p:"Find work, trusted businesses, opportunities and people who know where you come from.",
  a_job:"Find a job", a_jobP:"Employers who value your languages", a_biz:"Discover businesses", a_bizP:"{n} places in {c} cities", a_opp:"Explore opportunities", a_oppP:"Contracts, spaces, partnerships", a_com:"Connect with your community", a_comP:"Ask, meet, take part",
  bizNear:"Businesses near you", bizIn:"Businesses in {place}", bizAll:"Businesses across the network", jobsH:"Work", jobsIn:"Work in {place}", comH:"Community", settleH:"Settling in", settleP:"Checked guides for the first steps.",
  rawMark:"Public listing", rawOn:"These details come from public information (added {date}). The owner has not confirmed them, so call before you go. Free listing; My African Network does not rank by payment.",
  nBiz:"{n} businesses", nBiz1:"1 business", dirSearch:"Search a business or service", directions:"Directions", callB:"Call", siteB:"Website", hireB:"Hire through My African Network", hireP:"Is this your business? Post a job for free and reach multilingual candidates in your city.",
  j_h:"Find work where your languages count", j_p:"Jobs posted by employers, each read by a person first, and public jobs from official sources. Never pay anyone to apply.",
  j_q:"Job title or keyword", j_ind:"Industry", j_exp:"Experience", j_lang:"Language", j_min:"Minimum pay", j_any:"Any", j_find:"Show jobs", j_n:"{n} jobs", j_n1:"1 job", j_more:"Show {n} more", j_zero:"No {q} job right now{p}", j_zeroP:"We only show real, current jobs. Create an alert, or look at more cities.", j_near:"Close to your search", j_allc:"Look in all cities", j_none0:"The first jobs are on their way", j_none0P:"Employers can post now, and each job is reviewed first. Leave your email with what you want, and we will write to you when one matches.", j_none:"No job matches yet", j_noneP:"Try fewer filters, or save this search as an alert.", j_reset:"Clear filters",
  alertB:"Create a job alert", k_alert:"Job alert", kp_alert:"Tell us what you are looking for. We email you when a matching job is published. Free, and you can stop at any time.", alertEmail:"Your email", alertConsent:"Email me about matching jobs. My email is used only for this alert, never shown or sold. I can ask to stop at any time by replying.", alertSend:"Create my alert", alertDone:"Your alert is on.", alertDoneP:"We will write when a matching job is published. The job board is new, so the first message may take some time.",
  emplH:"Hiring?", emplP:"Reach people who speak your customers’ languages and know the communities you serve.", empl1:"Free to post, reviewed within a few days", empl2:"Candidates contact you directly", empl3:"Ask for the languages the job needs, never for an origin",
  f_industry:"Industry", f_exp:"Experience needed", f_paymin:"Lowest pay offered (number only)", f_paymin_h:"Optional. Lets candidates filter by pay.", f_payper:"Paid per",
  i_food:"Restaurants & food", i_retail:"Shops & groceries", i_beauty:"Hair & beauty", i_care:"Care & health", i_logistics:"Shipping & driving", i_trades:"Building & trades", i_office:"Office & administration", i_tech:"Tech & media", i_education:"Education & childcare", i_clean:"Cleaning & hospitality", i_other:"Other",
  x_none:"No experience needed", x_some:"Up to 2 years", x_mid:"2 to 5 years", x_senior:"More than 5 years", per_hour:"hour", per_month:"month", per_year:"year",
  o_h:"Opportunities", o_p:"Work first, then everything that helps you grow.", o_list:"Open now", o_none:"Nothing posted here yet", o_noneP:"Have a contract, a space, a partnership or a scholarship to share? Post it free. A person reviews it before it appears.",
  od_employment:"Paid jobs, reviewed before they appear", od_contract:"Freelance work and calls for services", od_space:"Shops, kitchens, salon chairs, offices", od_partnership:"Find a partner or co-founder", od_scholarship:"Funding for studies", od_mentorship:"Learn from someone ahead of you", od_supplier:"Buy from or sell to other businesses", od_training:"Courses and certificates",
  c_h:"Your people, near and far", c_p:"Ask a question, offer help, meet others. A person reads every message before it appears.", ask:"Ask the community", askNow:"Recent requests", askNone:"No request yet. Start the conversation.", askNoneP:"Your first name, your city and your question. Replies reach you by email.",
  q_recommend:"Ask for a recommendation", q_connect:"Find a professional contact", q_service:"Request a service", q_mentor:"Find a mentor", q_business:"Share a business opportunity", q_other:"Ask something else",
  qp_recommend:"A good braider, a doctor who speaks French, a mechanic…", qp_connect:"Someone in your field or your company", qp_service:"Movers, catering, translation…", qp_mentor:"For studies, a career or a business", qp_business:"Look for a partner, client or supplier", qp_other:"Anything your community can help with",
  k_request:"Ask the community", kp_request:"Your first name, your city and your question. A person reads it before it appears; replies reach you by email.", f_first:"Your first name (shown)", f_kind:"What is it about?", f_ask:"Your question in one line", f_more:"More details", replyB:"Reply", k_reply:"Reply to a request", kp_reply:"We pass your message to the person who asked. Your email is shared with them so they can answer; it is never published.", f_replyTo:"Request", f_msg:"Your message", replyDone:"Reply received.", replyDoneP:"A person reads it, then we pass it on by email.",
  orgsH:"Organizations", evH:"Events", evNone:"No event announced yet", evNoneP:"Organizing something? Announce it here for free.",
  pickT:"Where are you?", pickPh:"Type a city or country", pickAll:"Everywhere", pickPop:"Popular cities", pickNone:"No match. Try a nearby city or the country.", exploring:"Looking at {place}", backTo:"Back to {place}", makeMine:"Make this my city", changeCity:"Change city", chooseCity:"Choose your city",
  topics:"All topics", seeJobs:"See all jobs", more:"More", foot1:"Built for Africans living abroad.", footBeta:"Beta: new cities, businesses and jobs are added every week.", f_guides:"Guides", f_add:"Add your business", f_job:"Post a job", f_fix:"Correct or remove a listing", madeBy:"Site by Dalal Technologies", photoBy:"Photo: {by}, {site}",
  oppSent:"Received.", closedP2:"", pilotNote:"Free. A person reviews every submission before it appears.", jobNote:"Free for employers and job seekers, in every city.", k_opportunity:"Share an opportunity", kp_opportunity:"Contracts, commercial spaces, partnerships, scholarships, mentorship and training.", r_housing:"Commercial spaces only for now. Housing rentals will open later, after a legal check."
});
Object.assign(T.fr, {
  h1:"Votre communauté africaine. Où que vous soyez.", h1p:"Trouvez du travail, des commerces de confiance, des opportunités et des gens qui savent d’où vous venez.",
  a_job:"Trouver un emploi", a_jobP:"Des employeurs qui valorisent vos langues", a_biz:"Découvrir des commerces", a_bizP:"{n} adresses dans {c} villes", a_opp:"Explorer les opportunités", a_oppP:"Contrats, locaux, partenariats", a_com:"Rejoindre la communauté", a_comP:"Demander, rencontrer, participer",
  bizNear:"Commerces près de vous", bizIn:"Commerces · {place}", bizAll:"Commerces du réseau", jobsH:"Travail", jobsIn:"Travail · {place}", comH:"Communauté", settleH:"S’installer", settleP:"Des guides vérifiés pour les premières démarches.",
  rawMark:"Fiche publique", rawOn:"Ces informations viennent de sources publiques (ajoutées le {date}). Le propriétaire ne les a pas confirmées : appelez avant de vous déplacer. Fiche gratuite ; My African Network ne classe pas selon un paiement.",
  nBiz:"{n} entreprises", nBiz1:"1 entreprise", dirSearch:"Chercher un commerce ou un service", directions:"Itinéraire", callB:"Appeler", siteB:"Site web", hireB:"Recruter avec My African Network", hireP:"C’est votre entreprise ? Publiez une offre gratuitement et touchez des candidats multilingues dans votre ville.",
  j_h:"Trouvez un travail où vos langues comptent", j_p:"Des offres d’employeurs, relues par une personne, et des emplois publics de sources officielles. Ne payez jamais personne pour postuler.",
  j_q:"Poste ou mot-clé", j_ind:"Secteur", j_exp:"Expérience", j_lang:"Langue", j_min:"Salaire minimum", j_any:"Tous", j_find:"Voir les offres", j_n:"{n} offres", j_n1:"1 offre", j_more:"Voir {n} de plus", j_zero:"Aucune offre {q} en ce moment{p}", j_zeroP:"Nous montrons seulement de vraies offres actuelles. Créez une alerte ou regardez d’autres villes.", j_near:"Proche de votre recherche", j_allc:"Voir toutes les villes", j_none0:"Les premières offres arrivent", j_none0P:"Les employeurs peuvent déjà publier, et chaque offre est d’abord relue. Laissez votre courriel et vos critères : nous vous écrirons dès qu’une offre correspond.", j_none:"Aucune offre ne correspond pour l’instant", j_noneP:"Essayez moins de filtres, ou enregistrez cette recherche comme alerte.", j_reset:"Effacer les filtres",
  alertB:"Créer une alerte emploi", k_alert:"Alerte emploi", kp_alert:"Dites-nous ce que vous cherchez. Nous vous écrivons quand une offre correspondante est publiée. Gratuit, et vous pouvez arrêter à tout moment.", alertEmail:"Votre courriel", alertConsent:"Écrivez-moi au sujet des offres correspondantes. Mon courriel sert uniquement à cette alerte ; il n’est jamais affiché ni vendu. Je peux arrêter à tout moment en répondant.", alertSend:"Créer mon alerte", alertDone:"Votre alerte est active.", alertDoneP:"Nous vous écrirons quand une offre correspondante sera publiée. Le site d’emploi est nouveau : le premier message peut prendre du temps.",
  emplH:"Vous recrutez ?", emplP:"Touchez des personnes qui parlent les langues de vos clients et connaissent les communautés que vous servez.", empl1:"Publication gratuite, relue en quelques jours", empl2:"Les candidats vous contactent directement", empl3:"Demandez les langues utiles au poste, jamais une origine",
  f_industry:"Secteur", f_exp:"Expérience demandée", f_paymin:"Salaire le plus bas proposé (chiffre seul)", f_paymin_h:"Facultatif. Permet aux candidats de filtrer par salaire.", f_payper:"Payé par",
  i_food:"Restauration", i_retail:"Commerces et épiceries", i_beauty:"Coiffure et beauté", i_care:"Soins et santé", i_logistics:"Expédition et conduite", i_trades:"Bâtiment et métiers", i_office:"Bureau et administration", i_tech:"Tech et médias", i_education:"Éducation et garde d’enfants", i_clean:"Ménage et hôtellerie", i_other:"Autre",
  x_none:"Sans expérience", x_some:"Jusqu’à 2 ans", x_mid:"2 à 5 ans", x_senior:"Plus de 5 ans", per_hour:"heure", per_month:"mois", per_year:"an",
  o_h:"Opportunités", o_p:"Le travail d’abord, puis tout ce qui vous fait avancer.", o_list:"Ouvert en ce moment", o_none:"Rien de publié ici pour l’instant", o_noneP:"Vous avez un contrat, un local, un partenariat ou une bourse à partager ? Publiez gratuitement. Une personne relit avant la publication.",
  od_employment:"Emplois rémunérés, relus avant publication", od_contract:"Missions et appels de services", od_space:"Boutiques, cuisines, fauteuils, bureaux", od_partnership:"Trouver un partenaire ou un associé", od_scholarship:"Financer ses études", od_mentorship:"Apprendre de quelqu’un qui a de l’avance", od_supplier:"Acheter ou vendre entre entreprises", od_training:"Cours et certificats",
  c_h:"Les vôtres, ici et ailleurs", c_p:"Posez une question, proposez votre aide, rencontrez du monde. Une personne lit chaque message avant sa publication.", ask:"Demander à la communauté", askNow:"Demandes récentes", askNone:"Aucune demande pour l’instant. Lancez la conversation.", askNoneP:"Votre prénom, votre ville et votre question. Les réponses vous arrivent par courriel.",
  q_recommend:"Demander une recommandation", q_connect:"Trouver un contact professionnel", q_service:"Demander un service", q_mentor:"Trouver un mentor", q_business:"Partager une opportunité d’affaires", q_other:"Poser une autre question",
  qp_recommend:"Une bonne tresseuse, un médecin francophone, un garagiste…", qp_connect:"Quelqu’un de votre métier ou de votre entreprise", qp_service:"Déménagement, traiteur, traduction…", qp_mentor:"Pour les études, une carrière ou une entreprise", qp_business:"Chercher un partenaire, un client, un fournisseur", qp_other:"Tout ce que votre communauté peut aider à résoudre",
  k_request:"Demander à la communauté", kp_request:"Votre prénom, votre ville et votre question. Une personne la lit avant sa publication ; les réponses vous arrivent par courriel.", f_first:"Votre prénom (affiché)", f_kind:"De quoi s’agit-il ?", f_ask:"Votre question en une ligne", f_more:"Plus de détails", replyB:"Répondre", k_reply:"Répondre à une demande", kp_reply:"Nous transmettons votre message à la personne qui a posé la question. Elle reçoit votre courriel pour pouvoir répondre ; il n’est jamais publié.", f_replyTo:"Demande", f_msg:"Votre message", replyDone:"Réponse reçue.", replyDoneP:"Une personne la lit, puis nous la transmettons par courriel.",
  orgsH:"Organisations", evH:"Événements", evNone:"Aucun événement annoncé pour l’instant", evNoneP:"Vous organisez quelque chose ? Annoncez-le ici gratuitement.",
  pickT:"Où êtes-vous ?", pickPh:"Tapez une ville ou un pays", pickAll:"Partout", pickPop:"Villes populaires", pickNone:"Aucun résultat. Essayez une ville proche ou le pays.", exploring:"Vous regardez {place}", backTo:"Retour à {place}", makeMine:"Choisir cette ville", changeCity:"Changer de ville", chooseCity:"Choisir votre ville",
  topics:"Tous les sujets", seeJobs:"Voir tous les emplois", more:"Plus", foot1:"Pour les Africains qui vivent à l’étranger.", footBeta:"Bêta : de nouvelles villes, entreprises et offres s’ajoutent chaque semaine.", f_guides:"Guides", f_add:"Ajouter votre entreprise", f_job:"Publier un emploi", f_fix:"Corriger ou retirer une fiche", madeBy:"Site réalisé par Dalal Technologies", photoBy:"Photo : {by}, {site}",
  pilotNote:"Gratuit. Une personne relit chaque envoi avant sa publication.", jobNote:"Gratuit pour les employeurs et les candidats, dans toutes les villes.", k_opportunity:"Partager une opportunité", kp_opportunity:"Contrats, locaux commerciaux, partenariats, bourses, mentorat et formation.", r_housing:"Locaux commerciaux seulement pour l’instant. Les locations résidentielles ouvriront plus tard, après une vérification juridique."
});
const INDS = ["food","retail","beauty","care","logistics","trades","office","tech","education","clean","other"], EXPS = ["none","some","mid","senior"], ASKS = ["recommend","connect","service","mentor","business","other"];
const CICON = {
  grocery:'<path d="M4 9h16l-1.5 11h-13z"/><path d="M8 9l3-5M16 9l-3-5"/>', restaurant:'<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 3c-2 1.5-3 4-3 7h3v11"/>', beauty:'<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 7.5L20 18M8 16.500L20 6"/>',
  fashion:'<path d="M8 4l-5 3 2 4 2-1v10h10V10l2 1 2-4-5-3c-.8 1.500-2.300 2.300-4 2.300S8.800 5.500 8 4z"/>', pro:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 12h18"/>', travel:'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  health:'<path d="M12 20s-8-4.700-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.300 12 20 12 20z"/>', construction:'<path d="M4 20l9-9M14 4l6 6-3 3-6-6z"/>', realestate:'<path d="M4 20V9l8-5 8 5v11z"/><path d="M10 20v-6h4v6"/>', training:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>', tech:'<rect x="3" y="5" width="18" height="11" rx="2"/><path d="M8 20h8"/>', other:'<circle cx="6" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="18" cy="12" r="1.500"/>',
  all:'<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>',
  phone:'<path d="M5 4h4l1.500 5-2 1.500a12 12 0 0 0 5 5l1.500-2 5 1.500v4c0 1-1 2-2 2C10 21 3 14 3 6c0-1 1-2 2-2z"/>', web:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', map:'<path d="M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', heart:'<path d="M12 20s-8-4.700-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.300 12 20 12 20z"/>', bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15z"/><path d="M10 21h4"/>',
  chat:'<path d="M4 5h16v11H10l-5 4v-4H4z"/>', wa:'<path d="M4 20l1.300-4A8 8 0 1 1 8 18.800z"/>'
};
const ci = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CICON[k] || ICON[k] || CICON.other}</svg>`;
const pic = (k, sizes, eager) => { const p = PHOTOS[k]; return p ? `<img src="photos/${k}-800.webp" srcset="photos/${k}-800.webp 800w, photos/${k}.webp ${p.w}w" sizes="${sizes || "50vw"}" alt="${esc(p[lang] || p.en)}" style="object-position:${p.pos}"${eager ? ` fetchpriority="high"` : ` loading="lazy"`}>` : ""; };
const mapUrl = x => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name + ", " + x.address)}`;
const cityN = () => new Set(LISTINGS.filter(x => x.kind === "biz").map(x => x.country + x.city)).size;
const saveIcon = x => `<button class="ab sv" type="button" data-save="listing:${x.id}" aria-pressed="${isSaved("listing", x.id)}" aria-label="${esc(t(isSaved("listing", x.id) ? "saved" : "save") + ": " + x.name)}">${ci("heart")}</button>`;
function bizCard(x){
  const c = x.contact || {}, sv = (ltx(x, "services") || []).slice(0, 3).join(" · "), tel = c.phone || c.whatsapp;
  const act = (h, k, l) => `<a class="ab" href="${esc(h)}"${/^https/.test(h) ? ` target="_blank" rel="noopener noreferrer"` : ""}>${ci(k)}<span>${esc(l)}</span></a>`;
  return `<li><div class="card biz c-${x.cat}" data-l="${x.id}"><div class="top2">${avatar(x)}<div><a class="item t" href="#biz/${x.id}">${esc(x.name)}</a><div class="sub">${esc(t("cat_" + x.cat))} · ${esc(x.city)}</div></div>${saveIcon(x)}</div>
  <p class="d">${esc(isRaw(x) && sv ? sv : ltx(x, "desc"))}</p>
  <div class="acts">${tel ? act("tel:" + tel, "phone", t("callB")) : ""}${c.website ? act(c.website, "web", t("siteB")) : ""}${x.address ? act(mapUrl(x), "map", t("directions")) : ""}</div><span class="lab">${esc(mark(x))}</span></div></li>`;
}
// without a chosen city, take turns between cities so the list shows the whole network
const mixCities = l => { const g = new Map(); l.forEach(x => { const k = lvl(x) + x.city; g.has(k) ? g.get(k).push(x) : g.set(k, [x]); }); const out = []; for (let i = 0; out.length < l.length; i++) g.forEach(a => { if (a[i]) out.push(a[i]); }); return out; };
const PER = {hour: 2000, month: 12, year: 1};
function jobCard(x){
  return `<li><div class="card job"><a class="item t" href="#biz/${x.id}">${esc(x.name)}</a><div class="sub">${esc(x.employer)} · ${esc(x.city)}</div><div class="tags"><span class="pay">${esc(x.pay)}</span><span>${esc(t("jt_" + x.jobtype))}</span>${x.langs_req ? `<span>${esc(x.langs_req)}</span>` : ""}${x.experience ? `<span>${esc(t("x_" + x.experience))}</span>` : ""}</div><span class="lab">${esc(t("screenedMark"))}</span></div></li>`;
}
function smallCard(x){
  const sub = x.kind === "event" ? fmtDate(x.date) + " · " + x.venue : x.kind === "opp" ? t("opp_" + x.type) + " · " + x.city : t("org_" + x.type) + " · " + x.city;
  return `<li><div class="card"><a class="item t" href="#biz/${x.id}">${esc(x.name)}</a><div class="sub">${esc(sub)}</div><p class="d">${esc(ltx(x, "desc"))}</p><span class="lab">${esc(mark(x))}</span></div></li>`;
}
function askCard(x){
  return `<li><div class="card ask"><div class="sub">${esc(x.first)} · ${esc(x.city)} · ${esc(fmtDate(x.screened_on))}</div><a class="item t" href="#ask/${x.id}">${esc(x.name)}</a><p class="d">${esc(ltx(x, "desc"))}</p><div class="acts"><a class="ab" href="#reply/${x.id}">${ci("chat")}<span>${esc(t("replyB"))}</span></a>${x.replies && x.replies.length ? `<a class="ab" href="#ask/${x.id}"><span>${esc(x.replies.length === 1 ? t("reply1") : fmt(t("replies"), {n: x.replies.length}))}</span></a>` : ""}</div></div></li>`;
}
const realItem = x => x.kind === "biz" ? bizCard(x) : x.kind === "job" ? jobCard(x) : x.kind === "ask" ? askCard(x) : x.kind === "offer" ? offerCard(x) : x.kind === "notice" ? noticeCard(x) : smallCard(x);
const H2 = (title, link, label) => `<div class="sec-h"><h2>${esc(title)}</h2>${link ? `<a href="${link}">${esc(label || t("seeAll"))} →</a>` : ""}</div>`;
const tile = (h, k, title, p) => `<a class="tile" href="${h}"><span class="ic">${ci(k)}</span><span><b>${esc(title)}</b>${p ? `<small>${esc(p)}</small>` : ""}</span></a>`;
const alertBtn = solid => `<a class="btn${solid ? " solid" : ""}" href="#submit/alert">${ci("bell")}${esc(t("alertB"))}</a>`;
const emplBox = () => `<div class="panel dark"><div><h3>${esc(t("emplH"))}</h3><p>${esc(t("emplP"))}</p><ul>${[1, 2, 3].map(i => `<li>${esc(t("empl" + i))}</li>`).join("")}</ul><a class="btn tc" href="#submit/job">${esc(t("postJob"))}</a></div></div>`;
const seekBox = () => `<div class="panel"><div><h3>${esc(t("j_none0"))}</h3><p>${esc(t("j_none0P"))}</p>${alertBtn(1)}</div></div>`;
const asksIn = p => realIn(p, x => x.kind === "ask").sort((a, b) => b.screened_on.localeCompare(a.screened_on));
const askTiles = () => `<div class="tiles">${[["recommend","heart"],["connect","community"],["service","services"],["mentor","study"],["business","work"],["other","chat"]].map(([k, i]) => tile("#submit/request/" + k, i, t("q_" + k), t("qp_" + k))).join("")}</div>`;
const catPills = (cur, p) => { const l = BIZ_CATS.map(c => [c, nBiz(c, p)]).filter(x => x[1] || x[0] === cur).sort((a, b) => b[1] - a[1]); return `<div class="chips" role="group">${[["", 0], ...l].map(([c]) => `<button type="button" data-go="#find${c ? "/" + c : ""}" aria-pressed="${c === (cur || "")}">${ci(c || "all")}${esc(c ? t("cat_" + c) : t("seeAll"))}</button>`).join("")}</div>`; };
const searchForm = (id, ph, v) => `<form class="search" role="search" data-search><label class="sr-only" for="${id}">${esc(ph)}</label><input id="${id}" name="q" type="search" value="${esc(v || "")}" placeholder="${esc(ph)}" autocomplete="off"><button type="submit" aria-label="${esc(t("searchAria"))}">${ci("services")}</button></form>`;

function vHome(){
  const p = place, here = p.country ? (p.city || nameOf(p.country)) : "", biz = realIn(p, x => x.kind === "biz"), jobs = jobsIn(p), asks = asksIn(p), evs = realIn(p, x => x.kind === "event").sort((a, b) => a.date.localeCompare(b.date));
  const order = NEED_ORDER[me.situation || ""].filter(k => ["newhere","immigration","housing","money","study","africa"].includes(k)), PH = {newhere:"relocation-new-home", immigration:"airport-travel", housing:"family-kitchen", money:"career-desk", study:"education-graduation", africa:"culture-textiles"};
  const seen = new Set(), guides = needGuides(me.situation === "student" ? "study" : me.situation === "entrepreneur" ? "business" : me.situation === "jobseeker" ? "work" : "newhere", p).filter(a => !seen.has(a.pack) && seen.add(a.pack)).slice(0, 3);
  return `<section class="hero3"><div class="ph">${pic("community-women", "(min-width:900px) 50vw, 100vw", 1)}</div><div class="wrap"><div class="tx"><h1>${esc(t("h1"))}</h1><p>${esc(t("h1p"))}</p>${searchForm("q-h", t("searchPh"))}<button class="loc" type="button" data-pick="mine">${ci("map")}<span>${esc(here ? placeName(p) : t("chooseCity"))}</span></button>${near && !here ? `<button class="loc nr" type="button" data-near>${esc(fmt(t("nearY"), {place: near.city}))}</button>` : ""}</div></div></section>
  <div class="wrap">${quickBar()}<nav class="four" aria-label="${esc(t("lookingFor"))}">${[["#opportunities/employment","work","a_job",t("a_jobP")],["#find","all","a_biz",fmt(t("a_bizP"), {n: nBiz("", null), c: cityN()})],["#opportunities","business","a_opp",t("a_oppP")],["#community","community","a_com",t("a_comP")]].map(([h, i, k, s], n) => `<a href="${h}" class="n${n}"><span class="ic">${ci(i)}</span><b>${esc(t(k))}</b><small>${esc(s)}</small></a>`).join("")}</nav>
  ${watchHome()}${homeInfo(p)}
  ${(() => { const l = freshIn(p); return l.length ? `<section class="sec">${H2(here ? fmt(t("nowIn"), {place: here}) : t("nowH"), "#weekly")}<ul class="cards">${l.map(realItem).join("")}</ul></section>` : ""; })()}
  <section class="sec">${H2(here ? fmt(t("bizIn"), {place: here}) : t("bizAll"), "#find")}${biz.length ? catPills(null, p) + `<ul class="cards">${homePick(biz, p).slice(0, 6).map(realItem).join("")}</ul>` : emptyBox(t("dirEmpty"), t("dirEmptyP"), submitBtn("business", t("listBiz"), true))}</section>
  <section class="sec">${H2(here ? fmt(t("jobsIn"), {place: here}) : t("jobsH"), "#opportunities/employment", t("seeJobs"))}<div class="duo">${jobs.length ? `<div class="panel"><div><h3>${esc(t("alertB"))}</h3><p>${esc(tm("kp_alert"))}</p>${alertBtn(1)}</div></div>` : seekBox()}${emplBox()}</div></section>
  <section class="sec">${H2(t("comH"), "#community")}${askTiles()}<div class="tiles" style="margin-top:10px">${weekBox(p)}${tile("#offers", "beauty", t("offerH"), t("kp_offer").split(".")[0])}</div></section>
  <section class="sec">${foundBox()}</section>
  <section class="sec">${H2(t("settleH"), "#explore", t("topics"))}<div class="topics">${order.map(k => `<a href="#need/${k}">${pic(PH[k], "(min-width:900px) 16vw, 45vw")}<b>${esc(t("n_" + k))}</b></a>`).join("")}</div><ul class="list guides">${guides.map(guideItem).join("")}</ul></section>
  ${me.situation ? "" : `<section class="sec"><div class="panel"><div><h3>${esc(t("makeYours"))}</h3><p>${esc(t("makeYoursP"))}</p><a class="btn" href="#me">${esc(t("personalize"))}</a></div></div></section>`}</div>`;
}

let jf = {q:"", ind:"", type:"", exp:"", lang:"", min:"", per:"hour"};
const jobText = x => [x.name, x.employer, JSON.stringify(x.desc), x.langs_req, x.langs_plus].join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const jobMatch = x => (!jf.q || jf.q.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/\s+/).every(w => jobText(x).includes(w))) && (!jf.ind || x.industry === jf.ind) && (!jf.type || x.jobtype === jf.type) && (!jf.exp || x.experience === jf.exp)
  && (!jf.lang || new RegExp(jf.lang.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z ]/gi, ""), "i").test(((x.langs_req || "") + " " + (x.langs_plus || "")).normalize("NFD").replace(/[\u0300-\u036f]/g, ""))) && (!+jf.min || (x.pay_min && x.pay_min * PER[x.pay_per || "hour"] >= +jf.min * PER[jf.per]));
const sel3 = (n, l, opts, v) => `<div class="f"><label for="jf-${n}">${esc(l)}</label><select id="jf-${n}" name="${n}"><option value="">${esc(t("j_any"))}</option>${opts.map(([a, b]) => `<option value="${a}"${a === v ? " selected" : ""}>${esc(b)}</option>`).join("")}</select></div>`;
// One search for employers' posts and official public jobs.
const JSYN = [["truck","camion","lorry","cdl"],["driver","chauffeur","conducteur","driving"],["nurse","infirmier","infirmiere","nursing"],["cook","cuisinier","chef"],["cleaner","cleaning","custodian","custodial","janitor","nettoyage","menage"],["teacher","enseignant","professeur"],["guard","security","securite","gardien"],["mechanic","mecanicien","automotive"],["plumber","plombier","plumbing"],["electrician","electricien","electrical"],["warehouse","entrepot"],["accountant","comptable","accounting"],["secretary","secretaire","clerical","clerk"],["counselor","conseiller","counseling"],["childcare","garderie","babysitter"],["caregiver","aide","aidant"]];
const jWords = (q = jf.q) => norm(q).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !["job","jobs","emploi","emplois","in","de","the","of","for","and","work","travail"].includes(w)).map(w => { const s = stem(w), g = JSYN.find(l => l.some(x => stem(x) === s)); return g || [s]; });
const hits = (txt, ws) => ws.filter(g => g.some(w => new RegExp("(^|[^a-z])" + stem(w)).test(txt))).length;
const payYear = x => { const m = /\$([\d,.]+)(?:–\$([\d,.]+))?(?: \/ (\w+))?/.exec(x.pay || ""); return m ? +(m[2] || m[1]).replace(/,/g, "") * ({hour: 2000, day: 250, year: 1}[m[3]] || 1) : 0; };
const offMatch = x => (!jf.ind || x.ind === jf.ind) && (!jf.type || x.jt === jf.type) && (!jf.exp || !x.lvl || (x.lvl === "entry") === ["none", "some"].includes(jf.exp)) && (!jf.lang || norm(x.langs || "").includes(({francais: "french", arabe: "arabic", espanol: "spanish", portugues: "portuguese"}[norm(jf.lang)]) || norm(jf.lang))) && (!+jf.min || payYear(x) >= +jf.min * PER[jf.per]);
let jMore = 12;
// every current job, ours or official, that answers these words: used by followed searches
const jobHits = (q, p) => { const ws = jWords(q), T = x => norm([x.t.en && x.t.en.title, x.t.fr && x.t.fr.title].join(" ")), B = x => T(x) + " " + norm([x.t.en && x.t.en.sum, x.t.fr && x.t.fr.sum, x.org, x.langs].join(" ")); return ws.length ? [...jobsIn(p).filter(x => hits(jobText(x), ws) === ws.length), ...infoIn(p, "jobs").filter(x => hits(B(x), ws) === ws.length && hits(T(x), ws))] : []; };
function jobResults(){
  const ws = jWords(), mine = jobsIn(place).filter(jobMatch), pool = infoIn(place, "jobs").filter(offMatch).map(x => { const T = norm([x.t.en && x.t.en.title, x.t.fr && x.t.fr.title].join(" ")), B = norm([x.t.en && x.t.en.sum, x.t.fr && x.t.fr.sum, x.org, x.langs].join(" ")); return {x, a: hits(T + " " + B, ws), t: hits(T, ws)}; });
  const off = pool.filter(o => o.a === ws.length && (ws.length < 1 || o.t)).sort((a, b) => b.t - a.t).map(o => o.x), near = off.length || !ws.length ? [] : pool.filter(o => o.t).sort((a, b) => b.t - a.t).map(o => o.x).slice(0, 6), n = mine.length + off.length, any = jf.q || jf.ind || jf.type || jf.exp || jf.lang || jf.min, what = jf.q ? "“" + jf.q + "”" : "", cards = l => `<ul class="cards">${l.join("")}</ul>`;
  logJob(n); if (infoState === "wait") return `<p class="count">${esc(t("updWait"))}</p>` + (mine.length ? cards(mine.map(jobCard)) : "");
  if (n) return `<p class="count">${esc((n === 1 ? t("j_n1") : fmt(t("j_n"), {n})) + (what ? " · " + what : ""))}</p>${cards([...mine.map(jobCard), ...off.slice(0, jMore).map(infoCard)])}<div class="btns">${off.length > jMore ? `<button class="btn solid" type="button" data-jmore>${esc(fmt(t("j_more"), {n: off.length - jMore}))}</button>` : ""}${jf.q ? watchBtn("jobs", jf.q, place) : ""}${alertBtn()}</div>${jf.q ? extBox("jobs", jf.q, place) : ""}`;
  if (!any && !pool.length) return seekBox() + (infoState === "off" ? `<p>${esc(t("updOff"))}</p>` : "");
  return `<div class="panel"><div><h3>${esc(what ? fmt(t("j_zero"), {q: what, p: place.country ? fmt(t("ansW"), {p: placeName(place)}) : ""}) : t("j_none"))}</h3><p>${esc(t(infoState === "off" ? "ansOff" : "j_zeroP"))}</p><div class="btns">${jf.q ? watchBtn("jobs", jf.q, place, 1) : ""}${alertBtn(!jf.q)}${place.country ? `<button class="btn" type="button" data-jall>${esc(t("j_allc"))}</button>` : ""}</div></div></div>${jf.q ? extBox("jobs", jf.q, place, 1) : ""}${(l => l.length ? `<h2 class="q2" id="far">${esc(t("elseH"))}</h2>${cards(l.map(infoCard))}<p></p>` : "")(jf.q && place.city ? jobHits(jf.q, {country: place.country, city: ""}).filter(x => x.t && offMatch(x) && !infoHere(x, place)).slice(0, 6) : [])}${near.length ? `<h2 class="q2">${esc(t("j_near"))}</h2>${cards(near.map(infoCard))}<p></p>` : ""}`;
}
let jTimer = 0;
const jLive = f => { ["q","ind","type","exp","lang","min","per"].forEach(k => { jf[k] = f[k].value.trim(); }); jMore = 12; $("job-results").innerHTML = jobResults(); f.querySelector("[data-jreset]").hidden = !(jf.q || jf.ind || jf.type || jf.exp || jf.lang || jf.min); };
document.addEventListener("input", e => { const f = e.target.closest("form[data-jobs]"); if (!f) return; clearTimeout(jTimer); jTimer = setTimeout(() => $("job-results") && jLive(f), 250); });
document.addEventListener("click", e => { if (e.target.closest("[data-jmore]")) { jMore += 24; $("job-results").innerHTML = jobResults(); } else if (e.target.closest("[data-jall]")) { browsePlace("", ""); render(); } });
function vJobs(){
  const any = jf.q || jf.ind || jf.type || jf.exp || jf.lang || jf.min;
  return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("j_h"))}</h1><p class="lede">${esc(t("j_p"))}</p></section>
  <form class="jobs-f card" data-jobs><div class="f q"><label for="jf-q">${esc(t("j_q"))}</label><input id="jf-q" name="q" type="text" value="${esc(jf.q)}"></div>
  <div class="f"><label for="jf-city">${esc(t("cityPick"))}</label><button id="jf-city" class="pickb" type="button" data-pick="browse">${ci("map")}<span>${esc(place.country ? placeName(place) : t("cityAll"))}</span></button></div>
  ${sel3("ind", t("j_ind"), INDS.map(k => [k, t("i_" + k)]), jf.ind)}<details class="moref"${jf.type || jf.exp || jf.lang || jf.min ? " open" : ""}><summary>${esc(t("moreF"))}</summary><div class="mf">${sel3("type", t("f_jobtype"), JOB_TYPES.map(k => [k, t("jt_" + k)]), jf.type)}${sel3("exp", t("j_exp"), EXPS.map(k => [k, t("x_" + k)]), jf.exp)}
  <div class="f"><label for="jf-lang">${esc(t("j_lang"))}</label><input id="jf-lang" name="lang" type="text" value="${esc(jf.lang)}" list="dl-lang"><datalist id="dl-lang">${["English","Français","Wolof","Arabic","Swahili","Amharic","Tigrinya","Somali","Yoruba","Igbo","Hausa","Twi","Lingala","Bambara","Pulaar","Português","Español"].map(x => `<option value="${x}">`).join("")}</datalist></div>
  <div class="f"><label for="jf-min">${esc(t("j_min"))}</label><div class="two"><input id="jf-min" name="min" type="number" min="0" inputmode="decimal" value="${esc(jf.min)}"><select name="per" aria-label="${esc(t("f_payper"))}">${Object.keys(PER).map(k => `<option value="${k}"${k === jf.per ? " selected" : ""}>/ ${esc(t("per_" + k))}</option>`).join("")}</select></div></div></div></details>
  <div class="btns"><button class="btn solid" type="submit">${esc(t("j_find"))}</button><button class="btn" type="button" data-jreset${any ? "" : " hidden"}>${esc(t("j_reset"))}</button></div></form>
  <section class="sec" id="job-results" aria-live="polite">${jobResults()}</section>
  ${emplBox()}<section class="sec">${H2(t("f_guides"))}<ul class="list guides">${guidesFor(place, a => a.pack === "work").slice(0, 5).map(guideItem).join("")}</ul></section></div>`;
}
const OPP_OPEN = ["contract","space","partnership","supplier","scholarship","mentorship","training"], OPI = {employment:"work", contract:"pro", space:"business", partnership:"community", supplier:"grocery", scholarship:"study", mentorship:"chat", training:"training"};
function vOpps(type){
  if (type === "employment") return vJobs();
  const p = place, ty = OPP_OPEN.includes(type) ? type : "", l = realIn(p, x => x.kind === "opp" && (!ty || x.type === ty)), ex = examples().filter(x => x.kind === "opp" && inPlace(x, p) && (!ty || x.type === ty)), jobs = jobsIn(p);
  return `<div class="wrap"><section class="hero">${ty ? `<a class="back" href="#opportunities">← ${esc(t("o_h"))}</a>` : ""}<h1 class="big">${esc(ty ? t("opp_" + ty) : t("o_h"))}</h1><p class="lede">${esc(ty ? t("od_" + ty) : t("o_p"))}</p></section>
  ${ty === "space" ? `<div class="risk">${esc(t("r_housing"))}</div>` : ""}
  ${ty ? "" : `<a class="jobhero" href="#opportunities/employment">${pic("business-meeting", "100vw")}<span><b>${esc(t("a_job"))}</b><small>${esc(jobs.length ? (jobs.length === 1 ? t("j_n1") : fmt(t("j_n"), {n: jobs.length})) : t("od_employment"))}</small></span></a><div class="tiles">${OPP_OPEN.map(k => tile("#opportunities/" + k, OPI[k], t("opp_" + k), t("od_" + k))).join("")}${tile("#updates/grants", "money", t("u_grants"), t("ud_grants"))}</div>`}
  ${ty === "contract" ? infoStrip(p, 9, t("u_contracts"), "contracts") + (p.country ? infoStrip({country: ""}, 6, t("u_contracts") + ", " + t("everywhere"), "contracts") : "") : ["scholarship", "training"].includes(ty) ? infoStrip(p, 6, t("u_education"), "education") + (ty === "training" ? infoStrip(p, 6, t("u_newcomer"), "newcomer") : "") : ty ? "" : infoStrip(p, 6, t("offH"))}
  <section class="sec">${l.length ? H2(t("o_list")) + `<ul class="cards">${l.map(realItem).join("")}</ul><div class="btns">${submitBtn("opportunity" + (ty ? "/" + ty : ""), t("postOpp"), true)}</div>` : `<div class="panel"><div><h3>${esc(t("o_none"))}</h3><p>${esc(t("o_noneP"))}</p><div class="btns">${submitBtn("opportunity" + (ty ? "/" + ty : ""), t("k_opportunity"), true)}${ty ? "" : submitBtn("job", t("postJob"))}</div></div></div>`}</section>
  ${ex.length ? `<ul class="list">${ex.map(exItem).join("")}</ul>` : ""}
  <section class="sec">${H2(t("f_guides"))}<ul class="list guides">${guidesFor(p, a => (["scholarship","training","mentorship"].includes(ty) ? a.pack === "education" : a.pack === "business") && !/school-(enrollment|quebec)/.test(a.slug)).slice(0, 4).map(guideItem).join("")}</ul></section></div>`;
}
function vCommunity(type){
  const p = place, asks = asksIn(p), evs = realIn(p, x => x.kind === "event").sort((a, b) => a.date.localeCompare(b.date)), orgs = realIn(p, x => x.kind === "org" && (!type || x.type === type)), ex = examples().filter(x => (x.kind === "org" || x.kind === "event") && inPlace(x, p) && (!type || x.type === type));
  return `<div class="wrap"><section class="comhero"><div class="ph">${pic("music-drummer", "(min-width:900px) 40vw, 100vw")}</div><div class="tx"><h1 class="big">${esc(type ? t("org_" + type) : t("c_h"))}</h1><p class="lede">${esc(t("c_p"))}</p><a class="btn tc" href="#submit/request">${ci("chat")}${esc(t("ask"))}</a></div></section>
  ${type ? "" : `<section class="sec">${askTiles()}</section><section class="sec">${H2(t("askNow"))}${asks.length ? `<ul class="cards">${asks.slice(0, 20).map(askCard).join("")}</ul>` : `<div class="panel"><div><h3>${esc(t("askNone"))}</h3><p>${esc(t("askNoneP"))}</p></div></div>`}</section>
  <section class="sec">${H2(t("evH"))}${evs.length ? `<ul class="cards">${evs.map(realItem).join("")}</ul>` : `<div class="panel"><div><h3>${esc(t("evNone"))}</h3><p>${esc(t("evNoneP"))}</p></div></div>`}<p class="muted" style="font-size:14px">${esc(t("fundNote"))}</p><div class="btns">${submitBtn("event", t("addEvent"))}</div></section>
  ${infoStrip(p, 9, t("offEvents"), "events")}
  <section class="sec">${H2(t("noticeH"))}${(() => { const l = realIn(p, x => x.kind === "notice").sort(newest); return l.length ? `<ul class="cards">${l.map(noticeCard).join("")}</ul>` : ""; })()}<div class="btns">${submitBtn("notice", t("addNotice"))}</div></section>`}
  <section class="sec">${H2(t("orgsH"))}${orgs.length ? `<ul class="cards">${orgs.map(realItem).join("")}</ul>` : `<div class="panel"><div><h3>${esc(t("commEmpty"))}</h3><p>${esc(t("commEmptyP"))}</p></div></div>`}<div class="btns">${submitBtn("organization", t("addOrg"))}</div></section>
  ${ex.length ? `<ul class="list">${ex.map(exItem).join("")}</ul>` : ""}
  <section class="sec">${H2(t("storiesT"), "#play")}<ul class="list guides">${guidesFor(p, a => a.pack === "community" || a.section === "stories").slice(0, 4).map(guideItem).join("")}</ul></section></div>`;
}
function vExplore(){
  const p = place, own = p.country ? ARTICLES.filter(a => specific(a, p)).sort((x, y) => rank(y, p) - rank(x, p)) : [];
  return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("navExplore"))}</h1>${searchForm("q-x", t("searchPh"))}<button class="loc dk" type="button" data-pick="mine">${ci("map")}<span>${esc(p.country ? placeName(p) : t("chooseCity"))}</span></button></section>
  <section class="sec">${H2(p.country ? fmt(t("bizIn"), {place: p.city || nameOf(p.country)}) : t("bizAll"), "#find")}${nBiz("", p) ? `<div class="tiles">${BIZ_CATS.map(c => [c, nBiz(c, p)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([c, n]) => tile("#find/" + c, c, t("cat_" + c), n === 1 ? t("nBiz1") : fmt(t("nBiz"), {n}))).join("")}</div>` : emptyBox(t("dirEmpty"), t("dirEmptyP"), submitBtn("business", t("listBiz"), true))}</section>
  <section class="sec"><div class="tiles">${tile("#offers", "beauty", t("offerH"), t("kp_offer").split(".")[0])}${weekBox(p)}${tile("#updates", "bell", t("updT"), t("updP"))}</div></section>
  <section class="sec">${H2(t("topics"))}<div class="needs">${NEED_ORDER[me.situation || ""].map(k => `<a href="#need/${k}">${icon(k)}<span>${esc(t("n_" + k))}</span></a>`).join("")}</div></section>
  ${own.length ? `<section class="sec">${H2(fmt(t("startHere"), {place: placeName(p)}))}<ul class="list guides">${own.slice(0, 12).map(guideItem).join("")}</ul></section>` : ""}</div>`;
}
function vFind(cat){
  const p = known(place); readTown(p); const ex = examples().filter(x => x.kind === "biz" && inPlace(x, p) && (!cat || x.cat === cat)), real = realIn(p, x => x.kind === "biz" && (!cat || x.cat === cat));
  return `<div class="wrap"><section class="hero"><h1 class="big">${esc(cat ? t("cat_" + cat) : t("a_biz"))}</h1>${searchForm("q-f", t("dirSearch"))}</section>
  ${catPills(cat, p)}${cityFilter(p)}${kmPick(p)}${townNote(p)}${cat && REGULATED.has(cat) ? `<div class="risk">${esc(t("regulated"))}</div>` : ""}
  <p class="count">${esc(countLine(real))}${ex.length ? " · " + esc(fmt(t("exN"), {n: ex.length})) : ""}</p>${real.length ? `<ul class="cards">${rows(p.country ? real : mixCities(real))}</ul><div class="btns" style="margin:16px 0">${submitBtn("business", t("listBiz"))}</div>` : bzWait ? `<p class="count" role="status">${esc(t("updWait"))}</p>` : emptyBox(t("dirEmpty"), t("dirEmptyP"), submitBtn("business", t("listBiz"), true))}${sgBox("", p, 0)}${bzCredit(real)}
  ${ex.length ? `<ul class="list">${ex.map(exItem).join("")}</ul>` : ""}</div>`;
}

// --- city picker: searchable; the preferred city is kept while looking at another one -------
const MORE_CITIES = {FR:"Lyon,Marseille,Lille,Toulouse,Bordeaux,Nantes,Strasbourg,Montpellier,Rennes,Rouen,Le Havre,Grenoble,Nice", GB:"Birmingham,Manchester,Leeds,Liverpool,Bristol,Leicester,Nottingham,Sheffield,Glasgow,Edinburgh,Cardiff,Milton Keynes", US:"Atlanta,Baltimore,Boston,Charlotte,Cincinnati,Cleveland,Denver,Detroit,Indianapolis,Kansas City,Louisville,Miami,Nashville,Newark,Orlando,Phoenix,Pittsburgh,Portland,Providence,Raleigh,Rochester,Sacramento,St. Louis,San Antonio,Austin,San Diego,Syracuse,Ithaca,Albany,Buffalo", CA:"Québec,Gatineau,Laval,Winnipeg,Vancouver,Halifax,Hamilton,Saskatoon,Regina,Moncton,Sherbrooke", BE:"Antwerp,Liège,Charleroi,Ghent", IT:"Rome,Turin,Bologna,Naples,Palermo,Brescia", ES:"Barcelona,Valencia,Sevilla,Bilbao,Las Palmas", DE:"Hamburg,Frankfurt,Munich,Cologne,Düsseldorf,Bremen,Stuttgart", PT:"Porto,Amadora", CN:"Guangzhou,Shanghai,Beijing", AE:"Abu Dhabi,Sharjah", TR:"Ankara,Izmir", SN:"Dakar,Thiès,Touba", CI:"Abidjan", NG:"Lagos,Abuja", GH:"Accra,Kumasi", KE:"Nairobi", CM:"Douala,Yaoundé", ET:"Addis Ababa", MA:"Casablanca,Rabat", ZA:"Johannesburg,Cape Town", RW:"Kigali", ML:"Bamako", CD:"Kinshasa", GN:"Conakry", GM:"Banjul"};
const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const CITIES = (() => { const m = new Map(), add = (c, k, n) => { if (!c || !k) return; const id = k + "|" + norm(c).replace(/ city$/, ""); const o = m.get(id) || {city: c, country: k, n: 0}; o.n += n; m.set(id, o); };
  LISTINGS.forEach(x => x.city && add(x.city, x.country, 1)); Object.entries(MORE_CITIES).forEach(([k, v]) => v.split(",").forEach(c => add(c, k, 0))); ARTICLES.forEach(a => a.city && add(a.city, a.country, 0)); return [...m.values()].sort((a, b) => b.n - a.n || a.city.localeCompare(b.city)); })();
let pickMode = "mine";
function pickList(q){
  const w = norm(q).trim(), b = (c, l, s) => `<li><button type="button" data-place="${esc(c)}"><b>${esc(l)}</b><span>${esc(s)}</span></button></li>`;
  const cs = CITIES.filter(c => !w || norm(c.city).split(/[\s-]/).some(x => x.startsWith(w)) || norm(c.city).startsWith(w)).slice(0, w ? 12 : 10), ct = w ? ALL.filter(c => norm(nameOf(c.iso2)).startsWith(w) || norm(c.en).startsWith(w)).slice(0, 6) : [];
  const fl = w ? pickFar(q) : "", ff = (fl || []).filter(x => x.adm || !cs.some(c => c.country === x.country && norm(c.city) === norm(x.city))); ff.forEach(keepSpot);
  if (ff.length) return cs.slice(0, 4).map(c => b(c.country + "|" + c.city, c.city, nameOf(c.country) + (c.n ? " · " + c.n : ""))).join("") + ff.map(x => b(x.country + "|" + (x.adm ? "~" + norm(x.region) : x.city), x.adm ? x.region : x.city + (x.zip ? " " + x.zip : ""), [x.adm ? "" : x.region, nameOf(x.country)].filter(Boolean).join(", "))).join("") + ct.map(c => b(c.iso2 + "|", nameOf(c.iso2), "")).join("");
  if (fl === null && !cs.length && !ct.length) return `<li class="muted" role="status">${esc(t("geoWait"))}</li>`;
  return (w ? "" : b("|", t("pickAll"), "")) + (cs.length + ct.length ? cs.map(c => b(c.country + "|" + c.city, c.city, nameOf(c.country) + (c.n ? " · " + c.n : ""))).join("") + ct.map(c => b(c.iso2 + "|", nameOf(c.iso2), "")).join("") : `<li class="muted">${esc(t("pickNone"))}</li>`);
}
function openPicker(mode){ pickMode = mode; dialog(`<div class="pk"><div class="pk-h"><h2>${esc(t("pickT"))}</h2><button class="icon-btn" type="button" data-close aria-label="${esc(t("close"))}">✕</button></div><label class="sr-only" for="pk-q">${esc(t("pickPh"))}</label><input id="pk-q" type="text" placeholder="${esc(t("pickPh"))}" autocomplete="off" data-pkq><p class="muted" style="margin:6px 0 0;font-size:14px">${esc(t("pickHint"))}</p><ul id="pk-l">${pickList("")}</ul><p class="muted" style="font-size:12px"><a href="https://www.geonames.org" target="_blank" rel="noopener noreferrer">${esc(t("geoCr"))}</a></p></div>`); $("pk-q").focus(); }
document.addEventListener("input", e => { if (e.target.dataset && e.target.dataset.pkq !== undefined) $("pk-l").innerHTML = pickList(e.target.value); });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "pk-q") { const b = document.querySelector("#pk-l button"); if (b) b.click(); } });
const samePlace = (a, b) => a.country === b.country && (a.city || "") === (b.city || "") && (a.region || "") === (b.region || "") || a.country === b.country && !!a.city && a.city === b.city;
const browseBar = () => samePlace(place, pref) ? "" : `<div class="bbar"><div class="wrap"><span>${esc(fmt(t("exploring"), {place: placeName(place)}))}</span>${pref.country ? `<button type="button" data-place="${esc(pref.country + "|" + (pref.adm ? "~" + norm(pref.region) : pref.city))}">${esc(fmt(t("backTo"), {place: pref.city || nameOf(pref.country)}))}</button>` : ""}${place.country ? `<button type="button" data-mine>${esc(t("makeMine"))}</button>` : ""}</div></div>`;

// --- views ----------------------------------------------------------------------------------

function vNeed(k){
  const n = NEEDS[k]; if (!n) return vHome();
  const p = place, guides = needGuides(k, p);
  const ex = examples().filter(x => inPlace(x, p) && ((x.kind === "biz" && n.biz.includes(x.cat)) || (x.kind === "org" && n.orgs.includes(x.type)) || (x.kind === "opp" && n.opps.includes(x.type)) || (x.kind === "event" && n.events)));
  const res = resFor(k, p).slice(0, 8);
  return `<div class="wrap"><section class="hero"><div class="kick"><a href="#home">← ${esc(t("navHome"))}</a> · ${esc(placeName(p))}</div><h1 class="big">${esc(t("n_" + k))}</h1></section>
  ${k === "immigration" ? `<div class="risk">${esc(t("r_blocked"))}</div>` : ""}
  ${guides.length ? `<section class="sec">${secH(t("guide") + "s", null)}<ul class="list guides">${guides.slice(0, 12).map(guideItem).join("")}</ul></section>` : ""}
  ${n.biz.length || n.orgs.length ? `<section class="sec">${secH(t("nearYou"), "#find")}${catGrid([...bizGrid(n.biz, p), ...orgGrid(n.orgs, p)])}${(() => { const real = realIn(p, x => (x.kind === "biz" && n.biz.includes(x.cat)) || (x.kind === "org" && n.orgs.includes(x.type))); return real.length ? `<ul class="cards">${rows(real)}</ul>` : emptyBox(t("dirEmpty"), t("dirEmptyP"), n.biz.length ? submitBtn("business", t("listBiz"), true) : submitBtn("organization", t("addOrg"), true)); })()}</section>` : ""}
  ${n.opps.includes("employment") ? `<section class="sec">${secH(t("jobs"), "#opportunities/employment")}${jobsBlock(p, 6)}</section>` : ""}
  ${n.opps.length || n.events ? `<section class="sec">${secH(n.events && !n.opps.length ? t("commT") : t("oppT"), n.opps.length ? "#opportunities" : "#community")}${n.opps.length ? oppBox() : emptyBox(t("commEmpty"), t("commEmptyP"), submitBtn("event", t("addEvent"), true))}</section>` : ""}
  ${ex.length ? `<ul class="list">${ex.map(exItem).join("")}</ul>` : ""}
  ${k === "housing" ? `<div class="risk">${esc(t("r_housing"))}</div>` : ""}
  ${res.length ? `<section class="sec">${secH(t("resT"), null)}<ul class="list guides">${res.map(resItem).join("")}</ul></section>` : ""}</div>`;
}


function cityFilter(p){
  const n = {}; LISTINGS.forEach(x => { if (x.kind === "biz") { const k = x.country + "|" + x.city; n[k] = (n[k] || 0) + 1; } });
  const cur = p.country ? Object.keys(n).find(k => { const [c, v] = k.split("|"); return p.city && inPlace({kind: "biz", country: c, city: v}, p); }) : "";
  const keys = Object.keys(n).sort((a, b) => a.split("|")[1].localeCompare(b.split("|")[1], lang));
  return `<div class="f" style="max-width:380px"><label for="f-dircity">${esc(t("cityPick"))}</label><select id="f-dircity" data-dircity>${p.country && !cur ? `<option value="keep" selected>${esc(placeName(p))}</option>` : ""}<option value="">${esc(t("cityAll"))}</option>${keys.map(k => { const [c, v] = k.split("|"); return `<option value="${esc(k)}"${k === cur ? " selected" : ""}>${esc(v + " · " + nameOf(c) + " (" + n[k] + ")")}</option>`; }).join("")}</select></div>`;
}

function vListing(id){
  const x = EXAMPLES.find(e => e.id === id);
  if (!x || !illusOn) return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("dirEmpty"))}</h1></section></div>`;
  const services = x.services ? x.services[lang] || x.services.en : null;
  return `<div class="wrap"><article class="art"><div class="illus"><span class="flag">${esc(t("illusFlag"))}</span><div class="muted">${esc(t("illusNote"))}</div></div>
  <div class="kick">${exType(x)} ${esc(exSub(x))}</div><h1>${esc(exTitle(x))}</h1><p class="lede">${esc(x.desc[lang] || x.desc.en)}</p>
  <div class="meta"><span>${esc([x.city, nameOf(x.country)].join(", "))}</span><span class="lab">${esc(t("screening"))}: ${esc(t("notScreened"))}</span></div>
  ${x.kind === "biz" && REGULATED.has(x.cat) ? `<div class="risk">${esc(t("regulated"))}</div>` : ""}
  <div class="btns" style="margin:14px 0">${x.kind === "event" || x.kind === "opp" ? "" : `<button class="btn tc" type="button" data-inquiry="${x.id}">${esc(t("inquiry"))}</button>`}${saveBtn("listing", x.id)}<button class="btn" type="button" data-share>${esc(t("share"))}</button><button class="btn" type="button" data-report="${x.id}">${esc(t("report"))}</button></div>
  ${services && services.length ? `<h2 style="font-size:19px;margin-top:18px">${esc(t("services"))}</h2><ul>${services.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
  ${x.area ? `<p><b>${esc(t("area"))}:</b> ${esc(x.area[lang] || x.area.en)}</p>` : ""}${x.langs ? `<p><b>${esc(t("languages"))}:</b> ${esc(x.langs)}</p>` : ""}${x.hours ? `<p><b>${esc(t("hours"))}:</b> ${esc(x.hours[lang] || x.hours.en)}</p>` : ""}
  <p class="muted">${esc(t("contactVia"))}</p></article></div>`;
}

function vJob(x){
  track(x.id, "view");
  const c = x.contact || {}, msg = encodeURIComponent(fmt(t("greetJob"), {title: x.name}));
  const btn = (k, href, solid) => `<a class="btn${solid ? " tc" : ""}" href="${esc(href)}"${/^https/.test(href) ? ` target="_blank" rel="noopener noreferrer"` : ""}>${esc(t("c_" + k))}</a>`;
  const buttons = [c.link && btn("link", c.link, true), c.whatsapp && btn("whatsapp", `https://wa.me/${c.whatsapp.replace(/\D/g, "")}?text=${msg}`, !c.link), c.phone && btn("phone", `tel:${c.phone}`),
    c.email && btn("email", `mailto:${c.email}?subject=${encodeURIComponent(x.name)}&body=${msg}`, !c.link && !c.whatsapp)].filter(Boolean).join("");
  const row = (l, v) => v ? `<p><b>${esc(l)}:</b> ${esc(v)}</p>` : "";
  return `<div class="wrap"><article class="art" data-l="${esc(x.id)}"><div class="kick"><a href="#opportunities/employment">← ${esc(t("jobs"))}</a></div>
  <h1>${esc(x.name)}</h1><p class="lede" style="font-weight:700">${esc(x.employer)} · ${esc(t("jt_" + x.jobtype))}</p>
  <div class="meta"><span>${esc([x.area || x.city, nameOf(x.country)].join(", "))}</span><span class="lab">${esc(t("screenedMark"))}</span><span>${esc(fmt(t("endsOn"), {date: fmtDate(x.expires)}))}</span></div>
  ${row(t("payL"), x.pay)}${row(t("scheduleL"), x.schedule)}${row(t("langsReqL"), x.langs_req)}${row(t("langsPlusL"), x.langs_plus)}
  <p style="white-space:pre-line">${esc(ltx(x, "desc"))}</p>
  ${buttons ? `<h2 style="font-size:19px;margin-top:18px">${esc(t("applyT"))}</h2><div class="btns" style="margin:8px 0 14px">${buttons}</div>` : ""}
  <div class="risk">${esc(t("neverPay"))}</div>
  <div class="btns" style="margin-top:12px">${saveBtn("listing", x.id)}<button class="btn" type="button" data-share>${esc(t("share"))}</button><a class="btn" href="#submit/correction">${esc(t("reportJob"))}</a></div>
  <p class="muted">${esc(fmt(t("jobScreened"), {date: fmtDate(x.screened_on)}))}</p></article></div>`;
}

function vBiz(id){
  let x = LISTINGS.find(l => l.id === id && (!l.expires || l.expires >= TODAY));
  if (!x) { const o = bzOpen(id); if (o === "wait") return `<div class="wrap"><p class="count" role="status">${esc(t("updWait"))}</p></div>`; x = o || x; }
  if (x && x.kind === "job") return vJob(x);
  if (!x) return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("dirEmpty"))}</h1></section></div>`;
  const msg = encodeURIComponent(t("greet")), c = x.contact || {};
  const btn = (k, href, solid) => `<a class="btn${solid ? " tc" : ""}" href="${esc(href)}"${/^https/.test(href) ? ` target="_blank" rel="noopener noreferrer"` : ""}>${esc(t("c_" + k))}</a>`;
  const buttons = [c.whatsapp && btn("whatsapp", `https://wa.me/${c.whatsapp.replace(/\D/g, "")}?text=${msg}`, true), c.phone && btn("phone", `tel:${c.phone}`), c.email && btn("email", `mailto:${c.email}?subject=My%20African%20Network&body=${msg}`, !c.whatsapp),
    c.website && btn("website", c.website), x.address && ["biz", "org"].includes(x.kind) && `<a class="btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name + ", " + x.address)}" target="_blank" rel="noopener noreferrer">${esc(t("onMap"))}</a>`, c.instagram && btn("instagram", c.instagram), c.facebook && btn("facebook", c.facebook)].filter(Boolean).join("");
  const services = ltx(x, "services");
  const evLine = x.kind === "event" ? `<p class="lede" style="font-weight:700">${esc(fmtDate(x.date))}${x.time ? " · " + esc(x.time) : ""} · ${esc(x.venue)}</p><p><b>${esc(t("f_org"))}:</b> ${esc(x.org)}${x.price ? ` · <b>${esc(t("f_price").split(" (")[0])}:</b> ${esc(x.price)}` : ""}</p>${x.link ? `<p><a class="btn tc" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">${esc(t("f_link").split(" ")[0])} ↗</a></p>` : ""}` : "";
  track(x.id, "view");
  return `<div class="wrap"><article class="art" data-l="${esc(x.id)}"><div class="kick"><a href="${x.kind === "offer" ? "#offers" : x.kind === "notice" ? "#community" : x.kind === "biz" ? "#find/" + x.cat : x.kind === "opp" ? "#opportunities/" + x.type : "#community" + (x.kind === "org" ? "/" + x.type : "")}">← ${esc(x.kind === "offer" ? t("offerH") : x.kind === "notice" ? t("noticeH") : x.kind === "biz" ? t("cat_" + x.cat) : x.kind === "opp" ? t("opp_" + x.type) : x.kind === "event" ? t("ev_" + x.type) : t("org_" + x.type))}</a></div>
  <div class="prof c-${x.cat || ""}">${avatar(x)}<h1>${esc(x.name)}</h1></div>${evLine}${x.kind === "opp" ? `<p><b>${esc(fmt(t("endsOn"), {date: fmtDate(x.expires)}))}</b></p>${[["f_elig", x.elig], ["f_comp", x.comp], ["f_apply", x.apply]].filter(r => r[1]).map(r => `<p><b>${esc(t(r[0]))}:</b> ${/^https:\/\//.test(r[1]) ? `<a href="${esc(r[1])}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">${esc(r[1])}</a>` : esc(r[1])}</p>`).join("")}` : ""}${x.kind === "offer" || x.kind === "notice" ? `<p><b>${esc(x.org)}</b> · ${esc(fmt(t("endsOn"), {date: fmtDate(x.expires)}))}${x.code ? ` · <b>${esc(x.code)}</b>` : ""}</p>${x.link ? `<p><a class="btn tc" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">${esc(t("c_website"))} ↗</a></p>` : ""}` : ""}${x.auto ? "" : trBar(srcLang(x))}<p class="lede" data-trs lang="${x.auto ? lang : srcLang(x) || lang}">${esc(ltx(x, "desc"))}</p>
  <div class="meta"><span>${esc([x.area || x.city, nameOf(x.country)].join(", "))}</span><span class="lab">${esc(mark(x))}</span></div>
  ${buttons ? `<h2 style="font-size:19px;margin-top:18px">${esc(t("contactT"))}</h2><div class="btns" style="margin:8px 0 14px">${buttons}</div>` : ""}
  <div class="btns">${saveBtn("listing", x.id)}<a class="btn" target="_blank" rel="noopener" href="${esc(waShare(x.name, bizUrl(x.id)))}">${ci("wa")}${esc(t("shareWa"))}</a><button class="btn" type="button" data-share>${esc(t("share"))}</button>${x.kind === "biz" ? `<a class="btn" href="#sign/${esc(x.id)}">${esc(t("qrB"))}</a>` : ""}</div>
  ${(x.photos || []).length ? `<h2 style="font-size:19px;margin-top:18px">${esc(t("photosT"))}</h2><div class="gal">${x.photos.map(i => `<img src="${imgUrl(i)}" alt="${esc(x.name)}" loading="lazy">`).join("")}</div>` : ""}
  ${x.kind === "biz" ? (() => { const l = realIn(null, y => y.biz === x.id || (y.kind === "job" && norm(y.employer) === norm(x.name) && y.city === x.city)); return l.length ? `<h2 style="font-size:19px;margin-top:18px">${esc(t("fromBiz"))}</h2><ul class="cards">${l.map(realItem).join("")}</ul>` : ""; })() : ""}
  ${services && services.length ? `<h2 style="font-size:19px;margin-top:18px">${esc(t("services"))}</h2><ul data-trs lang="${srcLang(x, "services") || lang}">${services.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
  ${x.address ? `<p><b>${esc(t("address"))}:</b> <bdi>${esc(x.address)}</bdi></p>` : ""}${c.phone ? `<p><b>${esc(t("telL"))}:</b> <a href="tel:${esc(c.phone)}" dir="ltr">${esc(telFmt(c.phone, x.country))}</a></p>` : ""}${x.langs ? `<p><b>${esc(t("languages"))}:</b> ${esc(x.langs)}</p>` : ""}${isRaw(x) && REGULATED.has(x.cat) ? `<div class="risk">${esc(t("rawReg"))}</div>` : ""}${ltx(x, "hours") ? `<p><b>${esc(t("hours"))}:</b> ${esc(ltx(x, "hours"))}</p>` : ""}${x.licence ? `<p><b>${esc(t("quals"))}:</b> ${esc(x.licence)}</p>` : ""}
  ${isPub(x) ? `<div class="note" style="margin-top:18px"><b>${esc(t("k_claim"))}</b><p style="margin:6px 0 10px">${esc(t("claimP"))}</p><div class="btns"><a class="btn solid" href="#claim/${esc(x.id)}">${esc(t("claimBtn"))}</a><a class="btn" href="#submit/correction">${esc(t("reportWrong"))}</a></div></div>` : ""}${x.kind === "biz" ? `<div class="panel" style="margin-top:12px"><div><h3>${esc(t("emplH"))}</h3><p>${esc(t("hireP"))}</p><a class="btn" href="#submit/job/${esc(x.id)}">${esc(t("postJob"))}</a></div></div>` : ""}
  ${bzProof(x)}<p class="muted"${x.auto ? " hidden" : ""}>${esc(fmt(t(["screenedOn", "publicOn", "rawOn"][lvl(x)]), {date: fmtDate(x.added_on || x.checked_on || x.screened_on)}))} <a href="#submit/correction" style="text-decoration:underline">${esc(t(isPub(x) ? "publicOwner" : "k_correction"))}</a></p></article></div>`;
}



function vPlay(){
  const items = ARTICLES.filter(a => a.section === "play" || a.section === "stories" || a.format === "explainer");
  return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("playT"))}</h1><p class="lede">${esc(t("playP"))}</p></section><ul class="list guides">${items.map(guideItem).join("")}</ul></div>`;
}

// article reader: same approved content, sources and notices as the live site
const BODY = {};
function inline(x, slug){ return esc(x).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\[(\d+)\]/g, (_, n) => `<a class="ref" href="#guide/${slug}" data-src="${n}">[${n}]</a>`); }
function md(src, slug){
  const out = []; let list = null, para = [];
  const fp = () => { if (para.length) { out.push(`<p>${inline(para.join(" "), slug)}</p>`); para = []; } };
  const fl = () => { if (list) { out.push(`<ul>${list.map(li => `<li>${inline(li, slug)}</li>`).join("")}</ul>`); list = null; } };
  for (const raw of src.split("\n")) { const l = raw.trim();
    if (!l) { fp(); fl(); continue; }
    if (l.startsWith("## ")) { fp(); fl(); out.push(`<h2>${inline(l.slice(3), slug)}</h2>`); continue; }
    if (l.startsWith("- ")) { fp(); (list = list || []).push(l.slice(2)); continue; }
    fl(); para.push(l); }
  fp(); fl(); return out.join("");
}
function vGuide(slug){
  const a = ARTICLES.find(x => x.slug === slug);
  if (!a) return `<div class="wrap"><p>${esc(t("loadErr"))}</p></div>`;
  const full = BODY[slug];
  if (!full) {
    fetch(`content/${slug}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => { BODY[slug] = d; if (location.hash === "#guide/" + slug) render(); })
      .catch(() => { const l = document.querySelector(".art .loading"); if (l) l.textContent = t("loadErr"); });
  }
  const x = full ? full.t[lang] || full.t.en : null;
  return `<div class="wrap"><article class="art"><div class="kick"><a href="javascript:history.back()">← ${esc(t("back"))}</a> · ${esc(where(a))}</div>
  <h1 lang="${ttLang(a)}">${esc(tt(a).title)}</h1><p class="lede" lang="${ttLang(a)}">${esc(tt(a).excerpt)}</p>
  <div class="who ed"><b>${ci("study")}${esc(t("edLab"))}</b><span>${esc(t("edExp"))}</span></div><div class="byline"><b>${esc(t("fmt_" + a.format) || "")}</b><span class="muted">${esc(a.status === "published" && a.approvedBy ? fmt(t("approvedOn"), {name: a.approvedBy, date: fmtDate(a.published)}) : t("awaiting"))}</span></div>
  <div class="btns">${saveBtn("guide", a.slug)}<button class="btn" type="button" data-share>${esc(t("share"))}</button>${a.watchUrl ? `<a class="btn tc" href="${esc(a.watchUrl)}" target="_blank" rel="noopener noreferrer">${esc(t("watch"))} ↗</a>` : ""}</div>
  <div class="note">${esc(fmt(t("changeNote"), {date: fmtDate(a.checked)}))}</div>
  ${x ? `${trBar(ttLang(a))}<div class="body" data-trs lang="${ttLang(a)}" dir="${L10N[ttLang(a)].dir}">${md(x.body, slug)}</div>${x.disclaimer ? `<p class="muted">${esc(x.disclaimer)}</p>` : ""}
  <h2 style="font-size:20px;margin-top:22px" id="src">${esc(t("sourcesT"))}</h2><ol class="srcs">${full.sources.map(s => `<li id="src-${s.n || ""}">${/^https?:\/\/([\w-]+\.)*(apme\.cm|douanes-senegal\.com)\//.test(s.url) ? `${esc(lang === "fr" ? (s.title_fr || s.label_fr || s.title || s.url) : (s.title_en || s.label_en || s.title || s.url))} ↗ <small class="muted">(${esc(t("heldSrc"))})</small>` : `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(lang === "fr" ? (s.title_fr || s.label_fr || s.title || s.url) : (s.title_en || s.label_en || s.title || s.url))} ↗</a>`} <span class="muted">${esc(s.organization || s.publisher || "")}</span></li>`).join("")}</ol>` : `<p class="loading muted">${esc(t("loading"))}</p>`}
  </article></div>`;
}

// My space: optional preferences, saved items, my submissions
function vMe(flash){
  const opts = (list, v) => list.slice().sort((a, b) => nameOf(a.iso2).localeCompare(nameOf(b.iso2), lang)).map(c => `<option value="${c.iso2}"${c.iso2 === v ? " selected" : ""}>${esc(nameOf(c.iso2))}</option>`).join("");
  const savedHtml = saved.map(s => { if (s.kind === "guide") { const a = ARTICLES.find(x => x.slug === s.id); return a ? guideItem(a) : ""; } if (s.kind === "info") return savedInfo(s); const real = LISTINGS.find(l => l.id === s.id); if (real) return realItem(real); const x = EXAMPLES.find(e => e.id === s.id); return x && illusOn ? exItem(x) : ""; }).join("");
  return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("meT"))}</h1><p class="lede">${esc(t("meP"))}</p></section>
  ${flash ? `<div class="empty" role="status"><b>${esc(flash)}</b></div>` : ""}
  <form class="sub" data-me>
    <div class="f row"><div><label for="me-o">${esc(t("origin"))}</label><select id="me-o" name="origin"><option value=""></option>${opts(AFRICA, me.origin)}</select></div>
    <div><label for="me-d">${esc(t("dest"))}</label><select id="me-d" name="dest"><option value=""></option><optgroup label="Diaspora">${opts(PRIORITY.concat(OTHER), me.dest)}</optgroup><optgroup label="Africa">${opts(AFRICA, me.dest)}</optgroup></select></div></div>
    <div class="f"><label for="me-c">${esc(t("city"))}</label><input id="me-c" name="city" type="text" value="${esc(me.city)}"></div>
    <fieldset class="f"><legend>${esc(t("situations"))}</legend><div class="situ">${["newcomer","student","entrepreneur","jobseeker","professional","returning","established"].map(s => `<label><input type="radio" name="situation" value="${s}"${me.situation === s ? " checked" : ""}>${esc(t("s_" + s))}</label>`).join("")}</div></fieldset>
    <fieldset class="f"><legend>${esc(t("intT"))}</legend><div class="situ">${ICATS.map(k => `<label><input type="checkbox" name="interests" value="${k}"${(me.interests || []).includes(k) ? " checked" : ""}>${esc(t("u_" + k))}</label>`).join("")}</div></fieldset>
    <div class="btns"><button class="btn solid" type="submit">${esc(t("savePrefs"))}</button><button class="btn" type="button" data-forget>${esc(t("resetPrefs"))}</button></div>
  </form>
  ${watchList()}<section class="sec">${secH(t("savedT"), null)}${savedHtml ? `<ul class="cards guides">${savedHtml}</ul>` : `<p class="muted">${esc(t("savedNone"))}</p>`}</section>
  ${mineL.length ? `<section class="sec" id="mine">${secH(t("mineH"), null)}<p class="muted" style="margin-top:0">${esc(t("mineP"))}</p><div class="tiles">${mineL.slice().reverse().map(m => tile("#manage/" + m.id + "/" + m.key, m.kind === "job" ? "pro" : m.kind === "request" ? "chat" : "all", m.title, t("k_" + m.kind))).join("")}</div></section>` : ""}
  ${LIVE ? `<section class="sec">${secH(t("addT"), null)}${quickBar()}</section>` : ""}
  <section class="sec" id="my-subs"${LIVE ? " hidden" : ""}>${secH(t("subsT"), null)}${subs.length ? `<ul class="list">${subs.slice().reverse().map(s => `<li class="item"><span class="type opp">${esc(t("k_" + s.kind))}</span><b>${esc(s.title)}</b><span class="meta"><span class="lab">${esc(t("pending"))}</span><span>${esc(fmtDate(s.on))}</span><span>${esc(t("previewOnly"))}</span></span></li>`).join("")}</ul>` : `<p class="muted">${esc(t("subsNone"))}</p>`}
  <div class="btns">${["business","organization","event","opportunity","request"].map(k => submitBtn(k, t("k_" + k))).join("")}</div></section></div>`;
}

// submission forms (journey 4)
function field(name, label, type, opt){
  opt = opt || {};
  const req = opt.req ? ` required aria-required="true"` : "";
  const lab = `<label for="f-${name}">${esc(label)}${opt.req ? " *" : ""}${opt.private ? ` <span class="private">${esc(t("privTag"))}</span>` : ""}</label>`;
  const help = opt.help ? `<small>${esc(opt.help)}</small>` : "";
  if (type === "select") return `<div class="f">${lab}<select id="f-${name}" name="${name}"${req}><option value=""></option>${opt.options.map(([v, l]) => `<option value="${v}"${v === opt.value ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>${help}</div>`;
  if (type === "textarea") return `<div class="f">${lab}<textarea id="f-${name}" name="${name}" maxlength="${opt.max || 2000}"${req}></textarea>${help}</div>`;
  return `<div class="f">${lab}<input id="f-${name}" name="${name}" type="${type}"${opt.value ? ` value="${esc(opt.value)}"` : ""}${opt.list ? ` list="dl-${name}"` : ""}${type === "number" ? ` min="0" step="any" inputmode="decimal"` : ""}${opt.min ? ` min="${opt.min}"` : ""}${opt.maxd ? ` max="${opt.maxd}"` : ""}${type === "url" ? ` pattern="https://.*" placeholder="https://"` : ""}${req}>${opt.list ? `<datalist id="dl-${name}">${[...new Set(opt.list)].map(v => `<option value="${esc(v)}">`).join("")}</datalist>` : ""}${help}</div>`;
}
const countrySel = () => ALL.slice().sort((a, b) => nameOf(a.iso2).localeCompare(nameOf(b.iso2), lang)).map(c => [c.iso2, nameOf(c.iso2)]);
const check = (name, label) => `<label class="chk"><input type="checkbox" name="${name}" required> <span>${esc(label)} *</span></label>`;
// Founding-partner forms (Montréal/Laval pilot). On the live site they post to Netlify Forms: the
// submission waits privately in the founder's Netlify account; nothing is public until he approves it
// and the public fields are published (tools/listing_from_submission.py). Private fields never reach
// the public site or the repository.
Object.assign(T.en, {askConsent:"Publish my first name, my city and my question. My email stays private and is used only to send me replies. I can ask to remove the question at any time.", oppConsent:"I may publish this opportunity, and I allow My African Network to show the parts that are not marked private. I can ask to correct or remove it at any time.", replyConsent:"Pass my message and my email to the person who asked."});
Object.assign(T.fr, {askConsent:"Publiez mon prénom, ma ville et ma question. Mon courriel reste privé et sert uniquement à m’envoyer les réponses. Je peux demander le retrait de la question à tout moment.", oppConsent:"J’ai le droit de publier cette opportunité et j’autorise My African Network à afficher ce qui n’est pas marqué privé. Je peux demander sa correction ou son retrait à tout moment.", replyConsent:"Transmettez mon message et mon courriel à la personne qui a posé la question."});
const BLOCKED = /\b(visas?|immigration guarantee|garanti|loans?|prets?|invest(ment)? return|rendement|money transfer|transfert d.argent|donations?|fundrais\w*|cagnotte|crypto|forex)\b/;
const PILOT = ["job", "business", "organization", "event", "correction", "claim", "opportunity", "request", "alert", "reply", "offer", "notice", "digest"];
function vClaim(id){
  let x = LISTINGS.find(l => l.id === id && l.kind === "biz" && isPub(l)); if (!x) { const o = bzOpen(id); if (o === "wait") return `<div class="wrap"><p class="count" role="status">${esc(t("updWait"))}</p></div>`; x = o || x; }
  return x ? vSubmit("claim", x) : `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("k_claim"))}</h1><p class="lede">${esc(t("claimUnknown"))}</p><div class="btns" style="margin-top:16px"><a class="btn solid" href="#find">${esc(t("navExplore"))}</a></div></section></div>`;
}
function vSubmit(kind, claimed, param){
  const now = place_();
  if (kind === "claim" && !claimed) return vClaim("");
  const open = k => !LIVE || PILOT.includes(k);
  if (!kind) return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("addT"))}</h1><p class="lede">${esc(t("addP"))}</p>${LIVE ? `<p class="muted">${esc(t("pilotNote"))}</p>` : ""}</section><ul class="list guides">${["business","job","request","offer","event","notice","opportunity","organization"].map(k => `<li><a class="item" href="#submit/${k}"><b>${esc(t("k_" + k))} →</b><span class="meta">${esc(t("kp_" + k))}${open(k) ? "" : " · " + esc(t("later"))}</span></a></li>`).join("")}</ul>
    <p style="margin-top:18px"><a class="btn" href="#submit/correction">${esc(t("k_correction"))}</a></p></div>`;
  const C = countrySel();
  const at = (kind === "job" || kind === "offer") && param ? (LISTINGS.find(l => l.id === param) || {}) : now;
  const place = field("country", t("f_country"), "select", {req: kind !== "alert", options: C, value: at.country}) + field("city", t("f_city"), "text", {req: kind !== "alert", value: at.city, list: CITIES.map(c => c.city)});
  const common = place;
  const contacts = field("whatsapp", t("f_whatsapp"), "tel", {help: t("f_intl")}) + field("phone", t("f_phone"), "tel", {help: t("f_intl")}) + field("email_public", t("f_email"), "email")
    + field("website", t("f_site"), "url") + field("instagram", "Instagram", "url") + field("facebook", "Facebook", "url");
  const address = field("address", t("f_address"), "text") + `<label class="chk"><input type="checkbox" name="address_public" value="yes"> <span>${esc(t("f_addressPublic"))}</span></label>`;
  const privateBlock = (reg) => `<h2 style="font-size:19px;margin:22px 0 4px">${esc(t("privT"))}</h2><p class="muted" style="margin:0">${esc(t("privP"))}</p>`
    + field("owner_name", t("f_ownerName"), "text", {req: 1, private: 1}) + field("owner_role", t("f_ownerRole"), "text", {private: 1}) + field("owner_email", t("f_contact"), "email", {req: 1, private: 1}) + field("owner_phone", t("f_ownerPhone"), "tel", {private: 1})
    + (reg ? field(reg, t("f_" + reg), "text", {private: 1, help: t("f_" + reg + "Help")}) : "") + field("heard", t("f_heard"), "text", {private: 1});
  const consent = `<div class="note" style="font-size:14.5px"><b>${esc(t("consentT"))}</b><br>${esc(t("consentText"))}</div><input type="hidden" name="consent_version" value="pilot-2026-12-23-${lang}"><label class="chk"><input type="checkbox" name="consent" value="yes" required> <span>${esc(t("f_consent"))} *</span></label>`;
  const consentOf = k => `<input type="hidden" name="consent_version" value="${k}-2026-12-23-${lang}"><label class="chk"><input type="checkbox" name="consent" value="yes" required> <span>${esc(t(k))} *</span></label>`;
  const [pType, ...pRest] = String(param || "").split("/"), fromBiz = at.kind === "biz" ? `<input type="hidden" name="biz" value="${esc(at.id)}">` : "";
  let body = "";
  if (kind === "business") body = field("name", t("f_name"), "text", {req: 1}) + field("category", t("f_category"), "select", {req: 1, options: BIZ_CATS.filter(c => c !== "realestate" && c !== "health").map(c => [c, t("cat_" + c)])})
    + `<div id="reg-note" hidden><div class="risk">${esc(t("r_quals"))}</div>${field("licence", t("f_quals"), "text", {help: t("regulated")})}</div>`
    + field("desc", t("f_desc"), "textarea", {req: 1, max: 600}) + place + field("area", t("f_area"), "text") + address + field("services", t("f_services"), "text", {req: 1}) + field("langs", t("f_langs"), "text", {req: 1})
    + contacts + field("hours", t("f_hours"), "text") + `<div class="f"><label>${esc(t("f_photos"))}</label><small>${esc(t("f_photosLater"))}</small></div>`
    + privateBlock("neq") + check("owner", t("f_owner")) + consent;
  if (kind === "organization") body = field("name", t("f_name"), "text", {req: 1}) + field("type", t("f_type"), "select", {req: 1, options: ORG_TYPES.map(c => [c, t("org_" + c)])}) + field("desc", t("f_desc"), "textarea", {req: 1, max: 600})
    + place + field("area", t("f_area"), "text") + address + field("activities", t("f_activities"), "text", {req: 1}) + field("langs", t("f_langs"), "text", {req: 1}) + contacts
    + `<div class="risk">${esc(t("r_nofund"))}</div>` + privateBlock("registration") + check("owner", t("f_owner")) + consent;
  if (kind === "event") body = field("name", t("f_title"), "text", {req: 1}) + field("org", t("f_org"), "text", {req: 1}) + field("type", t("f_type"), "select", {req: 1, options: EV_TYPES.map(c => [c, t("ev_" + c)])})
    + `<div class="f row"><div>${field("date", t("f_date"), "date", {req: 1, min: TODAY})}</div><div>${field("time", t("f_time"), "time")}</div></div>` + place + field("venue", t("f_venue"), "text", {req: 1})
    + field("desc", t("f_desc"), "textarea", {req: 1, max: 600}) + field("price", t("f_price"), "text") + field("link", t("f_link"), "url") + field("langs", t("f_langs"), "text")
    + privateBlock(null) + consent;
  if (kind === "job") body = fromBiz + field("name", t("f_jobTitle"), "text", {req: 1}) + field("employer", t("f_employer"), "text", {req: 1, value: at.kind === "biz" ? at.name : ""}) + field("jobtype", t("f_jobtype"), "select", {req: 1, options: JOB_TYPES.map(c => [c, t("jt_" + c)])})
    + field("industry", t("f_industry"), "select", {req: 1, options: INDS.map(k => [k, t("i_" + k)])}) + field("experience", t("f_exp"), "select", {req: 1, options: EXPS.map(k => [k, t("x_" + k)])}) + place + `<small class="muted">${esc(t("f_frHint"))}</small>` + field("area", t("f_area"), "text")
    + field("pay", t("f_pay"), "text", {req: 1, help: t("f_payHelp")}) + `<div class="f row"><div>${field("pay_min", t("f_paymin"), "number", {help: t("f_paymin_h")})}</div><div>${field("pay_per", t("f_payper"), "select", {options: Object.keys(PER).map(k => [k, t("per_" + k)])})}</div></div>` + field("schedule", t("f_schedule"), "text") + field("langs_req", t("f_langsReq"), "text", {help: t("f_langsReqHelp")}) + field("langs_plus", t("f_langsPlus"), "text")
    + field("desc", t("f_jobDesc"), "textarea", {req: 1, max: 2000})
    + `<h2 style="font-size:19px;margin:22px 0 4px">${esc(t("f_applyT"))}</h2><p class="muted" style="margin:0">${esc(t("f_applyP"))}</p>` + field("whatsapp", t("f_whatsapp"), "tel", {help: t("f_intl")}) + field("phone", t("f_phone"), "tel", {help: t("f_intl")}) + field("email_public", t("f_email"), "email") + field("link", t("f_applyLink"), "url")
    + field("expiry", t("f_jobExpiry"), "date", {req: 1, min: TODAY, maxd: new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10), help: t("f_jobExpiryHelp")})
    + privateBlock("bizreg") + check("lawful", t("j_lawful")) + check("nofee", t("j_nofee")) + check("nondisc", t("j_nondisc"))
    + `<div class="note" style="font-size:14.5px"><b>${esc(t("consentT"))}</b><br>${esc(t("jobConsent"))}</div><input type="hidden" name="consent_version" value="jobs-2026-12-23-${lang}"><label class="chk"><input type="checkbox" name="consent" value="yes" required> <span>${esc(t("f_consent"))} *</span></label>`;
  if (kind === "correction") body = field("profile", t("f_profile"), "text", {req: 1}) + field("request", t("f_requestType"), "select", {req: 1, options: [["correction", t("rq_correction")], ["removal", t("rq_removal")], ["report", t("rq_report")]]})
    + field("details", t("f_details"), "textarea", {req: 1, max: 1500}) + field("owner_email", t("f_replyEmail"), "email", {req: 1, private: 1});
  if (kind === "claim") body = `<input type="hidden" name="listing_id" value="${esc(claimed.id)}"><div class="f"><label for="f-business">${esc(t("f_claimBiz"))}</label><input id="f-business" name="business" type="text" readonly value="${esc(claimed.name + " · " + (claimed.area || claimed.city))}"></div>`
    + field("proof", t("f_proof"), "select", {req: 1, options: [["phone", t("pf_phone")], ["email", t("pf_email")], ["site", t("pf_site")], ["other", t("pf_other")]]}) + `<div class="note" style="font-size:14.5px">${esc(t("claimHow"))}</div>`
    + field("details", t("f_changes"), "textarea", {max: 1500, help: t("f_changesHelp")}) + `<label class="chk"><input type="checkbox" name="logo" value="yes"> <span>${esc(t("f_logoOk"))}</span></label>`
    + privateBlock(null) + check("owner", t("f_owner")) + consent;
  if (kind === "opportunity") body = `<div class="risk">${esc(t("r_blocked"))}</div>` + field("type", t("f_type"), "select", {req: 1, options: OPP_OPEN.map(c => [c, t("opp_" + c)]), value: param}) + field("name", t("f_title"), "text", {req: 1}) + field("desc", t("f_desc"), "textarea", {req: 1}) + common
    + field("elig", t("f_elig"), "text") + field("comp", t("f_comp"), "text") + field("apply", t("f_apply"), "text", {req: 1}) + field("expiry", t("f_expiry"), "date", {req: 1, min: TODAY}) + privateBlock(null) + check("nondisc", t("f_nondisc")) + check("accurate", t("f_accurate")) + consentOf("oppConsent");
  if (kind === "request") body = field("type", t("f_kind"), "select", {req: 1, options: ASKS.map(k => [k, t("q_" + k)]), value: pType}) + field("name", t("f_ask"), "text", {req: 1, value: pRest.join("/")}) + field("desc", t("f_more"), "textarea", {req: 1, max: 1000}) + field("first", t("f_first"), "text", {req: 1}) + place
    + field("owner_email", t("f_replyEmail"), "email", {req: 1, private: 1}) + `<div class="risk">${esc(t("r_blocked"))}</div>` + consentOf("askConsent");
  if (kind === "offer") body = fromBiz + field("name", t("f_offerTitle"), "text", {req: 1}) + field("org", t("f_offerOrg"), "text", {req: 1, value: at.kind === "biz" ? at.name : ""}) + field("desc", t("f_desc"), "textarea", {req: 1, max: 600}) + place + field("expiry", t("f_until"), "date", {req: 1, min: TODAY, maxd: new Date(Date.now() + 120 * 864e5).toISOString().slice(0, 10)}) + field("code", t("f_code"), "text") + field("whatsapp", t("f_whatsapp"), "tel", {help: t("f_intl")}) + field("link", t("f_site"), "url") + privateBlock(null) + consentOf("offerConsent");
  if (kind === "notice") body = field("name", t("f_noticeTitle"), "text", {req: 1}) + field("org", t("f_name"), "text", {req: 1}) + field("desc", t("f_desc"), "textarea", {req: 1, max: 1000}) + place + field("expiry", t("f_until"), "date", {req: 1, min: TODAY, maxd: new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10)}) + field("link", t("f_site"), "url") + privateBlock(null) + consentOf("noticeConsent");
  if (kind === "digest") body = field("owner_email", t("alertEmail"), "email", {req: 1}) + place + consentOf("digestConsent");
  if (kind === "alert") body = field("owner_email", t("alertEmail"), "email", {req: 1}) + field("keyword", t("j_q"), "text", {value: jf.q}) + place + field("industry", t("j_ind"), "select", {options: INDS.map(k => [k, t("i_" + k)]), value: jf.ind}) + field("jobtype", t("f_jobtype"), "select", {options: JOB_TYPES.map(k => [k, t("jt_" + k)]), value: jf.type})
    + field("experience", t("j_exp"), "select", {options: EXPS.map(k => [k, t("x_" + k)]), value: jf.exp}) + field("langs", t("j_lang"), "text", {value: jf.lang}) + `<div class="f row"><div>${field("pay_min", t("j_min"), "number", {value: jf.min})}</div><div>${field("pay_per", t("f_payper"), "select", {options: Object.keys(PER).map(k => [k, t("per_" + k)]), value: jf.min ? jf.per : ""})}</div></div>` + consentOf("alertConsent");
  if (kind === "reply") { const x = LISTINGS.find(l => l.id === param && l.kind === "ask"); if (!x) return vCommunity(""); body = `<input type="hidden" name="ask_id" value="${esc(x.id)}">` + field("ask", t("f_replyTo"), "text", {value: x.name}).replace("<input", "<input readonly") + field("desc", t("f_msg"), "textarea", {req: 1, max: 1500}) + field("owner_name", t("f_ownerName"), "text", {req: 1}) + field("owner_email", t("alertEmail"), "email", {req: 1}) + consentOf("replyConsent"); }
  const closed = LIVE && !PILOT.includes(kind);
  return `<div class="wrap"><section class="hero"><div class="kick">${claimed ? `<a href="#biz/${esc(claimed.id)}">← ${esc(claimed.name)}</a>` : `<a href="#submit">← ${esc(t("addT"))}</a>`}</div><h1 class="big">${esc(t("k_" + kind))}</h1><p class="lede">${esc(["correction", "claim", "opportunity", "request", "alert", "reply", "offer", "notice", "digest"].includes(kind) ? tm("kp_" + kind) : kind === "job" ? t("kp_job") : t("addP"))}</p>${kind === "job" ? `<p class="muted">${esc(t("jobNote"))}</p>` : LIVE && ["business", "organization", "event"].includes(kind) ? `<p class="muted">${esc(t("pilotNote"))}</p>` : ""}</section>
  ${closed ? `<div class="empty" role="note"><b>${esc(t("closedT"))}</b><p>${esc(t("closedP"))}</p><div class="btns">${submitBtn("job", t("postJob"), true)}${submitBtn("business", t("listBiz"))}${submitBtn("event", t("addEvent"))}</div></div>` : ""}
  <form class="sub"${closed ? " hidden" : ""} name="${LIVE ? "partner-" + kind : kind}" data-submit="${kind}" novalidate><input type="hidden" name="form-name" value="partner-${kind}"><input type="hidden" name="lang" value="${lang}"><p hidden><label>Leave empty <input name="bot-field"></label></p>${body}<p class="muted" style="font-size:13.5px">* ${esc(t("required"))}</p><div class="btns"><button class="btn solid" type="submit"${closed ? " disabled" : ""}>${esc(closed ? t("closedT") : kind === "correction" ? t("send") : kind === "claim" ? t("claimSend") : kind === "alert" ? t("alertSend") : kind === "digest" ? t("weekSub") : kind === "reply" ? t("send") : t("submit"))}</button></div><div id="form-err" class="err" role="alert"></div></form></div>`;
}

function vJourneys(){
  const j = (n, title, preset, steps) => `<section class="journey"><div class="kick">${n}</div><h2 style="font-size:22px">${esc(title)}</h2><ol>${steps.map(s => `<li>${s}</li>`).join("")}</ol><a class="btn solid" href="#" data-preset="${preset}">${esc(t("jStart"))} →</a></section>`;
  const L = (h, txt) => `<a href="${h}">${esc(txt)}</a>`;
  const fr = lang === "fr";
  return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("jT"))}</h1><p class="lede">${esc(t("jP"))}</p></section>
  ${j("1", t("j1"), "SN|CA|Montréal|newcomer|#home", [fr ? "L’accueil s’ouvre sur Montréal : « Commencer ici » propose les vrais guides (30 premiers jours, logement, banque, transport)." : "Home opens on Montréal: “Start here” lists the real guides (first 30 days, housing, bank, transit).",
    L("#guide/first-30-days-montreal", fr ? "Lire le guide des 30 premiers jours" : "Read the first-30-days guide") + (fr ? " — sources et date de recherche affichées." : " — sources and research date shown."),
    L("#need/community", fr ? "Communauté et foi" : "Community & faith") + (fr ? " : aucune organisation vérifiée encore ; invitation à s’inscrire ; exemple illustratif signalé." : ": no screened organization yet; invitation to join; flagged illustrative example."),
    fr ? "Enregistrer un guide, puis le retrouver dans " + L("#me", "Mon espace") + "." : "Save a guide, then find it in " + L("#me", "My space") + "."])}
  ${j("2", t("j2"), "CM|FR|Paris|student|#need/study", [fr ? "Études à Paris : guides réels (diplômes, Erasmus Mundus, France Travail) + bourses et mentorat (vides ou illustratifs)." : "Study in Paris: real guides (diploma recognition, Erasmus Mundus, France Travail) + scholarships and mentorship (empty or illustrative).",
    L("#opportunities/scholarship", fr ? "Bourses" : "Scholarships") + " · " + L("#opportunities/mentorship", fr ? "Mentorat" : "Mentorship"),
    L("#need/work", fr ? "Trouver un emploi" : "Find work") + (fr ? " : guides emploi et opportunités d’emploi." : ": work guides and job opportunities.")])}
  ${j("3", t("j3"), "||||#search/" + encodeURIComponent(fr ? "tresses Laval" : "braids Laval"), [fr ? "Rechercher « tresses Laval » : My African Network comprend le besoin (beauté et coiffure) et le lieu (Laval)." : "Search “braids Laval”: My African Network understands the need (beauty & hair) and the place (Laval).",
    fr ? "Annuaire : 0 fiche vérifiée, dit honnêtement ; l’exemple illustratif montre une fiche complète." : "Directory: 0 screened listings, said honestly; the illustrative example shows a full profile.",
    L("#listing/ex-salon", fr ? "Ouvrir la fiche exemple" : "Open the example profile") + (fr ? " : services, langues, zone, demande, enregistrement, partage, signalement." : ": services, languages, area, inquiry, save, share, report.")])}
  ${j("4", t("j4"), "||||#submit/business", [L("#submit/business", t("k_business")) + (fr ? " : gratuit ; catégories réglementées vérifiées ; coordonnées privées ; consentement." : ": free; regulated categories checked; private contact; consent."),
    L("#submit/organization", t("k_organization")) + (fr ? " : activités, liens publics ; pas de collecte de fonds sur My African Network." : ": activities and public links; no fundraising on My African Network."),
    L("#submit/event", t("k_event")) + " · " + L("#submit/opportunity", t("k_opportunity")) + (fr ? " : date d’expiration obligatoire, non-discrimination, catégories interdites." : ": expiry required, non-discrimination, blocked categories."),
    fr ? "Après envoi : « En attente de vérification » dans " + L("#me", "Mon espace") + " ; rien n’est public avant approbation." : "After submitting: “Pending screening” in " + L("#me", "My space") + "; nothing is public before approval."])}
  </div>`;
}

{{NETWORK_JS}}
{{INTEL_JS}}
{{EXT_JS}}
// --- router ---------------------------------------------------------------------------------
function render(flash){
  if (place.country) bzLoad(place.country);
  document.documentElement.lang = lang; document.documentElement.dir = L10N[lang].dir;
  // addresses from the previous site keep working
  const old = location.hash;
  if (old.startsWith("#place/")) { setPlace(old.slice(7, 9).toUpperCase(), ""); history.replaceState(null, "", "#explore"); }
  else if (old === "#contribute-page" || old === "#contribute") history.replaceState(null, "", "#submit");
  else if (["#article", "#guides", "#stories", "#businesses", "#destinations", "#resources", "#how", "#credits"].includes(old)) history.replaceState(null, "", old === "#businesses" ? "#find" : old === "#destinations" ? "#explore" : old === "#stories" ? "#play" : "#home");
  if (!location.hash.startsWith("#manage/")) dash = null;
  if (LIVE && (old === "#journeys" || old.startsWith("#listing/"))) history.replaceState(null, "", "#home");
  const h = decodeURIComponent(location.hash.slice(1) || "home"), [r, a] = [h.split("/")[0], h.split("/").slice(1).join("/")];
  const views = {home: vHome, need: () => vNeed(a), explore: vExplore, find: () => vFind(a), listing: () => vListing(a), opportunities: () => vOpps(a), community: () => vCommunity(a),
    suggest: () => vSuggest(a), data: vData, play: vPlay, search: () => vSearch(a), guide: () => vGuide(a), biz: () => vBiz(a), me: () => vMe(flash), submit: () => { const [k, ...x] = a.split("/"); return vSubmit(k, null, x.join("/")); }, reply: () => vSubmit("reply", null, a), claim: () => vClaim(a), journeys: vJourneys, ask: () => vAsk(a), offers: vOffers, weekly: vWeekly, founding: vFounding, privacy: vPrivacy, manage: () => vManage(a), desk: vDesk, updates: () => vUpdates(a), today: vToday, info: () => vInfo(a), sign: () => vSign(a)};
  { const h2 = langNote() + browseBar() + (views[r] || vHome)(); $("view").innerHTML = isRtl(lang) ? h2.replace(/[→←]/g, c => c === "→" ? "←" : "→") : h2; }
  const on = document.querySelector(".chips [aria-pressed=true]"); if (on) on.parentElement.scrollLeft = Math.max(0, on.offsetLeft - on.parentElement.offsetLeft - 24);
  const nav = {need: "home", find: "explore", listing: "explore", biz: "explore", claim: "explore", need: "explore", guide: "explore", play: "explore", search: "explore", reply: "community", ask: "community", weekly: "community", offers: "explore", founding: "home", privacy: "home", manage: "me", desk: "me", sign: "explore", updates: "explore", today: "home", info: "explore", submit: {job: "opportunities", opportunity: "opportunities", alert: "opportunities", request: "community", event: "community", organization: "community", notice: "community", digest: "community", offer: "explore", business: "explore"}[a.split("/")[0]] || "me", journeys: "home"}[r] || r;
  document.querySelectorAll("[data-nav]").forEach(x => { if (x.dataset.nav === nav) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); });
  document.querySelectorAll("[data-t]").forEach(x => { x.textContent = t(x.dataset.t); });
  document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang)); { const o = $("lang-more"), x = lang !== "en" && lang !== "fr"; document.documentElement.toggleAttribute("data-more", x); o.setAttribute("aria-pressed", x); o.setAttribute("aria-label", t("langT") + ": " + L10N[lang].n); o.querySelector("span").textContent = x ? lang.toUpperCase() : "+" + (Object.keys(L10N).length - 2); }
  $("place-label").textContent = place.country ? place.city || nameOf(place.country) : t("choosePlace");
  if (!LIVE) $("illus-toggle").textContent = illusOn ? t("illusOn") : t("illusOff");
  document.querySelector('meta[name="description"]').content = t("metaDesc");
  $("foot").innerHTML = `<p><b>My African Network</b></p><p>${esc(t("foot1"))} ${esc(t("footBeta"))}</p><div class="fl"><a href="#submit/business">${esc(t("f_add"))}</a><a href="#suggest">${esc(t("sgH"))}</a><a href="#submit/job">${esc(t("f_job"))}</a><a href="#submit/offer">${esc(t("addOffer"))}</a><a href="#today">${esc(t("todT"))}</a><a href="#updates">${esc(t("updT"))}</a><a href="#founding">${esc(t("foundT"))}</a><a href="#weekly">${esc(t("weekH"))}</a><a href="#submit/correction">${esc(t("f_fix"))}</a><a href="#privacy">${esc(t("privacyL"))}</a></div><p>${esc(t("labels"))}</p><p><a href="https://dalaltechnologies.com" target="_blank" rel="noopener">${esc(t("madeBy"))}</a></p>`;
  document.title = (r === "guide" && ARTICLES.find(x => x.slug === a) ? tt(ARTICLES.find(x => x.slug === a)).title + " · " : r === "biz" && LISTINGS.find(x => x.id === a) ? LISTINGS.find(x => x.id === a).name + " · " : "") + (LIVE ? "My African Network — " + t("tagline") : "My African Network V2 — preview");
  const sel = $("f-category"); if (sel) sel.addEventListener("change", () => { $("reg-note").hidden = !REGULATED.has(sel.value); });
}
addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });

// --- events ---------------------------------------------------------------------------------
const go = h => { if (location.hash === h) render(); else location.hash = h; };
const placeRec = (country, city) => { const g = city && GEOP[city[0] === "~" ? country + "|" + city : pk(country, city)]; return !country ? {country: "", city: ""} : g ? {...g, city: g.adm ? "" : city} : {country, city: city || ""}; };
function setPlace(country, city){ place = placeRec(country, city); pref = {...place}; store.set("adunyaa.v2.place", place); }
const browsePlace = (country, city) => { place = placeRec(country, city); };
const place_ = () => place;
function dialog(html){ $("dlg-in").innerHTML = html; $("dlg").showModal(); }
document.addEventListener("click", e => {
  const el = e.target.closest("[data-lang],[data-tr],[data-wantl],#lang-more,[data-save],[data-go],[data-preset],[data-inquiry],[data-report],[data-share],[data-close],[data-more],[data-clear-place],[data-forget],[data-setplace],[data-pick],[data-place],[data-mine],[data-jreset],#place-chip,#illus-toggle");
  if (!el) return;
  if (el.dataset.lang) { if ($("dlg").open) $("dlg").close(); setLang(el.dataset.lang, true); return; } if (el.id === "lang-more") { langMenu(); return; } if (el.dataset.tr !== undefined) { translateNear(el); return; }
  if (el.dataset.wantl) { const w = el.dataset.wantl, had = store.get("adunyaa.v2.wantl", []); if (!had.includes(w)) { store.set("adunyaa.v2.wantl", [...had, w]); if (LIVE) fetch("/api/ask", {method: "POST", body: JSON.stringify({want: w})}).catch(() => {}); } el.setAttribute("aria-pressed", "true"); $("lg-s").textContent = t("langVoted"); return; }
  if (el.id === "illus-toggle") { illusOn = !illusOn; store.set("adunyaa.v2.illus", illusOn); render(); return; }
  if (el.id === "place-chip") { openPicker("mine"); return; }
  if (el.dataset.pick) { openPicker(el.dataset.pick); return; }
  if (el.dataset.mine !== undefined) { setPlace(place.country, place.adm ? "~" + norm(place.region) : place.city); render(); return; }
  if (el.dataset.jreset !== undefined) { jf = {q:"", ind:"", type:"", exp:"", lang:"", min:"", per:"hour"}; render(); return; }
  if (el.dataset.place !== undefined) { const [c, ci2] = el.dataset.place.split("|"), inD = $("dlg").open; if (inD) $("dlg").close(); if (inD && pickMode === "browse" && pref.country) browsePlace(c, ci2); else setPlace(c, ci2); render(); return; }
  if (el.dataset.go) { go(el.dataset.go); return; }
  if (el.dataset.setplace !== undefined) { const [c, ci] = el.dataset.setplace.split("|"); if (c) browsePlace(c, ci); return; }
  if (el.dataset.save) { const [kind, id] = el.dataset.save.split(":"); saved = isSaved(kind, id) ? saved.filter(s => !(s.kind === kind && s.id === id)) : saved.concat({kind, id, ...(kind === "info" ? (x => x ? {title: it(x).title, url: it(x).url || x.url} : {})(INFO.find(i => i.id === id)) : {})}); store.set("adunyaa.v2.saved", saved); const on = isSaved(kind, id); if (location.hash === "#me") render(); else { el.setAttribute("aria-pressed", on); if (!el.classList.contains("sv")) el.textContent = on ? "✓ " + t("saved") : t("save"); } return; }
  if (el.dataset.preset) { e.preventDefault(); const [o, d, c, s, h] = el.dataset.preset.split("|");
    if (d) { me = {origin: o, dest: d, city: c, situation: s, interests: []}; store.set("adunyaa.v2.me", me); setPlace(d, c); }
    go(h); return; }
  if (el.dataset.clearPlace !== undefined) { setPlace("", ""); render(); return; }
  if (el.dataset.forget !== undefined) { me = {origin: "", dest: "", city: "", situation: "", interests: []}; store.set("adunyaa.v2.me", me); render(); return; }
  if (el.dataset.more !== undefined) { const ul = el.closest("ul"), h = [...ul.querySelectorAll("li[hidden]")]; h.slice(0, 60).forEach(li => { li.hidden = false; }); if (h.length > 60) el.textContent = fmt(t("moreN"), {n: h.length - 60}); else el.closest("li").remove(); h[0] && h[0].querySelector("a").focus({preventScroll: true}); return; }
  if (el.dataset.share !== undefined) { const bz = /^#biz\/([a-z0-9-]+)/.exec(location.hash), u = LIVE && bz ? bizUrl(bz[1]) : location.href; if (bz) track(bz[1], "share"); if (navigator.share) navigator.share({url: u, title: document.title}).catch(() => {}); else navigator.clipboard && navigator.clipboard.writeText(u).then(() => { el.textContent = t("copied"); }); return; }
  if (el.dataset.close !== undefined) { $("dlg").close(); return; }
  if (el.dataset.inquiry) { dialog(`<h2>${esc(t("inqT"))}</h2><p class="muted">${esc(t("inqP"))}</p><form data-inq><div class="f"><label for="i-n">${esc(t("inqName"))} *</label><input id="i-n" type="text" required></div><div class="f"><label for="i-e">${esc(t("inqEmail"))} *</label><input id="i-e" type="email" required></div><div class="f"><label for="i-m">${esc(t("inqMsg"))} *</label><textarea id="i-m" required maxlength="1000"></textarea></div><div class="btns"><button class="btn solid" type="submit">${esc(t("send"))}</button><button class="btn" type="button" data-close>${esc(t("cancel"))}</button></div></form>`); return; }
  if (el.dataset.report) { dialog(`<h2>${esc(t("repT"))}</h2><p class="muted">${esc(t("repP"))}</p><form data-rep><fieldset class="f"><legend>${esc(t("repWhy"))}</legend>${[1,2,3,4].map(i => `<label class="chk"><input type="radio" name="why" value="${i}" required> <span>${esc(t("rep" + i))}</span></label>`).join("")}</fieldset><div class="btns"><button class="btn solid" type="submit">${esc(t("send"))}</button><button class="btn" type="button" data-close>${esc(t("cancel"))}</button></div></form>`); return; }
});
document.addEventListener("change", e => { const s = e.target; if (!s.dataset || s.dataset.dircity === undefined || s.value === "keep") return; const [c, v] = s.value.split("|"); if (pref.country) browsePlace(c || "", v || ""); else setPlace(c || "", v || ""); render(); });
document.addEventListener("submit", e => {
  const f = e.target; e.preventDefault();
  if (f.dataset.search !== undefined) { const q = f.q.value.trim(); go("#search/" + encodeURIComponent(q)); return; }
  if (f.dataset.jobs !== undefined) { ["q","ind","type","exp","lang","min","per"].forEach(k => { jf[k] = f[k].value.trim(); }); jMore = 12; clearTimeout(jTimer); document.activeElement && document.activeElement.blur(); render(); if (LIVE && jf.q && infoState === "ready") fetch("/api/ask", {method: "POST", body: JSON.stringify({k: jf.q + " jobs", c: place.city || "", n: document.querySelectorAll("#job-results > .cards > li").length && !document.querySelector("#job-results .panel") ? 1 : 0, w: 1})}).catch(() => {}); const r = $("job-results"); r && r.scrollIntoView({behavior: "smooth", block: "start"}); return; }
  if (f.dataset.inq !== undefined || f.dataset.rep !== undefined) { if (!f.reportValidity()) return; $("dlg-in").innerHTML = `<h2>${esc(t(f.dataset.inq !== undefined ? "inqT" : "repT"))}</h2><p>${esc(t("previewSent"))}</p><button class="btn solid" type="button" data-close>${esc(t("close"))}</button>`; return; }
  if (f.dataset.me !== undefined) { me = {origin: f.origin.value, dest: f.dest.value, city: f.city.value.trim(), situation: (f.situation && f.situation.value) || "", interests: [...f.querySelectorAll("[name=interests]:checked")].map(x => x.value)}; store.set("adunyaa.v2.me", me); if (me.dest) setPlace(me.dest, me.city); render(t("prefsSaved")); window.scrollTo(0, 0); return; }
  if (f.dataset.submit && LIVE && !PILOT.includes(f.dataset.submit)) return;
  if (f.dataset.submit) {
    const err = $("form-err"); err.textContent = "";
    if (!f.checkValidity()) { const bad = f.querySelector(":invalid"); err.textContent = `${t("required")}: ${bad && bad.labels && bad.labels[0] ? bad.labels[0].textContent.replace(" *", "").replace(/private$/, "").trim() : ""}`; bad && bad.focus(); return; }
    if (f.dataset.submit === "business" && REGULATED.has(f.category.value) && !f.licence.value.trim()) { err.textContent = t("r_quals"); f.licence.focus(); return; }
    if (["business", "organization"].includes(f.dataset.submit) && !["whatsapp", "phone", "email_public", "website", "instagram", "facebook"].some(k => f[k] && f[k].value.trim())) { err.textContent = t("needContact"); f.whatsapp.focus(); return; }
    if (f.dataset.submit === "job") {
      if (!["whatsapp", "phone", "email_public", "link"].some(k => f[k].value.trim())) { err.textContent = t("needApply"); f.whatsapp.focus(); return; }
      const bad = /(\b(only|uniquement|seulement|exclusivement)\b.{0,25}\b(senegal|senegalese|senegalais|senegalaise|african|africain|africaine|muslim|musulman|musulmane|christian|chretien|chretienne|nationals?|citizens?|men|women|hommes|femmes)\b)|(\b(senegalese|senegalais|senegalaise|african|africain|africaine|muslim|musulman|christian|chretien|men|women|hommes|femmes)\b.{0,15}\b(only|uniquement|seulement)\b)|\b(nationality|nationalite)\b|\b(age|ages|aged|years old|ans)\b.{0,12}\b(max|maximum|minimum|under|over|moins de|plus de)\b|\b(under|over|moins de)\s*\d{2}\s*(years|ans)\b|\b(application fee|registration fee|training fee|pay to apply|deposit|frais (d.inscription|de dossier|de formation|de candidature)|caution|payer pour postuler|visa|loan|pret)\b/;
      const txt = [f.name.value, f.desc.value, f.langs_req.value, f.langs_plus.value, f.pay.value, f.schedule.value].join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      if (bad.test(txt)) { err.textContent = t("jobBlocked"); f.desc.focus(); return; }
    }
    if (["opportunity", "request", "offer", "notice"].includes(f.dataset.submit) && BLOCKED.test(norm(f.name.value + " " + f.desc.value))) { err.textContent = t("r_blocked"); f.name.focus(); return; }
    const intl = ["whatsapp", "phone", "owner_phone"].find(k => f[k] && f[k].value.trim() && !/^\+\d{8,15}$/.test(f[k].value.replace(/[\s().-]/g, "")));
    if (intl) { err.textContent = t("f_intl"); f[intl].focus(); return; }
    if (LIVE) {
      const btn = f.querySelector("[type=submit]"); btn.disabled = true;
      const kd = f.dataset.submit, fd = new FormData(f), form = () => fetch("/", {method: "POST", headers: {"Content-Type": "application/x-www-form-urlencoded"}, body: new URLSearchParams(fd).toString()}).then(r => { if (!r.ok) throw new Error(r.status); });
      const fail = msg => { btn.disabled = false; err.textContent = msg; };
      // the server keeps the record and its private link; the Netlify form keeps the notification (and is the fallback)
      api("submit", {kind: kd, fields: Object.fromEntries(fd)}).then(r => { form().catch(() => {}); return r; }, x => { if (x.status >= 400 && x.status < 500 && x.code && !["notFound", "json"].includes(x.code)) throw x; return form().then(() => ({})); })
        .then(r => { if (r.id) keepMine({id: r.id, key: r.key, kind: kd, title: (f.elements.name || f.elements.business || f.elements.ask || f.elements.profile).value.split(" · ")[0]});
          const link = r.id ? "#manage/" + r.id + "/" + r.key : "";
          $("view").innerHTML = `<div class="wrap"><section class="hero"><div class="kick">${esc(t("k_" + kd))}</div><h1 class="big" style="font-size:32px">${esc(t({correction: "corrReceived", claim: "claimReceived", alert: MAIL ? "alertDone" : "alertDone0", digest: MAIL ? "digestDone" : "digestDone0", reply: "replyDone"}[kd] || "submitted"))}</h1><p class="lede">${esc(t({correction: "corrReceivedP", claim: "claimReceivedP", alert: MAIL ? "alertDoneP" : "alertDoneP0", digest: "digestDoneP", reply: "replyDoneP"}[kd] || "submittedLive"))}</p>${link && !["correction", "reply"].includes(kd) ? `<div class="note"><b>${esc(t("keepLink"))}</b><p style="word-break:break-all">${esc(location.origin + "/" + link)}</p><div class="btns"><a class="btn solid" href="${esc(link)}">${esc(t("goDash"))}</a><button class="btn" type="button" data-copy="${esc(location.origin + "/" + link)}">${esc(t("copyLink"))}</button></div></div>` : ""}<div class="btns" style="margin-top:16px"><a class="btn" href="#home">${esc(t("navHome"))}</a></div></section></div>`;
          window.scrollTo(0, 0); })
        .catch(x => fail(x.code === "jobBlocked" ? t("jobBlocked") : x.code === "r_blocked" ? t("err_r_blocked") : x.code && x.status < 500 ? fmt(t("err_generic"), {f: (f[x.code] && f[x.code].labels && f[x.code].labels[0] && f[x.code].labels[0].textContent) || x.code}) : t("sendErr")));
      return;
    }
    const blocked = /\b(visa|immigration guarantee|garanti|loan|prêt|invest(ment)? return|rendement|money transfer|transfert d'argent)\b/i;
    if ((f.dataset.submit === "opportunity" || f.dataset.submit === "request") && blocked.test(f.name.value + " " + f.desc.value)) { err.textContent = t("r_blocked"); return; }
    subs.push({kind: f.dataset.submit, title: (f.elements.name || f.elements.profile || f.elements.business || f.elements.owner_email).value.trim(), on: TODAY}); store.set("adunyaa.v2.submissions", subs);
    $("view").innerHTML = `<div class="wrap"><section class="hero"><div class="kick">${esc(t("k_" + f.dataset.submit))}</div><h1 class="big" style="font-size:32px">${esc(t("submitted"))}</h1><p class="lede">${esc(t("submittedP"))}</p><div class="btns" style="margin-top:16px"><a class="btn solid" href="#me">${esc(t("viewSubs"))}</a><a class="btn" href="#home">${esc(t("navHome"))}</a></div></section></div>`;
    window.scrollTo(0, 0);
  }
});
{ const l = new URLSearchParams(location.search).get("lang"); if (L10N[l] && l !== lang) setLang(l); else if (T[lang]) render(); else setLang(lang); }
