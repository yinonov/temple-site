
export const UI = {
  he: { next: "הבא", follow: "בעקבות הקול, ליריחו", back: "חזרה להר הבית", heard: "נשמע ביריחו", above: "מבט מלמעלה", down: "חזרה למטה", lang: "English", sound: "השתקה", soundOn: "קול פועל. לחצו להשתקה", soundOff: "קול כבוי. לחצו להפעלה", canvas: "הר הבית, תצוגה תלת־ממדית", plain: "הדפדפן הזה לא מציג את הר הבית בתלת־ממד. כך נראה עכשיו, במילים:", noteRegion: "על המקום שבו אתם עומדים", source: "מן המקורות", imagined: "דמיון", shabbat: "שבת", day: "שעה {n} ביום", night: "משמרת {n} בלילה", measuresBy: "הקריאה והמידות לפי", fromSources: "מן המקורות", ours: "הנחה שלנו", oursAlways: "פרטי המראה, הצבעים והדמויות.", now: "חזרה לעכשיו", notNow: "לא עכשיו", moments: "רגעים ביום הזה", ahead: "ומה שלפנינו", clockLabel: "השעה בירושלים. לחצו כדי לבחור רגע אחר ביום", live: "עכשיו בירושלים", weekday: ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"] },
  en: { next: "Next", follow: "Follow the sound to Jericho", back: "Back to the Mount", heard: "Heard in Jericho", above: "View from above", down: "Back down", lang: "עברית", sound: "Mute", soundOn: "Sound on. Press to mute", soundOff: "Sound off. Press to turn on", canvas: "The Temple Mount, a 3D view", plain: "This browser cannot show the Mount in 3D. Here is what is going on there now, in words:", noteRegion: "About where you stand", source: "From the sources", imagined: "Imagined", shabbat: "Shabbat", day: "Hour {n} of the day", night: "Watch {n} of the night", measuresBy: "Readings and measurements follow", fromSources: "From the sources", ours: "Ours", oursAlways: "The details of the look, the colours and the figures.", now: "Back to now", notNow: "Not now", moments: "Moments of this day", ahead: "And what lies ahead", clockLabel: "The time in Jerusalem. Press to pick another moment of the day", live: "Now in Jerusalem", weekday: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Shabbat"] },
};
export const FESTIVAL = {
  he: { pesach: "פסח", shavuot: "שבועות", sukkot: "סוכות", "shemini-atzeret": "שמיני עצרת", "rosh-hashanah": "ראש השנה", "yom-kippur": "יום הכיפורים", chanukah: "חנוכה", purim: "פורים", "rosh-chodesh": "ראש חודש" },
  en: { pesach: "Pesach", shavuot: "Shavuot", sukkot: "Sukkot", "shemini-atzeret": "Shemini Atzeret", "rosh-hashanah": "Rosh Hashanah", "yom-kippur": "Yom Kippur", chanukah: "Chanukah", purim: "Purim", "rosh-chodesh": "Rosh Chodesh" },
};

export const MOMENT = {
  he: { "before-dawn": "הפיס לתרומת הדשן", "festival-crowd": "העזרה מתמלאת לפני קריאת הגבר", barkai: "ברקאי: האם האיר המזרח?", "tamid-lamb": "מביאים את הטלה לתמיד", "great-gate": "פתיחת השער הגדול", "morning-service": "תמיד של שחר", "tamid-altar": "התמיד עולה, הנסך והשיר", "water-libation": "ניסוך המים", "rosh-hashanah-shofar": "תקיעת שופר", "shabbat-bread": "החלפת לחם הפנים", "sukkot-circuit": "הקפת המזבח", "sukkot-seven-circuits": "שבע הקפות למזבח", "first-fruits": "הבאת הביכורים", "afternoon-service": "תמיד של בין הערביים", evening: "נעילת השער הגדול", "night-watch": "משמרת הלילה", "water-drawing": "שמחת בית השואבה" },
  en: { "before-dawn": "The lot for clearing the altar", "festival-crowd": "The court fills before cockcrow", barkai: "Barkai: is the east lit?", "tamid-lamb": "The lamb is brought", "great-gate": "The great gate opens", "morning-service": "The morning offering", "tamid-altar": "The offering goes up, the wine, the song", "water-libation": "The water libation", "rosh-hashanah-shofar": "The shofar", "shabbat-bread": "The showbread is changed", "sukkot-circuit": "Round the altar", "sukkot-seven-circuits": "Seven times round the altar", "first-fruits": "The first fruits come up", "afternoon-service": "The afternoon offering", evening: "The great gate is shut", "night-watch": "The night watch", "water-drawing": "The rejoicing of the water-drawing" },
};

export const ACT = {
  he: { row: "תשעת הכהנים בשורה", ramp: "האיברים על כבש המזבח", fire: "עולים לאש", trumpets: "החצוצרות", wine: "ניסוך היין", song: "שיר הלויים" },
  en: { row: "the nine priests", ramp: "laid on the ramp", fire: "up to the fire", trumpets: "the trumpets", wine: "the wine", song: "the Levites’ song" },
};
const hebrewNumber = (n) => {
  const ones = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"], tens = ["", "י", "כ", "ל"];
  if (n === 15) return "ט״ו";
  if (n === 16) return "ט״ז";
  const s = tens[Math.floor(n / 10)] + ones[n % 10];
  return s.length > 1 ? `${s.slice(0, -1)}״${s.slice(-1)}` : `${s}׳`;
};


const timeOf = (t, lang) => new Intl.DateTimeFormat(lang === "he" ? "he-IL" : "en-GB", { timeZone: "Asia/Jerusalem", hour: "2-digit", minute: "2-digit" }).format(t);
const dayOf = (c, lang) => (lang === "he" ? `${hebrewNumber(c.day)} ב${c.monthNameHe}` : `${c.day} ${c.monthName}`);
const dateOf = (c, lang) => `${UI[lang].weekday[c.weekday]}, ${dayOf(c, lang)}`;


export function momentText(m, lang, c = null) {
  const when = c ? `${m.festival ? FESTIVAL[lang][m.festival] ?? "" : UI[lang].shabbat}, ${dayOf(c, lang)} · ` : "";
  return `<b>${timeOf(m.start, lang)}</b> ${when}${MOMENT[lang][m.name] ?? m.name}`;
}


export function liveText(w, lang) {
  const hour = w.time.part === "day" ? UI[lang].day.replace("{n}", Math.floor(w.time.hour) + 1) : UI[lang].night.replace("{n}", w.time.watch);
  const marks = [w.calendar.shabbat ? UI[lang].shabbat : null, ...w.calendar.festivals.map((f) => FESTIVAL[lang][f.id])].filter(Boolean);
  return `${UI[lang].live} · <b>${timeOf(w.t, lang)}</b> · ${hour}${marks.map((m) => ` · ${m}`).join("")}`;
}


export function dayLine(w, lang) {
  const hour = w.time.part === "day" ? UI[lang].day.replace("{n}", Math.floor(w.time.hour) + 1) : UI[lang].night.replace("{n}", w.time.watch);
  return `${dateOf(w.calendar, lang)} · ${hour}`;
}
export function clockText(w, lang, shifted = false) {
  const time = timeOf(w.t, lang);
  const c = w.calendar;
  const date = dateOf(c, lang);
  const hour = w.time.part === "day" ? UI[lang].day.replace("{n}", Math.floor(w.time.hour) + 1) : UI[lang].night.replace("{n}", w.time.watch);
  const marks = [c.shabbat ? UI[lang].shabbat : null, ...c.festivals.map((f) => FESTIVAL[lang][f.id])].filter(Boolean);

  return `<b>${time}</b><span class="where"> ${lang === "he" ? "בירושלים" : "in Jerusalem"}</span>${shifted ? `<span class="not-now">${UI[lang].notNow}</span>` : ""}<br><span class="date">${date} · </span>${hour}${marks.map((m) => `<span class="day">${m}</span>`).join("")}`;
}


export const BAR = {
  he: { menu: "לאן ללכת", menuLabel: "לאן ללכת ואיך זזים", moments: "רגעי היום" },
  en: { menu: "Where to go", menuLabel: "Where to go and how to move", moments: "Moments of the day" },
};
