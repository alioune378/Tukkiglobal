// ADUNYAA private prototype — front page + sample article. Built by prototype/build.py.
{
"use strict";
const T = {
 en:{skip:"Skip to content",protoTag:"Private prototype",protoText:"Everything marked TEST is placeholder content. No real articles, businesses or figures.",homeLabel:"ADUNYAA — home",navLabel:"Main",navGuides:"Guides",navStories:"Stories",navBusinesses:"Businesses",navPlay:"Play",langLabel:"Language",contributeShort:"Contribute",signIn:"Sign in",signInSr:"Sign in or create an account",
  topicsLabel:"Topics",tPilot:"France · UK · North America",tMobility:"Immigration & relocation",tInfo:"Useful information",tStories:"Stories",tBiz:"Businesses",tPlay:"ADUNYAA Play",tDest:"Destinations",
  heroTitle:"Guides, stories and trusted businesses for Africans everywhere.",tagline:"Connecting Africa and its diaspora.",
  routeLabel:"Find guides for your route",routeTitle:"Find what applies to you",from:"I am from",to:"I live in / moving to",topic:"Topic",topicPh:"Housing, bank account, diploma…",routeGo:"Explore",anyAfrica:"Any country",anyDest:"Anywhere",grpAfrica:"Africa",grpPriority:"Other destinations",grpPilot:"Launch markets",popular:"Start with:",
  routeNone:"No published guides yet for {route}. In the live site this opens matching guides, stories and businesses.",
  adLabel:"Advertisement",adTag:"Advertisement",adFree:"Ad space available",adRule:"Reviewed and clearly labelled",adCta:"Advertise with ADUNYAA",
  guidesTitle:"Practical guides",allGuides:"All guides",storiesTitle:"Stories from the diaspora",allStories:"All stories",
  bizTitle:"Screened businesses",bizAll:"Open the directory",bizNote:"Every listing is checked by a reviewer before it appears. Screening never depends on advertising.",screened:"Screened",sponsored:"Sponsored",bizPhoto:"Photo from the business after screening",
  listT:"Own a business?",listP:"Get a free listing. A reviewer checks it before it goes live.",listCta:"List your business",
  playNote:"Preview of the future video section. Nothing streams yet.",soonT:"More formats later",soonP:"Documentaries, podcasts and comedy will be added once rights-cleared content exists.",
  destTitle:"Explore by region",pilotLabel:"Launch market",regLaunch:"Launch markets",regEurope:"Europe",regAsia:"Middle East & Asia",regAfrica:"From Africa",rN:"North Africa",rW:"West Africa",rC:"Central Africa",rE:"East Africa",rS:"Southern Africa",menuLabel:"Menu",mSections:"Sections",searchLabel:"Search",searchPh:"Guides, stories, businesses…",searchNone:"No published results yet for “{q}”. Search connects to reviewed content once it exists.",
  contribTitle:"Your experience can save someone months.",contribText:"Share a guide, your story or what you know about your city. Our editors help you get it right before it is published.",contribCta:"Become a contributor",bizCta:"Register a business",
  fmt1:"Guide<small>How-to, step by step</small>",fmt2:"Story<small>Your own journey</small>",fmt3:"Interview<small>Text or video</small>",fmt4:"Local info<small>Your city, your community</small>",fmt5:"Video<small>Approved media only</small>",fmt6:"Business<small>Free listing</small>",
  howTitle:"How ADUNYAA stays trustworthy",howSub:"Community-powered, editor-checked. Nothing goes live on its own.",s1t:"The community writes",s1p:"Members share guides, experiences, interviews and local information.",s2t:"Editors review",s2p:"Every submission is checked, corrected or sent back. Updates are reviewed again.",s3t:"Then it is published",s3p:"Sponsored content is always labelled. Business screening never depends on advertising.",
  fPlatform:"Platform",fTake:"Take part",fPolicies:"Policies",pPrivacy:"Privacy policy",pEditorial:"Editorial policy",pAds:"Advertising policy",legal:"© 2026 ADUNYAA · Private prototype, not for public release",credit:"Built by Dalal Technologies",
  tabLabel:"Quick navigation",tabHome:"Front page",tabGuides:"Guides",tabBiz:"Businesses",tabContribute:"Contribute",
  test:"Test",illus:"Illustrative photo",guide:"Guide",story:"Story",interview:"Interview",info:"Info",business:"Business",video:"Video",
  creditsTitle:"Photo credits",creditsNote:"Illustrative photos from Pexels and Unsplash. The people shown are not ADUNYAA contributors, members or businesses.",
  back:"← Front page",artTitle:"Sample guide: your first weeks in a new city",artStand:"This page shows how a reviewed guide will look on ADUNYAA. The text below is placeholder copy, not real advice.",artAuthor:"Contributor name",artDate:"Publication date shown after editorial approval · Reviewed by ADUNYAA editors",artKeyT:"In this guide",artKey:"Real guides will open with a short summary of the steps, who they apply to, and when the information was last checked.",artP1:"This paragraph is placeholder text used to test reading comfort: line length, size and spacing on phones and desktops. A real guide will be written by a contributor who has made the journey, and checked by an editor before it is published.",artH2:"What a guide will cover",artL1:"The situation it applies to, such as country of origin and destination.",artL2:"Clear steps, documents and typical timings, with official sources linked.",artL3:"Practical tips from people who have done it, marked as personal experience.",artP2:"Every update to a published guide goes through review again, and the date of the last check appears at the top of the page.",artReview:"Sample article for layout testing only. No real person wrote or approved this text.",
  dlgTitle:"Join ADUNYAA",dlgSub:"Sign in or create an account with a one-time email link. No password to remember.",email:"Email address",dlgNote:"Prototype: accounts connect to the secure database in Milestone A. No email is sent and nothing is stored.",close:"Close",sendLink:"Email me a link",sentDemo:"Prototype only — in Milestone A this sends a secure sign-in link to {email}."},
 fr:{skip:"Aller au contenu",protoTag:"Prototype privé",protoText:"Tout ce qui est marqué TEST est un contenu fictif. Aucun vrai article, entreprise ou chiffre.",homeLabel:"ADUNYAA — accueil",navLabel:"Principal",navGuides:"Guides",navStories:"Récits",navBusinesses:"Entreprises",navPlay:"Play",langLabel:"Langue",contributeShort:"Contribuer",signIn:"Connexion",signInSr:"Se connecter ou créer un compte",
  topicsLabel:"Rubriques",tPilot:"France · Royaume-Uni · Amérique du Nord",tMobility:"Immigration et installation",tInfo:"Infos utiles",tStories:"Récits",tBiz:"Entreprises",tPlay:"ADUNYAA Play",tDest:"Destinations",
  heroTitle:"Guides, récits et entreprises de confiance pour les Africains du monde entier.",tagline:"Connecter l’Afrique et sa diaspora.",
  routeLabel:"Trouver des guides pour votre parcours",routeTitle:"Trouvez ce qui vous concerne",from:"Je viens de",to:"Je vis à / je m’installe à",topic:"Sujet",topicPh:"Logement, compte bancaire, diplôme…",routeGo:"Explorer",anyAfrica:"Tout pays",anyDest:"Partout",grpAfrica:"Afrique",grpPriority:"Autres destinations",grpPilot:"Marchés de lancement",popular:"Commencer par :",
  routeNone:"Aucun guide publié pour l’instant pour {route}. Sur le site réel, cela ouvre les guides, récits et entreprises correspondants.",
  adLabel:"Publicité",adTag:"Publicité",adFree:"Espace publicitaire disponible",adRule:"Vérifié et clairement signalé",adCta:"Annoncer sur ADUNYAA",
  guidesTitle:"Guides pratiques",allGuides:"Tous les guides",storiesTitle:"Récits de la diaspora",allStories:"Tous les récits",
  bizTitle:"Entreprises vérifiées",bizAll:"Ouvrir l’annuaire",bizNote:"Chaque fiche est vérifiée par un examinateur avant d’apparaître. La vérification ne dépend jamais de la publicité.",screened:"Vérifiée",sponsored:"Sponsorisé",bizPhoto:"Photo de l’entreprise après vérification",
  listT:"Vous avez une entreprise ?",listP:"Obtenez une fiche gratuite. Un examinateur la vérifie avant sa mise en ligne.",listCta:"Inscrire mon entreprise",
  playNote:"Aperçu de la future rubrique vidéo. Aucune diffusion pour l’instant.",soonT:"D’autres formats plus tard",soonP:"Documentaires, podcasts et humour seront ajoutés lorsque des contenus avec droits seront disponibles.",
  destTitle:"Explorer par région",pilotLabel:"Marché de lancement",regLaunch:"Marchés de lancement",regEurope:"Europe",regAsia:"Moyen-Orient et Asie",regAfrica:"Depuis l’Afrique",rN:"Afrique du Nord",rW:"Afrique de l’Ouest",rC:"Afrique centrale",rE:"Afrique de l’Est",rS:"Afrique australe",menuLabel:"Menu",mSections:"Rubriques",searchLabel:"Rechercher",searchPh:"Guides, récits, entreprises…",searchNone:"Aucun résultat publié pour « {q} » pour l’instant. La recherche portera sur les contenus relus dès qu’ils existeront.",
  contribTitle:"Votre expérience peut faire gagner des mois à quelqu’un.",contribText:"Partagez un guide, votre parcours ou ce que vous savez de votre ville. Nos éditeurs vous aident avant la publication.",contribCta:"Devenir contributeur",bizCta:"Inscrire une entreprise",
  fmt1:"Guide<small>Pas à pas</small>",fmt2:"Récit<small>Votre parcours</small>",fmt3:"Entretien<small>Texte ou vidéo</small>",fmt4:"Info locale<small>Votre ville, votre communauté</small>",fmt5:"Vidéo<small>Médias approuvés</small>",fmt6:"Entreprise<small>Fiche gratuite</small>",
  howTitle:"Comment ADUNYAA reste fiable",howSub:"Porté par la communauté, vérifié par des éditeurs. Rien n’est publié tout seul.",s1t:"La communauté écrit",s1p:"Les membres partagent guides, expériences, entretiens et infos locales.",s2t:"Les éditeurs relisent",s2p:"Chaque contribution est vérifiée, corrigée ou renvoyée. Les mises à jour sont relues à nouveau.",s3t:"Puis c’est publié",s3p:"Le contenu sponsorisé est toujours signalé. La vérification des entreprises ne dépend jamais de la publicité.",
  fPlatform:"Plateforme",fTake:"Participer",fPolicies:"Politiques",pPrivacy:"Politique de confidentialité",pEditorial:"Politique éditoriale",pAds:"Politique publicitaire",legal:"© 2026 ADUNYAA · Prototype privé, non destiné au public",credit:"Réalisé par Dalal Technologies",
  tabLabel:"Navigation rapide",tabHome:"À la une",tabGuides:"Guides",tabBiz:"Entreprises",tabContribute:"Contribuer",
  test:"Test",illus:"Photo d’illustration",guide:"Guide",story:"Récit",interview:"Entretien",info:"Info",business:"Business",video:"Vidéo",
  creditsTitle:"Crédits photo",creditsNote:"Photos d’illustration issues de Pexels et Unsplash. Les personnes représentées ne sont pas des contributeurs, membres ou entreprises ADUNYAA.",
  back:"← À la une",artTitle:"Guide exemple : vos premières semaines dans une nouvelle ville",artStand:"Cette page montre à quoi ressemblera un guide relu sur ADUNYAA. Le texte ci-dessous est fictif et ne constitue pas un conseil.",artAuthor:"Nom du contributeur",artDate:"Date de publication affichée après validation éditoriale · Relu par les éditeurs ADUNYAA",artKeyT:"Dans ce guide",artKey:"Les vrais guides commenceront par un court résumé des étapes, des personnes concernées et de la date de dernière vérification.",artP1:"Ce paragraphe est un texte fictif qui sert à tester le confort de lecture : longueur de ligne, taille et interlignage sur téléphone et ordinateur. Un vrai guide sera écrit par un contributeur qui a fait le parcours, puis vérifié par un éditeur avant publication.",artH2:"Ce que couvrira un guide",artL1:"La situation concernée, par exemple le pays d’origine et la destination.",artL2:"Des étapes claires, les documents et les délais habituels, avec les sources officielles.",artL3:"Des conseils pratiques de personnes qui l’ont vécu, signalés comme expérience personnelle.",artP2:"Chaque mise à jour d’un guide publié repasse en relecture, et la date de dernière vérification apparaît en haut de la page.",artReview:"Article d’exemple pour tester la mise en page. Aucune personne réelle n’a écrit ni validé ce texte.",
  dlgTitle:"Rejoindre ADUNYAA",dlgSub:"Connectez-vous ou créez un compte avec un lien unique envoyé par courriel. Aucun mot de passe à retenir.",email:"Adresse courriel",dlgNote:"Prototype : les comptes seront reliés à la base de données sécurisée au jalon A. Aucun courriel n’est envoyé et rien n’est enregistré.",close:"Fermer",sendLink:"M’envoyer un lien",sentDemo:"Prototype uniquement — au jalon A, un lien de connexion sécurisé sera envoyé à {email}."}
};

// Same reference data as supabase/seed/0001_reference_data.sql
const AFRICA = [{"iso2": "DZ", "en": "Algeria", "fr": "Algérie"}, {"iso2": "AO", "en": "Angola", "fr": "Angola"}, {"iso2": "BJ", "en": "Benin", "fr": "Bénin"}, {"iso2": "BW", "en": "Botswana", "fr": "Botswana"}, {"iso2": "BF", "en": "Burkina Faso", "fr": "Burkina Faso"}, {"iso2": "BI", "en": "Burundi", "fr": "Burundi"}, {"iso2": "CV", "en": "Cabo Verde", "fr": "Cap-Vert"}, {"iso2": "CM", "en": "Cameroon", "fr": "Cameroun"}, {"iso2": "CF", "en": "Central African Republic", "fr": "République centrafricaine"}, {"iso2": "TD", "en": "Chad", "fr": "Tchad"}, {"iso2": "KM", "en": "Comoros", "fr": "Comores"}, {"iso2": "CG", "en": "Congo", "fr": "Congo"}, {"iso2": "CD", "en": "DR Congo", "fr": "RD Congo"}, {"iso2": "CI", "en": "Côte d’Ivoire", "fr": "Côte d’Ivoire"}, {"iso2": "DJ", "en": "Djibouti", "fr": "Djibouti"}, {"iso2": "EG", "en": "Egypt", "fr": "Égypte"}, {"iso2": "GQ", "en": "Equatorial Guinea", "fr": "Guinée équatoriale"}, {"iso2": "ER", "en": "Eritrea", "fr": "Érythrée"}, {"iso2": "SZ", "en": "Eswatini", "fr": "Eswatini"}, {"iso2": "ET", "en": "Ethiopia", "fr": "Éthiopie"}, {"iso2": "GA", "en": "Gabon", "fr": "Gabon"}, {"iso2": "GM", "en": "The Gambia", "fr": "Gambie"}, {"iso2": "GH", "en": "Ghana", "fr": "Ghana"}, {"iso2": "GN", "en": "Guinea", "fr": "Guinée"}, {"iso2": "GW", "en": "Guinea-Bissau", "fr": "Guinée-Bissau"}, {"iso2": "KE", "en": "Kenya", "fr": "Kenya"}, {"iso2": "LS", "en": "Lesotho", "fr": "Lesotho"}, {"iso2": "LR", "en": "Liberia", "fr": "Libéria"}, {"iso2": "LY", "en": "Libya", "fr": "Libye"}, {"iso2": "MG", "en": "Madagascar", "fr": "Madagascar"}, {"iso2": "MW", "en": "Malawi", "fr": "Malawi"}, {"iso2": "ML", "en": "Mali", "fr": "Mali"}, {"iso2": "MR", "en": "Mauritania", "fr": "Mauritanie"}, {"iso2": "MU", "en": "Mauritius", "fr": "Maurice"}, {"iso2": "MA", "en": "Morocco", "fr": "Maroc"}, {"iso2": "MZ", "en": "Mozambique", "fr": "Mozambique"}, {"iso2": "NA", "en": "Namibia", "fr": "Namibie"}, {"iso2": "NE", "en": "Niger", "fr": "Niger"}, {"iso2": "NG", "en": "Nigeria", "fr": "Nigéria"}, {"iso2": "RW", "en": "Rwanda", "fr": "Rwanda"}, {"iso2": "ST", "en": "São Tomé and Príncipe", "fr": "Sao Tomé-et-Principe"}, {"iso2": "SN", "en": "Senegal", "fr": "Sénégal"}, {"iso2": "SC", "en": "Seychelles", "fr": "Seychelles"}, {"iso2": "SL", "en": "Sierra Leone", "fr": "Sierra Leone"}, {"iso2": "SO", "en": "Somalia", "fr": "Somalie"}, {"iso2": "ZA", "en": "South Africa", "fr": "Afrique du Sud"}, {"iso2": "SS", "en": "South Sudan", "fr": "Soudan du Sud"}, {"iso2": "SD", "en": "Sudan", "fr": "Soudan"}, {"iso2": "TZ", "en": "Tanzania", "fr": "Tanzanie"}, {"iso2": "TG", "en": "Togo", "fr": "Togo"}, {"iso2": "TN", "en": "Tunisia", "fr": "Tunisie"}, {"iso2": "UG", "en": "Uganda", "fr": "Ouganda"}, {"iso2": "ZM", "en": "Zambia", "fr": "Zambie"}, {"iso2": "ZW", "en": "Zimbabwe", "fr": "Zimbabwe"}];
const PRIORITY = [{"iso2": "CA", "en": "Canada", "fr": "Canada", "launch": true}, {"iso2": "US", "en": "United States", "fr": "États-Unis", "launch": true}, {"iso2": "FR", "en": "France", "fr": "France", "launch": true}, {"iso2": "GB", "en": "United Kingdom", "fr": "Royaume-Uni", "launch": true}, {"iso2": "ES", "en": "Spain", "fr": "Espagne", "launch": false}, {"iso2": "IT", "en": "Italy", "fr": "Italie", "launch": false}, {"iso2": "CN", "en": "China", "fr": "Chine", "launch": false}, {"iso2": "AE", "en": "United Arab Emirates", "fr": "Émirats arabes unis", "launch": false}, {"iso2": "TR", "en": "Türkiye", "fr": "Turquie", "launch": false}];
// Licensed illustrative photos (record: docs/photo-rights/photo-manifest.json)
const PHOTOS = {"relocation-new-home": {"w": 1600, "h": 1067, "pos": "65% 40%", "en": "A man carries a potted plant and a cardboard box into a home.", "fr": "Un homme porte une plante en pot et un carton dans un logement.", "by": "RDNE Stock project", "site": "Pexels", "src": "https://www.pexels.com/photo/man-holding-a-plant-and-a-box-7464679/", "lic": "https://www.pexels.com/license/", "licName": "Pexels License"}, "airport-travel": {"w": 1600, "h": 1067, "pos": "50% 48%", "en": "Travelers with luggage in an airport terminal.", "fr": "Des voyageurs avec leurs bagages dans un terminal d’aéroport.", "by": "Sean Nufer", "site": "Unsplash", "src": "https://unsplash.com/photos/people-with-luggage-in-a-terminal-iD62u_Yy8QY", "lic": "https://unsplash.com/license", "licName": "Unsplash License"}, "relocation-goodbye": {"w": 1067, "h": 1600, "pos": "50% 45%", "en": "Two women embrace beside an open suitcase.", "fr": "Deux femmes s’enlacent près d’une valise ouverte.", "by": "Monstera Production", "site": "Pexels", "src": "https://www.pexels.com/photo/multiracial-women-hugging-while-sitting-near-suitcase-5331016/", "lic": "https://www.pexels.com/license/", "licName": "Pexels License"}, "education-graduation": {"w": 1600, "h": 1067, "pos": "50% 65%", "en": "Graduates in academic robes celebrate outside a building.", "fr": "Des diplômés en tenue universitaire célèbrent devant un bâtiment.", "by": "RUT MIIT", "site": "Unsplash", "src": "https://unsplash.com/photos/group-of-people-in-black-academic-dress-YIdkWynJdSk", "lic": "https://unsplash.com/license", "licName": "Unsplash License"}, "career-desk": {"w": 1600, "h": 1067, "pos": "60% 50%", "en": "A woman works at a laptop beside a window.", "fr": "Une femme travaille sur un ordinateur portable près d’une fenêtre.", "by": "Tima Miroshnichenko", "site": "Pexels", "src": "https://www.pexels.com/photo/woman-at-her-desk-6694486/", "lic": "https://www.pexels.com/license/", "licName": "Pexels License"}, "business-meeting": {"w": 1600, "h": 1068, "pos": "50% 55%", "en": "A group of professionals meets around a conference table.", "fr": "Des professionnels échangent autour d’une table de réunion.", "by": "Christina @ wocintechchat.com M", "site": "Unsplash", "src": "https://unsplash.com/photos/photography-of-people-inside-room-during-daytime-rg1y72eKw6o", "lic": "https://unsplash.com/license", "licName": "Unsplash License"}, "interview-conversation": {"w": 1600, "h": 1067, "pos": "50% 45%", "en": "Two women speak across a table with podcast microphones.", "fr": "Deux femmes échangent autour d’une table équipée de microphones.", "by": "George Milton", "site": "Pexels", "src": "https://www.pexels.com/photo/smiling-woman-interviewing-black-female-guest-and-recording-video-6954174/", "lic": "https://www.pexels.com/license/", "licName": "Pexels License"}, "family-kitchen": {"w": 1600, "h": 1063, "pos": "50% 45%", "en": "A family drinks juice together in a kitchen.", "fr": "Une famille boit du jus ensemble dans une cuisine.", "by": "National Cancer Institute", "site": "Unsplash", "src": "https://unsplash.com/photos/man-woman-and-two-boys-inside-kitchen-P6ID8cthfVA", "lic": "https://unsplash.com/license", "licName": "Unsplash License"}, "community-women": {"w": 1067, "h": 1600, "pos": "50% 40%", "en": "A group of friends sits together on stairs.", "fr": "Un groupe d’amies est assis ensemble sur des marches.", "by": "Joel Muniz", "site": "Unsplash", "src": "https://unsplash.com/photos/group-of-women-laughing-on-stairs-HvZDCuRnSaY", "lic": "https://unsplash.com/license", "licName": "Unsplash License"}, "music-drummer": {"w": 1600, "h": 1067, "pos": "50% 50%", "en": "A drummer performs on stage at a concert in Lagos, Nigeria.", "fr": "Un percussionniste joue sur scène lors d’un concert à Lagos, au Nigeria.", "by": "Ayoola Salako", "site": "Unsplash", "src": "https://unsplash.com/photos/man-in-white-dress-shirt-playing-drum-set--CbZOW9jowM", "lic": "https://unsplash.com/license", "licName": "Unsplash License"}, "culture-textiles": {"w": 1600, "h": 1067, "pos": "50% 50%", "en": "Colorful rolls of patterned textiles in a market in Abidjan, Côte d’Ivoire.", "fr": "Des rouleaux de tissus aux motifs colorés sur un marché à Abidjan, en Côte d’Ivoire.", "by": "Eva Blue", "site": "Unsplash", "src": "https://unsplash.com/photos/assorted-color-textiles-SfPOkp6-2eA", "lic": "https://unsplash.com/license", "licName": "Unsplash License"}, "douala-market": {"w": 1600, "h": 1068, "pos": "50% 60%", "en": "A street cart piled with bananas in Douala, Cameroon.", "fr": "Un chariot rempli de bananes dans une rue de Douala, au Cameroun.", "by": "Aymar Ngahan", "site": "Pexels", "src": "https://www.pexels.com/photo/a-cart-full-of-bananas-on-a-street-in-city-16883920/", "lic": "https://www.pexels.com/license/", "licName": "Pexels License"}, "montreal-city": {"w": 1600, "h": 1067, "pos": "50% 55%", "en": "Montréal’s skyline viewed from Mount Royal Park.", "fr": "La silhouette urbaine de Montréal depuis le parc du Mont-Royal.", "by": "Michael Beener", "site": "Unsplash", "src": "https://unsplash.com/photos/aerial-photo-of-cityscape-during-daytime-nqEzxBB89iA", "lic": "https://unsplash.com/license", "licName": "Unsplash License"}, "nyc-bridge": {"w": 1600, "h": 1067, "pos": "50% 50%", "en": "Brooklyn Bridge and the Manhattan skyline across the East River.", "fr": "Le pont de Brooklyn et la silhouette de Manhattan de l’autre côté de l’East River.", "by": "Kevin Durango", "site": "Pexels", "src": "https://www.pexels.com/photo/a-scenic-new-york-city-skyline-7400294/", "lic": "https://www.pexels.com/license/", "licName": "Pexels License"}};

// TEST content — sample headlines only; never presented as real articles, people or businesses.
const FEATURE = {kind:"guide",ph:"relocation-new-home",place:"FR",
  en:{t:"Sample lead guide: first weeks in a new city",s:"Placeholder for the featured long-form guide. The real piece will come from a contributor and pass editorial review."},
  fr:{t:"Guide vedette exemple : les premières semaines dans une nouvelle ville",s:"Emplacement pour le grand guide à la une. Le vrai contenu viendra d’un contributeur, après relecture."}};
const SIDE = [
 {kind:"story",ph:"relocation-goodbye",place:"SN",en:"Sample story headline about leaving home",fr:"Titre de récit exemple sur le départ"},
 {kind:"interview",ph:"interview-conversation",place:"NG",en:"Sample interview headline",fr:"Titre d’entretien exemple"}];
const GUIDES = [
 {ph:"airport-travel",place:"FR",en:["Sample guide: arriving and settling in","Placeholder summary for a step-by-step guide, two lines at most."],fr:["Guide exemple : arriver et s’installer","Résumé fictif d’un guide pas à pas, deux lignes au plus."]},
 {ph:"montreal-city",place:"CA",en:["Sample guide: housing"],fr:["Guide exemple : logement"]},
 {ph:"nyc-bridge",place:"US",en:["Sample guide: banking"],fr:["Guide exemple : banque"]},
 {ph:"education-graduation",place:"GB",en:["Sample guide: diploma recognition"],fr:["Guide exemple : équivalence de diplôme"]},
 {ph:"career-desk",place:"CA",en:["Sample guide: first job search"],fr:["Guide exemple : premier emploi"]}];
const STORIES = [
 {ph:"community-women",place:"CI",kind:"story",en:["Sample story title","Placeholder for a first-person account."],fr:["Titre de récit exemple","Emplacement pour un témoignage."]},
 {ph:"family-kitchen",place:"KE",kind:"story",en:["Sample family story title","Placeholder for a story about family life abroad."],fr:["Titre de récit familial exemple","Emplacement pour un récit de vie de famille à l’étranger."]},
 {ph:"douala-market",place:"CM",kind:"story",en:["Sample return-to-Africa story","Placeholder for a return story. The photo shows a Douala street, not the story’s subject."],fr:["Récit de retour exemple","Emplacement pour un récit de retour. La photo montre une rue de Douala, pas la personne du récit."]}];
const BIZ_FEATURE = {ph:"business-meeting",en:"Sample business guide: registering a company abroad",fr:"Guide business exemple : créer une entreprise à l’étranger"};
const BIZ = [
 {en:{n:"Test business A",c:"Grocery · Paris"},fr:{n:"Entreprise test A",c:"Épicerie · Paris"}},
 {sponsored:true,en:{n:"Test business B",c:"Restaurant · London"},fr:{n:"Entreprise test B",c:"Restaurant · Londres"}},
 {en:{n:"Test business C",c:"Professional services · New York"},fr:{n:"Entreprise test C",c:"Services professionnels · New York"}}];
const PLAY = [
 {ph:"music-drummer",big:true,en:"Sample music session",fr:"Session musicale exemple"},
 {ph:"culture-textiles",en:"Sample culture documentary",fr:"Documentaire culture exemple"}];

let lang = "en";
let saved = null;
try { saved = localStorage.getItem("adunyaa.lang") || localStorage.getItem("tukki.lang"); } catch (e) {}
if (saved === "fr" || saved === "en") lang = saved;
else if ((navigator.language || "").slice(0,2) === "fr") lang = "fr";

const $ = id => document.getElementById(id);
const ALL = AFRICA.concat(PRIORITY);
const nameOf = iso => { const c = ALL.find(x => x.iso2 === iso); return c ? c[lang] : iso; };
const esc = s => String(s).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const fmt = (s,o) => s.replace(/\{(\w+)\}/g, (_,k) => o[k]);
const test = () => `<span class="test">${esc(T[lang].test)}</span>`;
const photo = (id, sizes, eager) => { const p = PHOTOS[id];
  return `<div class="ph"><img src="photos/${id}-800.webp" srcset="photos/${id}-800.webp 800w, photos/${id}.webp ${p.w}w" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(p[lang])}" style="object-position:${p.pos}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`; };
const credit = id => `<div class="credit">${esc(T[lang].illus)} · ${esc(PHOTOS[id].by)} / ${esc(PHOTOS[id].site)}</div>`;
const kick = k => `<span class="kicker">${esc(T[lang][k])} ${test()}</span>`;
const place = iso => `<div class="meta"><span>${esc(nameOf(iso))}</span></div>`;
const bizTile = () => `<div class="bph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10h16v10H4zM3 10l2-5h14l2 5M9 20v-5h6v5"/></svg>${esc(T[lang].bizPhoto)}</div>`;

function fillSelects(){
  const t = T[lang], from = $("from"), to = $("to");
  const fv = from.value, tv = to.value, byName = (a,b) => a[lang].localeCompare(b[lang], lang);
  const opts = list => list.slice().sort(byName).map(c => `<option value="${c.iso2}">${esc(c[lang])}</option>`).join("");
  from.innerHTML = `<option value="">${esc(t.anyAfrica)}</option>` + opts(AFRICA);
  to.innerHTML = `<option value="">${esc(t.anyDest)}</option><optgroup label="${esc(t.grpPilot)}">${opts(PRIORITY.filter(c => c.launch))}</optgroup><optgroup label="${esc(t.grpPriority)}">${opts(PRIORITY.filter(c => !c.launch))}</optgroup><optgroup label="${esc(t.grpAfrica)}">${opts(AFRICA)}</optgroup>`;
  from.value = fv; to.value = tv;
}

function render(){
  const t = T[lang];
  $("featured").innerHTML =
    `<a class="lead" href="#article">${photo(FEATURE.ph, "(max-width:760px) 100vw, (max-width:1080px) 64vw, 620px", true)}${credit(FEATURE.ph)}${kick(FEATURE.kind)}<h3 class="hl">${esc(FEATURE[lang].t)}</h3><p>${esc(FEATURE[lang].s)}</p>${place(FEATURE.place)}</a>`;
  $("featured-side").innerHTML = SIDE.map(s =>
    `<a class="mini" href="#article">${photo(s.ph, "(max-width:760px) 112px, 300px")}<div>${kick(s.kind)}<h3 class="hl">${esc(s[lang])}</h3>${place(s.place)}</div>${credit(s.ph)}</a>`).join("");
  const [g0, ...gs] = GUIDES;
  $("guides-body").innerHTML =
    `<a class="card g-big" href="#article">${photo(g0.ph, "(max-width:760px) 100vw, 700px")}${credit(g0.ph)}${kick("guide")}<h3 class="hl">${esc(g0[lang][0])}</h3><p>${esc(g0[lang][1])}</p>${place(g0.place)}</a>` +
    `<div class="g-list">${gs.map(g => `<a class="card row" href="#article"><div>${kick("guide")}<h3 class="hl">${esc(g[lang][0])}</h3>${place(g.place)}</div>${photo(g.ph, "128px")}${credit(g.ph)}</a>`).join("")}</div>`;
  $("stories-body").innerHTML = STORIES.map(s =>
    `<a class="card col-item" href="#article">${photo(s.ph, "(max-width:760px) 112px, 400px")}${kick(s.kind)}<h3 class="hl">${esc(s[lang][0])}</h3><p>${esc(s[lang][1])}</p>${place(s.place)}${credit(s.ph)}</a>`).join("");
  $("biz-feature").innerHTML =
    `<a class="card b-feature" href="#article">${photo(BIZ_FEATURE.ph, "(max-width:760px) 100vw, 400px")}${credit(BIZ_FEATURE.ph)}${kick("business")}<h3 class="hl">${esc(BIZ_FEATURE[lang])}</h3></a>`;
  $("biz").innerHTML = BIZ.map(b =>
    `<a class="bcard" href="#businesses">${bizTile()}<div><div class="badges"><span class="screened">${esc(t.screened)}</span>${b.sponsored ? `<span class="sponsor">${esc(t.sponsored)}</span>` : ""}${test()}</div><h3 class="hl">${esc(b[lang].n)}</h3><div class="cat">${esc(b[lang].c)}</div></div></a>`).join("");
  $("play-body").innerHTML = PLAY.map(p =>
    `<a class="card tile${p.big ? " big" : ""}" href="#play">${photo(p.ph, p.big ? "(max-width:760px) 100vw, 620px" : "(max-width:760px) 100vw, 300px")}${kick("video")}<h3 class="hl">${esc(p[lang])}</h3>${credit(p.ph)}</a>`).join("") +
    `<div class="soon"><b>${esc(t.soonT)}</b><p>${esc(t.soonP)}</p></div>`;
  const byN = (a,b) => a[lang].localeCompare(b[lang],lang);
  const P = iso => PRIORITY.find(c => c.iso2 === iso);
  const group = (cls, title, items) => `<div class="region ${cls}"><h3>${esc(title)}</h3><ul>${items.join("")}</ul></div>`;
  const dest = (c, launch) => `<li><button type="button" class="dest${launch ? " pilot" : ""}" data-to="${c.iso2}">${esc(c[lang])}</button></li>`;
  $("dests").innerHTML =
    group("launch", t.regLaunch, PRIORITY.filter(c => c.launch).sort(byN).map(c => dest(c, true))) +
    group("", t.regEurope, ["ES","IT"].map(P).sort(byN).map(c => dest(c))) +
    group("", t.regAsia, ["AE","TR","CN"].map(P).sort(byN).map(c => dest(c))) +
    group("", t.regAfrica, ["rN","rW","rC","rE","rS"].map(k => `<li><button type="button" class="dest" data-region="${k}">${esc(t[k])}</button></li>`));
  document.querySelectorAll(".quick [data-name]").forEach(b => { b.textContent = nameOf(b.dataset.to); });
  $("art-figure").innerHTML = `${photo(FEATURE.ph, "(max-width:760px) 100vw, 720px", document.body.classList.contains("reading"))}<figcaption>${esc(PHOTOS[FEATURE.ph][lang])} ${credit(FEATURE.ph)}</figcaption>`;
  const used = [...new Set([FEATURE.ph, ...SIDE.map(x => x.ph), ...GUIDES.map(x => x.ph), ...STORIES.map(x => x.ph), BIZ_FEATURE.ph, ...PLAY.map(x => x.ph)])];
  $("credits-list").innerHTML = used.map(id => { const p = PHOTOS[id];
    return `<li>${esc(p[lang])} — ${esc(p.by)}, <a href="${esc(p.src)}" target="_blank" rel="noopener noreferrer">${esc(p.site)}</a> (<a href="${esc(p.lic)}" target="_blank" rel="noopener noreferrer">${esc(p.licName)}</a>)</li>`; }).join("");
  bindSignin();
}

function apply(){
  const t = T[lang];
  document.documentElement.lang = lang;
  const base = lang === "fr" ? "ADUNYAA — Prototype privé" : "ADUNYAA — Private prototype";
  document.title = document.body.classList.contains("reading") ? `${t.artTitle} · ${base}` : base;
  document.querySelectorAll("[data-i18n]").forEach(el => { const v = t[el.dataset.i18n]; if (v != null) el.textContent = v; });
  document.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = t[el.dataset.i18nHtml]; });
  document.querySelectorAll("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", t[el.dataset.i18nAria]));
  document.querySelectorAll("[data-i18n-ph]").forEach(el => el.setAttribute("placeholder", t[el.dataset.i18nPh]));
  document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  fillSelects(); render();
  $("route-status").textContent = "";
}

// Empty ad placements are shown only in previews; production hides them until a reviewed campaign fills one.
const adsParam = new URLSearchParams(location.search).get("ads");
const PRODUCTION = /^(www\.)?adunyaa\.(netlify\.app|com)$/.test(location.hostname);
document.body.classList.toggle("hide-empty-ads", adsParam === "hide" || (PRODUCTION && adsParam !== "show"));

const dlg = $("signin");
const openDlg = d => { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); };
document.querySelectorAll("dialog [data-close]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));
$("open-menu").addEventListener("click", () => openDlg($("menu")));
$("menu").addEventListener("click", e => { if (e.target.closest("a") || e.target === $("menu")) $("menu").close(); });
$("open-search").addEventListener("click", () => { $("search-status").textContent = ""; openDlg($("search")); $("sq").focus(); });
$("search").addEventListener("click", e => { if (e.target === $("search")) $("search").close(); });
$("search-form").addEventListener("submit", e => { e.preventDefault(); const q = $("sq").value.trim(); if (q) $("search-status").textContent = fmt(T[lang].searchNone, {q}); });
function openSignin(){ if ($("menu").open) $("menu").close(); $("signin-status").textContent = ""; openDlg(dlg); $("email").focus(); }
function bindSignin(){ document.querySelectorAll("[data-open-signin]").forEach(b => { if (!b.dataset.bound) { b.dataset.bound = "1"; b.addEventListener("click", openSignin); } }); }

// Hash routing: #article shows the sample article; anything else shows the front page.
function route(){
  const reading = location.hash === "#article";
  const was = document.body.classList.contains("reading");
  document.body.classList.toggle("reading", reading);
  if (reading !== was) { apply(); window.scrollTo(0, 0); }
  if (!reading) {
    const target = location.hash && location.hash !== "#home" ? document.querySelector(location.hash) : null;
    if (target) target.scrollIntoView(); else if (was || location.hash === "#home") window.scrollTo(0, 0);
  }
}
addEventListener("hashchange", route);

function routeSearch(){
  const f = $("from"), to = $("to");
  const r = (f.value ? f.options[f.selectedIndex].text : T[lang].anyAfrica) + " → " + (to.value ? to.options[to.selectedIndex].text : T[lang].anyDest);
  $("route-status").textContent = fmt(T[lang].routeNone, {route: r});
}
document.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => {
  lang = b.dataset.lang; try { localStorage.setItem("adunyaa.lang", lang); } catch (e) {} apply();
}));
$("route").addEventListener("submit", e => { e.preventDefault(); routeSearch(); });
document.addEventListener("click", e => {
  const rg = e.target.closest("[data-region]");
  if (rg) { $("from").value = ""; if (location.hash === "#article") location.hash = "#home"; $("discover").scrollIntoView({behavior:"smooth", block:"start"});
    $("route-status").textContent = fmt(T[lang].routeNone, {route: T[lang][rg.dataset.region] + " → " + (($("to").value && $("to").options[$("to").selectedIndex].text) || T[lang].anyDest)}); return; }
  const b = e.target.closest("[data-to]"); if (!b) return;
  $("to").value = b.dataset.to;
  if (location.hash === "#article") location.hash = "#home";
  $("discover").scrollIntoView({behavior:"smooth", block:"start"});
  routeSearch();
});
$("signin-form").addEventListener("submit", e => {
  if (e.submitter && e.submitter.value === "cancel") return;
  e.preventDefault();
  const email = $("email");
  if (!email.checkValidity()) { email.reportValidity(); return; }
  $("signin-status").textContent = fmt(T[lang].sentDemo, {email: email.value});
});
const tabs = [...document.querySelectorAll("nav.tabbar a")];
tabs.forEach(a => a.addEventListener("click", () => tabs.forEach(x => x === a ? x.setAttribute("aria-current","page") : x.removeAttribute("aria-current"))));

apply();
route();
}
