




import factsFile from "../content/facts.json" with { type: "json" };

const LOCATOR = new Map(factsFile.facts.map((f) => [f.id, f.locator]));

const TRACTATE_HE = { Tamid: "תמיד", Yoma: "יומא", Middot: "מידות", Pesachim: "פסחים", Menachot: "מנחות", Sukkah: "סוכה", "Rosh Hashanah": "ראש השנה", Bikkurim: "ביכורים", Taanit: "תענית", Shekalim: "שקלים", Avot: "אבות" };
const JOSEPHUS_HE = { War: "מלחמת היהודים", Antiquities: "קדמוניות היהודים" };


export function hebrewNumeral(n) {
  const hundreds = ["", "ק", "ר", "ש", "ת"], tens = ["", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ"], ones = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"];
  let out = hundreds[Math.floor(n / 100)] ?? "";
  const rest = n % 100;
  if (rest === 15) return `${out}טו`;
  if (rest === 16) return `${out}טז`;
  return out + tens[Math.floor(rest / 10)] + ones[rest % 10];
}


export function parseLocator(locator) {
  let m = /^Mishnah (.+) (\d+):(\d+)$/.exec(locator);
  if (m) return { corpus: "mishnah", work: m[1], chapter: Number(m[2]), item: Number(m[3]) };
  m = /^Bavli (.+) (\d+)([ab])$/.exec(locator);
  if (m) return { corpus: "bavli", work: m[1], daf: Number(m[2]), side: m[3] };
  m = /^Josephus, (War|Antiquities) (\d+)\.(\d+(?:[–-]\d+)?)/.exec(locator);
  if (m) return { corpus: "josephus", work: m[1], book: Number(m[2]), section: m[3].replace("-", "–") };
  return null;
}

const CORPUS = { he: { mishnah: "משנה", bavli: "בבלי", josephus: "יוספוס," }, en: { mishnah: "Mishnah", bavli: "Bavli", josephus: "Josephus," } };


function places(entries, lang) {
  const e0 = entries[0];
  if (e0.corpus === "mishnah") {
    const byChapter = new Map();
    for (const e of [...entries].sort((a, b) => a.chapter - b.chapter || a.item - b.item)) byChapter.set(e.chapter, [...new Set([...(byChapter.get(e.chapter) ?? []), e.item])]);
    const num = (n) => (lang === "he" ? hebrewNumeral(n) : String(n));
    return [...byChapter].map(([chapter, items]) => {
      const runs = [];
      for (const i of items) { const last = runs.at(-1); if (last && i === last[1] + 1) last[1] = i; else runs.push([i, i]); }
      const list = runs.map(([a, b]) => (a === b ? num(a) : `${num(a)}–${num(b)}`)).join(", ");
      return lang === "he" ? `${num(chapter)}, ${list}` : `${chapter}:${list}`;
    }).join("; ");
  }
  if (e0.corpus === "bavli") {
    const seen = [...new Set(entries.map((e) => `${e.daf}${e.side}`))];
    return seen.map((s) => {
      const daf = Number.parseInt(s, 10), side = s.at(-1);
      return lang === "he" ? `${hebrewNumeral(daf)} ע״${side === "a" ? "א" : "ב"}` : s;
    }).join(", ");
  }
  return [...new Set(entries.map((e) => (lang === "he" ? `${hebrewNumeral(e.book)}, ${e.section}` : `${e.book}.${e.section}`)))].join("; ");
}


export function sourcesLine(note, lang = "he") {
  if (note.imagined || !note.facts?.length) return null;
  const groups = new Map(); // `${corpus}|${work}` → entries, in the order the note names its facts
  for (const id of note.facts) {
    const parsed = parseLocator(LOCATOR.get(id) ?? "");
    if (!parsed) continue;
    const key = `${parsed.corpus}|${parsed.work}`;
    groups.set(key, [...(groups.get(key) ?? []), parsed]);
  }
  let corpus = null;
  const parts = [];
  for (const entries of groups.values()) {
    const { corpus: c, work } = entries[0];
    const name = lang === "he" ? (c === "josephus" ? JOSEPHUS_HE[work] : TRACTATE_HE[work] ?? work) : work;
    parts.push(`${c === corpus ? "" : `${CORPUS[lang][c]} `}${name} ${places(entries, lang)}`);
    corpus = c;
  }
  return parts.length ? parts.join(" · ") : null;
}



export const OURS = {
  altar: { he: "הגובה הכולל, גודל ערמת הדשן, מספר הגזרים ומידתם, ונטיית עמוד העשן ורוחבו.", en: "The total height, the ash heap's size, the logs' number and size, and the smoke column's lean and width." },
  "slaughter-place": { he: "גובה העמודים ומספר השולחנות.", en: "How many tables, and how tall the pillars are." },
  "north-wicket": { he: "אורך התא וגובהו, ומידות הפשפש והפתח.", en: "The cell's length and height, and the size of the wicket and the opening." },
  "great-gate": { he: "רוחב הדלת והלוחות.", en: "The width of a leaf, and the panelling." },
  "porch-steps": { he: "רוחב המדרגות, והמעלות היורדות בשני צדיהן.", en: "The flight's width, and the steps down its two sides." },
  "priest-garments": { he: "הצבעים והגזרה.", en: "The colours and the cut." },
  "high-priest": { he: "באילו ימים הוא בא לכאן.", en: "On which days he comes here." },
  "tamid-lamb": { he: "מראה הטלה, מי עומד היכן, והדקות.", en: "How the lamb looks, who stands where, and the minutes." },
  "tamid-row": { he: "האיברים הנקיים והעטופים, וצורת הכלים.", en: "The clean, wrapped parts, and the shape of the vessels." },
  "tamid-ramp": { he: "הסידור על הכבש ומי מולח.", en: "How they are set out on the ramp, and who salts them." },
  "tamid-altar": { he: "שהתשעה מושיטים גם ביום שהכהן הגדול אינו בא, המקומות והדקות.", en: "That the nine hand the parts over also when the High Priest does not come, the places and the minutes." },
  watches: { he: "איזה משמר ואיזו משפחה משמשים ביום שבו באת.", en: "Which watch and which family serve on the day you visit." },
  nicanor: { he: "מידת הפשפשים, הלוחות, המסמרים והליטוש.", en: "The wickets' size, the panels, the studs and the polish." },
  hearth: { he: "האש שתחת הכיפה, מקום הבית לאורך הכותל, וכל מידה חוץ מן האמה של הטבלה.", en: "The fire under the dome, where the house stands along the wall, and every size but the slab's cubit." },
  "hearth-night": { he: "מי ישן היכן, הדקות וצבעי השמיכות.", en: "Who sleeps where, the minutes and the blankets' colours." },
  "night-watch": { he: "אילו שני שערים אינם שמורים.", en: "Which two gates go unwatched." },
  "shabbat-watch": { he: "שעת ההגעה.", en: "The time they arrive." },
  "shabbat-bread": { he: "השעה.", en: "The hour." },
  "sukkot-circuit": { he: "שהמקיפים כאן הם כהנים.", en: "That priests walk it here." },
  "sukkot-seven-circuits": { he: "שהמקיפים כאן הם כהנים.", en: "That priests walk it here." },
  "court-gates": { he: "רוחבו, חלונותיו וראשו.", en: "Its width, its windows and its top." },
  "rosh-hashanah": { he: "השעה.", en: "The hour." },
  "first-fruits": { he: "שהתהלוכה באה ביום החג עצמו.", en: "That the procession comes on the festival itself." },
  chanukah: { he: "הנרות הדולקים על החומות.", en: "The lamps burning on the walls." },
  "womens-court": { he: "גובה הצוצרה ועומקה, הערימות, הכדים, גובה הכתלים והפתחים.", en: "The gallery's height and depth, the stacks, the jars, the walls' height and the doorways." },
  "chamber-womens-nw": { he: "בריכת הטבילה שבתוכה, הגובה והפתח.", en: "The immersion pool inside it, its height and its doorway." },
  "chamber-womens-ne": { he: "הערימה שבתוכה, הגובה והפתח.", en: "The stack inside, the height and the doorway." },
  "chamber-womens-se": { he: "צורת הכירה, הגובה והפתח.", en: "The hearth's shape, the height and the doorway." },
  "chamber-womens-sw": { he: "צורת הכדים.", en: "The shape of the jars." },
  "chamber-north-salt": { he: "סדר הלשכות לאורך הכותל, והארגזים והסלים שבפנים.", en: "The order along the wall, and the bins and baskets inside." },
  "chamber-north-parva": { he: "מקומה בין השתיים, והעורות והמלח שבפנים.", en: "Its place among the three, and the hides and salt inside." },
  "chamber-north-madichin": { he: "מקומה, וכן השולחנות, השוקת וצורת המסבה שבפנים.", en: "Its placement, and the tables, the trough and the winding stair's form inside." },
  "chamber-south-gazit": { he: "מקומה כולה בתוך קו הכותל, בקצה המזרחי של הצד הדרומי, ושתי שורות המושבים.", en: "Its place wholly inside the wall line at the east end of the south side, and the two rows of seats." },
  "chamber-south-golah": { he: "התא לאורך הכותל, שפת הבור, המתקן והשוקת.", en: "Its bay along the wall, the well's curb, the frame and the trough." },
  "chamber-south-wood": { he: "הספסל, השולחן והתיבה שבפנים, ומקומה בתא הסמוך מערבה.", en: "The bench, the table and the chest inside, and its place in the next bay to the west." },
  soreg: { he: "צורתו: עמודים, פסים וסורגים.", en: "Its form: posts, rails and bars." },
  "east-hill": { he: "עומקו, ועצי הזית שעליו.", en: "How deep it is, and the olive trees on the hill." },
  "west-city": { he: "מידות הגשר, השערים והבית וצורתם, וכל מה שיוספוס אינו מודד.", en: "The size and form of the bridge, the gates and the house, and all he does not measure." },
  "old-wall": { he: "המסלול לפי מפת היום, עובי החומה, מקום היפיקוס ומרים, תכנית הארמון וצורת בית המועצה.", en: "The course from today's map, the wall's thickness, where Hippicus and Mariamne stand, the palace's plan and the council house's form." },
  antonia: { he: "התוכנית, החצר הפתוחה והחלונות.", en: "The plan, the open court and the windows." },
  "trumpet-corner": { he: "הפינה, הגג השטוח, המעקה והאבן החרותה שבו, ומספר התקיעות.", en: "The corner, the flat roof, its parapet and the lettered stone, and the number of blasts." },
  siloam: { he: "הפינות הישרות של הבריכה, עומקה, המדרגות, מפלס המים, הריצוף ומסלול הרחוב.", en: "The pool's square corners, its depth, the steps, the water's level, the paving and the street's line." },
  "second-wall": { he: "המהלך, מקום השער, מידות החומה ומקומות המגדלים.", en: "The course, the gate's place, the wall's size and the towers' places." },
  bethesda: { he: "חמשת הסטווים, המפלסים, העומק, הריצוף, צד המדרגות ומקומה של כל בריכה.", en: "The five porticoes as drawn, the levels, the depth, the paving, the side of the steps and each pool's place." },
  struthion: { he: "מקומה לאורך צידה הצפוני של האנטוניה, מפלסיה והיותה פתוחה לשמיים.", en: "Its place along the Antonia's north side, its levels and its lying open to the sky." },
  "towers-pool": { he: "המפלסים, הריצוף והגן שסביבה.", en: "The levels, the paving and the garden round it." },
  "priest-monument": { he: "מקומה המדויק וצורתה.", en: "Its exact place and its form." },
  "upper-market": { he: "הרחבה המרוצפת, החנויות והסטווים, מקומם ומידותיהם.", en: "The paved square, the shops and the porticoes, their place and their sizes." },
  "great-house": { he: "הגבהים והגגות.", en: "The heights and the roofs." },
  "west-gates": { he: "מידות השער וגובה ספו.", en: "The gate's size and its sill's height." },
  "herod-towers": { he: "מקומם המדויק של היפיקוס ומרים.", en: "Just where Hippicus and Mariamne stand." },
  "herod-palace": { he: "התוכנית: שני אגפים וחצר ירוקה ביניהם.", en: "The plan: two wings with a green court between." },
  xystus: { he: "צורת הרחבה והבית, ומידותיהם.", en: "The form of the court and of the house, and their sizes." },
  bridge: { he: "רוחב הגשר, עמודיו ומעקותיו.", en: "The bridge's width, its piers and its parapets." },
  bezetha: { he: "הבתים ומקומם.", en: "The houses and where they stand." },
  "southern-stairs": { he: "מספר המדרגות, מידותיהן, רוחב הגרם, הקירות שבצדדים והרחבה.", en: "The number of steps, their sizes, the flight's width, the walls at their sides and the plaza." },
  "mount-gates": { he: "מקומם של טדי ושל שער המזרח לאורך החומה, הרחבות, המדרגות והמשקופים.", en: "Where Taddi and the east gate stand, the landings, the stairs and the frames." },
};


export function oursLine(note, lang = "he", always = "") {
  if (note.imagined) return null;
  return OURS[note.id]?.[lang] ?? always;
}
