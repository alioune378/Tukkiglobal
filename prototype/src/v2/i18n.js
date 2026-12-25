// --- languages -------------------------------------------------------------------------------
// One text file per language in prototype/src/i18n. A new language = a new file (and, for search,
// its words in _search.txt). Nothing else in the application names a language.
Object.assign(T.en, {dkFind:"Searches that found something", dkFindP:"{p}% of {n} searches in 30 days.", dkLang:"Languages people search in", dkWant:"Languages people ask for", telL:"Telephone", langT:"Language", langBeta:"New translation: tell us about mistakes.", trB:"Translate", trOn:"Translated automatically on your device. The original text is below.", trOrig:"Show the original", inLang:"Original text in {l}", langNext:"Which language should come next?", langNextP:"We add a language when enough people ask and the translation is good. Tap yours.", langVoted:"Thank you, counted.", trGo:"Translate with Google", trWait:"Translating…",
  nn_restaurant:"Restaurant", nn_grocery:"Food store", nn_beauty:"Hair and beauty", nn_fashion:"Fashion and fabric", nn_travel:"Travel and transport", nn_ship:"Shipping", nn_trip:"Travel agency or airline", nn_ride:"Transport", nn_construction:"Building contractor", nn_pro:"Professional service", nn_health:"Health service", nn_training:"Training", nn_tech:"Tech service", nn_realestate:"Property service", nn_other:"Shop or service"});
Object.assign(T.fr, {dkFind:"Recherches qui ont abouti", dkFindP:"{p} % de {n} recherches en 30 jours.", dkLang:"Langues utilisées pour chercher", dkWant:"Langues demandées", telL:"Téléphone", langT:"Langue", langBeta:"Nouvelle traduction : signalez-nous les erreurs.", trB:"Traduire", trOn:"Traduit automatiquement sur votre appareil. Le texte d’origine est ci-dessous.", trOrig:"Voir l’original", inLang:"Texte d’origine en {l}", langNext:"Quelle langue ajouter ensuite ?", langNextP:"Nous ajoutons une langue quand assez de personnes la demandent et que la traduction est bonne. Touchez la vôtre.", langVoted:"Merci, c’est compté.", trGo:"Traduire avec Google", trWait:"Traduction…"});
const NEXTL = ["wo", "sw", "am", "ha", "yo", "ig", "ln", "so", "ff", "ti", "bm", "zu"], OWNL = {wo:"Wolof", sw:"Kiswahili", am:"አማርኛ", ha:"Hausa", yo:"Yorùbá", ig:"Igbo", ln:"Lingála", so:"Soomaali", ff:"Pulaar", ti:"ትግርኛ", bm:"Bamanankan", zu:"isiZulu"};
const LN = {}, langName = c => { const k = lang + c; if (LN[k]) return LN[k]; let n = ""; try { n = new Intl.DisplayNames([lang], {type: "language"}).of(c); } catch (e) {} return LN[k] = !n || n === c ? OWNL[c] || c : n; };
const isRtl = c => (L10N[c] || {}).dir === "rtl";
// Loads one language file, once, and fills what it leaves out: first an identical English sentence already translated, then English.
const loadLang = c => T[c] ? Promise.resolve() : fetch(`i18n/${c}.json?v=${L10N[c].v}`).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => { const by = {}; for (const k in d) if (T.en[k]) by[T.en[k]] = by[T.en[k]] || d[k]; for (const k in T.en) if (!(k in d) && by[T.en[k]]) d[k] = by[T.en[k]]; T[c] = d; });
let langBar = !savedLang && lang !== "en" && lang !== "fr";
function setLang(c, keep){ if (!L10N[c]) return; if (keep) { langBar = false; savedLang = c; try { localStorage.setItem("adunyaa.lang", c); } catch (e) {} }
  loadLang(c).then(() => { lang = c; render(); }).catch(() => { if (!T[lang]) lang = "en"; render(); }); }
const langMenu = () => dialog(`<div class="pk"><div class="pk-h"><h2>${esc(t("langT"))}</h2><button class="icon-btn" type="button" data-close aria-label="${esc(t("close"))}">✕</button></div><ul class="lgs">${Object.keys(L10N).map(c => `<li><button type="button" data-lang="${c}" lang="${c}" dir="${L10N[c].dir}" aria-pressed="${c === lang}">${esc(L10N[c].n)}${c === lang ? " ✓" : ""}</button></li>`).join("")}</ul><h3 style="margin:18px 0 4px;font-size:16px">${esc(t("langNext"))}</h3><p class="muted" style="margin:0 0 8px">${esc(t("langNextP"))}</p><div class="btns" id="lg-n">${NEXTL.map(c => `<button class="btn" type="button" data-wantl="${c}" lang="${c}">${esc(OWNL[c])}</button>`).join("")}</div><p class="muted" role="status" id="lg-s"></p></div>`);
const langNote = () => langBar ? `<div class="wrap lbar"><p>${esc(t("langBeta"))}</p><div><button type="button" data-lang="${lang}">OK</button><button type="button" data-lang="en" lang="en">English</button><button type="button" data-lang="fr" lang="fr">Français</button></div></div>` : "";
// What the page can only show in the language it was written in: labelled, and translated on request, free, on the visitor's device.
const srcLang = (x, k) => { const v = x && x[k || "desc"]; return !v || typeof v !== "object" || v[lang] ? "" : ["en", "fr", ...Object.keys(v)].find(l => v[l]) || ""; };
const trBar = c => !c || c === lang || !L10N[lang] ? "" : `<div class="trb" data-from="${esc(c)}"><span>${esc(fmt(t("inLang"), {l: langName(c)}))}</span><button type="button" class="btn" data-tr>${esc(t("trB"))}</button></div>`;
const TRC = new Map();
async function translateNear(btn){
  const bar = btn.closest(".trb"), from = bar.dataset.from, to = lang, els = [...(bar.closest("article") || $("view")).querySelectorAll(`[data-trs]`)].filter(e => !e.closest(".tro")), st = bar.querySelector("span");
  const out = () => { const q = els.map(e => e.innerText).join("\n\n").slice(0, 1500); bar.innerHTML = `<span>${esc(fmt(t("inLang"), {l: langName(from)}))}</span><a class="btn" target="_blank" rel="noopener noreferrer" href="https://translate.google.com/?op=translate&sl=${from}&tl=${to}&text=${encodeURIComponent(q)}">${esc(t("trGo"))} ↗</a>`; };
  if (!("Translator" in self)) return out();
  try { if (await Translator.availability({sourceLanguage: from, targetLanguage: to}) === "unavailable") return out();
    st.textContent = t("trWait"); btn.disabled = true; const tr = await Translator.create({sourceLanguage: from, targetLanguage: to});
    for (const e of els) { const c = e.cloneNode(true), w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), ns = []; while (w.nextNode()) if (/\p{L}{2}/u.test(w.currentNode.data)) ns.push(w.currentNode);
      for (const n of ns) { const s = n.data.trim(), k = from + to + s; if (!TRC.has(k)) TRC.set(k, await tr.translate(s)); n.data = n.data.replace(s, () => TRC.get(k)); }
      c.lang = to; c.classList.add("trd"); const d = document.createElement("details"); d.className = "tro"; d.innerHTML = `<summary>${esc(t("trOrig"))}</summary>`; e.replaceWith(c, d); d.append(e); }
    bar.innerHTML = `<span>${esc(t("trOn"))}</span>`; } catch (e) { out(); }
}
// Discovered businesses are described from their type and origin, so the sentence exists in every language.
const TAGC = {senegal:"SN", ghana:"GH", nigeria:"NG", ethiopia:"ET", eritrea:"ER", somalia:"SO", ivory:"CI", cameroon:"CM", congo:"CD", liberia:"LR", gambia:"GM", guinea:"GN", morocco:"MA", kenya:"KE", sudan:"SD", mali:"ML", rwanda:"RW", sierraleone:"SL", southafrica:"ZA", algeria:"DZ", tunisia:"TN", egypt:"EG"};
const autoDesc = x => [t("nn_" + (x.sub && T.en["nn_" + x.sub] ? x.sub : T.en["nn_" + x.cat] ? x.cat : "other")), TAGC[x.tag] ? nameOf(TAGC[x.tag]) : ""].filter(Boolean).join(" · ");
// Telephone numbers as people write them where the business is.
const telFmt = (v, c) => { const s = String(v || ""), d = s.replace(/\D/g, ""); if (/^(US|CA)$/.test(c)) { const n = d.replace(/^1(?=\d{10}$)/, ""); if (n.length === 10) return `+1 ${n.slice(0, 3)}-${n.slice(3, 6)}-${n.slice(6)}`; } if (c === "FR") { const n = d.replace(/^33/, "").replace(/^0/, ""); if (n.length === 9) return "+33 " + n[0] + " " + n.slice(1).match(/../g).join(" "); } return s; };

// --- search in any language: the words are read in their own language and handed to the one search engine ---
const LEX = {{LEXICON_JSON}};
const flatL = s => norm(String(s).replace(/ß/g, "ss")).replace(/[\u064b-\u065f\u0670\u0640]/g, "").replace(/[-’'؟،]/g, " ").replace(/[?!.,;:"«»“”¿¡()]/g, " ").replace(/\s+/g, " ").trim();
// words that also mean something in English or French, or are too short: used only once the language is known
const WEAKW = new Set("arts garage taller lager conductor koch frances franse frans frances essen parla fala seguro beurs creche buffet kita tela obras corso cursus monteur chauffeur interprete barbier senegalese congolese ghanese markt mercado bolsa bolsas curso cursos school stof stoff bau tafel fracht arabe arabo araba somali somala medico medicos winkel eten werk catering reformas contable mechaniker formation construction".split(" "));
let LEXT = null;
function lexTable(){ if (LEXT) return LEXT; LEXT = {};
  for (const l in LEX) { const m = new Map(LEX[l].map(([w, e]) => [flatL(w), e])); let dn = null; try { dn = new Intl.DisplayNames([l], {type: "region"}); } catch (e) {}
    if (dn) for (const c of ALL) { const w = flatL(dn.of(c.iso2) || ""); if (w.length > 3 && w !== norm(c.en) && w !== norm(c.fr) && !m.has(w)) m.set(w, "§" + c.en); }
    LEXT[l] = [...m].sort((a, b) => b[0].length - a[0].length).map(([w, e]) => [w, e, new RegExp(`(^| )${l === "ar" ? "(?:و|ب|ل)?(?:ال)?" : ""}${w.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&").replace(/ /g, l === "ar" ? " (?:ال)?" : " ")}(?= |$)`, "g"), w.length < 3 || WEAKW.has(w)]); }
  return LEXT; }
const LQ = {};
// "ristorante senegalese a Milano" → "restaurant senegalese in milano"
function lexi(q){ if (q in LQ) return LQ[q]; const s = flatL(q), T0 = lexTable(); let best = "", top = 0;
  for (const l in T0) { let n = l === lang ? 0.5 : 0, z = s; for (const [w, , re, weak] of T0[l]) { if (weak && l !== lang) continue; const y = z.replace(re, " "); if (y !== z) { n += w.length > 2 ? 1 + w.length / 50 : 0.1; z = y; } } if (n > top && n >= 1) { top = n; best = l; } }
  if (!best) return LQ[q] = q;
  let z = s; const put = []; for (const [, e, re] of T0[best]) z = z.replace(re, () => ` \u0001${put.push(e) - 1}\u0002`);
  z = z.replace(/\u0001(\d+)\u0002/g, (_, i) => put[i][0] === "§" ? " in " + put[i].slice(1) + " " : " " + put[i] + " ").replace(/\bin\s+in\b/g, "in").replace(/\s+/g, " ").trim();
  return LQ[q] = z; }
