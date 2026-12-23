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
let lang = (() => { try { const v = localStorage.getItem("adunyaa.lang"); if (v) return v.replace(/"/g, "") === "fr" ? "fr" : "en"; } catch (e) {} return (navigator.language || "en").slice(0, 2) === "fr" ? "fr" : "en"; })();
let me = store.get("adunyaa.v2.me", {origin: "", dest: "", city: "", situation: "", interests: []});
let place = store.get("adunyaa.v2.place", {country: me.dest || "", city: me.city || ""});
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
  labels:"How to read labels: Guide = researched by My African Network from official sources. Business / Organization = marked Screened (checked with the owner), Public listing (added from public information and checked), or Unconfirmed (added from public information, details not checked yet). Opportunity and Event = moderated, with an expiry date. Sponsored = paid placement, always labelled. Nothing on this page is sponsored.",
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
  labels:"Comment lire les étiquettes : Guide = documenté par My African Network à partir de sources officielles. Entreprise / Organisation = marquée Vérifiée (contrôlée avec le propriétaire), Fiche publique (ajoutée à partir d’informations publiques et contrôlée) ou À confirmer (ajoutée à partir d’informations publiques, détails pas encore contrôlés). Opportunité et Événement = modérés, avec une date d’expiration. Sponsorisé = placement payé, toujours indiqué. Rien sur cette page n’est sponsorisé.",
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
const t = k => T[lang][k] ?? T.en[k] ?? k;
const nameOf = iso => (ALL.find(c => c.iso2 === iso) || {})[lang] || iso || "";
const placeName = p => p && p.country ? [p.city, nameOf(p.country)].filter(Boolean).join(", ") : t("everywhere");
const fmtDate = d => new Date(d + "T12:00:00").toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA", {day: "numeric", month: "long", year: "numeric"});
const tt = a => a.t[lang] || a.t.en;
const CONT = {CA:"North America",US:"North America",FR:"Europe",GB:"Europe",ES:"Europe",IT:"Europe",TR:"Europe",AE:"Middle East",CN:"Asia"};
OTHER.forEach(c => { CONT[c.iso2] = CONT[c.iso2] || c.cont; });
const contOf = iso => !iso ? null : AFRICA.some(c => c.iso2 === iso) ? "Africa" : CONT[iso] || null;

// --- taxonomy -------------------------------------------------------------------------------
const BIZ_CATS = ["grocery","restaurant","beauty","fashion","pro","construction","realestate","travel","health","training","tech","other"];
const REGULATED = new Set(["realestate","health","construction","pro"]);
const ORG_TYPES = ["student","professional","cultural","worship","charity","support","education"];
const OPP_TYPES = ["employment","contract","space","partnership","scholarship","mentorship","supplier","training","request"];
const EV_TYPES = ["cultural","networking","religious","education","family"];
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
const realIn = (p, f) => LISTINGS.filter(x => (x.kind !== "event" || x.date >= TODAY) && (x.kind !== "job" || x.expires >= TODAY) && inPlace(x, p) && (!f || f(x)));
const JOB_TYPES = ["fulltime", "parttime", "temporary", "contract"];
const JOB_CITIES = [["New York", "US"], ["Houston", "US"], ["Montréal", "CA"], ["Laval", "CA"], ["Paris", "FR"], ["London", "GB"]];
const jobsIn = p => realIn(p, x => x.kind === "job").sort((a, b) => String(b.screened_on).localeCompare(String(a.screened_on)));
const jobsBlock = (p, max) => { const j = jobsIn(p); return j.length ? `<ul class="list">${j.slice(0, max || 50).map(realItem).join("")}</ul><div class="btns" style="margin:10px 0">${submitBtn("job", t("postJob"))}</div>` : emptyBox(t("jobsEmpty"), t("jobsEmptyP"), submitBtn("job", t("postJob"), true)); };
const isRaw = x => x.status === "unconfirmed", isPub = x => x.status === "public" || isRaw(x), lvl = x => isRaw(x) ? 2 : isPub(x) ? 1 : 0;
const rows = (l, first = () => 0) => { const s = [...l].sort((a, b) => first(b) - first(a) || lvl(a) - lvl(b)), n = 30; return s.slice(0, n).map(realItem).join("") + s.slice(n).map(x => realItem(x).replace("<li>", "<li hidden>")).join("") + (s.length > n ? `<li class="more" style="border:0"><button class="btn" type="button" data-more>${esc(fmt(t("moreN"), {n: s.length - n}))}</button></li>` : ""); };
const mark = x => t(["screenedMark", "publicMark", "rawMark"][lvl(x)]);
// "3 screened · 12 public listings"
const countLine = l => { const n = [0, 1, 2].map(k => l.filter(x => lvl(x) === k).length); return fmt(t("screenedN"), {n: n[0]}) + (n[1] ? " · " + fmt(t("publicN"), {n: n[1]}) : "") + (n[2] ? " · " + fmt(t("rawN"), {n: n[2]}) : ""); };
// Home: screened first; without a chosen country, one business per city so the list shows the whole network.
const homePick = (l, p) => { const s = [...l].sort((a, b) => lvl(a) - lvl(b)); if (p.country) return s; const seen = new Set(); return s.filter(x => !isPub(x) || (!seen.has(x.city) && seen.add(x.city))); };
const nBiz = (c, p) => realIn(p, x => x.kind === "biz" && (!c || x.cat === c)).length;
const nOrg = (o, p) => realIn(p, x => x.kind === "org" && (!o || x.type === o)).length;
const ltx = (x, k) => x[k] ? (x[k][lang] || x[k].en || x[k].fr) : null;
const initials = n => (n.normalize("NFD").match(/[A-Za-z0-9][A-Za-z0-9\u0300-\u036f'’]*/g) || ["•"]).filter((w, i, a) => a.length < 3 || !/^(the|de|la|le|and|of|et)$/i.test(w)).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const avatar = x => x.kind === "biz" ? `<span class="ini" aria-hidden="true">${esc(initials(x.name))}</span>` : "";
const realItem = x => `<li><a class="item${x.kind === "biz" ? " hasini" : ""}" href="#biz/${x.id}">${avatar(x)}<span class="type ${x.kind === "job" ? "opp" : x.kind}">${esc(t(x.kind === "biz" ? "listing" : x.kind))}</span><b>${esc(x.name)}${x.kind === "job" ? " · " + esc(x.employer) : ""}</b><span class="meta"><span>${esc([x.city, nameOf(x.country)].join(", "))}</span><span>${esc(x.kind === "biz" ? t("cat_" + x.cat) : x.kind === "event" ? fmtDate(x.date) : x.kind === "job" ? t("jt_" + x.jobtype) + " · " + x.pay : t("org_" + x.type))}</span><span class="lab">${esc(mark(x))}</span></span></a></li>`;

// --- geography ------------------------------------------------------------------------------
function applies(a, p){
  if (!p || !p.country) return true;
  if (a.country === p.country || (a.relatedCountries || []).includes(p.country)) return !p.city || !a.city || a.scope !== "city" || a.city === p.city || a.city.includes(p.city) || p.city.includes(a.city);
  return a.scope === "global" || (a.scope === "regional" && !a.country && a.region === contOf(p.country));
}
const specific = (a, p) => p && p.country && (a.country === p.country || (a.relatedCountries || []).includes(p.country));
const inPlace = (x, p) => !p || !p.country || (x.country === p.country && (!p.city || !x.city || x.city === p.city || (x.kind === "biz" && (p.city.startsWith(x.city + " ") || p.city.startsWith(x.city + "-") || p.city.startsWith(x.city + "–"))) || x.city + " City" === p.city || x.city === p.city + " City" || x.city === "Montréal" && p.city === "Laval" || x.city === "Laval" && p.city === "Montréal"));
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
const guideItem = a => `<li><a class="item" href="#guide/${a.slug}"><span class="type ${a.section === "play" ? "play" : "guide"}">${esc(a.section === "play" ? t("play") : a.format === "curated" ? t("story") : t("guide"))}</span><b>${esc(tt(a).title)}</b><span class="meta"><span>${esc(where(a))}</span><span>${esc(fmt(t("minRead"), {n: tt(a).minutes || 1}))}</span></span></a></li>`;
const exTitle = x => x.name[lang];
const exType = x => x.kind === "biz" ? `<span class="type biz">${esc(t("listing"))}</span>` : x.kind === "org" ? `<span class="type org">${esc(t("org"))}</span>` : x.kind === "event" ? `<span class="type event">${esc(t("event"))}</span>` : `<span class="type opp">${esc(t("opp"))}</span>`;
const exSub = x => x.kind === "biz" ? t("cat_" + x.cat) : x.kind === "org" ? t("org_" + x.type) : x.kind === "event" ? `${t("ev_" + x.type)} · ${fmtDate(x.date)}` : `${t("opp_" + x.type)} · ${fmt(t("expires"), {date: fmtDate(x.expires)})}`;
const exItem = x => `<li class="illus"><span class="flag">${esc(t("illusFlag"))}</span><a class="item" href="#listing/${x.id}">${exType(x)}<b>${esc(exTitle(x))}</b><span class="meta"><span>${esc([x.city, nameOf(x.country)].join(", "))}</span><span>${esc(exSub(x))}</span></span></a></li>`;
const resItem = x => `<li><a class="item" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><span class="type res">${esc(t("res"))}</span><b>${esc(lang === "fr" ? x.title_fr : x.title_en)} ↗</b><span class="meta"><span>${esc(x.organization)}</span><span>${esc(x.country ? nameOf(x.country) : "")}</span></span></a></li>`;
const secH = (title, link) => `<div class="sec-h"><h2>${esc(title)}</h2>${link ? `<a href="${link}">${esc(t("seeAll"))} →</a>` : ""}</div>`;
// counts shown only for categories that have something in them
const catGrid = items => { const l = items.filter(x => x[2] > 0).sort((a, b) => b[2] - a[2]); return l.length ? `<div class="cats">${l.map(([h, n, c]) => `<a href="${h}"><span>${esc(n)}</span><span>${c}</span></a>`).join("")}</div>` : ""; };
const bizGrid = (cats, p) => cats.map(c => ["#find/" + c, t("cat_" + c), nBiz(c, p)]), orgGrid = (o, p) => o.map(k => ["#community/" + k, t("org_" + k), nOrg(k, p)]);
const oppBox = () => LIVE ? emptyBox(t("oppSoon"), t("oppSoonP"), submitBtn("job", t("postJob"), true) + submitBtn("business", t("listBiz"))) : emptyBox(t("oppEmpty"), t("oppEmptyP"), submitBtn("opportunity", t("postOpp"), true) + submitBtn("request", t("postReq")));
// official resources that match the need on screen
const RES_FOR = {business:["business"], services:["business"], work:["careers"], study:["education"], money:["remittance"], newhere:["community"], community:["community"], africa:["return","business"]};
const resCat = x => /remittance/.test(x.url) ? "remittance" : x.category;
const resFor = (k, p) => RESOURCES.filter(x => (RES_FOR[k] || []).includes(resCat(x)) && (!p.country || !x.country || x.country === p.country) && (k !== "africa" || ["SN","CI","GH","NG","KE","CM"].includes(x.country)));
const emptyBox = (title, p, btns) => `<div class="empty"><b>${esc(title)}</b><p>${esc(p)}</p><div class="btns">${btns}</div></div>`;
const submitBtn = (kind, label, solid) => `<a class="btn${solid ? " solid" : ""}" href="#submit/${kind}">${esc(label)}</a>`;

// --- views ----------------------------------------------------------------------------------
function vHome(){
  const p = place, order = NEED_ORDER[me.situation || ""];
  const starters = []; const seen = new Set();
  const packs = me.situation === "student" ? ["education","housing","work","banking","settling","transport"] : me.situation === "entrepreneur" ? ["business","banking","work","settling","housing","transport"] : ["settling","banking","housing","transport","health","work","education","business"];
  packs.forEach(k => { const g = guidesFor(p, a => a.pack === k && !seen.has(a.slug))[0]; if (g) { seen.add(g.slug); starters.push(g); } });
  guidesFor(p).forEach(a => { if (starters.length < 5 && !seen.has(a.slug) && a.section !== "play") { seen.add(a.slug); starters.push(a); } });
  const ex = examples().filter(x => inPlace(x, p));
  const exBiz = ex.filter(x => x.kind === "biz" || x.kind === "org"), exOpp = ex.filter(x => x.kind === "opp"), exEv = ex.filter(x => x.kind === "event");
  const stories = guidesFor(p, a => a.section === "play" || a.section === "stories").slice(0, 3);
  const res = RESOURCES.filter(x => !p.country || !x.country || x.country === p.country).slice(0, 4);
  const sit = me.situation ? `<section class="sec"><div class="sec-h"><h2>${esc(t("forYou"))}</h2><a href="#me">${esc(t("personalize"))} →</a></div><p class="muted">${esc(fmt(t("forYouSub"), {situation: t("s_" + me.situation), route: [me.origin && nameOf(me.origin), placeName(p)].filter(Boolean).join(" → ")}))}</p></section>`
    : `<section class="sec"><div class="empty" style="border-color:var(--gold)"><b>${esc(t("makeYours"))}</b><p>${esc(t("makeYoursP"))}</p><a class="btn solid" href="#me">${esc(t("personalize"))}</a></div></section>`;
  return `<div class="wrap">
  <section class="hero"><div class="tag">${esc(t(p.country ? "tagline" : "brandLine"))}</div>
    <h1 class="big">${p.country ? esc(placeName(p)) : esc(t("tagline"))}</h1>
    <p class="lede">${esc(p.country ? fmt(t("heroIn"), {place: placeName(p)}) : t("heroAny"))}</p>
    <form class="search" role="search" data-search><label class="sr-only" for="q-home">${esc(t("searchAria"))}</label><input id="q-home" name="q" type="search" placeholder="${esc(t("searchPh"))}" autocomplete="off"><button type="submit" aria-label="${esc(t("searchAria"))}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/></svg></button></form>
    <p class="hint muted">${esc(t("searchHint"))}</p>
  </section>
  <section class="sec" aria-labelledby="needs-h"><div class="sec-h"><h2 id="needs-h">${esc(t("lookingFor"))}</h2></div>
    <div class="needs">${order.map(k => `<a href="#need/${k}">${icon(k)}<span>${esc(t("n_" + k))}</span></a>`).join("")}</div></section>
  ${sit}
  <section class="sec">${secH(p.country ? fmt(t("startHere"), {place: placeName(p)}) : t("startHereAny"), p.country ? "#explore" : "#need/newhere")}<ul class="list">${starters.map(guideItem).join("")}</ul></section>
  <div class="cols">
  <section class="sec">${secH(p.country ? fmt(t("nearYouIn"), {place: placeName(p)}) : t("nearYou"), "#find")}
    ${catGrid(bizGrid(BIZ_CATS, p))}
    ${realIn(p, x => x.kind === "biz" || x.kind === "org").length ? `<ul class="list">${homePick(realIn(p, x => x.kind === "biz" || x.kind === "org"), p).slice(0, 6).map(realItem).join("")}</ul><div class="btns" style="margin:10px 0">${submitBtn("business", t("listBiz"))}</div>` : emptyBox(t("dirEmpty"), t("dirEmptyP"), submitBtn("business", t("listBiz"), true) + submitBtn("organization", t("addOrg")))}
    ${exBiz.length ? `<ul class="list">${exBiz.slice(0, 2).map(exItem).join("")}</ul>` : ""}</section>
  <section class="sec">${secH(t("jobs"), "#opportunities/employment")}
    ${jobsBlock(p, 4)}
    ${exOpp.length ? `<ul class="list">${exOpp.slice(0, 2).map(exItem).join("")}</ul>` : ""}</section>
  </div>
  <section class="sec">${secH(t("commT"), "#community")}
    ${emptyBox(t("commEmpty"), t("commEmptyP"), submitBtn("organization", t("addOrg"), true) + submitBtn("event", t("addEvent")))}
    ${realIn(p, x => x.kind === "org" || x.kind === "event").length ? `<ul class="list">${realIn(p, x => x.kind === "org" || x.kind === "event").sort((a, b) => (a.kind === "event" ? 0 : 1) - (b.kind === "event" ? 0 : 1) || String(a.date || "").localeCompare(String(b.date || ""))).slice(0, 6).map(realItem).join("")}</ul>` : ""}
    ${exEv.length ? `<ul class="list">${exEv.map(exItem).join("")}</ul>` : ""}</section>
  <div class="cols">
  <section class="sec">${secH(t("storiesT"), "#play")}<ul class="list">${stories.map(guideItem).join("")}</ul></section>
  <section class="sec">${secH(p.country ? fmt(t("resIn"), {place: nameOf(p.country)}) : t("resT"), null)}<ul class="list">${res.map(resItem).join("")}</ul></section>
  </div>
  <p class="muted" style="font-size:13.5px;margin-top:18px">${esc(t("labels"))}</p>
  </div>`;
}

function vNeed(k){
  const n = NEEDS[k]; if (!n) return vHome();
  const p = place, guides = needGuides(k, p);
  const ex = examples().filter(x => inPlace(x, p) && ((x.kind === "biz" && n.biz.includes(x.cat)) || (x.kind === "org" && n.orgs.includes(x.type)) || (x.kind === "opp" && n.opps.includes(x.type)) || (x.kind === "event" && n.events)));
  const res = resFor(k, p).slice(0, 8);
  return `<div class="wrap"><section class="hero"><div class="kick"><a href="#home">← ${esc(t("navHome"))}</a> · ${esc(placeName(p))}</div><h1 class="big">${esc(t("n_" + k))}</h1></section>
  ${k === "immigration" ? `<div class="risk">${esc(t("r_blocked"))}</div>` : ""}
  ${guides.length ? `<section class="sec">${secH(t("guide") + "s", null)}<ul class="list">${guides.slice(0, 12).map(guideItem).join("")}</ul></section>` : ""}
  ${n.biz.length || n.orgs.length ? `<section class="sec">${secH(t("nearYou"), "#find")}${catGrid([...bizGrid(n.biz, p), ...orgGrid(n.orgs, p)])}${(() => { const real = realIn(p, x => (x.kind === "biz" && n.biz.includes(x.cat)) || (x.kind === "org" && n.orgs.includes(x.type))); return real.length ? `<ul class="list">${rows(real)}</ul>` : emptyBox(t("dirEmpty"), t("dirEmptyP"), n.biz.length ? submitBtn("business", t("listBiz"), true) : submitBtn("organization", t("addOrg"), true)); })()}</section>` : ""}
  ${n.opps.includes("employment") ? `<section class="sec">${secH(t("jobs"), "#opportunities/employment")}${jobsBlock(p, 6)}</section>` : ""}
  ${n.opps.length || n.events ? `<section class="sec">${secH(n.events && !n.opps.length ? t("commT") : t("oppT"), n.opps.length ? "#opportunities" : "#community")}${n.opps.length ? oppBox() : emptyBox(t("commEmpty"), t("commEmptyP"), submitBtn("event", t("addEvent"), true))}</section>` : ""}
  ${ex.length ? `<ul class="list">${ex.map(exItem).join("")}</ul>` : ""}
  ${k === "housing" ? `<div class="risk">${esc(t("r_housing"))}</div>` : ""}
  ${res.length ? `<section class="sec">${secH(t("resT"), null)}<ul class="list">${res.map(resItem).join("")}</ul></section>` : ""}</div>`;
}

function vExplore(){
  const p = place, PACKS = ["settling","banking","housing","transport","driving","health","education","work","business","community","government","culture"];
  const own = p.country ? ARTICLES.filter(a => specific(a, p)) : [];
  const covered = PACKS.filter(k => own.some(a => a.pack === k));
  const opts = list => list.slice().sort((a, b) => a[lang].localeCompare(b[lang], lang)).map(c => `<option value="${c.iso2}"${c.iso2 === p.country ? " selected" : ""}>${esc(c[lang])}</option>`).join("");
  const cities = [...new Set(ARTICLES.filter(a => a.country === p.country && a.city).map(a => a.city).concat(LISTINGS.filter(x => x.country === p.country).map(x => x.city), examples().filter(x => x.country === p.country).map(x => x.city)))].sort();
  return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("exploreT"))}</h1><p class="lede">${esc(t("exploreP"))}</p>
  <form class="sub" data-place><div class="f row"><div><label for="pl-c">${esc(t("country"))}</label><select id="pl-c" name="country"><option value="">${esc(t("everywhere"))}</option><optgroup label="Africa">${opts(AFRICA)}</optgroup><optgroup label="Diaspora">${opts(PRIORITY.concat(OTHER))}</optgroup></select></div>
  <div><label for="pl-city">${esc(t("city"))}</label><input id="pl-city" name="city" type="text" list="pl-cities" value="${esc(p.city)}"><datalist id="pl-cities">${cities.map(c => `<option value="${esc(c)}">`).join("")}</datalist></div></div>
  <div class="btns"><button class="btn solid" type="submit">${esc(t("apply"))}</button>${p.country ? `<button class="btn" type="button" data-clear-place>${esc(t("clear"))}</button>` : ""}</div></form></section>
  ${p.country ? `<section class="sec"><div class="sec-h"><h2>${esc(placeName(p))}</h2></div><p><b>${esc(fmt(t("cov"), {k: covered.length}))}</b></p>
  <div class="cats" style="grid-template-columns:1fr">${PACKS.map(k => { const g = own.filter(a => a.pack === k); return `<div style="border-bottom:1px solid var(--rule);padding:10px 0"><b>${esc(t("pack_" + k))}</b>${g.length ? `<ul class="list">${g.map(guideItem).join("")}</ul>` : `<div class="muted">${esc(t("packNone"))}</div>`}</div>`; }).join("")}</div></section>` : ""}
  <section class="sec">${secH(t("nearYou"), "#find")}${catGrid(bizGrid(BIZ_CATS, p)) || emptyBox(t("dirEmpty"), t("dirEmptyP"), submitBtn("business", t("listBiz"), true))}</section>
  <section class="sec">${secH(t("commT"), "#community")}${catGrid(orgGrid(ORG_TYPES, p)) || emptyBox(t("commEmpty"), t("commEmptyP"), submitBtn("organization", t("addOrg"), true) + submitBtn("event", t("addEvent")))}</section></div>`;
}

function cityFilter(p){
  const n = {}; LISTINGS.forEach(x => { if (x.kind === "biz") { const k = x.country + "|" + x.city; n[k] = (n[k] || 0) + 1; } });
  const cur = p.country ? Object.keys(n).find(k => { const [c, v] = k.split("|"); return p.city && inPlace({kind: "biz", country: c, city: v}, p); }) : "";
  const keys = Object.keys(n).sort((a, b) => a.split("|")[1].localeCompare(b.split("|")[1], lang));
  return `<div class="f" style="max-width:380px"><label for="f-dircity">${esc(t("cityPick"))}</label><select id="f-dircity" data-dircity>${p.country && !cur ? `<option value="keep" selected>${esc(placeName(p))}</option>` : ""}<option value="">${esc(t("cityAll"))}</option>${keys.map(k => { const [c, v] = k.split("|"); return `<option value="${esc(k)}"${k === cur ? " selected" : ""}>${esc(v + " · " + nameOf(c) + " (" + n[k] + ")")}</option>`; }).join("")}</select></div>`;
}
function vFind(cat){
  const p = place, ex = examples().filter(x => x.kind === "biz" && inPlace(x, p) && (!cat || x.cat === cat));
  return `<div class="wrap"><section class="hero"><div class="kick">${esc(placeName(p))}</div><h1 class="big">${esc(cat ? t("cat_" + cat) : t("n_services"))}</h1></section>
  <div class="chips" role="group">${["", ...BIZ_CATS].map(c => `<button type="button" data-go="#find${c ? "/" + c : ""}" aria-pressed="${(c || "") === (cat || "")}">${esc(c ? t("cat_" + c) : t("seeAll"))}</button>`).join("")}</div>
  ${cityFilter(p)}${cat && REGULATED.has(cat) ? `<div class="risk">${esc(t("regulated"))}</div>` : ""}
  ${(() => { const real = realIn(p, x => x.kind === "biz" && (!cat || x.cat === cat)); return `<p class="muted">${esc(countLine(real))}${ex.length ? " · " + esc(fmt(t("exN"), {n: ex.length})) : ""}</p>` + (real.length ? `<ul class="list">${rows(real)}</ul><div class="btns" style="margin:12px 0">${submitBtn("business", t("listBiz"))}</div>` : emptyBox(t("dirEmpty"), t("dirEmptyP"), submitBtn("business", t("listBiz"), true))); })()}
  ${ex.length ? `<ul class="list">${ex.map(exItem).join("")}</ul>` : ""}</div>`;
}

function vListing(id){
  const x = EXAMPLES.find(e => e.id === id);
  if (!x || !illusOn) return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("dirEmpty"))}</h1></section></div>`;
  const services = x.services ? x.services[lang] : null;
  return `<div class="wrap"><article class="art"><div class="illus"><span class="flag">${esc(t("illusFlag"))}</span><div class="muted">${esc(t("illusNote"))}</div></div>
  <div class="kick">${exType(x)} ${esc(exSub(x))}</div><h1>${esc(exTitle(x))}</h1><p class="lede">${esc(x.desc[lang])}</p>
  <div class="meta"><span>${esc([x.city, nameOf(x.country)].join(", "))}</span><span class="lab">${esc(t("screening"))}: ${esc(t("notScreened"))}</span></div>
  ${x.kind === "biz" && REGULATED.has(x.cat) ? `<div class="risk">${esc(t("regulated"))}</div>` : ""}
  <div class="btns" style="margin:14px 0">${x.kind === "event" || x.kind === "opp" ? "" : `<button class="btn tc" type="button" data-inquiry="${x.id}">${esc(t("inquiry"))}</button>`}${saveBtn("listing", x.id)}<button class="btn" type="button" data-share>${esc(t("share"))}</button><button class="btn" type="button" data-report="${x.id}">${esc(t("report"))}</button></div>
  ${services && services.length ? `<h2 style="font-size:19px;margin-top:18px">${esc(t("services"))}</h2><ul>${services.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
  ${x.area ? `<p><b>${esc(t("area"))}:</b> ${esc(x.area[lang])}</p>` : ""}${x.langs ? `<p><b>${esc(t("languages"))}:</b> ${esc(x.langs)}</p>` : ""}${x.hours ? `<p><b>${esc(t("hours"))}:</b> ${esc(x.hours[lang])}</p>` : ""}
  <p class="muted">${esc(t("contactVia"))}</p></article></div>`;
}

function vJob(x){
  const c = x.contact || {}, msg = encodeURIComponent(fmt(t("greetJob"), {title: x.name}));
  const btn = (k, href, solid) => `<a class="btn${solid ? " tc" : ""}" href="${esc(href)}"${/^https/.test(href) ? ` target="_blank" rel="noopener noreferrer"` : ""}>${esc(t("c_" + k))}</a>`;
  const buttons = [c.link && btn("link", c.link, true), c.whatsapp && btn("whatsapp", `https://wa.me/${c.whatsapp.replace(/\D/g, "")}?text=${msg}`, !c.link), c.phone && btn("phone", `tel:${c.phone}`),
    c.email && btn("email", `mailto:${c.email}?subject=${encodeURIComponent(x.name)}&body=${msg}`, !c.link && !c.whatsapp)].filter(Boolean).join("");
  const row = (l, v) => v ? `<p><b>${esc(l)}:</b> ${esc(v)}</p>` : "";
  return `<div class="wrap"><article class="art"><div class="kick"><a href="#opportunities/employment">← ${esc(t("jobs"))}</a></div>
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
  const x = LISTINGS.find(l => l.id === id && (l.kind !== "job" || l.expires >= TODAY));
  if (x && x.kind === "job") return vJob(x);
  if (!x) return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("dirEmpty"))}</h1></section></div>`;
  const msg = encodeURIComponent(t("greet")), c = x.contact || {};
  const btn = (k, href, solid) => `<a class="btn${solid ? " tc" : ""}" href="${esc(href)}"${/^https/.test(href) ? ` target="_blank" rel="noopener noreferrer"` : ""}>${esc(t("c_" + k))}</a>`;
  const buttons = [c.whatsapp && btn("whatsapp", `https://wa.me/${c.whatsapp.replace(/\D/g, "")}?text=${msg}`, true), c.phone && btn("phone", `tel:${c.phone}`), c.email && btn("email", `mailto:${c.email}?subject=My%20African%20Network&body=${msg}`, !c.whatsapp),
    c.website && btn("website", c.website), isPub(x) && x.address && `<a class="btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name + ", " + x.address)}" target="_blank" rel="noopener noreferrer">${esc(t("onMap"))}</a>`, c.instagram && btn("instagram", c.instagram), c.facebook && btn("facebook", c.facebook)].filter(Boolean).join("");
  const services = ltx(x, "services");
  const evLine = x.kind === "event" ? `<p class="lede" style="font-weight:700">${esc(fmtDate(x.date))}${x.time ? " · " + esc(x.time) : ""} · ${esc(x.venue)}</p><p><b>${esc(t("f_org"))}:</b> ${esc(x.org)}${x.price ? ` · <b>${esc(t("f_price").split(" (")[0])}:</b> ${esc(x.price)}` : ""}</p>${x.link ? `<p><a class="btn tc" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">${esc(t("f_link").split(" ")[0])} ↗</a></p>` : ""}` : "";
  return `<div class="wrap"><article class="art"><div class="kick"><a href="${x.kind === "biz" ? "#find/" + x.cat : "#community" + (x.kind === "org" ? "/" + x.type : "")}">← ${esc(x.kind === "biz" ? t("cat_" + x.cat) : x.kind === "event" ? t("ev_" + x.type) : t("org_" + x.type))}</a></div>
  ${avatar(x)}<h1>${esc(x.name)}</h1>${evLine}<p class="lede">${esc(ltx(x, "desc"))}</p>
  <div class="meta"><span>${esc([x.area || x.city, nameOf(x.country)].join(", "))}</span><span class="lab">${esc(mark(x))}</span></div>
  ${buttons ? `<h2 style="font-size:19px;margin-top:18px">${esc(t("contactT"))}</h2><div class="btns" style="margin:8px 0 14px">${buttons}</div>` : ""}
  <div class="btns">${saveBtn("listing", x.id)}<button class="btn" type="button" data-share>${esc(t("share"))}</button></div>
  ${services && services.length ? `<h2 style="font-size:19px;margin-top:18px">${esc(t("services"))}</h2><ul>${services.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
  ${x.address ? `<p><b>${esc(t("address"))}:</b> ${esc(x.address)}</p>` : ""}${x.langs ? `<p><b>${esc(t("languages"))}:</b> ${esc(x.langs)}</p>` : ""}${isRaw(x) && REGULATED.has(x.cat) ? `<div class="risk">${esc(t("rawReg"))}</div>` : ""}${ltx(x, "hours") ? `<p><b>${esc(t("hours"))}:</b> ${esc(ltx(x, "hours"))}</p>` : ""}${x.licence ? `<p><b>${esc(t("quals"))}:</b> ${esc(x.licence)}</p>` : ""}
  ${isPub(x) ? `<div class="note" style="margin-top:18px"><b>${esc(t("k_claim"))}</b><p style="margin:6px 0 10px">${esc(t("claimP"))}</p><div class="btns"><a class="btn solid" href="#claim/${esc(x.id)}">${esc(t("claimBtn"))}</a><a class="btn" href="#submit/correction">${esc(t("reportWrong"))}</a></div></div>` : ""}
  <p class="muted">${esc(fmt(t(["screenedOn", "publicOn", "rawOn"][lvl(x)]), {date: fmtDate(x.added_on || x.checked_on || x.screened_on)}))} <a href="#submit/correction" style="text-decoration:underline">${esc(t(isPub(x) ? "publicOwner" : "k_correction"))}</a></p></article></div>`;
}

function vOpps(type){
  const p = place, ex = examples().filter(x => x.kind === "opp" && inPlace(x, p) && (!type || x.type === type));
  return `<div class="wrap"><section class="hero"><div class="kick">${esc(placeName(p))}</div><h1 class="big">${esc(type ? t("opp_" + type) : t("oppT"))}</h1></section>
  <div class="chips" role="group">${["", ...OPP_TYPES].map(c => `<button type="button" data-go="#opportunities${c ? "/" + c : ""}" aria-pressed="${(c || "") === (type || "")}">${esc(c ? t("opp_" + c) : t("seeAll"))}</button>`).join("")}</div>
  ${type === "space" ? `<div class="risk">${esc(t("r_housing"))}</div>` : ""}
  ${!type || type === "employment" ? `<section class="sec">${secH(t("jobs"), null)}${jobsBlock(p)}</section>` : ""}
  ${type !== "employment" ? oppBox() : ""}
  ${ex.length ? `<ul class="list">${ex.map(exItem).join("")}</ul>` : ""}
  <section class="sec">${secH(t("guide") + "s", null)}<ul class="list">${guidesFor(p, a => ({"": ["work","business"], employment:["work"], scholarship:["education"], training:["education"], mentorship:["education"], request:["community"]}[type || ""] || ["business"]).includes(a.pack) && !/school-(enrollment|quebec)/.test(a.slug)).slice(0, 6).map(guideItem).join("")}</ul></section></div>`;
}

function vCommunity(type){
  const p = place, ex = examples().filter(x => (x.kind === "org" || x.kind === "event") && inPlace(x, p) && (!type || x.type === type));
  return `<div class="wrap"><section class="hero"><div class="kick">${esc(placeName(p))}</div><h1 class="big">${esc(type ? t("org_" + type) : t("commT"))}</h1></section>
  <div class="chips" role="group">${["", ...ORG_TYPES].map(c => `<button type="button" data-go="#community${c ? "/" + c : ""}" aria-pressed="${(c || "") === (type || "")}">${esc(c ? t("org_" + c) : t("seeAll"))}</button>`).join("")}</div>
  ${(() => { const real = realIn(p, x => (x.kind === "org" && (!type || x.type === type)) || (!type && x.kind === "event")).sort((a, b) => (a.kind === "event" ? 0 : 1) - (b.kind === "event" ? 0 : 1) || String(a.date || "").localeCompare(String(b.date || ""))); return real.length ? `<ul class="list">${real.map(realItem).join("")}</ul><div class="btns" style="margin:12px 0">${submitBtn("organization", t("addOrg"))}${submitBtn("event", t("addEvent"))}</div>` : emptyBox(t("commEmpty"), t("commEmptyP"), submitBtn("organization", t("addOrg"), true) + submitBtn("event", t("addEvent"))); })()}
  ${ex.length ? `<ul class="list">${ex.map(exItem).join("")}</ul>` : ""}
  <section class="sec">${secH(t("guide") + "s", null)}<ul class="list">${guidesFor(p, a => a.pack === "community" || a.section === "stories").slice(0, 6).map(guideItem).join("")}</ul></section></div>`;
}

function vPlay(){
  const items = ARTICLES.filter(a => a.section === "play" || a.section === "stories" || a.format === "explainer");
  return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("playT"))}</h1><p class="lede">${esc(t("playP"))}</p></section><ul class="list">${items.map(guideItem).join("")}</ul></div>`;
}

// universal search: one query across guides, resources, listings, organizations, opportunities, events
const INTENT = {beauty:/\b(braid|braids|braiding|tresse|tresses|hair|coiff|salon|natural hair)/, grocery:/\b(grocer|épicerie|epicerie|food|market|marché)/, restaurant:/\b(restaurant|resto|dibi|thieb|ceebu)/,
  construction:/\b(contractor|renovat|rénovat|plumb|electric|construction)/, fashion:/\b(tailor|tailleur|couture|fashion|boubou|wax)/, pro:/\b(account|comptab|lawyer|avocat|notary|notaire|tax|impôt)/};
const ORG_INTENT = {worship:/\b(mosque|mosquée|mosquee|church|église|eglise|worship|culte|temple)/, student:/\b(student association|association étudiante|students)/};
function vSearch(q){
  const p = place, f = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const terms = f(q).split(/\s+/).filter(w => w.length > 1);
  const cities = [...new Set(ARTICLES.map(a => a.city).filter(Boolean).concat(EXAMPLES.map(x => x.city), LISTINGS.map(x => x.city), JOB_CITIES.map(c => c[0])))];
  const cityHit = cities.find(c => terms.includes(f(c)) || f(q).includes(f(c)));
  const qp = cityHit ? {country: ((ARTICLES.find(a => a.city === cityHit) || EXAMPLES.find(x => x.city === cityHit) || LISTINGS.find(x => x.city === cityHit)) || {country: (JOB_CITIES.find(c => c[0] === cityHit) || [])[1]}).country, city: cityHit} : p;
  const content = terms.filter(w => !cityHit || !f(cityHit).split(/\s+/).includes(w));
  const hay = a => f([a.t.en.title, a.t.fr.title, a.t.en.excerpt, a.t.fr.excerpt, (a.subject || []).join(" "), a.city || "", nameOf(a.country), a.category, a.pack || ""].join(" "));
  const guides = content.length ? ARTICLES.filter(a => applies(a, qp) && content.every(w => hay(a).includes(w) || hay(a).includes(w.replace(/s$/, "")))).sort((x, y) => rank(y, qp) - rank(x, qp)) : [];
  const res = content.length ? RESOURCES.filter(x => content.every(w => f([x.title_en, x.title_fr, x.organization].join(" ")).includes(w))) : [];
  const ex = examples().filter(x => inPlace(x, qp) && content.some(w => f(x.kw + " " + x.name.en + " " + x.name.fr).includes(w)));
  const lhay = x => f([x.name, x.employer || "", JSON.stringify(x.desc || {}), JSON.stringify(x.services || {}), x.kind === "biz" ? T.en["cat_" + x.cat] + " " + T.fr["cat_" + x.cat] : x.kind === "job" ? "job emploi " + (x.langs_req || "") + " " + (x.langs_plus || "") : T.en["org_" + x.type] + " " + T.fr["org_" + x.type], x.city, x.area || "", x.kind === "biz" ? "african africain" : ""].join(" "));
  const jobQ = /\b(job|jobs|emploi|emplois|travail|hiring|embauche|recrute|work)\b/.test(f(q));
  const contentJ = jobQ ? content.filter(w => !/^(job|jobs|emploi|emplois|travail|hiring|embauche|recrute|work)$/.test(w)) : content;
  const catQ = Object.keys(INTENT).find(k => INTENT[k].test(f(q))), orgQ = Object.keys(ORG_INTENT).find(k => ORG_INTENT[k].test(f(q)));
  const real = realIn(qp, x => (catQ && x.cat === catQ) || (orgQ && x.type === orgQ) || (jobQ && x.kind === "job" && contentJ.every(w => lhay(x).includes(w))) || (content.length && content.every(w => lhay(x).includes(w))));
  const hit = x => content.length && content.every(w => f(x.name).includes(w)) ? 1 : 0;
  const cat = Object.keys(INTENT).find(k => INTENT[k].test(f(q))), org = Object.keys(ORG_INTENT).find(k => ORG_INTENT[k].test(f(q)));
  const intent = cat || org ? `<div class="empty" style="border-color:#1f4f7a"><b>${esc(fmt(t("intentBiz"), {cat: cat ? t("cat_" + cat).toLowerCase() : t("org_" + org).toLowerCase(), where: qp.country ? fmt(t("inWhere"), {place: placeName(qp)}) : ""}))}</b><p>${esc(countLine(realIn(qp, x => (cat && x.cat === cat) || (org && x.type === org))))} · ${esc(t("dirEmptyP"))}</p><div class="btns"><a class="btn solid" href="${cat ? "#find/" + cat : "#community/" + org}" data-setplace="${qp.country || ""}|${qp.city || ""}">${esc(cat ? t("cat_" + cat) : t("org_" + org))} →</a></div></div>` : "";
  const group = (title, items) => items ? `<section class="sec">${secH(title, null)}<ul class="list">${items}</ul></section>` : "";
  const jobIntent = jobQ ? `<div class="empty" style="border-color:#1f4f7a"><b>${esc(t("jobs"))}${qp.country ? " · " + esc(placeName(qp)) : ""}</b><p>${esc(t("jobsEmptyP"))}</p><div class="btns"><a class="btn solid" href="#opportunities/employment" data-setplace="${qp.country || ""}|${qp.city || ""}">${esc(t("jobs"))} →</a>${submitBtn("job", t("postJob"))}</div></div>` : "";
  const none = !guides.length && !res.length && !ex.length && !intent && !jobIntent && !real.length;
  return `<div class="wrap"><section class="hero"><h1 class="big" style="font-size:30px">${esc(t("searchT"))}</h1>
  <form class="search" role="search" data-search><label class="sr-only" for="q-s">${esc(t("searchAria"))}</label><input id="q-s" name="q" type="search" value="${esc(q)}" placeholder="${esc(t("searchPh"))}" autocomplete="off"><button type="submit" aria-label="${esc(t("searchAria"))}">→</button></form></section>
  ${q ? `<p><b>${esc(fmt(t("resultsFor"), {q}))}</b>${cityHit ? ` · ${esc(placeName(qp))}` : ""}</p>` : `<p class="muted">${esc(t("searchHint"))}</p>`}
  ${q && none ? `<p>${esc(fmt(t("noResults"), {q}))}</p>` : ""}${intent}${jobIntent}
  ${group(t("nearYou"), rows(real, hit))}
  ${group(t("guide") + "s", guides.slice(0, 12).map(guideItem).join(""))}
  ${group(t("illusFlag"), ex.map(exItem).join(""))}
  ${group(t("resT"), res.map(resItem).join(""))}
  <p class="muted" style="font-size:13.5px">${esc(t("labels"))}</p></div>`;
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
  <h1>${esc(tt(a).title)}</h1><p class="lede">${esc(tt(a).excerpt)}</p>
  <div class="byline"><b>${esc(t("fmt_" + a.format) || "")}</b><span class="muted">${esc(a.status === "published" && a.approvedBy ? fmt(t("approvedOn"), {name: a.approvedBy, date: fmtDate(a.published)}) : t("awaiting"))}</span></div>
  <div class="btns">${saveBtn("guide", a.slug)}<button class="btn" type="button" data-share>${esc(t("share"))}</button>${a.watchUrl ? `<a class="btn tc" href="${esc(a.watchUrl)}" target="_blank" rel="noopener noreferrer">${esc(t("watch"))} ↗</a>` : ""}</div>
  <div class="note">${esc(fmt(t("changeNote"), {date: fmtDate(a.checked)}))}</div>
  ${x ? `<div class="body">${md(x.body, slug)}</div>${x.disclaimer ? `<p class="muted">${esc(x.disclaimer)}</p>` : ""}
  <h2 style="font-size:20px;margin-top:22px" id="src">${esc(t("sourcesT"))}</h2><ol class="srcs">${full.sources.map(s => `<li id="src-${s.n || ""}">${/^https?:\/\/(www\.)?apme\.cm\//.test(s.url) ? `${esc(lang === "fr" ? (s.title_fr || s.label_fr || s.title || s.url) : (s.title_en || s.label_en || s.title || s.url))} ↗ <small class="muted">(${esc(t("heldSrc"))})</small>` : `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(lang === "fr" ? (s.title_fr || s.label_fr || s.title || s.url) : (s.title_en || s.label_en || s.title || s.url))} ↗</a>`} <span class="muted">${esc(s.organization || s.publisher || "")}</span></li>`).join("")}</ol>` : `<p class="loading muted">${esc(t("loading"))}</p>`}
  </article></div>`;
}

// My space: optional preferences, saved items, my submissions
function vMe(flash){
  const opts = (list, v) => list.slice().sort((a, b) => a[lang].localeCompare(b[lang], lang)).map(c => `<option value="${c.iso2}"${c.iso2 === v ? " selected" : ""}>${esc(c[lang])}</option>`).join("");
  const savedHtml = saved.map(s => { if (s.kind === "guide") { const a = ARTICLES.find(x => x.slug === s.id); return a ? guideItem(a) : ""; } const real = LISTINGS.find(l => l.id === s.id); if (real) return realItem(real); const x = EXAMPLES.find(e => e.id === s.id); return x && illusOn ? exItem(x) : ""; }).join("");
  return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("meT"))}</h1><p class="lede">${esc(t("meP"))}</p></section>
  ${flash ? `<div class="empty" role="status"><b>${esc(flash)}</b></div>` : ""}
  <form class="sub" data-me>
    <div class="f row"><div><label for="me-o">${esc(t("origin"))}</label><select id="me-o" name="origin"><option value=""></option>${opts(AFRICA, me.origin)}</select></div>
    <div><label for="me-d">${esc(t("dest"))}</label><select id="me-d" name="dest"><option value=""></option><optgroup label="Diaspora">${opts(PRIORITY.concat(OTHER), me.dest)}</optgroup><optgroup label="Africa">${opts(AFRICA, me.dest)}</optgroup></select></div></div>
    <div class="f"><label for="me-c">${esc(t("city"))}</label><input id="me-c" name="city" type="text" value="${esc(me.city)}"></div>
    <fieldset class="f"><legend>${esc(t("situations"))}</legend><div class="situ">${["newcomer","student","entrepreneur","jobseeker","professional","returning","established"].map(s => `<label><input type="radio" name="situation" value="${s}"${me.situation === s ? " checked" : ""}>${esc(t("s_" + s))}</label>`).join("")}</div></fieldset>
    <div class="btns"><button class="btn solid" type="submit">${esc(t("savePrefs"))}</button><button class="btn" type="button" data-forget>${esc(t("resetPrefs"))}</button></div>
  </form>
  <section class="sec">${secH(t("savedT"), null)}${savedHtml ? `<ul class="list">${savedHtml}</ul>` : `<p class="muted">${esc(t("savedNone"))}</p>`}</section>
  <section class="sec" id="my-subs"${LIVE ? " hidden" : ""}>${secH(t("subsT"), null)}${subs.length ? `<ul class="list">${subs.slice().reverse().map(s => `<li class="item"><span class="type opp">${esc(t("k_" + s.kind))}</span><b>${esc(s.title)}</b><span class="meta"><span class="lab">${esc(t("pending"))}</span><span>${esc(fmtDate(s.on))}</span><span>${esc(t("previewOnly"))}</span></span></li>`).join("")}</ul>` : `<p class="muted">${esc(t("subsNone"))}</p>`}
  <div class="btns">${["business","organization","event","opportunity","request"].map(k => submitBtn(k, t("k_" + k))).join("")}</div></section></div>`;
}

// submission forms (journey 4)
function field(name, label, type, opt){
  opt = opt || {};
  const req = opt.req ? ` required aria-required="true"` : "";
  const lab = `<label for="f-${name}">${esc(label)}${opt.req ? " *" : ""}${opt.private ? ` <span class="private">${esc(t("privTag"))}</span>` : ""}</label>`;
  const help = opt.help ? `<small>${esc(opt.help)}</small>` : "";
  if (type === "select") return `<div class="f">${lab}<select id="f-${name}" name="${name}"${req}><option value=""></option>${opt.options.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select>${help}</div>`;
  if (type === "textarea") return `<div class="f">${lab}<textarea id="f-${name}" name="${name}" maxlength="${opt.max || 2000}"${req}></textarea>${help}</div>`;
  return `<div class="f">${lab}<input id="f-${name}" name="${name}" type="${type}"${opt.min ? ` min="${opt.min}"` : ""}${opt.maxd ? ` max="${opt.maxd}"` : ""}${type === "url" ? ` pattern="https://.*" placeholder="https://"` : ""}${req}>${help}</div>`;
}
const countrySel = () => ALL.slice().sort((a, b) => a[lang].localeCompare(b[lang], lang)).map(c => [c.iso2, c[lang]]);
const check = (name, label) => `<label class="chk"><input type="checkbox" name="${name}" required> <span>${esc(label)} *</span></label>`;
// Founding-partner forms (Montréal/Laval pilot). On the live site they post to Netlify Forms: the
// submission waits privately in the founder's Netlify account; nothing is public until he approves it
// and the public fields are published (tools/listing_from_submission.py). Private fields never reach
// the public site or the repository.
const PILOT = ["job", "business", "organization", "event", "correction", "claim"];
const PILOT_CITIES = ["Montréal", "Laval"];
function vClaim(id){
  const x = LISTINGS.find(l => l.id === id && l.kind === "biz" && isPub(l));
  return x ? vSubmit("claim", x) : `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("k_claim"))}</h1><p class="lede">${esc(t("claimUnknown"))}</p><div class="btns" style="margin-top:16px"><a class="btn solid" href="#find">${esc(t("navExplore"))}</a></div></section></div>`;
}
function vSubmit(kind, claimed){
  if (kind === "claim" && !claimed) return vClaim("");
  const open = k => !LIVE || PILOT.includes(k);
  if (!kind) return `<div class="wrap"><section class="hero"><h1 class="big">${esc(t("addT"))}</h1><p class="lede">${esc(t("addP"))}</p>${LIVE ? `<p class="muted">${esc(t("pilotNote"))}</p>` : ""}</section><ul class="list">${["job","business","organization","event","opportunity","request"].map(k => `<li><a class="item" href="#submit/${k}"><b>${esc(t("k_" + k))} →</b><span class="meta">${esc(t("kp_" + k))}${open(k) ? "" : " · " + esc(t("later"))}</span></a></li>`).join("")}</ul>
    <p style="margin-top:18px"><a class="btn" href="#submit/correction">${esc(t("k_correction"))}</a></p></div>`;
  const C = countrySel();
  const place = LIVE && PILOT.includes(kind) ? field("city", t("f_city"), "select", {req: 1, options: PILOT_CITIES.map(c => [c, c])}) + `<input type="hidden" name="country" value="CA">`
    : field("country", t("f_country"), "select", {req: 1, options: C}) + field("city", t("f_city"), "text", {req: kind !== "request"});
  const common = place;
  const contacts = field("whatsapp", t("f_whatsapp"), "tel", {help: t("f_intl")}) + field("phone", t("f_phone"), "tel", {help: t("f_intl")}) + field("email_public", t("f_email"), "email")
    + field("website", t("f_site"), "url") + field("instagram", "Instagram", "url") + field("facebook", "Facebook", "url");
  const address = field("address", t("f_address"), "text") + `<label class="chk"><input type="checkbox" name="address_public" value="yes"> <span>${esc(t("f_addressPublic"))}</span></label>`;
  const privateBlock = (reg) => `<h2 style="font-size:19px;margin:22px 0 4px">${esc(t("privT"))}</h2><p class="muted" style="margin:0">${esc(t("privP"))}</p>`
    + field("owner_name", t("f_ownerName"), "text", {req: 1, private: 1}) + field("owner_role", t("f_ownerRole"), "text", {private: 1}) + field("owner_email", t("f_contact"), "email", {req: 1, private: 1}) + field("owner_phone", t("f_ownerPhone"), "tel", {private: 1})
    + (reg ? field(reg, t("f_" + reg), "text", {private: 1, help: t("f_" + reg + "Help")}) : "") + field("heard", t("f_heard"), "text", {private: 1});
  const consent = `<div class="note" style="font-size:14.5px"><b>${esc(t("consentT"))}</b><br>${esc(t("consentText"))}</div><input type="hidden" name="consent_version" value="pilot-2026-12-22-${lang}"><label class="chk"><input type="checkbox" name="consent" value="yes" required> <span>${esc(t("f_consent"))} *</span></label>`;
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
  if (kind === "job") body = field("name", t("f_jobTitle"), "text", {req: 1}) + field("employer", t("f_employer"), "text", {req: 1}) + field("jobtype", t("f_jobtype"), "select", {req: 1, options: JOB_TYPES.map(c => [c, t("jt_" + c)])})
    + field("city", t("f_city"), "select", {req: 1, options: JOB_CITIES.map(c => [c[0], c[0] + " · " + nameOf(c[1])]), help: t("f_frHint")}) + `<input type="hidden" name="country" value="">` + field("area", t("f_area"), "text")
    + field("pay", t("f_pay"), "text", {req: 1, help: t("f_payHelp")}) + field("schedule", t("f_schedule"), "text") + field("langs_req", t("f_langsReq"), "text", {help: t("f_langsReqHelp")}) + field("langs_plus", t("f_langsPlus"), "text")
    + field("desc", t("f_jobDesc"), "textarea", {req: 1, max: 2000})
    + `<h2 style="font-size:19px;margin:22px 0 4px">${esc(t("f_applyT"))}</h2><p class="muted" style="margin:0">${esc(t("f_applyP"))}</p>` + field("whatsapp", t("f_whatsapp"), "tel", {help: t("f_intl")}) + field("phone", t("f_phone"), "tel", {help: t("f_intl")}) + field("email_public", t("f_email"), "email") + field("link", t("f_applyLink"), "url")
    + field("expiry", t("f_jobExpiry"), "date", {req: 1, min: TODAY, maxd: new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10), help: t("f_jobExpiryHelp")})
    + privateBlock("bizreg") + check("lawful", t("j_lawful")) + check("nofee", t("j_nofee")) + check("nondisc", t("j_nondisc"))
    + `<div class="note" style="font-size:14.5px"><b>${esc(t("consentT"))}</b><br>${esc(t("jobConsent"))}</div><input type="hidden" name="consent_version" value="jobs-2026-12-22-${lang}"><label class="chk"><input type="checkbox" name="consent" value="yes" required> <span>${esc(t("f_consent"))} *</span></label>`;
  if (kind === "correction") body = field("profile", t("f_profile"), "text", {req: 1}) + field("request", t("f_requestType"), "select", {req: 1, options: [["correction", t("rq_correction")], ["removal", t("rq_removal")], ["report", t("rq_report")]]})
    + field("details", t("f_details"), "textarea", {req: 1, max: 1500}) + field("owner_email", t("f_replyEmail"), "email", {req: 1, private: 1});
  if (kind === "claim") body = `<input type="hidden" name="listing_id" value="${esc(claimed.id)}"><div class="f"><label for="f-business">${esc(t("f_claimBiz"))}</label><input id="f-business" name="business" type="text" readonly value="${esc(claimed.name + " · " + (claimed.area || claimed.city))}"></div>`
    + field("proof", t("f_proof"), "select", {req: 1, options: [["phone", t("pf_phone")], ["email", t("pf_email")], ["site", t("pf_site")], ["other", t("pf_other")]]}) + `<div class="note" style="font-size:14.5px">${esc(t("claimHow"))}</div>`
    + field("details", t("f_changes"), "textarea", {max: 1500, help: t("f_changesHelp")}) + `<label class="chk"><input type="checkbox" name="logo" value="yes"> <span>${esc(t("f_logoOk"))}</span></label>`
    + privateBlock(null) + check("owner", t("f_owner")) + consent;
  if (kind === "opportunity") body = `<div class="risk">${esc(t("r_blocked"))}</div>` + field("type", t("f_type"), "select", {req: 1, options: OPP_TYPES.filter(x => x !== "request").map(c => [c, t("opp_" + c)])}) + field("name", t("f_title"), "text", {req: 1}) + field("desc", t("f_desc"), "textarea", {req: 1}) + common
    + field("elig", t("f_elig"), "text") + field("comp", t("f_comp"), "text") + field("apply", t("f_apply"), "text", {req: 1}) + field("expiry", t("f_expiry"), "date", {req: 1, min: TODAY}) + field("contact", t("f_contact"), "email", {req: 1, private: 1}) + check("nondisc", t("f_nondisc")) + check("accurate", t("f_accurate"));
  if (kind === "request") body = field("name", t("f_need"), "text", {req: 1}) + field("type", t("f_category"), "select", {req: 1, options: [...BIZ_CATS.map(c => ["biz-" + c, t("cat_" + c)]), ...ORG_TYPES.map(c => ["org-" + c, t("org_" + c)]), ["mentorship", t("opp_mentorship")], ["space", t("opp_space")]]}) + field("desc", t("f_desc"), "textarea", {req: 1, max: 1000}) + common
    + field("expiry", t("f_expiry"), "date", {req: 1, min: TODAY}) + field("contact", t("f_contact"), "email", {req: 1, private: 1}) + `<div class="risk">${esc(t("r_blocked"))}</div>` + check("nondisc", t("f_nondisc")) + check("accurate", t("f_accurate"));
  const closed = LIVE && !PILOT.includes(kind);
  return `<div class="wrap"><section class="hero"><div class="kick">${claimed ? `<a href="#biz/${esc(claimed.id)}">← ${esc(claimed.name)}</a>` : `<a href="#submit">← ${esc(t("addT"))}</a>`}</div><h1 class="big">${esc(t("k_" + kind))}</h1><p class="lede">${esc(kind === "correction" || kind === "claim" ? t("kp_" + kind) : kind === "job" ? t("kp_job") : t("addP"))}</p>${kind === "job" ? `<p class="muted">${esc(t("jobNote"))}</p>` : LIVE && !closed && kind !== "correction" && kind !== "claim" ? `<p class="muted">${esc(t("pilotNote"))}</p>` : ""}</section>
  ${closed ? `<div class="empty" role="note"><b>${esc(t("closedT"))}</b><p>${esc(t("closedP"))}</p><div class="btns">${submitBtn("job", t("postJob"), true)}${submitBtn("business", t("listBiz"))}${submitBtn("event", t("addEvent"))}</div></div>` : ""}
  <form class="sub"${closed ? " hidden" : ""} name="${LIVE ? "partner-" + kind : kind}" data-submit="${kind}" novalidate><input type="hidden" name="form-name" value="partner-${kind}"><input type="hidden" name="lang" value="${lang}"><p hidden><label>Leave empty <input name="bot-field"></label></p>${body}<p class="muted" style="font-size:13.5px">* ${esc(t("required"))}</p><div class="btns"><button class="btn solid" type="submit"${closed ? " disabled" : ""}>${esc(closed ? t("closedT") : kind === "correction" ? t("send") : kind === "claim" ? t("claimSend") : t("submit"))}</button></div><div id="form-err" class="err" role="alert"></div></form></div>`;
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

// --- router ---------------------------------------------------------------------------------
function render(flash){
  document.documentElement.lang = lang;
  // addresses from the previous site keep working
  const old = location.hash;
  if (old.startsWith("#place/")) { setPlace(old.slice(7, 9).toUpperCase(), ""); history.replaceState(null, "", "#explore"); }
  else if (old === "#contribute-page" || old === "#contribute") history.replaceState(null, "", "#submit");
  else if (["#article", "#guides", "#stories", "#businesses", "#destinations", "#resources", "#how", "#credits"].includes(old)) history.replaceState(null, "", old === "#businesses" ? "#find" : old === "#destinations" ? "#explore" : old === "#stories" ? "#play" : "#home");
  if (LIVE && (old === "#journeys" || old.startsWith("#listing/"))) history.replaceState(null, "", "#home");
  const h = decodeURIComponent(location.hash.slice(1) || "home"), [r, a] = [h.split("/")[0], h.split("/").slice(1).join("/")];
  const views = {home: vHome, need: () => vNeed(a), explore: vExplore, find: () => vFind(a), listing: () => vListing(a), opportunities: () => vOpps(a), community: () => vCommunity(a),
    play: vPlay, search: () => vSearch(a), guide: () => vGuide(a), biz: () => vBiz(a), me: () => vMe(flash), submit: () => vSubmit(a), claim: () => vClaim(a), journeys: vJourneys};
  $("view").innerHTML = (views[r] || vHome)();
  const on = document.querySelector(".chips [aria-pressed=true]"); if (on) on.parentElement.scrollLeft = Math.max(0, on.offsetLeft - on.parentElement.offsetLeft - 24);
  const nav = {need: "home", find: "explore", listing: "explore", biz: "explore", claim: "explore", guide: "home", search: "home", submit: "me", journeys: "home"}[r] || r;
  document.querySelectorAll("[data-nav]").forEach(x => { if (x.dataset.nav === nav) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); });
  document.querySelectorAll("[data-t]").forEach(x => { x.textContent = t(x.dataset.t); });
  document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  $("place-label").textContent = place.country ? placeName(place) : t("choosePlace");
  if (LIVE) { document.querySelector(".pv .wrap").innerHTML = `<b>${esc(t("liveTag"))}</b><span>${esc(t("liveText"))}</span>`; }
  else $("illus-toggle").textContent = illusOn ? t("illusOn") : t("illusOff");
  document.querySelector('meta[name="description"]').content = t("metaDesc");
  $("foot").textContent = LIVE ? t("footLive") : t("foot");
  document.title = (r === "guide" && ARTICLES.find(x => x.slug === a) ? tt(ARTICLES.find(x => x.slug === a)).title + " · " : r === "biz" && LISTINGS.find(x => x.id === a) ? LISTINGS.find(x => x.id === a).name + " · " : "") + (LIVE ? "My African Network — " + t("tagline") : "My African Network V2 — preview");
  const sel = $("f-category"); if (sel) sel.addEventListener("change", () => { $("reg-note").hidden = !REGULATED.has(sel.value); });
}
addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });

// --- events ---------------------------------------------------------------------------------
const go = h => { if (location.hash === h) render(); else location.hash = h; };
function setPlace(country, city){ place = {country: country || "", city: (country && city) || ""}; store.set("adunyaa.v2.place", place); }
function dialog(html){ $("dlg-in").innerHTML = html; $("dlg").showModal(); }
document.addEventListener("click", e => {
  const el = e.target.closest("[data-lang],[data-save],[data-go],[data-preset],[data-inquiry],[data-report],[data-share],[data-close],[data-more],[data-clear-place],[data-forget],[data-setplace],#place-chip,#illus-toggle");
  if (!el) return;
  if (el.dataset.lang) { lang = el.dataset.lang; try { localStorage.setItem("adunyaa.lang", lang); } catch (e2) {} render(); return; }
  if (el.id === "illus-toggle") { illusOn = !illusOn; store.set("adunyaa.v2.illus", illusOn); render(); return; }
  if (el.id === "place-chip") { go("#explore"); return; }
  if (el.dataset.go) { go(el.dataset.go); return; }
  if (el.dataset.setplace !== undefined) { const [c, ci] = el.dataset.setplace.split("|"); if (c) setPlace(c, ci); return; }
  if (el.dataset.save) { const [kind, id] = el.dataset.save.split(":"); saved = isSaved(kind, id) ? saved.filter(s => !(s.kind === kind && s.id === id)) : saved.concat({kind, id}); store.set("adunyaa.v2.saved", saved); render(); return; }
  if (el.dataset.preset) { e.preventDefault(); const [o, d, c, s, h] = el.dataset.preset.split("|");
    if (d) { me = {origin: o, dest: d, city: c, situation: s, interests: []}; store.set("adunyaa.v2.me", me); setPlace(d, c); }
    go(h); return; }
  if (el.dataset.clearPlace !== undefined) { setPlace("", ""); render(); return; }
  if (el.dataset.forget !== undefined) { me = {origin: "", dest: "", city: "", situation: "", interests: []}; store.set("adunyaa.v2.me", me); render(); return; }
  if (el.dataset.more !== undefined) { const ul = el.closest("ul"), h = [...ul.querySelectorAll("li[hidden]")]; h.slice(0, 60).forEach(li => { li.hidden = false; }); if (h.length > 60) el.textContent = fmt(t("moreN"), {n: h.length - 60}); else el.closest("li").remove(); h[0] && h[0].querySelector("a").focus({preventScroll: true}); return; }
  if (el.dataset.share !== undefined) { const u = location.href; if (navigator.share) navigator.share({url: u, title: document.title}).catch(() => {}); else navigator.clipboard && navigator.clipboard.writeText(u).then(() => { el.textContent = t("copied"); }); return; }
  if (el.dataset.close !== undefined) { $("dlg").close(); return; }
  if (el.dataset.inquiry) { dialog(`<h2>${esc(t("inqT"))}</h2><p class="muted">${esc(t("inqP"))}</p><form data-inq><div class="f"><label for="i-n">${esc(t("inqName"))} *</label><input id="i-n" type="text" required></div><div class="f"><label for="i-e">${esc(t("inqEmail"))} *</label><input id="i-e" type="email" required></div><div class="f"><label for="i-m">${esc(t("inqMsg"))} *</label><textarea id="i-m" required maxlength="1000"></textarea></div><div class="btns"><button class="btn solid" type="submit">${esc(t("send"))}</button><button class="btn" type="button" data-close>${esc(t("cancel"))}</button></div></form>`); return; }
  if (el.dataset.report) { dialog(`<h2>${esc(t("repT"))}</h2><p class="muted">${esc(t("repP"))}</p><form data-rep><fieldset class="f"><legend>${esc(t("repWhy"))}</legend>${[1,2,3,4].map(i => `<label class="chk"><input type="radio" name="why" value="${i}" required> <span>${esc(t("rep" + i))}</span></label>`).join("")}</fieldset><div class="btns"><button class="btn solid" type="submit">${esc(t("send"))}</button><button class="btn" type="button" data-close>${esc(t("cancel"))}</button></div></form>`); return; }
});
document.addEventListener("change", e => { const s = e.target; if (!s.dataset || s.dataset.dircity === undefined || s.value === "keep") return; const [c, v] = s.value.split("|"); setPlace(c || "", v || ""); render(); });
document.addEventListener("submit", e => {
  const f = e.target; e.preventDefault();
  if (f.dataset.search !== undefined) { const q = f.q.value.trim(); go("#search/" + encodeURIComponent(q)); return; }
  if (f.dataset.place !== undefined) { setPlace(f.country.value, f.city.value.trim()); go("#home"); return; }
  if (f.dataset.inq !== undefined || f.dataset.rep !== undefined) { if (!f.reportValidity()) return; $("dlg-in").innerHTML = `<h2>${esc(t(f.dataset.inq !== undefined ? "inqT" : "repT"))}</h2><p>${esc(t("previewSent"))}</p><button class="btn solid" type="button" data-close>${esc(t("close"))}</button>`; return; }
  if (f.dataset.me !== undefined) { me = {origin: f.origin.value, dest: f.dest.value, city: f.city.value.trim(), situation: (f.situation && f.situation.value) || "", interests: []}; store.set("adunyaa.v2.me", me); if (me.dest) setPlace(me.dest, me.city); render(t("prefsSaved")); window.scrollTo(0, 0); return; }
  if (f.dataset.submit && LIVE && !PILOT.includes(f.dataset.submit)) return;
  if (f.dataset.submit) {
    const err = $("form-err"); err.textContent = "";
    if (!f.checkValidity()) { const bad = f.querySelector(":invalid"); err.textContent = `${t("required")}: ${bad && bad.labels && bad.labels[0] ? bad.labels[0].textContent.replace(" *", "").replace(/private$/, "").trim() : ""}`; bad && bad.focus(); return; }
    if (f.dataset.submit === "business" && REGULATED.has(f.category.value) && !f.licence.value.trim()) { err.textContent = t("r_quals"); f.licence.focus(); return; }
    if (["business", "organization"].includes(f.dataset.submit) && !["whatsapp", "phone", "email_public", "website", "instagram", "facebook"].some(k => f[k] && f[k].value.trim())) { err.textContent = t("needContact"); f.whatsapp.focus(); return; }
    if (f.dataset.submit === "job") {
      f.country.value = (JOB_CITIES.find(c => c[0] === f.city.value) || [])[1] || "";
      if (!["whatsapp", "phone", "email_public", "link"].some(k => f[k].value.trim())) { err.textContent = t("needApply"); f.whatsapp.focus(); return; }
      const bad = /(\b(only|uniquement|seulement|exclusivement)\b.{0,25}\b(senegal|senegalese|senegalais|senegalaise|african|africain|africaine|muslim|musulman|musulmane|christian|chretien|chretienne|nationals?|citizens?|men|women|hommes|femmes)\b)|(\b(senegalese|senegalais|senegalaise|african|africain|africaine|muslim|musulman|christian|chretien|men|women|hommes|femmes)\b.{0,15}\b(only|uniquement|seulement)\b)|\b(nationality|nationalite)\b|\b(age|ages|aged|years old|ans)\b.{0,12}\b(max|maximum|minimum|under|over|moins de|plus de)\b|\b(under|over|moins de)\s*\d{2}\s*(years|ans)\b|\b(application fee|registration fee|training fee|pay to apply|deposit|frais (d.inscription|de dossier|de formation|de candidature)|caution|payer pour postuler|visa|loan|pret)\b/;
      const txt = [f.name.value, f.desc.value, f.langs_req.value, f.langs_plus.value, f.pay.value, f.schedule.value].join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      if (bad.test(txt)) { err.textContent = t("jobBlocked"); f.desc.focus(); return; }
    }
    const intl = ["whatsapp", "phone", "owner_phone"].find(k => f[k] && f[k].value.trim() && !/^\+\d{8,15}$/.test(f[k].value.replace(/[\s().-]/g, "")));
    if (intl) { err.textContent = t("f_intl"); f[intl].focus(); return; }
    if (LIVE) {
      const btn = f.querySelector("[type=submit]"); btn.disabled = true;
      fetch("/", {method: "POST", headers: {"Content-Type": "application/x-www-form-urlencoded"}, body: new URLSearchParams(new FormData(f)).toString()})
        .then(r => { if (!r.ok) throw new Error(r.status);
          $("view").innerHTML = `<div class="wrap"><section class="hero"><div class="kick">${esc(t("k_" + f.dataset.submit))}</div><h1 class="big" style="font-size:32px">${esc(t({correction: "corrReceived", claim: "claimReceived"}[f.dataset.submit] || "submitted"))}</h1><p class="lede">${esc(t({correction: "corrReceivedP", claim: "claimReceivedP"}[f.dataset.submit] || "submittedLive"))}</p><div class="btns" style="margin-top:16px"><a class="btn solid" href="#home">${esc(t("navHome"))}</a></div></section></div>`;
          window.scrollTo(0, 0); })
        .catch(() => { btn.disabled = false; err.textContent = t("sendErr"); });
      return;
    }
    const blocked = /\b(visa|immigration guarantee|garanti|loan|prêt|invest(ment)? return|rendement|money transfer|transfert d'argent)\b/i;
    if ((f.dataset.submit === "opportunity" || f.dataset.submit === "request") && blocked.test(f.name.value + " " + f.desc.value)) { err.textContent = t("r_blocked"); return; }
    subs.push({kind: f.dataset.submit, title: (f.elements.name || f.elements.profile || f.elements.business).value.trim(), on: TODAY}); store.set("adunyaa.v2.submissions", subs);
    $("view").innerHTML = `<div class="wrap"><section class="hero"><div class="kick">${esc(t("k_" + f.dataset.submit))}</div><h1 class="big" style="font-size:32px">${esc(t("submitted"))}</h1><p class="lede">${esc(t("submittedP"))}</p><div class="btns" style="margin-top:16px"><a class="btn solid" href="#me">${esc(t("viewSubs"))}</a><a class="btn" href="#home">${esc(t("navHome"))}</a></div></section></div>`;
    window.scrollTo(0, 0);
  }
});
render();
