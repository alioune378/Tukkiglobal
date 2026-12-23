// My African Network private prototype — front page + sample article. Built by prototype/build.py.
{
"use strict";
const T = {
 en:{cat_culture:"Culture",cat_interviews:"Interview",cat_play:"Play",cat_info:"Info",cat_return:"Return",cat_community:"Community",cat_stories:"Story",
  sec_all:"All",sec_mobility:"Settling in",sec_info:"Useful info",sec_careers:"Work & study",sec_business:"Business",sec_return:"Return",sec_community:"Community",sec_stories:"Stories",sec_play:"Play",
  lang_en:"English",lang_fr:"French",lang_es:"Spanish",lang_it:"Italian",lang_tr:"Turkish",lang_pt:"Portuguese",lang_ar:"Arabic",lang_zh:"Chinese",pageIn:"page in {lang}",
  curatedT:"Curated from an external source",curatedP:"Original reporting: {credit}. My African Network summarises it in its own words and did not conduct this interview or report.",readOriginal:"Read the original",
  watchBtn:"View on original site",watchNote:"Hosted by the official provider. Availability, language and regional access are set by the provider; free viewing is not guaranteed.",
  storiesT2:"Stories, interviews & culture",resT:"Official resources",resNote:"Public institutions and tools — not My African Network partners, advertisers or screened businesses.",resKind:"Public institution",
  dirIntro:"Discover businesses serving African communities across borders. A business profile becomes public only after the My African Network team reviews its identity and relevant evidence. Screening is not a guarantee of quality or an endorsement. Paid visibility is clearly labelled.",
  dirEmpty:"No businesses have been screened yet, so the directory is empty.",dirCta:"Submit your business",dirRes:"Explore public business resources",
  adIntro:"Reach readers through relevant, clearly disclosed placements. Our team reviews eligibility; no promise of traffic, sales, audience size or approval.",adCta2:"Request a campaign",
  cpTitle:"Share something that helps someone else",cpLede:"Your experience, knowledge and discoveries can help Africans living at home and abroad. Tell us what you learned when you moved, started a business, studied overseas, returned home, or built a community.",
  cpWhatT:"What you can submit",cpW1:"A practical guide with trustworthy source links and the country or city it applies to.",cpW2:"A first-person story or interview with the permission of the people involved.",cpW3:"A cultural discovery, association, event or an authorised link to a film, podcast or other creator’s work.",cpW4:"A correction to an existing article, including the source that supports the correction.",
  cpBeforeT:"Before submitting",cpBefore:"Write in your own words. Clearly separate personal experience from factual requirements; never publish another person’s private information without permission. Disclose any financial relationship, sponsorship or conflict of interest. You must own submitted photographs and recordings or have the necessary rights. No guarantees of publication, paid trust labels, copied videos or fabricated experiences.",
  cpNextT:"What happens next",cpNext:"Your submission goes to the editorial review queue. An editor may ask for evidence, permission or revisions; only approved submissions can be published. You may also report a correction on an existing article.",
  cpSubmit:"Submit a contribution",cpRules:"Read editorial guidelines",cpFormT:"Your contribution",cpF1:"Title",cpF2:"Content category",cpF3:"Country/city",cpF4:"Language",cpF5:"Your original text",cpF6:"Public source links",cpF7:"Media credit and permission",cpF8:"Conflict-of-interest disclosure",cpF9:"Contact details (private)",cpDemo:"Prototype: in the live site this goes to the editorial review queue after you sign in. Nothing was sent.",cpLegal:"Contributor terms, privacy notice and rights consent will be added after legal review.",
  contribMore:"How contributing works",multiCountry:"Several countries",bizT2:"Business & directory",protoReal:"Launch edition · Guides checked against official sources. The business directory opens soon.",inReview:"In review",cat_all:"All",cat_mobility:"Settling in",cat_money:"Money",cat_transport:"Transport",cat_housing:"Housing",cat_education:"Education",cat_careers:"Work",cat_business:"Business",cat_health:"Health",catLabel:"Filter guides by topic",
  approvedBy:"Reviewed and approved by {name}",approvedOn:"Approved by {name} on {date}",fmt_guide:"Practical guide researched by My African Network from official sources",fmt_business:"Business guide researched by My African Network from official sources",fmt_resource:"Resource guide researched by My African Network",fmt_explainer:"Explainer based on institutional sources",fmt_curated:"Curated summary of reporting by another publication",fmt_interview:"My African Network interview",fmt_play:"My African Network Play selection: watch on the provider’s site",verifiedL:"Sources verified by an editor",tocT:"In this guide",hubOpen:"Open the {place} hub",hubT:"{place}",hubKick:"Destination hub",hubSub:"{n} article(s) researched for {place}. Each guide is researched for this place specifically, never copied from another country.",hubCoverage:"{k} of 12 starter-pack topics covered",packT:"Starter pack",packNone:"Not researched yet",packHelp:"Know this topic here? Help write it.",hubCities:"City guides",hubBroad:"Also applies here",hubMore:"Stories, culture and Play",hubRes:"Official resources",hubEmpty:"No article has been researched for {place} yet.",pack_settling:"Moving and settling in",pack_banking:"Bank accounts and money",pack_housing:"Finding accommodation",pack_transport:"Public transport",pack_driving:"Driving and buying a vehicle",pack_health:"Healthcare",pack_education:"Education and school enrolment",pack_work:"Finding work",pack_business:"Starting a business",pack_community:"Community resources and associations",pack_government:"Government services",pack_culture:"Culture and local life",changeT:"Rules and dates can change",changeP:"Dates, deadlines, fees and procedures in this article were accurate when we checked our sources on {date}, but they are subject to change. Always confirm the latest information with the official sources listed below before you act.",changeLink:"See the sources",audienceT:"Who this is for",reportedOn:"Originally published {date}.",grpOther:"More destinations",scope_city:"City guide",scope_sub_CA:"Province-wide",scope_sub_US:"State-wide",scope_sub:"Region-wide",scope_national:"Nationwide",scope_regional:"Multi-country",scope_global:"Worldwide",reg_Africa:"Africa",reg_Europe:"Europe","reg_North America":"North America","reg_Middle East":"Middle East",reg_Asia:"Asia","reg_Europe / Asia":"Europe / Asia",reg_Global:"Worldwide",geoShowing:"Showing what applies to {place}",geoCount:"{n} article(s) specific to {place}",geoClear:"Show everything",geoNone:"No guide has been researched for {place} yet.",geoNoneP:"My African Network publishes only guides researched independently for each place, never copies of another city’s guide. Meanwhile, these apply more widely:",geoContrib:"Know {place} well? Help write its first guide.",geoEmptySec:"Nothing in this section for {place} yet.",showMore:"Show more",loading:"Loading the article…",loadErr:"This article could not be loaded. Check your connection and try again.",revT:"Official sources checked {date} · Editorial review in progress",revP:"Researched from official sources on {date}. A My African Network editor must recheck every condition and link before publication.",
  bylineNone:"Researched from official sources",bylineNone2:"No individual author · awaiting editorial approval",checkedL:"Sources researched",pubL:"Published",pubNone:"not yet — in review",minRead:"{n} min read",
  sourcesT:"Official sources",sourcesP:"Each number in the text links to the source below. Links open the official page.",inEN:"page in English",inFR:"page in French",accessed:"accessed {date}",
  reportBtn:"Report an error",reportT:"Report an error",reportSub:"Tell the editors what is wrong or out of date. Reports go to editorial review, never straight to the article.",reportLabel:"What needs correcting?",reportSend:"Send to editors",reportDemo:"Prototype: in the live site this report goes to the editors’ review queue. Nothing was sent.",reportDraft:"Error reports open once the guide is published.",
  relatedT:"Related guides",routeFound:"{n} guide(s) for {route}.",searchFound:"{n} guide(s) match “{q}”:",photoNoteAirport:"General illustration — not Montréal-Trudeau airport.",skip:"Skip to content",protoTag:"Beta",protoText:"Everything marked TEST is placeholder content. No real articles, businesses or figures.",homeLabel:"My African Network — home",navLabel:"Main",navGuides:"Guides",navStories:"Stories",navBusinesses:"Businesses",navPlay:"Play",langLabel:"Language",contributeShort:"Contribute",signIn:"Sign in",signInSr:"Sign in or create an account",
  topicsLabel:"Topics",tPilot:"All destinations",tMobility:"Immigration & relocation",tInfo:"Useful information",tStories:"Stories",tBiz:"Businesses",tPlay:"My African Network Play",tDest:"Destinations",
  heroTitle:"Guides, stories and trusted businesses for Africans everywhere.",tagline:"Connecting Africa and its diaspora.",
  routeLabel:"Find guides for your route",routeTitle:"Find what applies to you",from:"I am from",to:"I live in / moving to",topic:"Topic",topicPh:"Housing, bank account, diploma…",routeGo:"Explore",anyAfrica:"Any country",anyDest:"Anywhere",grpAfrica:"Africa",grpPriority:"Other destinations",grpPilot:"Launch markets",popular:"Start with:",
  routeNone:"No published guides yet for {route}. In the live site this opens matching guides, stories and businesses.",
  adLabel:"Advertisement",adTag:"Advertisement",adFree:"Ad space available",adRule:"Reviewed and clearly labelled",adCta:"Advertise with My African Network",
  guidesTitle:"Practical guides",allGuides:"All guides",storiesTitle:"Stories from the diaspora",allStories:"All stories",
  bizTitle:"Screened businesses",bizAll:"Open the directory",bizNote:"Every listing is checked by a reviewer before it appears. Screening never depends on advertising.",screened:"Screened",sponsored:"Sponsored",bizPhoto:"Photo from the business after screening",
  listT:"Own a business?",listP:"Get a free listing. A reviewer checks it before it goes live.",listCta:"List your business",
  playNote:"Preview of the future video section. Nothing streams yet.",soonT:"More formats later",soonP:"Documentaries, podcasts and comedy will be added once rights-cleared content exists.",
  destTitle:"Explore by region",pilotLabel:"Launch market",regLaunch:"Launch markets",regEurope:"Europe",regAsia:"Middle East & Asia",regAfrica:"From Africa",rN:"North Africa",rW:"West Africa",rC:"Central Africa",rE:"East Africa",rS:"Southern Africa",menuLabel:"Menu",mSections:"Sections",searchLabel:"Search",searchPh:"Guides, stories, businesses…",searchNone:"No published results yet for “{q}”. Search connects to reviewed content once it exists.",
  contribTitle:"Your experience can save someone months.",contribText:"Share a guide, your story or what you know about your city. Our editors help you get it right before it is published.",contribCta:"Become a contributor",bizCta:"Register a business",
  fmt1:"Guide<small>How-to, step by step</small>",fmt2:"Story<small>Your own journey</small>",fmt3:"Interview<small>Text or video</small>",fmt4:"Local info<small>Your city, your community</small>",fmt5:"Video<small>Approved media only</small>",fmt6:"Business<small>Free listing</small>",
  howTitle:"How My African Network stays trustworthy",howSub:"Community-powered, editor-checked. Nothing goes live on its own.",s1t:"The community writes",s1p:"Members share guides, experiences, interviews and local information.",s2t:"Editors review",s2p:"Every submission is checked, corrected or sent back. Updates are reviewed again.",s3t:"Then it is published",s3p:"Sponsored content is always labelled. Business screening never depends on advertising.",
  fPlatform:"Platform",fTake:"Take part",fPolicies:"Policies",pPrivacy:"Privacy policy",pEditorial:"Editorial policy",pAds:"Advertising policy",legal:"© 2026 My African Network",credit:"Built by Dalal Technologies",
  tabLabel:"Quick navigation",tabHome:"Front page",tabGuides:"Guides",tabBiz:"Businesses",tabContribute:"Contribute",
  test:"Test",illus:"Illustrative photo",photoLocal:"Photo taken in {place}",guide:"Guide",story:"Story",interview:"Interview",info:"Info",business:"Business",video:"Video",
  creditsTitle:"Photo credits",creditsNote:"Illustrative photos from Pexels and Unsplash. The people shown are not My African Network contributors, members or businesses.",
  back:"← Front page",artTitle:"Sample guide: your first weeks in a new city",artStand:"This page shows how a reviewed guide will look on My African Network. The text below is placeholder copy, not real advice.",artAuthor:"Contributor name",artDate:"Publication date shown after editorial approval · Reviewed by My African Network editors",artKeyT:"In this guide",artKey:"Real guides will open with a short summary of the steps, who they apply to, and when the information was last checked.",artP1:"This paragraph is placeholder text used to test reading comfort: line length, size and spacing on phones and desktops. A real guide will be written by a contributor who has made the journey, and checked by an editor before it is published.",artH2:"What a guide will cover",artL1:"The situation it applies to, such as country of origin and destination.",artL2:"Clear steps, documents and typical timings, with official sources linked.",artL3:"Practical tips from people who have done it, marked as personal experience.",artP2:"Every update to a published guide goes through review again, and the date of the last check appears at the top of the page.",artReview:"Sample article for layout testing only. No real person wrote or approved this text.",
  dlgTitle:"Join My African Network",dlgSub:"Sign in or create an account with a one-time email link. No password to remember.",email:"Email address",dlgNote:"Prototype: accounts connect to the secure database in Milestone A. No email is sent and nothing is stored.",close:"Close",sendLink:"Email me a link",sentDemo:"Prototype only — in Milestone A this sends a secure sign-in link to {email}."},
 fr:{cat_culture:"Culture",cat_interviews:"Entretien",cat_play:"Play",cat_info:"Info",cat_return:"Retour",cat_community:"Communauté",cat_stories:"Récit",
  sec_all:"Tout",sec_mobility:"S’installer",sec_info:"Infos utiles",sec_careers:"Travail et études",sec_business:"Entreprise",sec_return:"Retour",sec_community:"Communauté",sec_stories:"Récits",sec_play:"Play",
  lang_en:"anglais",lang_fr:"français",lang_es:"espagnol",lang_it:"italien",lang_tr:"turc",lang_pt:"portugais",lang_ar:"arabe",lang_zh:"chinois",pageIn:"page en {lang}",
  curatedT:"Résumé d’une source externe",curatedP:"Reportage original : {credit}. My African Network le résume avec ses propres mots et n’a pas réalisé cet entretien ni ce reportage.",readOriginal:"Lire l’original",
  watchBtn:"Voir sur le site officiel",watchNote:"Hébergé par le diffuseur officiel. La disponibilité, la langue et l’accès selon le pays dépendent du diffuseur ; le visionnage gratuit n’est pas garanti.",
  storiesT2:"Récits, entretiens et culture",resT:"Ressources officielles",resNote:"Institutions et outils publics — ni partenaires, ni annonceurs, ni entreprises vérifiées par My African Network.",resKind:"Institution publique",
  dirIntro:"Découvrez des entreprises au service des communautés africaines au-delà des frontières. Une fiche devient publique uniquement après examen de l’identité et des éléments pertinents par l’équipe My African Network. Le contrôle ne garantit pas la qualité et ne constitue pas une recommandation. Toute visibilité payante est signalée.",
  dirEmpty:"Aucune entreprise n’a encore été vérifiée : l’annuaire est vide.",dirCta:"Proposer votre entreprise",dirRes:"Consulter les ressources publiques pour entreprendre",
  adIntro:"Touchez les lecteurs grâce à des emplacements pertinents et clairement identifiés. L’équipe examine l’admissibilité ; aucune garantie de trafic, ventes, audience ou approbation.",adCta2:"Proposer une campagne",
  cpTitle:"Partagez ce qui peut aider quelqu’un d’autre",cpLede:"Votre expérience, vos connaissances et vos découvertes peuvent aider les Africains du continent et de la diaspora. Racontez ce que vous avez appris en vous installant à l’étranger, en lançant une entreprise, en étudiant, en rentrant au pays ou en créant du lien dans une communauté.",
  cpWhatT:"Ce que vous pouvez proposer",cpW1:"Un guide pratique avec des sources fiables et le pays ou la ville concernés.",cpW2:"Un récit personnel ou un entretien avec l’accord des personnes impliquées.",cpW3:"Une découverte culturelle, une association, un événement ou un lien autorisé vers un film, podcast ou autre création.",cpW4:"Une correction d’un article existant, accompagnée de la source qui la justifie.",
  cpBeforeT:"Avant de soumettre",cpBefore:"Écrivez avec vos propres mots. Distinguez l’expérience personnelle des exigences factuelles ; ne communiquez pas les données privées d’autrui sans autorisation. Déclarez vos liens financiers, sponsorings ou conflits d’intérêts. Vous devez détenir les droits nécessaires sur les photos et enregistrements. Pas de garantie de publication, de label de confiance payant, de vidéo copiée ni d’expérience inventée.",
  cpNextT:"Et ensuite ?",cpNext:"Votre proposition rejoint la file de révision éditoriale. Un éditeur peut demander des preuves, autorisations ou modifications ; seules les propositions approuvées peuvent être publiées. Vous pouvez également signaler une correction sur un article existant.",
  cpSubmit:"Proposer une contribution",cpRules:"Lire les règles éditoriales",cpFormT:"Votre contribution",cpF1:"Titre",cpF2:"Catégorie",cpF3:"Pays/ville",cpF4:"Langue",cpF5:"Texte original",cpF6:"Sources publiques",cpF7:"Crédit média et autorisation",cpF8:"Déclaration de conflit d’intérêts",cpF9:"Coordonnées (privées)",cpDemo:"Prototype : sur le site réel, cette proposition rejoint la file de révision éditoriale après connexion. Rien n’a été envoyé.",cpLegal:"Les conditions des contributeurs, l’avis de confidentialité et le consentement aux droits seront ajoutés après examen juridique.",
  contribMore:"Comment contribuer",multiCountry:"Plusieurs pays",bizT2:"Entreprendre et annuaire",protoReal:"Édition de lancement · Guides vérifiés à partir de sources officielles. L’annuaire des entreprises ouvre bientôt.",inReview:"En relecture",cat_all:"Tout",cat_mobility:"S’installer",cat_money:"Argent",cat_transport:"Transport",cat_housing:"Logement",cat_education:"Éducation",cat_careers:"Emploi",cat_business:"Entreprise",cat_health:"Santé",catLabel:"Filtrer les guides par thème",
  approvedBy:"Relu et validé par {name}",approvedOn:"Approuvé par {name} le {date}",fmt_guide:"Guide pratique documenté par My African Network à partir de sources officielles",fmt_business:"Guide entreprise documenté par My African Network à partir de sources officielles",fmt_resource:"Guide de ressources documenté par My African Network",fmt_explainer:"Article explicatif fondé sur des sources institutionnelles",fmt_curated:"Résumé d’un reportage publié par un autre média",fmt_interview:"Entretien My African Network",fmt_play:"Sélection My African Network Play : à regarder sur le site du diffuseur",verifiedL:"Sources vérifiées par un éditeur",tocT:"Dans ce guide",hubOpen:"Ouvrir le guide : {place}",hubT:"{place}",hubKick:"Guide de destination",hubSub:"{n} article(s) documenté(s) pour : {place}. Chaque guide est documenté spécifiquement pour ce lieu, jamais copié d’un autre pays.",hubCoverage:"{k} thèmes essentiels sur 12 couverts",packT:"Les essentiels",packNone:"Pas encore documenté",packHelp:"Vous connaissez ce sujet ici ? Aidez à l’écrire.",hubCities:"Guides par ville",hubBroad:"S’applique aussi ici",hubMore:"Récits, culture et Play",hubRes:"Ressources officielles",hubEmpty:"Aucun article n’a encore été documenté pour : {place}.",pack_settling:"S’installer",pack_banking:"Compte bancaire et argent",pack_housing:"Se loger",pack_transport:"Transports en commun",pack_driving:"Conduire et acheter un véhicule",pack_health:"Santé",pack_education:"Éducation et inscription scolaire",pack_work:"Trouver un emploi",pack_business:"Créer une entreprise",pack_community:"Associations et ressources communautaires",pack_government:"Services publics",pack_culture:"Culture et vie locale",changeT:"Les règles et les dates peuvent changer",changeP:"Les dates, délais, frais et démarches de cet article étaient exacts lors de la vérification de nos sources le {date}, mais ils peuvent changer. Vérifiez toujours les informations les plus récentes auprès des sources officielles citées plus bas avant d’agir.",changeLink:"Voir les sources",audienceT:"À qui s’adresse ce guide",reportedOn:"Publication originale : {date}.",grpOther:"Autres pays couverts",scope_city:"Guide local",scope_sub_CA:"Toute la province",scope_sub_US:"Tout l’État",scope_sub:"Toute la région",scope_national:"Tout le pays",scope_regional:"Plusieurs pays",scope_global:"Partout",reg_Africa:"Afrique",reg_Europe:"Europe","reg_North America":"Amérique du Nord","reg_Middle East":"Moyen-Orient",reg_Asia:"Asie","reg_Europe / Asia":"Europe / Asie",reg_Global:"Monde",geoShowing:"Ce qui s’applique à : {place}",geoCount:"{n} article(s) propre(s) à : {place}",geoClear:"Tout afficher",geoNone:"Aucun guide n’a encore été réalisé pour : {place}.",geoNoneP:"My African Network ne publie que des guides documentés séparément pour chaque lieu, jamais la copie du guide d’une autre ville. En attendant, ceux-ci s’appliquent plus largement :",geoContrib:"Vous connaissez bien : {place} ? Aidez à écrire son premier guide.",geoEmptySec:"Rien dans cette rubrique pour : {place}, pour l’instant.",showMore:"Afficher plus",loading:"Chargement de l’article…",loadErr:"Impossible de charger cet article. Vérifiez votre connexion et réessayez.",revT:"Sources officielles vérifiées le {date} · Relecture éditoriale en cours",revP:"Recherche effectuée à partir de sources officielles le {date}. Un éditeur My African Network doit revérifier chaque condition et chaque lien avant toute publication.",
  bylineNone:"Rédigé à partir de sources officielles",bylineNone2:"Aucun auteur individuel · en attente de validation éditoriale",checkedL:"Sources consultées le",pubL:"Publication",pubNone:"pas encore — en relecture",minRead:"{n} min de lecture",
  sourcesT:"Sources officielles",sourcesP:"Chaque numéro du texte renvoie à la source ci-dessous. Les liens ouvrent la page officielle.",inEN:"page en anglais",inFR:"page en français",accessed:"consultée le {date}",
  reportBtn:"Signaler une erreur",reportT:"Signaler une erreur",reportSub:"Indiquez aux éditeurs ce qui est faux ou dépassé. Les signalements passent en relecture, jamais directement dans l’article.",reportLabel:"Que faut-il corriger ?",reportSend:"Envoyer aux éditeurs",reportDemo:"Prototype : sur le site réel, ce signalement arrive dans la file de relecture des éditeurs. Rien n’a été envoyé.",reportDraft:"Les signalements seront ouverts une fois le guide publié.",
  relatedT:"Guides associés",routeFound:"{n} guide(s) pour {route}.",searchFound:"{n} guide(s) correspondent à « {q} » :",photoNoteAirport:"Illustration générale — pas l’aéroport Montréal-Trudeau.",skip:"Aller au contenu",protoTag:"Bêta",protoText:"Tout ce qui est marqué TEST est un contenu fictif. Aucun vrai article, entreprise ou chiffre.",homeLabel:"My African Network — accueil",navLabel:"Principal",navGuides:"Guides",navStories:"Récits",navBusinesses:"Entreprises",navPlay:"Play",langLabel:"Langue",contributeShort:"Contribuer",signIn:"Connexion",signInSr:"Se connecter ou créer un compte",
  topicsLabel:"Rubriques",tPilot:"Toutes les destinations",tMobility:"Immigration et installation",tInfo:"Infos utiles",tStories:"Récits",tBiz:"Entreprises",tPlay:"My African Network Play",tDest:"Destinations",
  heroTitle:"Guides, récits et entreprises de confiance pour les Africains du monde entier.",tagline:"Connecter l’Afrique et sa diaspora.",
  routeLabel:"Trouver des guides pour votre parcours",routeTitle:"Trouvez ce qui vous concerne",from:"Je viens de",to:"Je vis à / je m’installe à",topic:"Sujet",topicPh:"Logement, compte bancaire, diplôme…",routeGo:"Explorer",anyAfrica:"Tout pays",anyDest:"Partout",grpAfrica:"Afrique",grpPriority:"Autres destinations",grpPilot:"Marchés de lancement",popular:"Commencer par :",
  routeNone:"Aucun guide publié pour l’instant pour {route}. Sur le site réel, cela ouvre les guides, récits et entreprises correspondants.",
  adLabel:"Publicité",adTag:"Publicité",adFree:"Espace publicitaire disponible",adRule:"Vérifié et clairement signalé",adCta:"Annoncer sur My African Network",
  guidesTitle:"Guides pratiques",allGuides:"Tous les guides",storiesTitle:"Récits de la diaspora",allStories:"Tous les récits",
  bizTitle:"Entreprises vérifiées",bizAll:"Ouvrir l’annuaire",bizNote:"Chaque fiche est vérifiée par un examinateur avant d’apparaître. La vérification ne dépend jamais de la publicité.",screened:"Vérifiée",sponsored:"Sponsorisé",bizPhoto:"Photo de l’entreprise après vérification",
  listT:"Vous avez une entreprise ?",listP:"Obtenez une fiche gratuite. Un examinateur la vérifie avant sa mise en ligne.",listCta:"Inscrire mon entreprise",
  playNote:"Aperçu de la future rubrique vidéo. Aucune diffusion pour l’instant.",soonT:"D’autres formats plus tard",soonP:"Documentaires, podcasts et humour seront ajoutés lorsque des contenus avec droits seront disponibles.",
  destTitle:"Explorer par région",pilotLabel:"Marché de lancement",regLaunch:"Marchés de lancement",regEurope:"Europe",regAsia:"Moyen-Orient et Asie",regAfrica:"Depuis l’Afrique",rN:"Afrique du Nord",rW:"Afrique de l’Ouest",rC:"Afrique centrale",rE:"Afrique de l’Est",rS:"Afrique australe",menuLabel:"Menu",mSections:"Rubriques",searchLabel:"Rechercher",searchPh:"Guides, récits, entreprises…",searchNone:"Aucun résultat publié pour « {q} » pour l’instant. La recherche portera sur les contenus relus dès qu’ils existeront.",
  contribTitle:"Votre expérience peut faire gagner des mois à quelqu’un.",contribText:"Partagez un guide, votre parcours ou ce que vous savez de votre ville. Nos éditeurs vous aident avant la publication.",contribCta:"Devenir contributeur",bizCta:"Inscrire une entreprise",
  fmt1:"Guide<small>Pas à pas</small>",fmt2:"Récit<small>Votre parcours</small>",fmt3:"Entretien<small>Texte ou vidéo</small>",fmt4:"Info locale<small>Votre ville, votre communauté</small>",fmt5:"Vidéo<small>Médias approuvés</small>",fmt6:"Entreprise<small>Fiche gratuite</small>",
  howTitle:"Comment My African Network reste fiable",howSub:"Porté par la communauté, vérifié par des éditeurs. Rien n’est publié tout seul.",s1t:"La communauté écrit",s1p:"Les membres partagent guides, expériences, entretiens et infos locales.",s2t:"Les éditeurs relisent",s2p:"Chaque contribution est vérifiée, corrigée ou renvoyée. Les mises à jour sont relues à nouveau.",s3t:"Puis c’est publié",s3p:"Le contenu sponsorisé est toujours signalé. La vérification des entreprises ne dépend jamais de la publicité.",
  fPlatform:"Plateforme",fTake:"Participer",fPolicies:"Politiques",pPrivacy:"Politique de confidentialité",pEditorial:"Politique éditoriale",pAds:"Politique publicitaire",legal:"© 2026 My African Network",credit:"Réalisé par Dalal Technologies",
  tabLabel:"Navigation rapide",tabHome:"À la une",tabGuides:"Guides",tabBiz:"Entreprises",tabContribute:"Contribuer",
  test:"Test",illus:"Photo d’illustration",photoLocal:"Photo prise à {place}",guide:"Guide",story:"Récit",interview:"Entretien",info:"Info",business:"Business",video:"Vidéo",
  creditsTitle:"Crédits photo",creditsNote:"Photos d’illustration issues de Pexels et Unsplash. Les personnes représentées ne sont pas des contributeurs, membres ou entreprises My African Network.",
  back:"← À la une",artTitle:"Guide exemple : vos premières semaines dans une nouvelle ville",artStand:"Cette page montre à quoi ressemblera un guide relu sur My African Network. Le texte ci-dessous est fictif et ne constitue pas un conseil.",artAuthor:"Nom du contributeur",artDate:"Date de publication affichée après validation éditoriale · Relu par les éditeurs My African Network",artKeyT:"Dans ce guide",artKey:"Les vrais guides commenceront par un court résumé des étapes, des personnes concernées et de la date de dernière vérification.",artP1:"Ce paragraphe est un texte fictif qui sert à tester le confort de lecture : longueur de ligne, taille et interlignage sur téléphone et ordinateur. Un vrai guide sera écrit par un contributeur qui a fait le parcours, puis vérifié par un éditeur avant publication.",artH2:"Ce que couvrira un guide",artL1:"La situation concernée, par exemple le pays d’origine et la destination.",artL2:"Des étapes claires, les documents et les délais habituels, avec les sources officielles.",artL3:"Des conseils pratiques de personnes qui l’ont vécu, signalés comme expérience personnelle.",artP2:"Chaque mise à jour d’un guide publié repasse en relecture, et la date de dernière vérification apparaît en haut de la page.",artReview:"Article d’exemple pour tester la mise en page. Aucune personne réelle n’a écrit ni validé ce texte.",
  dlgTitle:"Rejoindre My African Network",dlgSub:"Connectez-vous ou créez un compte avec un lien unique envoyé par courriel. Aucun mot de passe à retenir.",email:"Adresse courriel",dlgNote:"Prototype : les comptes seront reliés à la base de données sécurisée au jalon A. Aucun courriel n’est envoyé et rien n’est enregistré.",close:"Fermer",sendLink:"M’envoyer un lien",sentDemo:"Prototype uniquement — au jalon A, un lien de connexion sécurisé sera envoyé à {email}."}
};

// Same reference data as supabase/seed/0001_reference_data.sql
const AFRICA = {{AFRICA_JSON}};
const PRIORITY = {{PRIORITY_JSON}};
// Further destinations covered by content (reference data, not priority destinations)
const OTHER = {{OTHER_JSON}};
// Licensed illustrative photos (record: docs/photo-rights/photo-manifest.json)
const PHOTOS = {{PHOTOS_JSON}};
// Researched articles (content/collections/*). Only the private staging build includes them;
// the production build ships an empty list until editors approve and publish through the workflow.
const ARTICLES = {{ARTICLES_JSON}};
const RESOURCES = {{RESOURCES_JSON}};
// African Union regions, used by "Explore by region"
const AU = {rN:["DZ","EG","LY","MR","MA","TN"],rW:["BJ","BF","CV","CI","GM","GH","GN","GW","LR","ML","NE","NG","SN","SL","TG"],
  rC:["BI","CM","CF","TD","CG","CD","GQ","GA","ST"],rE:["KM","DJ","ER","ET","KE","MG","MU","RW","SC","SO","SS","SD","TZ","UG"],
  rS:["AO","BW","SZ","LS","MW","MZ","NA","ZA","ZM","ZW"]};
const REAL = ARTICLES.length > 0;
// Geography. Continent of each destination (African countries come from the reference data).
const CONT = {CA:"North America",US:"North America",FR:"Europe",GB:"Europe",ES:"Europe",IT:"Europe",TR:"Europe",AE:"Middle East",CN:"Asia"};
OTHER.forEach(c => { if (!CONT[c.iso2]) CONT[c.iso2] = c.cont; });
const contOf = iso => !iso ? null : AFRICA.some(c => c.iso2 === iso) ? "Africa" : CONT[iso] || null;
const aCont = a => a.country ? contOf(a.country) : a.region;
// Subdivisions by ISO 3166-2 code, per country (EN, FR)
const SUBDIV = {US:{NY:["New York State","État de New York"]},GB:{ENG:["England","Angleterre"]},ES:{MD:["Community of Madrid","Communauté de Madrid"]},
  FR:{IDF:["Île-de-France","Île-de-France"]},CN:{GD:["Guangdong","Guangdong"]},AE:{DU:["Dubai (emirate)","Dubaï (émirat)"]},BE:{BRU:["Brussels-Capital Region","Région de Bruxelles-Capitale"]}};
const PROV = {AB:["Alberta","Alberta"],BC:["British Columbia","Colombie-Britannique"],MB:["Manitoba","Manitoba"],NB:["New Brunswick","Nouveau-Brunswick"],
  NL:["Newfoundland and Labrador","Terre-Neuve-et-Labrador"],NS:["Nova Scotia","Nouvelle-Écosse"],NT:["Northwest Territories","Territoires du Nord-Ouest"],
  NU:["Nunavut","Nunavut"],ON:["Ontario","Ontario"],PE:["Prince Edward Island","Île-du-Prince-Édouard"],QC:["Québec","Québec"],SK:["Saskatchewan","Saskatchewan"],YT:["Yukon","Yukon"]};
const bySlug = s => ARTICLES.find(a => a.slug === s);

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
const ALL = AFRICA.concat(PRIORITY, OTHER);
const nameOf = iso => { const c = ALL.find(x => x.iso2 === iso); return c ? c[lang] : iso; };
const esc = s => String(s).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const fmt = (s,o) => s.replace(/\{(\w+)\}/g, (_,k) => o[k]);
const test = () => `<span class="test">${esc(T[lang].test)}</span>`;
const photo = (id, sizes, eager) => { const p = PHOTOS[id];
  return `<div class="ph"><img src="photos/${id}-800.webp" srcset="photos/${id}-800.webp 800w, photos/${id}.webp ${p.w}w" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(p[lang])}" style="object-position:${p.pos}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`; };
// Real local imagery says where it was taken; general photos are labelled illustrative.
const credit = id => { const p = PHOTOS[id]; const lab = p.kind === "local" && p.city ? fmt(T[lang].photoLocal, {place: [p.city, nameOf(p.country)].join(", ")}) : T[lang].illus;
  return `<div class="credit">${esc(lab)} · ${esc(p.by)} / ${esc(p.site)}</div>`; };
const kick = k => `<span class="kicker">${esc(T[lang][k])} ${test()}</span>`;
const place = iso => `<div class="meta"><span>${esc(nameOf(iso))}</span></div>`;
const bizTile = () => `<div class="bph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10h16v10H4zM3 10l2-5h14l2 5M9 20v-5h6v5"/></svg>${esc(T[lang].bizPhoto)}</div>`;

const tt = a => a.t[lang];
const badge = a => a && a.status === "published" ? "" : `<span class="inreview">${esc(T[lang].inReview)}</span>`;
const akick = a => `<span class="kicker">${esc(T[lang]["cat_" + a.category] || a.category)} ${badge(a)}</span>`;
const provName = a => { const m = a.country === "CA" ? PROV : SUBDIV[a.country] || {}; return m[a.province] ? m[a.province][lang === "fr" ? 1 : 0] : a.province; };
const regName = r => T[lang]["reg_" + r] || r;
// Where an article applies, at the level it was researched: city, province/state, country, several countries or worldwide.
const where = a => a.scope === "city" ? [a.city, nameOf(a.country)].filter(Boolean).join(", ")
  : a.scope === "subnational" ? [provName(a), nameOf(a.country)].filter(Boolean).join(", ")
  : a.scope === "national" ? nameOf(a.country)
  : a.scope === "global" ? T[lang].reg_Global
  : (a.relatedCountries || []).length ? a.relatedCountries.map(nameOf).join(" · ") : regName(a.region);
const scopeName = a => a.scope === "subnational" ? (T[lang]["scope_sub_" + a.country] || T[lang].scope_sub) : T[lang]["scope_" + a.scope];
const aplace = a => `<div class="meta"><span>${esc(where(a))}</span>${a.scope === "global" ? "" : `<span class="scope scope-${a.scope}">${esc(scopeName(a))}</span>`}<span>${esc(fmt(T[lang].minRead, {n: tt(a).minutes || 2}))}</span></div>`;
const href = a => `#guide/${a.slug}`;
const fmtDate = d => new Date(d + "T12:00:00").toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA", {day:"numeric", month:"long", year:"numeric"});
function md(src, slug){
  const inline = x => esc(x).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[(\d+)\]/g, (_, n) => `<a class="ref" href="#guide/${slug}" data-src="${n}" aria-label="${lang === "fr" ? "Source" : "Source"} ${n}">[${n}]</a>`);
  const out = []; let list = null, para = [];
  const flushP = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; } };
  const flushL = () => { if (list) { out.push(`<ul>${list.map(li => `<li>${inline(li)}</li>`).join("")}</ul>`); list = null; } };
  for (const raw of src.split("\n")) {
    const line = raw.trim();
    if (!line) { flushP(); flushL(); continue; }
    if (line.startsWith("## ")) { flushP(); flushL(); out.push(`<h2 id="sec-${out.filter(x => x.startsWith("<h2")).length + 1}">${inline(line.slice(3))}</h2>`); continue; }
    if (line.startsWith("- ")) { flushP(); (list = list || []).push(line.slice(2)); continue; }
    flushL(); para.push(line);
  }
  flushP(); flushL();
  return out.join("");
}

function fillSelects(){
  const t = T[lang], from = $("from"), to = $("to");
  const fv = from.value, tv = to.value, byName = (a,b) => a[lang].localeCompare(b[lang], lang);
  const opts = list => list.slice().sort(byName).map(c => `<option value="${c.iso2}">${esc(c[lang])}</option>`).join("");
  from.innerHTML = `<option value="">${esc(t.anyAfrica)}</option>` + opts(AFRICA);
  to.innerHTML = `<option value="">${esc(t.anyDest)}</option><optgroup label="${esc(t.grpPilot)}">${opts(PRIORITY.filter(c => c.launch))}</optgroup><optgroup label="${esc(t.grpPriority)}">${opts(PRIORITY.filter(c => !c.launch))}</optgroup><optgroup label="${esc(t.grpOther)}">${opts(OTHER)}</optgroup><optgroup label="${esc(t.grpAfrica)}">${opts(AFRICA)}</optgroup>`;
  from.value = fv; to.value = tv;
}

let cat = "all";
// Homepage selection. Nothing is hard-wired to a place: every block picks from the articles that
// apply to the chosen destination (or to everyone, by default), spreading picks across continents,
// countries and cities. On the default page no city appears more than twice and no country more than
// three times while other suitable articles exist. A daily rotation varies the order among equals
// (?seed=N pins it, for tests and previews).
const SEED = (() => { const p = new URLSearchParams(location.search).get("seed"); return p !== null && p !== "" ? +p : Math.floor(Date.now() / 864e5); })();
const jitter = s => { let x = (2166136261 ^ SEED) >>> 0; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return ((x >>> 0) % 1000) / 1000; };
const PRI = {high:3, standard:2, low:1};
const base = a => (PRI[a.priority] || 1) + jitter(a.slug) * 1.2;
let geo = null;           // {iso, origin, label} for a country, or {region, label} for an African region
let shown = 12;           // pagination of topic lists
const geoCountries = () => !geo ? null : geo.region ? AU[geo.region] : [geo.iso, geo.origin].filter(Boolean);
// 2 = researched for the chosen place, 1 = a broader guide that also applies there, 0 = elsewhere
function fit(a){
  if (!geo) return 2;
  const cs = geoCountries();
  if (cs.includes(a.country) || (a.relatedCountries || []).some(c => cs.includes(c))) return 2;
  if (a.scope === "global") return 1;
  if (a.scope === "regional" && !a.country && cs.some(c => contOf(c) === a.region)) return 1;
  return 0;
}
function picker(){
  const used = new Set(), city = {}, country = {};
  const CITY_MAX = geo ? 99 : 2, COUNTRY_MAX = geo ? 99 : 3;
  // blk: pass the same object to several calls that form one visual block (e.g. big card + list)
  return (pool, n, bonus, blk) => {
    const b = blk || {}, out = [];
    const bCity = b.city = b.city || {}, bCountry = b.country = b.country || {}, bCont = b.cont = b.cont || {}, taken = b.taken = b.taken || new Set();
    while (out.length < n) {
      // default page: each article appears once. For a chosen destination, every section lists what it has
      // for that place, even if the same article is already featured above.
      const left = pool.filter(a => (geo || !used.has(a.slug)) && !taken.has(a.slug));
      if (!left.length) break;
      const level = lvl => left.filter(a => {
        const c = a.scope === "city" && a.city, k = a.country;
        if ((c && (city[c] || 0) >= CITY_MAX) || (k && (country[k] || 0) >= COUNTRY_MAX)) return false;
        return lvl < 2 || !((c && bCity[c]) || ((!geo || geo.region) && k && bCountry[k]));
      });
      const cand = level(2).length ? level(2) : level(1).length ? level(1) : left;
      const score = a => fit(a) * 10 + base(a) + (bonus ? bonus(a) : 0) + (bCont[aCont(a)] ? 0 : 1.5);
      const best = cand.reduce((m, a) => score(a) > score(m) ? a : m);
      out.push(best); used.add(best.slug); taken.add(best.slug);
      const c = best.scope === "city" && best.city;
      if (c) { city[c] = (city[c] || 0) + 1; bCity[c] = 1; }
      if (best.country) { country[best.country] = (country[best.country] || 0) + 1; bCountry[best.country] = 1; }
      bCont[aCont(best)] = 1;
    }
    return out;
  };
}
// Full lists: most relevant first, never two from the same country in a row when avoidable.
function spread(list){
  const rest = list.slice().sort((a, b) => fit(b) - fit(a) || base(b) - base(a)), out = [];
  while (rest.length) {
    const last = out.length ? out[out.length - 1].country : null;
    const i = rest.findIndex(a => fit(a) === fit(rest[0]) && (!a.country || a.country !== last));
    out.push(rest.splice(i < 0 ? 0 : i, 1)[0]);
  }
  return out;
}
function setGeo(g){
  geo = g; shown = 12; render();
  const bar = $("geo-bar"); (bar.hidden ? $("discover") : bar).scrollIntoView({behavior:"smooth", block:"start"});
}
const PRACTICAL = ["mobility","info","careers","return","community"];
const isPractical = a => PRACTICAL.includes(a.section) && a.type !== "culture";

function renderReal(){
  const t = T[lang], pick = picker();
  const pool = ARTICLES.filter(a => fit(a) > 0);
  const specific = pool.filter(a => fit(a) === 2);
  const placeName = geo ? geo.label : "";
  const pic = (a, sizes, eager) => a.photo ? photo(a.photo, sizes, eager) + credit(a.photo) : "";
  const row = a => `<a class="card row${a.photo ? "" : " nophoto"}" href="${href(a)}"><div>${akick(a)}<h3 class="hl">${esc(tt(a).title)}</h3>${aplace(a)}</div>${a.photo ? photo(a.photo, "120px") + credit(a.photo) : ""}</a>`;
  const item = a => `<a class="card col-item nophoto" href="${href(a)}">${akick(a)}<h3 class="hl">${esc(tt(a).title)}</h3><p>${esc(tt(a).excerpt)}</p>${aplace(a)}${a.credit ? `<div class="meta src-credit">${esc(a.credit)}</div>` : ""}</a>`;
  const emptySec = () => `<p class="geo-empty-sec">${esc(fmt(t.geoEmptySec, {place: placeName}))}</p>`;

  // where the reader is looking
  $("geo-bar").hidden = !geo;
  $("geo-bar").innerHTML = geo ? `<p><b>${esc(fmt(t.geoShowing, {place: placeName}))}</b><span>${esc(fmt(t.geoCount, {n: specific.length, place: placeName}))}</span></p><span class="geo-actions">${geo.iso && !geo.origin ? `<a class="btn solid" href="#place/${geo.iso}">${esc(fmt(t.hubOpen, {place: placeName}))}</a>` : ""}<button class="btn" type="button" data-geo-clear>${esc(t.geoClear)}</button></span>` : "";

  // front: by default a guide that concerns everyone; for a destination, the best guide researched for it
  const notWatch = pool.filter(a => a.type !== "watch");
  const fblk = {};
  const lead = !geo ? pick(ARTICLES.filter(a => (a.scope === "global" || a.scope === "regional") && a.type === "guide"), 1, null, fblk)[0] || pick(notWatch, 1, null, fblk)[0]
                    : pick(notWatch, 1, a => a.photo ? 1 : 0, fblk)[0];
  const none = geo && !specific.length;
  $("featured").innerHTML = (none ? `<div class="geo-none" role="note"><b>${esc(fmt(t.geoNone, {place: placeName}))}</b><p>${esc(t.geoNoneP)}</p><button class="btn" type="button" data-open-signin>${esc(fmt(t.geoContrib, {place: placeName}))}</button></div>` : "") +
    (lead ? `<a class="lead${lead.photo ? "" : " nophoto"}" href="${href(lead)}">${pic(lead, "(max-width:760px) 100vw, (max-width:1080px) 64vw, 620px", true)}${akick(lead)}<h3 class="hl">${esc(tt(lead).title)}</h3><p>${esc(tt(lead).excerpt)}</p>${aplace(lead)}</a>` : "");
  // a lead without a photo leaves room on wide screens: two more picks from other places
  if (lead && !lead.photo) $("featured").innerHTML += `<div class="lead-more">${pick(geo ? notWatch.filter(x => fit(x) === 2) : notWatch, 2, null, fblk).map(row).join("")}</div>`;
  // the side column shows only articles researched for the destination (broader guides appear in the sections below)
  $("featured-side").innerHTML = pick(geo ? notWatch.filter(a => fit(a) === 2) : notWatch, 3, null, fblk).map(a =>
    `<a class="mini nophoto" href="${href(a)}"><div>${akick(a)}<h3 class="hl">${esc(tt(a).title)}</h3>${aplace(a)}</div></a>`).join("");

  // practical guides
  const practical = pool.filter(isPractical);
  $("cats").innerHTML = ["all", ...PRACTICAL].map(c => `<button type="button" data-cat="${c}" aria-pressed="${c === cat}">${esc(t["sec_" + c])}</button>`).join("");
  if (cat === "all") {
    const blk = {}, big = pick(practical, 1, a => a.photo ? 2 : 0, blk)[0], rows = pick(practical, 5, null, blk);
    $("guides-body").innerHTML = big ? `<a class="card g-big${big.photo ? "" : " nophoto"}" href="${href(big)}">${pic(big, "(max-width:760px) 100vw, 700px")}${akick(big)}<h3 class="hl">${esc(tt(big).title)}</h3><p>${esc(tt(big).excerpt)}</p>${aplace(big)}</a>` +
      `<div class="g-list">${rows.map(row).join("")}</div>` : emptySec();
    $("guides-body").className = big ? "guides" : "";
  } else {
    const list = spread(practical.filter(a => a.section === cat));
    $("guides-body").innerHTML = list.length ? `<div class="list-all">${list.slice(0, shown).map(row).join("")}</div>` +
      (list.length > shown ? `<button class="btn more-btn" type="button" data-more>${esc(t.showMore)} (${list.length - shown})</button>` : "") : emptySec();
    $("guides-body").className = "";
  }
  $("all-guides").textContent = `${t.allGuides} (${practical.length})`;

  // stories, interviews and culture: curated external material, text-only (no photos of named people)
  $("stories").hidden = false;
  $("stories-title").textContent = t.storiesT2;
  const stories = spread(pool.filter(a => a.section === "stories" || a.type === "culture"));
  $("stories-body").innerHTML = stories.length ? stories.map(item).join("") : emptySec();

  // business guides (the directory itself stays empty until listings pass screening)
  const bizPool = pool.filter(a => a.section === "business");
  const bblk = {}, biz = pick(bizPool, 1, a => a.photo ? 2 : 0, bblk)[0];
  $("biz-feature").innerHTML = biz ? `<a class="card b-feature${biz.photo ? "" : " nophoto"}" href="${href(biz)}">${pic(biz, "(max-width:760px) 100vw, 400px")}${akick(biz)}<h3 class="hl">${esc(tt(biz).title)}</h3>${aplace(biz)}</a>` +
    `<div class="g-list biz-guides">${pick(bizPool, 4, null, bblk).map(row).join("")}</div>` : emptySec();
  $("biz").innerHTML = `<div class="dir-empty"><p>${esc(t.dirIntro)}</p><p class="empty-line">${esc(t.dirEmpty)}</p></div>`;
  $("biz-ctas").innerHTML = `<button class="btn solid" type="button" data-open-signin>${esc(t.dirCta)}</button> <a class="btn" href="#resources">${esc(t.dirRes)}</a>`;
  document.querySelectorAll(".ad").forEach(ad => { const c = ad.querySelector("a"); if (c) c.textContent = t.adCta2; });

  // Play: editorial selections that link to official providers — no embeds, no images
  const play = spread(pool.filter(a => a.section === "play"));
  $("play-body").innerHTML = play.length ? play.map(a =>
    `<div class="tile text"><a href="${href(a)}">${akick(a)}<h3 class="hl">${esc(tt(a).title)}</h3><p>${esc(tt(a).excerpt)}</p></a><div class="meta">${esc(a.credit || "")}</div>${a.watchUrl ? `<a class="watch" href="${esc(a.watchUrl)}" target="_blank" rel="noopener noreferrer">${esc(t.watchBtn)} ↗</a>` : ""}</div>`).join("") : emptySec();
  $("play-note").textContent = t.watchNote;

  // official resources: separate from the business directory; filtered to the destination when one is chosen
  const cs = geoCountries();
  const res = RESOURCES.filter(x => !cs || !x.country || cs.includes(x.country));
  const groups = {};
  res.forEach(x => { const k = x.country ? nameOf(x.country) : t.multiCountry; (groups[k] = groups[k] || []).push(x); });
  $("resources-body").innerHTML = Object.keys(groups).sort((a, b) => a.localeCompare(b, lang)).map(k =>
    `<div class="res-group"><h3>${esc(k)}</h3><ul>${groups[k].map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(lang === "fr" ? x.title_fr : x.title_en)} ↗</a><span>${esc(x.organization)}${x.city ? " · " + esc(x.city) : ""} · ${esc(t.resKind)}</span>${badge(x)}</li>`).join("")}</ul></div>`).join("");
  $("resources").hidden = !res.length;
  $("biz-title").textContent = t.bizT2;
  document.querySelector("#businesses .note").hidden = true;
  document.querySelector("#businesses .list-cta").hidden = true;
  document.querySelector(".proto .proto-long").textContent = t.protoReal;
}

// Destination hub (#place/XX): everything researched for one country, built from the data alone.
const PACKS = ["settling","banking","housing","transport","driving","health","education","work","business","community","government","culture"];
function renderHub(iso){
  const t = T[lang], place = nameOf(iso);
  if (!REAL || !ALL.some(c => c.iso2 === iso)) { $("hub-view").innerHTML = ""; return false; }
  const own = ARTICLES.filter(a => a.country === iso || (a.relatedCountries || []).includes(iso));
  const broad = ARTICLES.filter(a => !own.includes(a) && (a.scope === "global" || (a.scope === "regional" && !a.country && a.region === contOf(iso))));
  const li = a => `<li><a href="${href(a)}">${esc(tt(a).title)}</a>${aplace(a)}</li>`;
  const covered = PACKS.filter(k => own.some(a => a.pack === k));
  const pack = PACKS.map(k => { const list = spread(own.filter(a => a.pack === k));
    return `<div class="pack${list.length ? "" : " empty"}"><h3>${esc(t["pack_" + k])}</h3>${list.length ? `<ul>${list.map(li).join("")}</ul>` : `<p>${esc(t.packNone)} · <button class="linkish" type="button" data-open-signin>${esc(t.packHelp)}</button></p>`}</div>`; }).join("");
  const cities = {};
  own.filter(a => a.scope === "city" && a.country === iso).forEach(a => (cities[a.city] = cities[a.city] || []).push(a));
  const cityHtml = Object.keys(cities).sort((x, y) => x.localeCompare(y, lang)).map(c => `<div class="hub-city"><h3>${esc(c)}</h3><ul>${cities[c].map(li).join("")}</ul></div>`).join("");
  const more = own.filter(a => ["stories","play"].includes(a.section) || a.format === "explainer");
  const res = RESOURCES.filter(x => x.country === iso);
  $("hub-view").innerHTML = `<div class="wrap hub">
    <div class="crumb"><a href="#home">${esc(t.back)}</a> · <span>${esc(t.hubKick)}</span> · <span>${esc(regName(contOf(iso)) || "")}</span></div>
    <h1 id="hub-title">${esc(fmt(t.hubT, {place}))}</h1>
    <p class="standfirst">${own.length ? esc(fmt(t.hubSub, {n: own.length, place})) : esc(fmt(t.hubEmpty, {place}))}</p>
    <p class="hub-cov"><b>${esc(fmt(t.hubCoverage, {k: covered.length}))}</b><span class="bar"><i style="width:${Math.round(covered.length / 12 * 100)}%"></i></span></p>
    <section aria-labelledby="pack-title"><h2 id="pack-title">${esc(t.packT)}</h2><div class="packs">${pack}</div></section>
    ${cityHtml ? `<section><h2>${esc(t.hubCities)}</h2><div class="hub-cities">${cityHtml}</div></section>` : ""}
    ${more.length ? `<section><h2>${esc(t.hubMore)}</h2><ul class="hub-list">${spread(more).map(li).join("")}</ul></section>` : ""}
    ${broad.length ? `<section><h2>${esc(t.hubBroad)}</h2><ul class="hub-list">${spread(broad).map(li).join("")}</ul></section>` : ""}
    ${res.length ? `<section><h2>${esc(t.hubRes)}</h2><ul class="hub-list">${res.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(lang === "fr" ? x.title_fr : x.title_en)} ↗</a><div class="meta"><span>${esc(x.organization)}</span><span>${esc(t.resKind)}</span></div></li>`).join("")}</ul></section>` : ""}
  </div>`;
  const pil = document.querySelector(".topics .pilot"); if (pil) { pil.textContent = place; pil.setAttribute("href", "#place/" + iso); }
  bindSignin();
  return true;
}

// Full text, disclaimers and sources of each article load when it opens (content/<slug>.json),
// so the front page stays light however many guides exist.
const BODY = {};
const loadBody = a => BODY[a.slug] ? Promise.resolve(BODY[a.slug])
  : fetch(`content/${a.slug}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => (BODY[a.slug] = d));
function renderGuide(slug){
  const a = bySlug(slug), t = T[lang];
  if (!a) { $("guide-view").innerHTML = ""; return false; }
  const full = BODY[a.slug];
  if (!full) {
    $("guide-view").innerHTML = `<div class="art"><div class="crumb"><a href="#home">${esc(t.back)}</a> · <span>${esc(where(a))}</span></div>${akick(a)}<h1 id="guide-title">${esc(tt(a).title)}</h1><p class="standfirst">${esc(tt(a).excerpt)}</p><p class="loading" role="status">${esc(t.loading)}</p></div>`;
    loadBody(a).then(() => { if (location.hash === "#guide/" + slug) renderGuide(slug); })
      .catch(() => { const l = document.querySelector("#guide-view .loading"); if (l) l.textContent = t.loadErr; });
    return true;
  }
  const x = Object.assign({}, tt(a), full.t[lang]);
  const fig = a.photo ? `<figure>${photo(a.photo, "(max-width:760px) 100vw, 720px", true)}<figcaption>${esc(PHOTOS[a.photo][lang])}${a.photo === "airport-travel" ? " " + esc(t.photoNoteAirport) : ""} ${credit(a.photo)}</figcaption></figure>` : "";
  const srcs = full.sources.map((s, i) => `<li id="src-${i + 1}"><span class="org">${esc(s.organization)}</span> — <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(lang === "fr" ? s.label_fr : s.label_en)}</a>${s.source_language !== lang ? ` <span class="src-lang">(${esc(fmt(t.pageIn, {lang: t["lang_" + s.source_language] || s.source_language}))})</span>` : ""} <span class="src-lang">· ${esc(fmt(t.accessed, {date: fmtDate(s.accessed_on)}))}</span></li>`).join("");
  const curated = (a.credit && !a.originalInterview && a.section !== "play") ? `<div class="curated" role="note"><b>${esc(t.curatedT)}</b>${esc(fmt(t.curatedP, {credit: a.credit}))}${a.reportedOn ? " " + esc(fmt(t.reportedOn, {date: fmtDate(a.reportedOn)})) : ""} <a href="${esc(full.sources[0].url)}" target="_blank" rel="noopener noreferrer">${esc(t.readOriginal)} ↗</a></div>` : "";
  const watch = a.watchUrl ? `<div class="curated watchbox" role="note"><a class="btn solid" href="${esc(a.watchUrl)}" target="_blank" rel="noopener noreferrer">${esc(t.watchBtn)} ↗</a><span>${esc(a.credit || "")}</span><span>${esc(t.watchNote)}</span></div>` : "";
  const rel = a.related.map(bySlug).filter(Boolean).map(b => `<a class="${b.photo ? "" : "nophoto"}" href="${href(b)}"><div>${akick(b)}<h3 class="hl">${esc(tt(b).title)}</h3>${aplace(b)}</div>${b.photo ? photo(b.photo, "96px") : ""}</a>`).join("");
  $("guide-view").innerHTML = `<div class="art">
    <div class="crumb"><a href="#home">${esc(t.back)}</a> · <span>${esc(t["sec_" + a.section] || a.section)}</span> · ${a.country ? `<a href="#place/${a.country}">${esc(where(a))}</a>` : `<span>${esc(where(a))}</span>`} · <span class="scope scope-${a.scope}">${esc(scopeName(a))}</span></div>
    ${a.status === "published" ? "" : `<div class="review-banner" role="note"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>${esc(fmt(t.revT, {date: fmtDate(a.checked)}))}</div>`}
    ${akick(a)}
    <h1 id="guide-title">${esc(x.title)}</h1>
    <p class="standfirst">${esc(x.excerpt)}</p>
    ${a.audience ? `<div class="curated audience" role="note"><b>${esc(t.audienceT)}</b>${esc(a.audience[lang])}</div>` : ""}
    ${curated}${watch}
    <div class="byline"><div class="avatar" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19V5h11l5 5v9z"/><path d="M14 5v6h6"/></svg></div><div><b>${esc(t["fmt_" + a.format] || t.bylineNone)}</b><span>${esc(a.status === "published" && a.approvedBy ? fmt(t.approvedOn, {name: a.approvedBy, date: fmtDate(a.published)}) : t.bylineNone2)}</span>
      <div class="dates"><span>${esc(t.checkedL)} <b>${esc(fmtDate(a.checked))}</b></span>${a.verifiedOn ? `<span>${esc(t.verifiedL)} <b>${esc(fmtDate(a.verifiedOn))}</b></span>` : ""}<span>${esc(t.pubL)}: <b>${esc(a.published ? fmtDate(a.published) : t.pubNone)}</b></span><span>${esc(fmt(t.minRead, {n: x.minutes || 2}))}</span></div></div></div>
    ${(() => { const hs = (x.body.match(/^## .+$/gm) || []).map(h => h.slice(3).replace(/\*\*/g, "").replace(/\[\d+\]/g, "").trim());
      return hs.length >= 3 ? `<nav class="toc" aria-labelledby="toc-title"><b id="toc-title">${esc(t.tocT)}</b><ol>${hs.map((h, i) => `<li><a href="#sec-${i + 1}" data-sec="${i + 1}">${esc(h)}</a></li>`).join("")}</ol></nav>` : ""; })()}
    <div class="change-note" role="note"><b>${esc(t.changeT)}</b> ${esc(fmt(t.changeP, {date: fmtDate(a.checked)}))} <a href="#src-title" class="to-sources">${esc(t.changeLink)} ↓</a></div>
    ${fig}
    <div class="body">${md(x.body, a.slug)}</div>
    <section class="sources" aria-labelledby="src-title"><h2 id="src-title">${esc(t.sourcesT)}</h2><p class="checked">${esc(t.sourcesP)} ${esc(t.checkedL)} ${esc(fmtDate(a.checked))}.</p><ol>${srcs}</ol></section>
    <p class="disclaimer">${esc(x.disclaimer)}</p>
    <div class="report"><button class="btn" type="button" id="report-btn">${esc(t.reportBtn)}</button><span>${esc(a.published ? "" : t.reportDraft)}</span></div>
    ${rel ? `<section class="related" aria-labelledby="rel-title"><h2 id="rel-title">${esc(t.relatedT)}</h2>${rel}</section>` : ""}
  </div>`;
  $("guide-view").querySelectorAll(".toc a").forEach(l => l.addEventListener("click", e => { e.preventDefault(); $("sec-" + l.dataset.sec).scrollIntoView({behavior:"smooth", block:"start"}); }));
  $("guide-view").querySelector(".to-sources").addEventListener("click", e => { e.preventDefault(); $("src-title").scrollIntoView({behavior:"smooth", block:"start"}); });
  $("report-btn").addEventListener("click", () => { $("report-status").textContent = ""; openDlg($("report")); });
  $("guide-view").querySelectorAll("a.ref").forEach(l => l.addEventListener("click", e => {
    e.preventDefault(); const li = $("src-" + l.dataset.src); li.scrollIntoView({block:"center"}); li.classList.add("flash"); setTimeout(() => li.classList.remove("flash"), 1600); }));
  return true;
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
  const count = cs => REAL ? ARTICLES.filter(a => cs.includes(a.country) || (a.relatedCountries || []).some(c => cs.includes(c))).length : null;
  const n = cs => { const k = count(cs); return k === null ? "" : ` <span class="n">${k}</span>`; };
  const dest = (c, launch) => `<li><button type="button" class="dest${launch ? " pilot" : ""}${geo && geo.iso === c.iso2 ? " on" : ""}" data-to="${c.iso2}">${esc(c[lang])}${n([c.iso2])}</button></li>`;
  $("dests").innerHTML =
    group("launch", t.regLaunch, PRIORITY.filter(c => c.launch).sort(byN).map(c => dest(c, true))) +
    group("", t.regEurope, ["ES","IT"].map(P).concat(OTHER.filter(c => c.cont === "Europe")).sort(byN).map(c => dest(c))) +
    group("", t.regAsia, ["AE","TR","CN"].map(P).sort(byN).map(c => dest(c))) +
    group("", t.regAfrica, ["rN","rW","rC","rE","rS"].map(k => `<li><button type="button" class="dest${geo && geo.region === k ? " on" : ""}" data-region="${k}">${esc(t[k])}${n(AU[k])}</button></li>`));
  if (REAL) renderReal();
  const pil = document.querySelector(".topics .pilot");
  if (pil) { pil.textContent = geo ? geo.label : t.tPilot; pil.setAttribute("href", geo && geo.iso && !geo.origin ? `#place/${geo.iso}` : "#destinations"); }
  document.querySelectorAll(".quick [data-name]").forEach(b => { b.textContent = nameOf(b.dataset.to); });
  $("art-figure").innerHTML = `${photo(FEATURE.ph, "(max-width:760px) 100vw, 720px", document.body.classList.contains("reading"))}<figcaption>${esc(PHOTOS[FEATURE.ph][lang])} ${credit(FEATURE.ph)}</figcaption>`;
  const used = REAL ? [...new Set(ARTICLES.map(a => a.photo).filter(Boolean))]
                    : [...new Set([FEATURE.ph, ...SIDE.map(x => x.ph), ...GUIDES.map(x => x.ph), ...STORIES.map(x => x.ph), BIZ_FEATURE.ph, ...PLAY.map(x => x.ph)])];
  $("credits-list").innerHTML = used.map(id => { const p = PHOTOS[id];
    return `<li>${esc(p[lang])} — ${esc(p.by)}, <a href="${esc(p.src)}" target="_blank" rel="noopener noreferrer">${esc(p.site)}</a> (<a href="${esc(p.lic)}" target="_blank" rel="noopener noreferrer">${esc(p.licName)}</a>)</li>`; }).join("");
  bindSignin();
}

function apply(){
  const t = T[lang];
  document.documentElement.lang = lang;
  const base = lang === "fr" ? "My African Network — Communauté et guides pour l’Afrique et la diaspora" : "My African Network — Community and guides for Africa and the diaspora";
  const gs = location.hash.startsWith("#guide/") && bySlug(location.hash.slice(7));
  document.title = gs ? `${gs.t[lang].title} · My African Network` : document.body.classList.contains("reading") ? `${t.artTitle} · ${base}` : base;
  document.querySelectorAll("[data-i18n]").forEach(el => { const v = t[el.dataset.i18n]; if (v != null) el.textContent = v; });
  document.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = t[el.dataset.i18nHtml]; });
  document.querySelectorAll("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", t[el.dataset.i18nAria]));
  document.querySelectorAll("[data-i18n-ph]").forEach(el => el.setAttribute("placeholder", t[el.dataset.i18nPh]));
  document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  fillSelects();
  if (geo) geo.label = geo.region ? t[geo.region] : [geo.origin && nameOf(geo.origin), nameOf(geo.iso)].filter(Boolean).join(" → ");
  render();
  if (gs) renderGuide(gs.slug);
  const hubIso = location.hash.startsWith("#place/") ? location.hash.slice(7, 9).toUpperCase() : null;
  if (hubIso && renderHub(hubIso)) document.title = `${nameOf(hubIso)} · My African Network`;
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
$("search-form").addEventListener("submit", e => { e.preventDefault(); const q = $("sq").value.trim(); if (!q) return;
  const found = REAL ? ARTICLES.filter(a => matches(a, q)) : [];
  $("search-status").innerHTML = found.length ? `${esc(fmt(T[lang].searchFound, {n: found.length, q}))}<ul class="route-results">${resultItems(found)}</ul>` : esc(fmt(T[lang].searchNone, {q})); });
$("search").addEventListener("click", e => { if (e.target.closest("#search-status a")) $("search").close(); });
$("report-form").addEventListener("submit", e => { e.preventDefault(); const m = $("report-msg"); if (!m.checkValidity()) { m.reportValidity(); return; } $("report-status").textContent = T[lang].reportDemo; });
document.addEventListener("click", e => { const c = e.target.closest("[data-cat]"); if (c) { cat = c.dataset.cat; shown = 12; renderReal(); bindSignin(); } });
$("cp-form").addEventListener("submit", e => { e.preventDefault(); $("cp-status").textContent = T[lang].cpDemo; });
function openSignin(){ if ($("menu").open) $("menu").close(); $("signin-status").textContent = ""; openDlg(dlg); $("email").focus(); }
function bindSignin(){ document.querySelectorAll("[data-open-signin]").forEach(b => { if (!b.dataset.bound) { b.dataset.bound = "1"; b.addEventListener("click", openSignin); } }); }

// Hash routing: #article shows the sample article; anything else shows the front page.
function route(){
  const cp = location.hash === "#contribute-page";
  const hubIso = location.hash.startsWith("#place/") ? location.hash.slice(7, 9).toUpperCase() : null;
  const wasHub = document.body.classList.contains("hub");
  document.body.classList.toggle("hub", !!hubIso);
  if (hubIso) { document.body.classList.remove("reading", "guide", "cpage"); apply(); window.scrollTo(0, 0); return; }
  document.body.classList.toggle("cpage", cp);
  if (cp) { document.body.classList.remove("reading", "guide"); window.scrollTo(0, 0); return; }
  const reading = location.hash === "#article";
  const g = location.hash.startsWith("#guide/") ? bySlug(location.hash.slice(7)) : null;
  const was = wasHub || document.body.classList.contains("reading") || document.body.classList.contains("guide");
  document.body.classList.toggle("reading", reading);
  document.body.classList.toggle("guide", !!g);
  if (g) { apply(); window.scrollTo(0, 0); return; }
  if (reading !== was) { apply(); window.scrollTo(0, 0); }
  if (!reading) {
    const target = location.hash && location.hash !== "#home" ? document.querySelector(location.hash) : null;
    if (target) { if (was) apply(); target.scrollIntoView(); } else if (was || location.hash === "#home") window.scrollTo(0, 0);
  }
}
addEventListener("hashchange", route);

const fold = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const matches = (a, q) => !q || fold([a.t.en.title, a.t.fr.title, a.t.en.excerpt, a.t.fr.excerpt, (a.subject || []).join(" "), a.city || "", a.country ? nameOf(a.country) : "", T.en["cat_" + a.category] || "", T.fr["cat_" + a.category] || ""].join(" ")).includes(fold(q));
const resultItems = list => list.map(a => `<li><a href="${href(a)}">${esc(tt(a).title)}<span>${esc(T[lang]["cat_" + a.category] || a.category)}${a.status === "published" ? "" : " · " + esc(T[lang].inReview)}</span></a></li>`).join("");
function routeSearch(){
  const f = $("from"), to = $("to"), q = $("q").value.trim();
  const dest = to.value.slice(0, 2), orig = f.value;
  const label = [orig && f.options[f.selectedIndex].text, dest && to.options[to.selectedIndex].text].filter(Boolean).join(" → ");
  if (dest || orig) { geo = {iso: dest || orig, origin: dest && orig ? orig : null, label}; shown = 12; render(); }
  else if (geo) { geo = null; render(); }
  const r = label || T[lang].anyDest;
  if (!REAL) { $("route-status").textContent = fmt(T[lang].routeNone, {route: (f.value ? f.options[f.selectedIndex].text : T[lang].anyAfrica) + " → " + (to.value ? to.options[to.selectedIndex].text : T[lang].anyDest)}); $("route-results").innerHTML = ""; return; }
  const found = REAL && q ? spread(ARTICLES.filter(a => fit(a) > 0 && matches(a, q))) : [];
  $("route-status").textContent = !q ? "" : found.length ? fmt(T[lang].searchFound, {n: found.length, q}) : fmt(T[lang].searchNone, {q});
  $("route-results").innerHTML = resultItems(found);
  if (!q && (dest || orig)) $("geo-bar").scrollIntoView({behavior:"smooth", block:"start"});
}
document.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => {
  lang = b.dataset.lang; try { localStorage.setItem("adunyaa.lang", lang); } catch (e) {} apply();
}));
$("route").addEventListener("submit", e => { e.preventDefault(); routeSearch(); });
document.addEventListener("click", e => {
  if (e.target.closest("[data-geo-clear]")) { $("from").value = ""; $("to").value = ""; $("q").value = ""; $("route-status").textContent = ""; $("route-results").innerHTML = ""; setGeo(null); return; }
  if (e.target.closest("[data-more]")) { shown += 12; renderReal(); bindSignin(); return; }
  const rg = e.target.closest("[data-region]");
  if (rg) { $("from").value = ""; $("to").value = ""; $("route-results").innerHTML = ""; $("route-status").textContent = "";
    if (location.hash !== "#home" && location.hash !== "") location.hash = "#home";
    if (REAL) setGeo({region: rg.dataset.region, label: T[lang][rg.dataset.region]});
    else { $("discover").scrollIntoView({behavior:"smooth", block:"start"}); $("route-status").textContent = fmt(T[lang].routeNone, {route: T[lang][rg.dataset.region]}); }
    return; }
  const b = e.target.closest("[data-to]"); if (!b) return;
  $("to").value = b.dataset.to; $("q").value = "";
  if (location.hash === "#article" || location.hash.startsWith("#guide/")) location.hash = "#home";
  if (REAL) { $("route-results").innerHTML = ""; $("route-status").textContent = ""; const o = $("from").value; setGeo({iso: b.dataset.to, origin: o || null, label: [o && nameOf(o), nameOf(b.dataset.to)].filter(Boolean).join(" → ")}); }
  else { $("discover").scrollIntoView({behavior:"smooth", block:"start"}); routeSearch(); }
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
