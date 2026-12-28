






import { zoneOf } from "./places.js";
import factsFile from "../content/facts.json" with { type: "json" };

const ALTERNATIVES = new Map(factsFile.facts.filter((f) => f.alternatives?.length).map((f) => [f.id, f.alternatives[0]]));

const alternative = (factId, lang = "en") => {
  const found = ALTERNATIVES.get(factId);
  if (!found) throw new Error(`note asks for the alternative of ${factId}, which records none`);
  return (lang === "he" ? found.readingHe : found.reading) ?? found.reading;
};

export const NOTES = [
  {
    id: "altar", at: [-13.75, -58.5], radius: 20, facts: ["tamid-1-4-firelight", "tamid-1-4-climb", "tamid-2-1-brothers", "middot-3-1-altar", "avot-5-5-smoke-column", "tamid-2-4-pyre", "tamid-2-5-pyres", "yoma-4-6-pyres", "tamid-2-2-tapuach", "bavli-tamid-29a-tapuach", "tamid-2-3-woods", "tamid-2-4-logs", "tamid-2-5-coals"],
    he: `המזבח. לפי משנה תמיד א, ד, בבוקר נכנס אליו כהן אחד לבדו, בלי נר, לאור האש שעליו. לפי תמיד ב, א, כשירד, רצו אחיו ועלו אחריו. לפי מידות ג, א, המזבח שלושים ושתיים אמה על שלושים ושתיים, והוא כונס ועולה עד מקום המערכה של עשרים וארבע. ${alternative("middot-3-1-altar", "he")} המקורות חלוקים, וכאן הלכנו לפי הדעה הראשונה. היסוד הלך על פני כל הצפון וכל המערב, ובדרום ובמזרח הוא כונס אמה; וחוט של סיקרא חגר את המזבח באמצע. גובהו הכולל אינו נמסר שם; חמישים ושמונה טפחים הם הנחה שלנו, לפי הסמכות שהמבנה הולך לפיה. לפי תמיד ב, ד–ה, המערכה הגדולה מזרחה, והשנייה לקטורת משוכה ארבע אמות מצפון לקרן הדרומית־מערבית, ומשיקים את שתיהן. לפי תמיד ב, ב, באמצע המזבח עמד התפוח, ערמת הדשן, וברגלים לא פינו אותו כי הוא נוי למזבח; כאן הוא תל נמוך ומידתו שלנו, כי בתלמוד נמנו שלוש מאות הכורים בין דברי הגוזמה. לפי תמיד ב, ג–ה, ראשי הגזרים הפנימיים של המערכה הגדולה נגעו בתפוח, ורווח היה ביניהם להצית בו את האליתא; רגילים היו בעצי תאנה, אגוז ועץ שמן; והמערכה של הקטורת, מעצי תאנה, כדי חמש סאים גחלים. מספר הגזרים, אורכם ועוביים שלנו. ${alternative("yoma-4-6-pyres", "he")} לפי משנה יומא ד, ו נחלקו כמה מערכות; כאן שתיים, כתמיד וכדברי רבי יהודה ליום רגיל. לפי משנה אבות ה, ה, לא נצחה הרוח את עמוד העשן. העמוד עולה מן האש כגוף אחד; הנטייה הקלה של כל העמוד כאחד, ורוחבו שמתעבה כלפי מעלה, הם שלנו.`,
    en: `The altar. According to Mishnah Tamid 1:4, at daybreak one priest went up to it alone, with no lamp, by the light of its fire. According to Tamid 2:1, when he came down, his brothers ran and went up after him. According to Middot 3:1 the altar is thirty-two cubits square and narrows as it rises to a fire pan of twenty-four. ${alternative("middot-3-1-altar")} The sources disagree; this world follows the first reading. The foundation ran along the whole north and west faces and is set in a cubit on the south and east, and a red line girded the altar at its middle; how wide the line was and what shade is our own. The passage does not give the altar's total height; the fifty-eight handbreadths here are inferred, from the authority this reconstruction follows. According to Tamid 2:4–5 the great pyre faces east, and the second, for the incense, is drawn four cubits north of the southwest horn, and both are lit. According to Tamid 2:2 the heap of ashes, the apple, stood in the middle of the altar, and on the festivals it was left as an adornment; here it is a low mound of our own size, since the Talmud counts its three hundred kor as an overstatement. According to Tamid 2:3–5 the great pyre's inner logs touched the heap, with room between them to light the kindling; fig, walnut and pine were the usual woods; and the incense pyre, of fig, was reckoned for five seahs of coals. How many logs, how long and how thick are our own. ${alternative("yoma-4-6-pyres")} Mishnah Yoma 4:6 disagrees about how many; this world has two, as Tamid does and as Rabbi Yehuda does for an ordinary day. According to Mishnah Avot 5:5, the wind did not overcome the column of smoke. The column rises from the fire as one body; the slight lean of the whole column together, and its width as it thickens upward, are our own.`,
  },
  {
    id: "slaughter-place", at: [-13.8, -80.1], radius: 14, facts: ["middot-3-5-rings", "middot-3-5-posts", "middot-5-2-north"],
    he: `מצפון למזבח. לפי משנה מידות ג, ה, כאן היו עשרים וארבע טבעות, ששה סדרים של ארבעה, ושמונה עמודים ננסים, ורביעין של ארז על גביהם, ואונקליות של ברזל בשלושה סדרים, ושולחנות של שיש בין העמודים. ${alternative("middot-3-5-rings", "he")} כאן ששה סדרים של ארבעה. לפי מידות ה, ב, מן המזבח לטבעות שמונה אמות, ומקום הטבעות עשרים וארבע. גובה העמוד ומספר השולחנות — שלנו. האונקליות ריקות. אין כאן בעל חיים ואין כאן דם; המלאכה שנעשתה כאן אינה מוצגת.`,
    en: `North of the altar. According to Mishnah Middot 3:5, twenty-four rings stood here, six rows of four, and eight short pillars, with cedar beams on them and iron hooks in three rows, and marble tables between the pillars. ${alternative("middot-3-5-rings")} The sources differ; this world has six rows of four. According to Middot 5:2, eight cubits from the altar to the rings, and the rings occupy twenty-four. The Mishnah does not say how many tables, or how tall a short pillar is; both are our own. The hooks are empty. There is no animal here and no blood; the work that was done here is not shown.`,
  },
  {
    id: "lottery", during: ["before-dawn", "before-dawn-festival"], at: [-55, -93], radius: 15, facts: ["tamid-1-2-lottery", "yoma-2-1-fingers", "yoma-2-2-race"],
    he: "הפיס. לפי משנה יומא ב, א–ב, פעם רצו הכהנים על הכבש וכשאחד נדחף ונשברה רגלו, תיקנו לחלק את העבודה בגורל. מוציאים אצבע אחת או שתיים, ולא אגודל.",
    en: "The lottery. According to Mishnah Yoma 2:1–2, priests once raced up the ramp; when one was pushed and broke his leg, the work was given out by lot instead. Each holds out one or two fingers, never a thumb.",
  },
  {
    id: "laver", at: [-28.125, -45.625], radius: 8.75, facts: ["middot-3-6-laver", "tamid-1-4-wheel"],
    he: "הכיור. לפי משנה מידות ג, ו, עמד בין האולם למזבח, משוך לדרום. לפי תמיד א, ד, כששמעו את קול העץ שעשה בן קטין לכיור, אמרו: הגיע עת.",
    en: "The laver. According to Mishnah Middot 3:6, it stood between the porch and the altar, drawn toward the south. According to Tamid 1:4, when they heard the wooden wheel Ben Katin made for it, they said: the time has come.",
  },
  {
    id: "north-wicket", at: [-46.5, -70.2], radius: 4.5, facts: ["middot-4-2-wickets", "middot-4-3-corner", "middot-4-4-cells", "tamid-3-7-bolt"],
    he: `הפשפש הצפוני. לפי משנה מידות ד, ב, הכהן נטל את המפתח ופתח את הפשפש, נכנס לתא ומן התא להיכל. ${alternative("middot-4-2-wickets", "he")} המקורות חלוקים, וכאן הלכנו לפי הדעה הראשונה. לפי מידות ד, ג, בקרן המזרחית הצפונית היו חמישה פתחים: לתא שמימין, לתא שעל גביו, למסיבה, לפשפש ולהיכל. לפי מידות ד, ד, התא התחתון רוחבו חמש אמות, ולכן כותל ההיכל למטה עבה שבע. כאן בנוי התא שבקרן, עם הפתח לפשפש והפתח להיכל; התאים האחרים והמסיבה לא נבנו. אורך התא וגובהו, ומידות הפשפש והפתח — שלנו. הפשפש הדרומי סגור בקיר, ולא נכנס בו אדם מעולם.`,
    en: `The northern wicket. According to Mishnah Middot 4:2, the priest took the key and opened the wicket, went into the cell, and from the cell into the Sanctuary. ${alternative("middot-4-2-wickets")} The sources disagree; this world follows the first reading. According to Middot 4:3, in the north-east corner there were five openings: to the cell on the right, to the cell above it, to the winding stair, to the wicket, and to the Sanctuary. According to Middot 4:4 the lowest cell was five cubits wide, so the Sanctuary's wall at the floor is seven. Here the corner cell is built, with its openings to the wicket and to the Sanctuary; the other cells and the winding stair are not. The cell's length and height and the size of the wicket and of the opening are our own. The southern wicket stands shut in the wall: no one ever went in by it.`,
  },
  {
    id: "great-gate", at: [-37.5, -58.5], radius: 12.5, facts: ["middot-4-1-doors", "middot-4-2-wickets", "tamid-3-7-bolt", "tamid-3-7-sound"],
    he: `השער הגדול של ההיכל. לפי משנה מידות ד, א, ארבע דלתות היו לו, שתים בחוץ ושתים בפנים: החיצונות נפתחות לתוך הפתח לכסות את עובי הכותל, והפנימיות לתוך הבית. ${alternative("middot-4-1-doors", "he")} המקורות חלוקים, וכאן הלכנו לפי הדעה הראשונה. לפי מידות ד, ב, שני פשפשין היו לו, אחד בצפון ואחד בדרום, ובדרומי לא נכנס אדם מעולם. לפי משנה תמיד ג, ז, הכהן פתח במפתח את הפשפש הצפוני, נכנס לתא ומן התא להיכל, הגיע לשער מבפנים, העביר את הנגר ואת הפותחות ופתחו. הפשפש הצפוני כאן בקצה הצפוני של האולם, ואפשר להיכנס בו גם כשהשער סגור. כשהשער פתוח אפשר להיכנס להיכל גם דרכו, עד הפרוכת. רוחב הדלת והלוחות — שלנו.`,
    en: `The great gate of the Sanctuary. According to Mishnah Middot 4:1, it had four doors, two outer and two inner: the outer pair opened into the doorway to cover the thickness of the wall, the inner pair into the house. ${alternative("middot-4-1-doors")} The sources disagree; this world follows the first reading. According to Middot 4:2 it had two small doors, one on the north and one on the south, and no one ever went in by the south one. According to Mishnah Tamid 3:7, the priest opened the northern door with the key, went into the cell and from the cell into the Sanctuary, reached the gate from inside, drew the bolt and the latches and opened it. The northern door here is at the north end of the porch, and you may go in by it even while the gate is shut. While the gate stands open you may go into the Sanctuary through it too, as far as the curtain. The width of a leaf and the panelling are our own.`,
  },
  {
    id: "porch-steps", at: [-31.25, -58.5], radius: 10, facts: ["tamid-7-2-blessing", "middot-3-6-porch-steps", "middot-2-6-raised"],
    he: `מעלות האולם. לפי משנה מידות ג, ו, בין האולם למזבח עשרים ושתים אמה ושתים עשרה מעלות, רום חצי אמה ושלח אמה. ${alternative("middot-3-6-porch-steps", "he")} המקורות חלוקים, וכאן הלכנו לפי הדעה הראשונה. רוחב המדרגות אינו נמסר; הוא רוחב פני האולם, וזה שלנו. המעלות יורדות גם בשני צדיהן; אין לכך מקור, וגם זה שלנו. לפי מידות ב, ו, מעלה של אמה והדוכן עליה, ואחר כך שלש מעלות של חצי אמה, ועזרת הכהנים גבוהה מעזרת ישראל שתי אמות ומחצה. הרצפה שתחת האכסדרה גבוהה לכל אורכה; המשנה אינה אומרת זאת, וקורה אחת אינה יכולה לרדת באחת עשרה האמות. לפי משנה תמיד ז, ב, כאן עמדו הכהנים וברכו את העם, ובמקדש הרימו ידיהם מעל ראשיהם.`,
    en: `The steps of the porch. According to Mishnah Middot 3:6, twenty-two cubits and twelve steps lie between the porch and the altar, a rise of half a cubit and a tread of a cubit. ${alternative("middot-3-6-porch-steps")} The sources disagree; this world follows the first reading. The flight's width is not given; it is the porch front's, and that is ours. The steps go down its two sides as well; no source says so, and that too is ours. According to Middot 2:6 a step of one cubit carries the duchan, then three steps of half a cubit, and the court of the priests stands two and a half cubits above the court of Israel. The pavement under the colonnade is at that higher level along its whole length; the mishnah does not say so, and one beam cannot step down for the eleven cubits. According to Mishnah Tamid 7:2, the priests stood here to bless the people, and in the Temple they raised their hands above their heads.`,
  },
  {
    id: "tamid-lamb", during: "tamid-lamb", at: [-32.5, -89], radius: 15, facts: ["tamid-3-3-lamb", "tamid-3-4-cup", "tamid-3-4-torches", "tamid-3-5-lead"],
    he: "הטלה של תמיד השחר. לפי משנה תמיד ג, ג, אמר הממונה לכהנים להביא טלה מלשכת הטלאים. לפי תמיד ג, ד, השקו אותו בכוס של זהב, ואף שנבדק מבערב בדקו אותו שוב לאור האבוקות. לפי תמיד ג, ה, מי שזכה בתמיד משך אותו והלך, ומי שזכו באיברים הלכו אחריו. כאן מלווים אותו רק עד קצה המקום שמצפון למזבח; מה שנעשה שם אינו מוצג. מראה הטלה, מי עומד היכן והדקות — שלנו.",
    en: "The lamb of the morning offering. According to Mishnah Tamid 3:3, the superintendent told the priests to bring a lamb from the Chamber of the Lambs. According to Tamid 3:4 they gave it water from a golden cup, and though it had been examined the evening before they examined it again by torchlight. According to Tamid 3:5 the one who won the offering led it along, and those who won the parts walked after him. Here it is followed only to the edge of the place north of the altar; what was done there is not shown. How the lamb looks, who stands where and the minutes are our own.",
  },
  {
    id: "tamid-row", during: "tamid-ramp", at: [-30, -87.5], radius: 11, facts: ["tamid-4-3-row"],
    he: "תשעה כהנים בשורה. לפי משנה תמיד ד, ג, כל אחד החזיק את מה שזכה בו: הראש ורגל, והפדר נתון על הראש; הידיים; העוקץ ורגל; החזה והגרה; שתי הדפנות; הקרביים בבזך; הסולת; החביתין; והיין. האיברים נראים כאן נקיים ועטופים בשומן, בלי דם ובלי פנים: זו בחירה שלנו, וכך גם צורת הכלים.",
    en: "Nine priests in a row. According to Mishnah Tamid 4:3, each held what he had won: the head and a leg, with the fat laid over the head; the forelegs; the rump and a leg; the breast and the neck; the two flanks; the inwards in a bowl; the flour; the griddle cakes; and the wine. The parts are shown here clean and under their fat, with no blood and no face: that choice is our own, and so is the shape of the vessels.",
  },
  {
    id: "tamid-ramp", during: ["tamid-ramp", "morning-service"], at: [-18.4, -38.5], radius: 14, facts: ["tamid-4-3-ramp", "tamid-5-1-bless"],
    he: "התמיד על הכבש. לפי משנה תמיד ד, ג, הניחו הכהנים את האיברים, הסולת, החביתין והיין מחצי הכבש ולמטה, בצד מערב, ומלחו אותם, וירדו ללשכת הגזית לקרות את שמע. לפי תמיד ה, א, שם אמר להם הממונה לברך ברכה אחת. הם מונחים כאן עד אחרי הקטורת. סידורם על הכבש ומי מולח — שלנו.",
    en: "The offering on the ramp. According to Mishnah Tamid 4:3, the priests laid the parts, the flour, the cakes and the wine from the middle of the ramp and below, on its west side, salted them, and went down to the Chamber of Hewn Stone to say the Shema. According to Tamid 5:1 the superintendent told them there to say one blessing. They lie here until after the incense. How they are set out and who salts them are our own.",
  },
  {
    id: "tamid-altar", during: "tamid-altar", at: [-23, -40], radius: 18, facts: ["tamid-5-2-up", "tamid-7-3-limbs", "tamid-7-3-trumpets", "tamid-7-3-wine", "tamid-7-3-song", "sukkah-4-9-bowls"],
    he: "התמיד עולה על המזבח. לפי משנה תמיד ה, ב, הפיסו מי מעלה את האיברים מן הכבש למזבח; ולפי תמיד ז, ג, כשהקריב הכהן הגדול הושיטו לו אותם זה אחר זה והוא זרקם אל האש. ביום אחר, כאן זורק מי שזכה בפיס, והתשעה מושיטים לו: זה שלנו. לפי תמיד ז, ג, שני כהנים תקעו בחצוצרות כסף ליד שולחן החלבים; אחד שחה לנסך את היין, הסגן הניף בסודרים, בן ארזא הקיש בצלצל והלוים שרו. ספלי הכסף שבקרן הדרומית מערבית, לפי משנה סוכה ד, ט.",
    en: "The offering goes up on the altar. According to Mishnah Tamid 5:2, a lot was cast for who takes the parts up from the ramp to the altar; and according to Tamid 7:3, when the High Priest offered they held them out to him one after another and he threw them on the fire. On other days here the winner of that lot throws them and the nine hand them to him: that is our own. According to Tamid 7:3 two priests sounded silver trumpets by the table of the fats; one bent to pour the wine, the deputy waved the cloths, Ben Arza struck the cymbal and the Levites sang. The silver bowls on the south-western horn follow Mishnah Sukkah 4:9.",
  },
  {
    id: "levites", at: [16.5, -58.5], radius: 9, facts: ["middot-2-5-steps", "middot-2-5-round", "tamid-7-3-trumpets", "tamid-7-3-song"],
    he: "כאן שרים הלוים. לפי משנה מידות ב, ה, חמש עשרה מעלות עולות מעזרת הנשים, לא טרוטות אלא מוקפות כחצי גורן עגולה, ועליהן אמרו הלוים שיר. לפי תמיד ז, ג, שני כהנים תקעו בחצוצרות כסף; הקיש בן ארזא בצלצל, ודברו הלוים בשיר, ועל כל פרק תקעו והשתחוו העם.",
    en: "Where the Levites sing. According to Mishnah Middot 2:5, fifteen steps rise from the women's court, not straight but rounded like half a circular threshing floor, and on them the Levites sang. According to Tamid 7:3, two priests sounded silver trumpets; Ben Arza struck the cymbal and the Levites sang, and at each section the trumpet sounded and the people bowed.",
  },
  {
    id: "priest-garments", during: ["morning-service", "afternoon-service", "day-duty"], at: [-2.5, -50], radius: 17.5, facts: ["yoma-7-5-garments"],
    he: "בגדי הכהנים. לפי משנה יומא ז, ה, ההדיוט משמש בארבעה כלים: כתונת, מכנסים, מצנפת ואבנט. הצבעים והגזרה כאן דמיון.",
    en: "The priests' clothes. According to Mishnah Yoma 7:5, an ordinary priest served in four garments: tunic, breeches, turban and sash. The colours and cut here are imagined.",
  },
  {
    id: "high-priest", during: ["high-priest"], at: [-13.75, -36], radius: 16, facts: ["tamid-7-3-high-priest-ramp", "yoma-7-5-high-priest-eight"],
    he: "הכהן הגדול. לפי משנה תמיד ז, ג, כשכהן גדול רצה להקטיר היה עולה בכבש והסגן בימינו, ובמחצית הכבש אחז הסגן בימינו והעלהו. לפי משנה יומא ז, ה, הוא שימש בשמונה כלים והכהן ההדיוט בארבעה. באילו ימים בא — דמיון: המשנה אומרת \"כשרצה\".",
    en: "The High Priest. According to Mishnah Tamid 7:3, when the High Priest wished to offer he went up the ramp with the deputy at his right hand, and at the middle of the ramp the deputy took his right hand and helped him up. According to Mishnah Yoma 7:5 he served in eight garments, the ordinary priest in four. On which days he comes here is imagined: the Mishnah says only \"when he wished\".",
  },
  {
    id: "watches", at: [-13.75, -47.5], radius: 40, facts: ["taanit-4-2-watches", "taanit-4-2-maamad", "sukkah-5-7-equal-watches"],
    he: "המשמרות. לפי משנה תענית ד, ב, התקינו הנביאים הראשונים עשרים וארבע משמרות, ועל כל משמר ומשמר היה מעמד בירושלים של כהנים, של לוים ושל ישראלים. לפי משנה סוכה ה, ז, בשלושה פרקים בשנה היו כל המשמרות שוות. איזה משמר ואיזו משפחה משמשים ביום שבו באת — זה סדר שלנו; המקורות אינם אומרים איזה משמר שימש באיזה שבוע.",
    en: "The watches. According to Mishnah Taanit 4:2, the first prophets set twenty-four watches, and for each watch there was a ma'amad in Jerusalem of priests, of Levites and of Israelites. According to Mishnah Sukkah 5:7, in three seasons of the year all the watches were equal. Which watch and which family serve on the day you visit is our own arrangement: the sources do not say which watch served in which week.",
  },
  {
    id: "officers", at: [11.25, -58.5], radius: 12, facts: ["shekalim-5-1-officers"],
    he: "הממונים. לפי משנה שקלים ה, א, אלו הממונים שהיו במקדש: גביני כרוז, בן גבר על נעילת שערים, הוגרס בן לוי על השיר, ועוד. אלה משרות קבועות, ולכן אותם האנשים בכל יום. הרשימה היא של תקופה אחת: המפרשים מניחים את האנשים בזמנים שונים.",
    en: "The officers. According to Mishnah Shekalim 5:1, these were the officers in the Temple: Gevini the herald, Ben Geber over the closing of the gates, Hugras ben Levi over the song, and others. These are standing posts, so the same people hold them every day. The list is of one period: commentators place the men at different times.",
  },
  {
    id: "nicanor", at: [11.25, -58.5], radius: 8, facts: ["middot-1-4-gates", "middot-2-3-gates", "middot-1-4-nicanor-chambers", "josephus-bj-5-201-gate", "middot-2-6-wickets"],
    he: `שער נקנור. לפי משנה מידות א, ד, לעזרה היו שבעה שערים: שלושה בצפון, שלושה בדרום ואחד במזרח, הוא שער נקנור, ולשתי צדדיו לשכת פנחס המלביש ולשכת עושי חביתין. לפי מידות ב, ג, כל השערים נשתנו לזהב חוץ משער נקנור, מפני שנעשה בהן נס. ${alternative("middot-2-3-gates", "he")} המקורות אינם מכריעים ביניהם. יוספוס נותן לבניין השער חמישים אמה ולדלתות ארבעים; כאן החמישים הן גובה בית השער, מן רצפת עזרת הנשים, והפתח נשאר עשר על עשרים, כמשנה. דלתות הארבעים אינן בנויות. לפי מידות ב, ו, שני פשפשים היו לו, אחד מימינו ואחד משמאלו; גודלם אינו נמסר, ושתים על חמש אמות — שלנו. המשנה אינה אומרת ממה היה השקוף. הלוחות, המסמרים והליטוש — שלנו, ואין על הדלתות כתובת. פנים הלשכות אינו מתואר, והן ריקות.`,
    en: `The Nicanor gate. According to Mishnah Middot 1:4, the court had seven gates: three on the north, three on the south, and one on the east, the Nicanor gate, with the chamber of Pinchas the dresser on one side and the griddle-cake makers' on the other. According to Middot 2:3 every gate was changed to gold except this one, because a miracle was done with it. ${alternative("middot-2-3-gates")} The sources do not decide between them. Josephus gives the gate building fifty cubits and the doors forty; here the fifty cubits are the height of the gatehouse, from the women's court floor, and the opening stays ten by twenty, as the Mishnah has it. The forty-cubit doors are not built. According to Middot 2:6 it had two wickets, one on the right and one on the left; their size is not given, and two by five cubits is ours. The text does not say what its lintel was made of. The panels, the studs and the polish are our own, and the doors carry no inscription. The chambers' insides are not described, and they are empty.`,
  },
  {
    id: "gate-axis", imagined: true, at: [13.5, -58.5], radius: 3.2,
    he: "על ציר השער. בקיץ, כשהשמש העולה עומדת ממש במזרח, אורה נכנס לאורך ציר השערים ומאיר את חזית ההיכל. בחורף השמש עולה מדרום למזרח, והציר נשאר בצל. שהציר חופף למזרח בדיוק — זו בחירתנו.",
    en: "On the gate axis. In summer, when the rising sun stands directly in the east, its light comes in along the line of the gates and lights the front of the Sanctuary. In winter the sun rises south of east and the axis stays in shadow. That the axis lies exactly east–west is our choice.",
  },
  {

    id: "hearth", at: [-57.9, -94.1], radius: 9, facts: ["middot-1-5-north-gates", "middot-1-8-hearth", "middot-1-8-ledges", "middot-1-6-rooms", "middot-1-7-gates", "middot-1-9-keys", "middot-1-9-way-down", "tamid-1-1-fire"],
    he: `בית המוקד. לפי משנה מידות א, ה, הוא השלישי בשערי הצפון, אחרי שער הנצוץ ושער הקרבן. לפי מידות א, ח, כיפה היה ובית גדול, מוקף רובדין של אבן; זקני בית אב ישנו בו ומפתחות העזרה בידם, ופרחי הכהונה על הארץ. בערב הרים הכהן את טבלת השיש בטבעת, נטל את המפתחות ונעל. לפי מידות א, ו, ארבע לשכות נפתחו אליו כקיטונות לטרקלין, שתיים בקודש ושתיים בחול, וראשי פספסין הבדילו ביניהן. לפי מידות א, ז, שני שערים היו לו, אחד לחיל ואחד לעזרה. ${alternative("middot-1-7-gates", "he")} הפשפש אינו בנוי, והשער שלחיל סגור. לפי מידות א, ט, מקום היה שם, אמה על אמה, וטבלה של שיש וטבעת קבועה בה, ותחתיה השלשלת שהמפתחות תלויים בה; ומן הלשכה הצפונית־מערבית ירדו במסיבה, והנרות דולקים מכאן ומכאן, אל בית הטבילה. ${alternative("middot-1-9-way-down", "he")} המקורות חלוקים; כאן בנוי רק ראש הירידה. לפי משנה תמיד א, א, המדורה הייתה אצל בית הטבילה; האש שתחת הכיפה היא הנחה שלנו, על שם הבית. מקומו לאורך הכותל, בתא שממזרח לשער הקרבן, וכל מידה חוץ מן האמה של הטבלה — שלנו. הבית בנוי כולו בתוך כותל העזרה.`,
    en: `The Chamber of the Hearth. According to Mishnah Middot 1:5 it was the third of the north gates, after the Gate of the Spark and the Sacrifice Gate. According to Middot 1:8 it was a dome, a large house ringed with ledges of stone; the elders of the priestly family slept here with the keys of the court, and the young priests on the ground. At evening a priest lifted the marble slab by its ring, took the keys and locked up. According to Middot 1:6 four chambers opened onto it like alcoves onto a hall, two in the holy and two in the profane, and the ends of flagstones marked the line between them. According to Middot 1:7 it had two gates, one to the hel and one to the court. ${alternative("middot-1-7-gates")} The wicket is not built; the gate to the hel stands open, through the court's wall onto the terrace of the north gates. According to Middot 1:9 there was a place here a cubit by a cubit, with a marble slab and a ring fixed in it, and under it the chain the keys hung on; and from the north-western chamber a winding way went down, lamps burning on either side, to the immersion room. ${alternative("middot-1-9-way-down")} The sources differ; only the head of the way down is built here. According to Mishnah Tamid 1:1 the fire was by the immersion room; the fire under the dome is our own placement, from the house's name. Where the house stands along the wall, in the bay east of the Sacrifice Gate, and every size but the slab's cubit, are our own. It is built whole inside the court's wall.`,
  },
  {

    id: "hearth-night", during: ["priests-sleep", "waking"], at: [-57.9, -94.1], radius: 9,
    facts: ["middot-1-8-ledges", "bavli-tamid-26b-bench-steps", "bavli-tamid-26b-no-beds", "tamid-1-1-sleep", "bavli-tamid-27a-beside-head", "middot-1-9-slab-sleeper", "middot-1-9-keys", "bavli-tamid-26b-one-guard", "tamid-1-1-upper-rooms", "bavli-tamid-27a-young", "tamid-1-2-rise", "tamid-1-1-sat", "tamid-1-2-lottery"],
    he: "הלילה בבית המוקד. לפי משנה מידות א, ח, זקני בית אב ישנים שם, ופרחי הכהונה איש כסתו בארץ; לפי בבלי תמיד כו ע״ב, הרובדין הם מדרגות לעלות בהן אל האצטבה, ומיטות לא הכניסו למקדש. לפי משנה תמיד א, א, לא ישנו בבגדי קודש: פשטו אותם, קיפלו והניחו כנגד ראשיהם (כך מפרש בבלי תמיד כז ע״א), והתכסו בבגדיהם שלהם. לפי מידות א, ט, הכהן שנעל החזיר את המפתחות ואת הטבלה, נתן כסותו עליה וישן, ובן לוי ישן מבחוץ. כהן אחד ער ושומר את שני שערי הבית (בבלי תמיד כו ע״ב); בעליות בית הניצוץ ובית אבטינס, שאינן בנויות, שומרים הרובים (תמיד א, א). לפני שבא הממונה משכים מי שרוצה לתרום את המזבח, יורד וטובל, ובא ויושב אצל אחיו; הממונה דופק והם פותחים לו (תמיד א, א–ב). מי ישן היכן, הדקות וצבעי השמיכות — שלנו, וההמתנה ליד האש מוצגת בעמידה.",
    en: "The night in the Chamber of the Hearth. According to Mishnah Middot 1:8 the elders of the priestly family slept here, and the young priests each on his mat on the ground; the Bavli (Tamid 26b) explains the stone ledges as steps up to the bench, and says no beds were brought into the Temple. According to Mishnah Tamid 1:1 they did not sleep in the holy garments: they took them off, folded them, laid them by their heads (so the Bavli, Tamid 27a) and covered themselves with their own clothes. According to Middot 1:9 the priest who locked up put back the keys and the slab, spread his garment on it and slept, and a Levite slept outside. One priest stays awake and keeps both gates of the house (Bavli Tamid 26b); in the upper rooms of the Spark and of Avtinas, which are not built, the young ones keep watch (Tamid 1:1). Before the officer comes, whoever wishes to clear the altar rises early, goes down and immerses, and comes back to sit by his brothers; the officer knocks and they open to him (Tamid 1:1–2). Who sleeps where, the minutes and the blankets' colours are ours, and the waiting by the fire is shown standing.",
  },
  {
    id: "night-watch", during: "night-watch", at: [0, 0], radius: 250, facts: ["middot-1-1-watch", "middot-1-1-posts", "middot-1-2-rounds", "bavli-tamid-27a-outside", "bavli-tamid-27a-two-gates"],
    he: "משמרת הלילה. לפי משנה מידות א, א–ב, כהנים שמרו בשלושה מקומות ולוים בעשרים ואחד: חמישה בשערי הר הבית וארבעה בפינותיו מבפנים, חמישה בשערי העזרה וארבעה בפינותיה מבחוץ, אחד בלשכת הקרבן, אחד בלשכת הפרוכת ואחד מאחורי בית הכפורת; ואיש הר הבית סובב בין המשמרות ואבוקות דולקות לפניו. לפי בבלי תמיד כז ע״א, את העזרה שומרים מבחוץ, כי אין ישיבה בעזרה, ושניים משערי העזרה אינם צריכים שמירה. אילו שניים — בחירתנו: שער בית המוקד, שהכהנים שומרים מבפנים, ושער הבכורות.",
    en: "The night watch. According to Mishnah Middot 1:1–2, priests kept watch in three places and Levites in twenty-one: five at the gates of the Mount and four at its corners from inside, five at the gates of the court and four at its corners from outside, one at the chamber of the offering, one at the chamber of the curtain and one behind the Kapporet; and the officer of the Temple Mount went round them with torches burning before him. According to the Bavli (Tamid 27a), the court is watched from outside, since none may sit in it, and two of its gates need no watch. Which two is our choice: the gate of the Chamber of the Hearth, which the priests keep from within, and the Firstborn Gate.",
  },
  {
    id: "search", during: ["before-dawn", "before-dawn-festival"], at: [-37.5, -95], radius: 37.5, facts: ["tamid-1-3-search"],
    he: "לפני השחר. לפי משנה תמיד א, ג, שתי כיתות עם אבוקות בודקות את העזרה לאורך האכסדראות, וכשהן נפגשות אומרות: שלום, הכול שלום.",
    en: "Before dawn. According to Mishnah Tamid 1:3, two groups with torches search the court along the colonnades, and when they meet they say: peace, all is peace.",
  },
  {
    id: "barkai", during: "barkai", at: [6.25, -58.5], radius: 50, facts: ["tamid-3-2-go", "tamid-3-2-barkai", "tamid-3-2-hebron"],
    he: "האם הגיע הזמן? לפי משנה תמיד ג, ב, הממונה שלח לראות, והרואה קרא ״ברקאי!״. מתיא בן שמואל מוסיף: ״האיר פני כל המזרח עד שבחברון?״ — ״הין!״",
    en: "Is it time? According to Mishnah Tamid 3:2, the superintendent sent someone to look, and the watcher called “Barkai!” (it shines). Matya ben Shmuel adds: “Is the whole east lit, as far as Hebron?” — “Yes!”",
  },
  {
    id: "shabbat-watch", during: "shabbat-watch", at: [-30, -23.125], radius: 25, facts: ["tamid-5-1-watch"],
    he: "שבת: משמר הכהנים מתחלף. לפי משנה תמיד ה, א, בשבת הוסיפו ברכה למשמר היוצא. שעת ההגעה כאן משוערת.",
    en: "Shabbat: the priestly watch changes. According to Mishnah Tamid 5:1, on Shabbat a blessing was added for the departing watch. The time they arrive here is a guess.",
  },
  {
    id: "heichal", at: [-60, -58.5], radius: 13.75, facts: ["middot-4-7-length", "middot-4-1-gold"],
    he: "ההיכל. לפי משנה מידות ד, ז, תוכו ארבעים אמה, אחריו אמה טרקסין ואחריה עשרים אמה בית קודש הקודשים. לפי מידות ד, א, פתחו גבוה עשרים אמה ורחב עשר, וכל הבית טוח בזהב.",
    en: "The Sanctuary. According to Mishnah Middot 4:7, it is forty cubits long inside, then a cubit (the amah traksin), then the Holy of Holies, twenty cubits. According to Middot 4:1, its doorway is twenty cubits high and ten wide, and the whole house is overlaid with gold.",
  },
  {
    id: "curtain", at: [-71.875, -58.5], radius: 4.375, facts: ["yoma-5-1-curtains"],
    he: `הפרוכת. לפי משנה יומא ה, א, שתי פרוכות הבדילו בין הקודש לבין קודש הקודשים, וביניהן אמה. ${alternative("yoma-5-1-curtains", "he")} הדעות חלוקות; כאן הלכנו לפי הדעה הראשונה. מעבר לפרוכת איננו נכנסים ואיננו מראים דבר.`,
    en: `The curtain. According to Mishnah Yoma 5:1, two curtains divided the Holy from the Holy of Holies, a cubit apart. ${alternative("yoma-5-1-curtains")} The readings differ; here we follow the first view. Beyond the curtain we neither go nor show anything.`,
  },
  {
    id: "menorah", at: [-64.375, -54.875], radius: 3.25, facts: ["tamid-3-9-menorah", "tamid-6-1-western-lamp"],
    he: "המנורה. לפי משנה תמיד ג, ט, בבוקר מצא הכהן שתי נרות מזרחיים דולקים; לפני המנורה הייתה אבן ובה שלוש מעלות, ועליה עמד להיטיב את הנרות. לפי תמיד ו, א, השאיר את הנר המערבי דולק, וממנו הדליק את המנורה בין הערביים.",
    en: "The menorah. According to Mishnah Tamid 3:9, in the morning the priest found the two eastern lamps burning; before the menorah was a stone with three steps, and he stood on it to tend the lamps. According to Tamid 6:1, he left the western lamp burning, and from it the menorah was lit toward evening.",
  },
  {
    id: "golden-altar", at: [-63.25, -58.5], radius: 2.25, facts: ["tamid-3-9-inner-altar", "tamid-3-6-teni", "tamid-6-3-incense"],
    he: "המזבח הפנימי. לפי משנה תמיד ג, ט, מי שזכה בדישונו נכנס, נטל את הטני וחפן לתוכו את האפר; לפי תמיד ג, ו, הטני דומה לתרקב גדול של זהב. לפי תמיד ו, ג, המקטיר לא הקטיר עד שאמר לו הממונה ״הקטר״, והעם פרשו.",
    en: "The inner altar. According to Mishnah Tamid 3:9, the priest who won its clearing went in, took the basket and scooped the ashes into it; according to Tamid 3:6, the basket was like a large golden bowl. According to Tamid 6:3, the one burning the incense waited until the superintendent told him “burn!”, and the people drew back.",
  },
  {
    id: "table", at: [-65.25, -62], radius: 3, facts: ["menachot-11-7-tables", "menachot-11-5-table", "menachot-11-6-props"],
    he: "השולחן. לפי משנה מנחות יא, ז, בהיכל עמד שולחן של זהב שעליו לחם הפנים תמיד, ובאולם, על פתח הבית, שני שולחנות: אחד של שיש ואחד של זהב. לפי יא, ה–ו, לדעת רבי מאיר ארכו שנים עשר טפחים ורחבו ששה, וארבעה סניפין של זהב, מפוצלים בראשם, ועשרים ושמונה קנים החזיקו את הלחם. צורת הרגליים והעיטורים שלנו.",
    en: "The table. According to Mishnah Menachot 11:7, inside stood a table of gold with the bread on it always, and in the porch, by the doorway of the house, two tables: one of marble and one of gold. According to 11:5–6, in Rabbi Meir's view it was twelve handbreadths long and six wide, and four golden props, forked at their heads, and twenty-eight half-reeds held the bread. The legs and the ornament are ours.",
  },
  {
    id: "porch-tables", at: [-43.375, -54.25], radius: 2.75, facts: ["menachot-11-7-tables"],
    he: "שני שולחנות באולם. לפי משנה מנחות יא, ז, על שולחן השיש הניחו את לחם הפנים כשהכניסוהו, ועל שולחן הזהב כשהוציאוהו, ״שמעלין בקדש ולא מורידין״.",
    en: "Two tables in the porch. According to Mishnah Menachot 11:7, the bread was set on the marble table as it was brought in and on the golden one as it came out, for in holy things one goes up, never down.",
  },
  {
    id: "shabbat-bread", during: "shabbat-bread", at: [-57.5, -58.5], radius: 20, facts: ["menachot-11-7-shabbat"],
    he: "שבת: מחליפים את לחם הפנים. לפי משנה מנחות יא, ז, ארבעה כהנים נכנסים, שניים ובידם שני הסדרים ושניים ובידם שני הבזיכים, וארבעה מקדימים לפניהם ליטול את הישנים. השעה כאן משוערת.",
    en: "Shabbat: the bread of the table is changed. According to Mishnah Menachot 11:7, four priests go in, two carrying the two rows and two the two cups of frankincense, and four go ahead of them to take the old away. The hour here is a guess.",
  },

  ...["before-dawn-festival", "festival-crowd"].map((during) => ({
    id: during, during, at: [-13.75, -58.5], radius: 62.5, facts: ["yoma-1-8-hours"],
    he: "לילה של רגל. לפי משנה יומא א, ח, בכל יום תרמו את המזבח בקריאת הגבר, וברגלים כבר מן האשמורה הראשונה; ועוד לפני שקרא הגבר הייתה העזרה מלאה מישראל.",
    en: "A festival night. According to Mishnah Yoma 1:8, the altar was cleared each day at cockcrow, but on the pilgrim festivals from the first watch of the night; and before the cock crowed the court was already full of Israel.",
  })),
  {
    id: "sukkot-willows", during: "sukkot-day", at: [-13.75, -58.5], radius: 22.5, facts: ["sukkah-4-5-willows"],
    he: "סוכות: ערבות סביב המזבח. לפי משנה סוכה ד, ה, הביאו ערבות ממוצא שמתחת לירושלים, זקפו אותן בצדי המזבח וראשיהן כפופים על גבי המזבח.",
    en: "Sukkot: willows round the altar. According to Mishnah Sukkah 4:5, willow branches were brought from Motza below Jerusalem and stood up at the altar's sides, their tops bent over it.",
  },
  ...["sukkot-circuit", "sukkot-seven-circuits"].map((during) => ({
    id: during, during, at: [-13.75, -47.5], radius: 37.5, facts: ["sukkah-4-5-circuit", "sukkah-4-5-farewell"],
    he: "סוכות: מקיפים את המזבח. לפי משנה סוכה ד, ה, בכל יום הקיפו את המזבח פעם אחת, וביום השביעי שבע פעמים, ובצאתם אמרו: ״יופי לך מזבח״. מי שהקיפו כאן הם כהנים, לפי בחירתנו.",
    en: "Sukkot: going round the altar. According to Mishnah Sukkah 4:5, each day they went round the altar once, and on the seventh day seven times, and as they left they said: “Beauty is yours, O altar.” That priests walk it here is our choice.",
  })),
  {
    id: "court-gates", at: [-50, -24], radius: 16, facts: ["middot-1-4-gates", "middot-2-6-gate-names", "middot-1-5-nitzotz", "josephus-bj-5-201-towers"],
    he: `שערי העזרה. לפי משנה מידות א, ד, שבעה שערים היו בעזרה. ${alternative("middot-2-6-gate-names", "he")} המקורות חלוקים, ונאמר כאן במפורש. יוספוס אומר שלכל שער מצופה היו חדרים משני צדי המעבר, בנויים כמגדלים וגבוהים מארבעים אמה; כאן לכל שער מגדל אחד, ארבעים אמה מעל רצפת העזרה, סביב הפתח של עשר על עשרים שבמשנה. רוחבו, חלונותיו וראשו — שלנו. לפי מידות א, ה, שער הנצוץ היה כמין אכסדרה ועלייה על גביו; הפתח והמגדל שמעליו בנויים, והאכסדרה אינה.`,
    en: `The gates of the court. According to Mishnah Middot 1:4 there were seven gates in the court. ${alternative("middot-2-6-gate-names")} The sources disagree, and this says so. Josephus says each plated gate had rooms on both sides of its passage, built like towers and more than forty cubits high; here each gate has one tower, forty cubits above the court's floor, around the Mishnah's opening of ten by twenty. Its width, its windows and its top are ours. According to Middot 1:5 the Gate of the Spark was like a colonnade with an upper room over it; the opening and the tower over it are built, and the colonnade is not.`,
  },
  {
    id: "water-libation", during: "water-libation", at: [-13.75, -32.5], radius: 37.5, facts: ["sukkah-4-9-libation"],
    he: "ניסוך המים. לפי משנה סוכה ד, ט, מילאו צלוחית של זהב מן השילוח, ובשער המים תקעו, הריעו ותקעו; הכהן עלה בכבש, והעם אמרו לו: ״הגבה ידך״.",
    en: "The water libation. According to Mishnah Sukkah 4:9, a golden flask was filled from the Shiloah, and at the Water Gate they sounded a long blast, a trill and a long blast; the priest went up the ramp, and the people told him: “Raise your hand.”",
  },
  {
    id: "water-drawing", during: "water-drawing", at: [50, -58.5], radius: 50, facts: ["sukkah-5-1-joy", "sukkah-5-2-lamps", "sukkah-5-3-light", "sukkah-5-4-dance"],
    he: "שמחת בית השואבה. לפי משנה סוכה ה, ב–ד, בעזרת הנשים עמדו מנורות של זהב, ובראשן ספלים של זהב; חסידים ואנשי מעשה רקדו באבוקות, והלוויים ניגנו על חמש עשרה המעלות. ״ולא היה חצר בירושלים שאינה מאירה מאור בית השואבה״. ולפי ה, א: ״כל מי שלא ראה שמחת בית השואבה, לא ראה שמחה מימיו״.",
    en: "The joy of the water-drawing. According to Mishnah Sukkah 5:2–4, golden lamp stands stood in the women's court with golden bowls on top; the pious danced with torches, and the Levites played on the fifteen steps. No courtyard in Jerusalem was unlit by its light. And according to 5:1, whoever has not seen it has never seen joy.",
  },
  {
    id: "water-drawing-dawn", during: "water-drawing-dawn", at: [50, -58.5], radius: 50, facts: ["sukkah-5-4-faces"],
    he: "קרא הגבר. לפי משנה סוכה ה, ד, שני כהנים עמדו בשער העליון ותקעו, ירדו ותקעו עד השער היוצא למזרח, ושם הפכו פניהם למערב.",
    en: "Cockcrow. According to Mishnah Sukkah 5:4, two priests stood at the upper gate and sounded the trumpets, and went down sounding them to the gate that leads east, where they turned their faces to the west.",
  },
  {
    id: "rosh-hashanah", during: "rosh-hashanah-shofar", at: [-6.875, -58.5], radius: 31.25, facts: ["rosh-hashanah-3-3-shofar", "rosh-hashanah-4-1-shabbat"],
    he: "ראש השנה. לפי משנה ראש השנה ג, ג, השופר של יעל, פשוט, ופיו מצופה זהב, ושתי חצוצרות מן הצדדים; השופר מאריך והחצוצרות מקצרות. לפי ד, א, גם כשחל בשבת תקעו במקדש. השעה כאן משוערת.",
    en: "Rosh Hashanah. According to Mishnah Rosh Hashanah 3:3, the shofar was an ibex horn, straight, its mouth covered with gold, with two trumpets at its sides; the shofar sounds long and the trumpets short. According to 4:1, even on Shabbat it was sounded in the Temple. The hour here is a guess.",
  },
  {
    id: "first-fruits", during: "first-fruits", at: [0, 25], radius: 75, facts: ["bikkurim-3-3-ox", "bikkurim-3-4-basket", "bikkurim-1-3-atzeret"],
    he: "הבאת הביכורים. לפי משנה ביכורים ג, ג–ד, השור הלך לפניהם, קרניו מצופות זהב ועטרת של זית בראשו, והחליל מכה לפניהם עד הר הבית; שם נטל כל אחד את הסל על כתפו ונכנס עד העזרה, והלוויים דיברו בשיר. לפי א, ג, אין מביאים ביכורים קודם לעצרת; שהתהלוכה כאן ביום החג עצמו, זו בחירתנו.",
    en: "Bringing the first fruits. According to Mishnah Bikkurim 3:3–4, the ox walked before them, its horns covered with gold and a crown of olive on its head, and the flute played before them to the Temple Mount; there each took the basket on his shoulder and went in as far as the court, and the Levites sang. According to 1:3, first fruits are not brought before Shavuot; that the procession comes on the festival itself is our choice.",
  },
  {
    id: "yom-kippur", during: "yom-kippur-day", at: [0, 0], radius: 250, facts: ["yoma-3-4-high-priest", "yoma-7-4-feast"],
    he: "יום הכיפורים. לפי משנה יומא ג, ד, את התמיד הקריב הכהן הגדול בעצמו, והוא נכנס להקטיר את הקטורת ולהיטיב את הנרות; את עבודתו איננו מראים, ולכן המקום שקט היום. לפי יומא ז, ד, לעת ערב נכנס שוב, וכשיצא בשלום מן הקודש עשה יום טוב לאוהביו.",
    en: "Yom Kippur. According to Mishnah Yoma 3:4, the High Priest himself offered the daily offering and went in to burn the incense and tend the lamps; we do not show his service, so the place is quiet today. According to Yoma 7:4, toward evening he went in again, and when he came out safely from the Holy he made a feast for his friends.",
  },
  {
    id: "chanukah", during: "chanukah-day", at: [-57.9, -94.1], radius: 32.5, facts: ["middot-1-6-stones"],
    he: "חנוכה. לפי משנה מידות א, ו, באחת מלשכות בית המוקד, המזרחית הצפונית, גנזו בני חשמונאי את אבני המזבח ששיקצום מלכי יוון. הנרות הדולקים הלילה על החומות הם דמיון שלנו.",
    en: "Chanukah. According to Mishnah Middot 1:6, in one chamber of the Chamber of the Hearth, the north-eastern one, the Hasmoneans stored away the stones of the altar that the Greek kings had defiled. The lamps burning on the walls tonight are our imagination.",
  },
  {
    id: "purim", imagined: true, during: "purim-day", at: [0, 0], radius: 250,
    he: "פורים. מה היה במקדש בפורים לא מסופר במקורות שלפנינו; הקהל הגדול כאן הוא דמיון שלנו.",
    en: "Purim. What the Temple was like on Purim is not told in the sources we use; the larger crowd here is our imagination.",
  },
  {
    id: "rosh-chodesh", imagined: true, during: "rosh-chodesh-day", at: [0, 0], radius: 250,
    he: "ראש חודש. הירח חדש בשמיים. מה שנעשה כאן היום מעבר לכך לא מוצג; הקהל הגדול הוא דמיון שלנו.",
    en: "The new month. The moon is new in the sky. What else was done here today is not shown; the larger crowd is our imagination.",
  },
  {
    id: "womens-court", at: [50, -58.5], radius: 37.5, facts: ["middot-2-5-womens-court", "middot-2-5-chambers", "middot-2-5-balcony"],
    he: `עזרת הנשים. לפי משנה מידות ב, ה, מאה שלושים וחמש אמה על מאה שלושים וחמש, ובארבע מקצעותיה ארבע לשכות של ארבעים על ארבעים, ולא היו מקורות. ${alternative("middot-2-5-chambers", "he")} הלשכות פתוחות לשמים. והקיפוה כצוצרה, שהנשים רואות מלמעלן והאנשים מלמטן. גובה הצוצרה ועומקה אינם נמסרים; שבע אמות גובה ושלש עומק — שלנו. היא נשענת על זיזים שבכתלים, ומדרגות אליה לא נבנו. בלשכת העצים ערימות עצים ושורה ממוינת, ובלשכה הדרומית־מערבית כדי יין ושמן לפי אבא שאול. הערימות, הכדים, גובה הכתלים והפתחים — שלנו.`,
    en: `The women's court. According to Mishnah Middot 2:5 it is a hundred and thirty-five cubits square, and at its four corners stood four chambers of forty by forty cubits, unroofed. ${alternative("middot-2-5-chambers")} The sources differ about the south-western chamber. The chambers are open to the sky. It was surrounded with a gallery, so the women saw from above and the men from below. The gallery's height and depth are not given; seven cubits up and three deep are ours. It stands on corbels against the walls, and no stair to it is built. Stacks of wood and a sorted row stand in the wood chamber, and jars of wine and oil in the south-western one, following Abba Shaul. The stacks, the jars, the walls' height and the doorways are our own.`,
  },
  {
    id: "chamber-womens-nw", at: [23.5, -86], radius: 14, facts: ["middot-2-5-lepers"],
    he: "לשכת המצורעים. לפי משנה מידות ב, ה, בפינה הצפונית־מערבית של עזרת הנשים עמדה לשכת מצורעים, ארבעים אמה על ארבעים, ולא מקורה. בריכת הטבילה שבתוכה אינה במשנה; היא דמיון. הגובה והפתח — שלנו.",
    en: "The chamber of the lepers. According to Mishnah Middot 2:5, the north-western corner of the women's court held the chamber of the lepers, forty cubits by forty, unroofed. The immersion pool inside it is not in the mishnah; it is imagined. Its height and doorway are our own.",
  },
  {
    id: "chamber-womens-ne", at: [77, -86], radius: 14, facts: ["middot-2-5-wood"],
    he: "לשכת העצים. לפי משנה מידות ב, ה, בפינה הצפונית־מזרחית היתה לשכת העצים, ששם הכהנים בעלי מומין מתליעין את העצים, וכל עץ שנמצא בו תולעת פסול מעל גבי המזבח. הערימה שבתוכה, הגובה והפתח — שלנו. אין כאן תולעת ואין כאן אדם.",
    en: "The chamber of the wood. According to Mishnah Middot 2:5, the north-eastern corner held the chamber of the wood, where priests with blemishes picked the wood over, and any piece with a worm in it was unfit for the altar. The stack inside, the height and the doorway are our own. No worm is shown, and no one is at the work.",
  },
  {
    id: "chamber-womens-se", at: [77, -31], radius: 14, facts: ["middot-2-5-nazirites"],
    he: "לשכת הנזירים. לפי משנה מידות ב, ה, בפינה הדרומית־מזרחית בישלו הנזירים את שלמיהם, וגילחו את שערם והשליכוהו תחת הדוד. כאן כירה וסיר. השלמים, השיער והגילוח אינם מוצגים. צורת הכירה — שלנו. הגובה והפתח — שלנו.",
    en: "The chamber of the nazirites. According to Mishnah Middot 2:5, in the south-eastern corner the nazirites cooked their peace-offerings, shaved their hair and threw it under the pot. A hearth and a pot stand here. The offering, the hair and the shaving are not shown. The hearth's shape is ours, and so are the height and the doorway.",
  },
  {
    id: "chamber-womens-sw", at: [23.5, -31], radius: 14, facts: ["middot-2-5-chambers"],
    he: `לשכת בית שמניה. לפי משנה מידות ב, ה, בפינה הדרומית־מערבית עמדה לשכה שרבי אליעזר בן יעקב שכח למה שימשה. ${alternative("middot-2-5-chambers", "he")} הכדים שבתוכה הולכים אחרי אבא שאול; הדעה האחרת שמורה. צורת הכדים — שלנו.`,
    en: `The chamber of the house of oil. According to Mishnah Middot 2:5, the south-western corner held a chamber whose use Rabbi Eliezer ben Yaakov had forgotten. ${alternative("middot-2-5-chambers")} The sources differ; the jars inside follow Abba Shaul, and the other reading is kept. The shape of the jars is our own.`,
  },
  {
    id: "chamber-north-salt", at: [-46.8, -90.5], radius: 8, facts: ["middot-5-3-salt"],
    he: "לשכת המלח. לפי משנה מידות ה, ג, שלוש לשכות היו בעזרה בצפון, ובאחת מהן, לשכת המלח, נתנו מלח לקרבן. סדר הלשכות לאורך הכותל, והארגזים והסלים שבפנים — שלנו.",
    en: "The chamber of the salt. According to Mishnah Middot 5:3, three chambers stood on the court's north side, and in one of them, the chamber of the salt, salt was put out for the offering. The order along the wall, and the bins and baskets inside, are our own.",
  },
  {
    id: "chamber-north-parva", at: [-39.6, -90.5], radius: 8, facts: ["middot-5-3-parva"],
    he: "לשכת הפרוה. לפי משנה מידות ה, ג, שם מלחו את עורות הקדשים, ועל גגה היה בית הטבילה של כהן גדול ביום הכיפורים. המקום בצפון — מן המקור; מקומה בין השתיים, והעורות והמלח שבפנים — שלנו.",
    en: "The chamber of the hides. According to Mishnah Middot 5:3, the hides of the holy offerings were salted here, and on its roof was the High Priest's immersion room for Yom Kippur. That it stood on the north is the source's; its place among the three, and the hides and salt inside, are our own.",
  },
  {
    id: "chamber-north-madichin", at: [-29, -90.5], radius: 8, facts: ["middot-5-3-madichin"],
    he: "לשכת המדיחין. לפי משנה מידות ה, ג, שם הדיחו את קרבי הקדשים, ומשם עלתה מסבה אל גג בית הפרוה. לכן היא עומדת בצמוד אליה, ולצד מקום השחיטה, שם הדיחו על שולחנות השיש (תמיד ד, ב) — הנחה שלנו, וכן השולחנות, השוקת וצורת המסבה שבפנים.",
    en: "The chamber of the rinsers. According to Mishnah Middot 5:3, the innards of the holy offerings were rinsed here, and from it a ramp climbed to the roof of the chamber of the hides. So it stands beside that one, and toward the place where the innards were rinsed on marble tables (Tamid 4:2): that placement is ours, and so are the tables, the trough and the winding stair's form inside.",
  },
  {
    id: "chamber-south-gazit", at: [0.6, -26], radius: 8, facts: ["middot-5-4-gazit","bavli-yoma-25a-gazit"],
    he: "לשכת הגזית. לפי משנה מידות ה, ד, שם ישבה סנהדרי גדולה של ישראל ודנה את הכהונה. לפי התלמוד (יומא כה ע״א), חציה בקודש וחציה בחול ושני פתחים לה; כאן היא בנויה כולה בתוך קו הכותל, וקצהו המזרחי של הצד הדרומי — הנחה שלנו, וכן שתי שורות המושבים בחצי עיגול שבפנים.",
    en: "The chamber of the hewn stone. According to Mishnah Middot 5:4, the Great Sanhedrin of Israel sat here and judged the priesthood. According to the Talmud (Yoma 25a), it was half in the holy and half in the profane, with two doors; here it is built wholly inside the wall line, at the eastern end of the south side, and that placement is our own, as are the two rows of seats in a half circle inside.",
  },
  {
    id: "chamber-south-golah", at: [-9.9, -26], radius: 8, facts: ["middot-5-4-golah"],
    he: "לשכת הגולה. לפי משנה מידות ה, ד, היה שם בור קבוע והגלגל נתון עליו, ומשם הספיקו מים לכל העזרה. התא לאורך הכותל, ושפת הבור, המתקן והשוקת — שלנו.",
    en: "The chamber of the cistern. According to Mishnah Middot 5:4, there was a fixed well here with a wheel set over it, and from it water was supplied to the whole court. Its bay along the wall, the well's curb, the frame and the trough are our own.",
  },
  {
    id: "chamber-south-wood", at: [-16.4, -26], radius: 8, facts: ["middot-5-4-wood"],
    he: `לשכת העץ. לפי משנה מידות ה, ד, בדרום עמדה לשכת העץ, וגג שלוש הלשכות שווה. ${alternative("middot-5-4-wood", "he")} המקורות חלוקים; בפנים ספסל, שולחן ותיבה לפי אבא שאול — שלנו, ו"אחורי שתיהן" נקרא כתא הסמוך מערבה.`,
    en: `The chamber of the wood. According to Mishnah Middot 5:4, the chamber of the wood stood on the south side, and the three chambers had one roof. ${alternative("middot-5-4-wood")} The sources differ; inside, a bench, a table and a chest follow Abba Shaul and are ours, and "behind the other two" is read as the next bay to the west.`,
  },
  {
    id: "soreg", at: [100, -58.5], radius: 15, facts: ["middot-2-3-soreg", "middot-2-3-breaches"],
    he: "הסורג והחיל. לפי משנה מידות ב, ג, סורג גבוה עשרה טפחים, ולפנים ממנו החיל, רחב עשר אמות. שלוש עשרה פרצות היו בו, שפרצום מלכי יון. הסורג הזה עומד על הקו; צורתו — עמודים, פסים וסורגים — היא הקריאה שלנו.",
    en: "The lattice and the terrace. According to Mishnah Middot 2:3, a lattice ten handbreadths high, and inside it the terrace, ten cubits wide. Thirteen breaches were made in it by the kings of Greece. This lattice stands on the line; its form — posts, rails and bars — is our reading.",
  },
  {
    id: "east-hill", at: [128, 55], radius: 36, facts: ["middot-2-4-anointing", "josephus-aj-15-410-valleys"],
    he: "ההר שממזרח. לפי משנה מידות ב, ד, הכתלים היו גבוהים חוץ מכותל המזרחי, כדי שהכהן השורף את הפרה יעמוד בראש הר המשחה ויראה בפתחו של היכל. ההר הזה הוא אותו הר. לפי יוספוס, בניסוח שלנו, הסטיו המלכותי נמשך מן העמק המזרחי אל המערבי. העמק שלפני ההר הוא אותו עמק מזרחי. עומקו, ועצי הזית שעליו, שלנו.",
    en: "The hill to the east. According to Mishnah Middot 2:4, the walls were high except the eastern wall, so the priest who burned the red heifer could stand on the Mount of Anointing and look into the Sanctuary door. This hill is that mount. According to Josephus, in our own words, the royal stoa runs from the eastern valley to the western one. The valley in front of the hill is that eastern valley. How deep it is, and the olive trees on the hill, are our own.",
  },
  {
    id: "west-city", at: [-128, 24], radius: 34, facts: ["josephus-aj-15-410-valleys", "josephus-bj-6-325-xystus-gates", "josephus-bj-2-344-xystus", "josephus-bj-5-238-antonia"],
    he: "העיר שממערב. לפי יוספוס, בניסוח שלנו, העיר יושבת מול המקדש כתיאטרון, ואחד השערים המערביים הוליך מעל העמק שביניהם אל ארמון המלך. כאן הוא הגשר שעל קשתותיו, והשערים שבצד הזה עמדו מעל הקסיסטוס, הרחבה שבמורד העיר העליונה. מעליה עמד בית החשמונאים, במעבר אל העיר העליונה, במקום שבו נגע הגשר. מידותיהם וצורתם — שלנו. המצודה בפינה הצפונית־מערבית היא האנטוניה, על סלעה, כפי שהוא מניח אותה. מה שאינו נמדד אצלו — שלנו.",
    en: "The city to the west. According to Josephus, in our own words, the city lies opposite the Temple like a theatre, and one western gate led across the valley between them toward the king's palace. That passage is the bridge of arches here, and the gates on this side stood above the Xystus, the open court down the slope of the upper city. Over it stood the house of the Hasmoneans, at the way up into the upper city, where the bridge reached it. Their size and form are our own. The fortress at the north-west corner is the Antonia, on its rock, where he places it. What he does not measure is our own.",
  },
  {
    id: "old-wall", at: [-150, 150], radius: 30, facts: ["josephus-bj-5-142-old-wall", "josephus-bj-5-156-towers", "josephus-bj-5-172-palace"],
    he: "החומה הישנה והמגדלים. לפי יוספוס, בניסוח שלנו, החומה הראשונה של העיר יצאה מן המגדל היפיקוס מזרחה אל הקסיסטוס ואל בית המועצה ועד הסטיו המערבי של המקדש, ולצד השני הקיפה את העיר העליונה ממערב ומדרום, עברה מעל מעיין השילוח ועלתה אל העופל עד הסטיו המזרחי של המקדש; שישים מגדלים היו עליה. במערב, על הגבעה, בנה הורדוס בתוכה שלושה מגדלים: היפיקוס, שמונים אמה; פצאל, תשעים בערך; ומרים, חמישים. החומה שם עצמה הייתה שלושים אמה. מדרום להם, בצד הפנימי, עמד ארמונו, מוקף חומה של שלושים אמה ובה מגדלים, ובתוכו סטווים, חצרות ירוקות, חורשות ותעלות מים. המגדלים בנויים לפי האמות שלו; המסלול נמדד מן המפה של היום, ועובי החומה, מקום היפיקוס ומרים, תכנית הארמון וצורת בית המועצה — שלנו.",
    en: "The old wall and the towers. According to Josephus, in our own words, the city's first wall set out from the tower Hippicus east to the Xystus and the council house and on to the Temple's west portico, and the other way ran round the upper city on the west and the south, passed above the spring of Siloam and climbed the Ophel to the Temple's east portico; sixty towers stood on it. In the west, on the hill, Herod built three towers into it: Hippicus, eighty cubits; Phasael, about ninety; and Mariamne, fifty. The wall there was itself thirty cubits. South of them, on the inner side, stood his palace, walled round to thirty cubits with towers, and inside it porticoes, green courts, groves and water channels. The towers are built to his cubits; the course is measured from today's map, and the wall's thickness, where Hippicus and Mariamne stand, the palace's plan and the council house's form are ours.",
  },
  {
    id: "antonia", at: [-150, -270], radius: 14, facts: ["josephus-bj-5-238-antonia"],
    he: "האנטוניה. לפי יוספוס, בניסוח שלנו, הורדוס בנה את המצודה הזאת במקום שבו נפגשים הסטיו הצפוני והסטיו המערבי, על סלע גבוה חמישים אמה שצופה באבן חלקה, כדי שאיש לא יוכל לטפס עליו. הבניין עצמו התנשא ארבעים אמה, ובפנים היה ערוך כארמון, בחצרות ובבתי מרחץ; מארבעת מגדלי הפינות שלושה היו בני חמישים אמה, והדרומי־מזרחי בן שבעים, כדי שאפשר יהיה לראות ממנו את כל המקדש. חיל מצב רומי ישב בה, ובחגים ירדו חייליו חמושים אל הסטווים לשמור על העם. הגבהים שלו; התוכנית, החצר הפתוחה והחלונות שלנו, והמעברים אל הסטווים אינם בנויים.",
    en: "The Antonia. According to Josephus, in our own words, Herod built this fortress where the north and west porticoes meet, on a rock fifty cubits high faced in smooth stone so that no one could climb it. The building rose forty cubits and was laid out inside like a palace, with courts and baths; of its four corner towers three stood fifty cubits and the south-east one seventy, so that the whole Temple could be seen from it. A Roman garrison lay in it, and at the festivals its soldiers came down under arms into the porticoes to watch the people. The heights are his; the plan, the open court and the windows are ours, and the passages down into the porticoes are not built.",
  },
  {
    id: "trumpet-corner", at: [-184, 242], radius: 10, facts: ["josephus-bj-4-582-trumpet"],
    he: "מקום התקיעה. לפי יוספוס, בניסוח שלנו, כהן אחד עמד מנהג קבוע במקום גבוה במקדש, מעל לשכות הכהנים, ותקע בחצוצרה עם רדת הערב כשנכנס היום השביעי, ושוב בערב כשיצא, כדי להודיע לעם מתי לשבות ממלאכה ומתי לשוב אליה. בימי המרד בנו שם הקנאים אחד מארבעה מגדלים גדולים. יוספוס אינו אומר באיזו פינה; כאן, בפינה הדרומית־מערבית שמעל הרחוב, זו בחירה שלנו, וכך גם הגג השטוח על הפינה, המעקה שלו והאבן החרותה שבו. בשישי עם רדת הערב ובמוצאי שבת עומד שם כהן ותוקע שלוש תקיעות; מספרן שלנו.",
    en: "The place of trumpeting. According to Josephus, in our own words, a priest stood by custom on a height of the Temple above the priests' chambers and blew a trumpet at dusk as the seventh day came in, and again in the evening when it went out, to tell the people when to stop work and when to take it up again. In the revolt the zealots raised one of four great towers there. Josephus does not say which corner; placing it here, at the south-west corner above the street, is our choice, and so are the flat roof on the corner, its parapet and the lettered stone in it. On Friday at dusk and on Saturday at nightfall a priest stands up there and sounds three blasts; the number is ours.",
  },
  {
    id: "siloam", at: [-165, 803], radius: 30, facts: ["josephus-bj-5-142-old-wall"],
    he: "בריכת השילוח והרחוב המדורג. לפי יוספוס, בניסוח שלנו, החומה הראשונה של העיר התעקלה מעל מעיין השילוח. בבריכה שנחשפה בקצה הדרומי של עיר דוד כשישים ותשעה מטר לאורך צדה הצפוני, ומדרגותיה יורדות בשלוש קבוצות של חמש, עם שני משטחים לפני הקרקעית. ממנה עלה רחוב מרוצף באבנים גדולות, ברוחב שמונה מטרים לפחות וכשש מאות מטר לאורכו, אל הר הבית; מטבעות שמתחת לריצוף מתארכים אותו לימי פילטוס. כאן הרחוב עולה עד הרחבה שלמרגלות המדרגות שלפני השער הכפול. הפינות הישרות של הבריכה, עומקה, גובה המדרגות, מפלס המים, הריצוף שסביבה, מסלול הרחוב וסופו, והמדרגות שבו — שלנו.",
    en: "The pool of Siloam and the stepped street. According to Josephus, in our own words, the city's first wall bent above the spring of Siloam. The pool dug up at the south end of the City of David is some sixty-nine metres along its north side, and its steps come down in three sets of five, with two landings before the bottom. From it a street paved in large slabs, at least eight metres wide and some six hundred metres long, climbed to the Temple Mount; coins under its paving date it to Pilate's time. Here the street climbs to the plaza at the foot of the stairs before the Double Gate. The pool's square corners, its depth, the height of the steps, the water's level, the paving round it, the street's line and its end, and its steps are ours.",
  },
  {
    id: "second-wall", at: [-236, -349], radius: 40, facts: ["josephus-bj-5-146-second-wall", "josephus-bj-5-158-middle-wall-towers"],
    he: "החומה השנייה. לפי יוספוס, בניסוח שלנו, החומה השנייה יצאה משער גנת שבחומה הראשונה, הקיפה רק את הרובע הצפוני של העיר והגיעה עד האנטוניה, וארבעה־עשר מגדלים היו בה. מצפון למקדש התפשטה העיר אל גבעה רביעית, בית זיתא, העיר החדשה, שעמדה בלי חומה עד שהחל אגריפס בחומה השלישית; ובין הגבעה לאנטוניה נחצב חפיר עמוק. כאן העיר מוצגת לפני החומה השלישית. מהלך החומה השנייה שנוי במחלוקת: כאן היא עולה צפונה בעמק, ממזרח לגולגותא שנשארה מחוצה לה, עד מקום שער שכם של היום, ומשם דרומה־מזרחה אל האנטוניה. המהלך, מקום השער, מידות החומה ומקומות המגדלים — שלנו.",
    en: "The second wall. According to Josephus, in our own words, the second wall began at the gate Gennath in the first wall, closed in only the northern quarter of the city and went up to the Antonia, and it had fourteen towers. North of the Temple the city had spread onto a fourth hill, Bezetha, the new city, which stood without a wall until Agrippa began the third; and a deep ditch was cut between that hill and the Antonia. Here the city is shown before the third wall. The second wall's course is argued: here it runs north in the valley, east of Golgotha, which stayed outside it, to where the Damascus Gate stands today, and from there south-east to the Antonia. The course, the gate's place, the wall's size and the towers' places are ours.",
  },
  {
    id: "bethesda", at: [-73, -410], radius: 40, facts: ["josephus-bj-5-146-second-wall"],
    he: "הבריכות שמצפון להר. לפי יוספוס, בניסוח שלנו, מצפון למקדש ולאנטוניה השתרעה העיר החדשה, בית זיתא, וחפיר עמוק הפריד בינה לבין האנטוניה. שלוש הבריכות שכאן אינן מדבריו אלא מן החפירות: בריכות בית חסדא, שני אגנים זה לצד זה וקיר ביניהם, הצפוני כחמישים ושלושה על ארבעים מטר והדרומי כארבעים ושבעה על חמישים ושניים, ובדרומי מדרגות רחבות עם משטחים; בריכת ישראל, כמאה ועשרה מטר לאורך החומה הצפונית של ההר, שזמן בנייתה שנוי במחלוקת; ובריכת הסטרותיון שלרגלי האנטוניה, כחמישים ושניים על ארבעה־עשר מטר, שהייתה פתוחה לשמיים. חמשת הסטווים של בית חסדא, המפלסים, העומק, הריצוף, צד המדרגות ומקומה המדויק של כל בריכה — שלנו.",
    en: "The pools north of the Mount. According to Josephus, in our own words, the new city, Bezetha, lay north of the Temple and the Antonia, and a deep ditch divided it from the Antonia. The three pools here are not from his words but from the excavations: the pools of Bethesda, two basins side by side with a wall between them, the northern about fifty-three by forty metres and the southern about forty-seven by fifty-two, with broad steps and landings in the southern; the pool of Israel, some hundred and ten metres along the Mount's north wall, whose date is argued; and the Struthion pool at the Antonia's foot, about fifty-two by fourteen metres, which lay open to the sky. Bethesda's five porticoes as drawn, the levels, the depth, the paving, the side the steps come down and each pool's exact place are ours.",
  },
  {
    id: "struthion", at: [-176, -382], radius: 30, facts: ["josephus-bj-5-467-struthion"],
    he: "בריכת הסטרותיון. לפי יוספוס, בניסוח שלנו, ליד האנטוניה הייתה בריכה ושמה סטרותיון. מידותיה כאן הן מידות הבור ששרד, כחמישים ושניים על ארבעה־עשר מטר; מקומה לאורך צידה הצפוני של האנטוניה, מפלסיה והיותה פתוחה לשמיים הם שלנו.",
    en: "The Struthion pool. According to Josephus, in our own words, a pool called Struthion lay beside the Antonia. Its size here is that of the cistern that survives, about fifty-two by fourteen metres; its place along the Antonia's north side, its levels and its lying open to the sky are ours.",
  },
  {
    id: "towers-pool", at: [-836, 22], radius: 60, facts: ["josephus-bj-5-468-amygdalon"],
    he: "בריכת המגדלים. לפי יוספוס, בניסוח שלנו, בצפון העיר, הרחק מן האנטוניה, הייתה בריכה ושמה אמיגדלון. מקובל לזהותה עם המאגר שמצפון למגדלי הורדוס, ששרד עד היום; מידותיו כשבעים ושלושה על ארבעים וארבעה מטר. המפלסים, הריצוף והגן שסביבה הם שלנו.",
    en: "The pool of the towers. According to Josephus, in our own words, a pool called Amygdalon lay on the north side of the city, far from the Antonia. It is commonly identified with the reservoir north of Herod's towers that survives to this day, about seventy-three by forty-four metres. The levels, the paving and the garden round it are ours.",
  },
  {
    id: "priest-monument", at: [-738, 18], radius: 22, facts: ["josephus-bj-5-468-amygdalon"],
    he: "מצבת הכוהן הגדול. לפי יוספוס, בניסוח שלנו, ליד בריכת אמיגדלון שבצפון העיר עמדה מצבת הכוהן הגדול. מקומה המדויק וצורתה כאן, קובייה ומעליה פירמידה כבקברי התקופה ששרדו, הם שלנו.",
    en: "The high priest's monument. According to Josephus, in our own words, the high priest's monument stood by the pool Amygdalon on the north side of the city. Its exact place and its form here, a cube under a pyramid like the tombs of the age that survive, are ours.",
  },
  {
    id: "upper-market", at: [-540, 210], radius: 36, facts: ["josephus-bj-5-137-upper-market"],
    he: "השוק העליון. לפי יוספוס, בניסוח שלנו, הגבעה שעליה העיר העליונה הייתה הגבוהה והישרה מן השתיים; דוד המלך קרא לה מצודה, ובימיו של יוספוס נקראה השוק העליון. יוספוס מוסר שם ולא בניין: הרחבה המרוצפת, החנויות והסטווים, מקומם ומידותיהם, הם שלנו.",
    en: "The upper market. According to Josephus, in our own words, the hill that carried the upper city was the higher and the straighter of the two; King David called it the fortress, and in Josephus's day it was called the upper market. Josephus gives a name, not a building: the paved square, the shops and the porticoes, their place and their sizes, are ours.",
  },
  {
    id: "great-house", at: [-408, 281], radius: 22, facts: ["josephus-bj-5-136-two-hills"],
    he: "בית גדול במדרון. לפי יוספוס, בניסוח שלנו, העיר נבנתה על שתי גבעות זו מול זו, והבתים ירדו אל הגיא שביניהן צפופים זה אחר זה. במדרון הזה, מול הר הבית, נחשפו בחפירות הרובע היהודי בתים גדולים מימי הבית; הגדול שבהם, כשש מאות מטר רבוע סביב חצר מרוצפת, עומד כאן במקומו. הגבהים והגגות הם שלנו.",
    en: "A great house on the slope. According to Josephus, in our own words, the city was built on two hills facing each other, and the houses came down to the valley between them one close upon another. On this slope, facing the Mount, the Jewish Quarter excavations uncovered great houses of the Temple's last century; the largest, some six hundred square metres round a paved court, stands here in its place. The heights and the roofs are ours.",
  },
  {
    id: "cheesemakers-valley", at: [-225, 430], radius: 30, facts: ["josephus-bj-5-140-cheesemakers"],
    he: "גיא עושי הגבינה. לפי יוספוס, בניסוח שלנו, הגיא שנקרא גיא עושי הגבינה מפריד בין גבעת העיר העליונה לגבעה התחתונה ויורד עד השילוח, מעיין מתוק ושופע.",
    en: "The valley of the cheesemakers. According to Josephus, in our own words, the valley called the valley of the cheesemakers parts the hill of the upper city from the lower hill and runs down as far as Siloam, a sweet and plentiful spring.",
  },
  {
    id: "west-gates", at: [-181, 9.4], radius: 9, facts: ["josephus-aj-15-410-four-gates", "middot-1-3-mount-gates"],
    he: `שערי המערב. לפי יוספוס, בניסוח שלנו, ארבעה שערים עמדו בצד המערבי של המתחם: אחד אל ארמון המלך מעל הגיא, שניים אל הפרוור, והאחרון אל שאר העיר במדרגות רבות היורדות אל הגיא ועולות ממנו. ${alternative("josephus-aj-15-410-four-gates", "he")} מתחת למקום הזה, בכותל המערבי, שרד שער שמקובל לזהותו עם אחד משני שערי הפרוור; מידותיו וגובה ספו כאן הם שלנו.`,
    en: `The western gates. According to Josephus, in our own words, four gates stood in the western side of the enclosure: one to the king's palace over the valley, two to the suburb, and the last to the rest of the city by many steps down into the valley and up again. ${alternative("josephus-aj-15-410-four-gates")} Below this spot a gate survives in the western wall, commonly taken for one of the two to the suburb; its size and its sill's height here are ours.`,
  },
  {
    id: "royal-stoa", at: [20, 215], radius: 24, facts: ["josephus-aj-15-410-order"],
    he: "הסטיו המלכותי. לפי יוספוס, בניסוח שלנו, לאורך דרום המתחם עמד הסטיו המלכותי: ארבע שורות עמודים, האחרונה בנויה בתוך הקיר; אורך כל עמוד עשרים ושבע רגל, ושלושה אנשים בזרועות פרושות היו מקיפים אותו בקושי; הכותרות בסגנון קורינתי, והתקרות עץ מגולף. הוא מונה מאה שישים ושניים עמודים; כאן מאה ושישים, כדי שארבע השורות יהיו שוות.",
    en: "The royal stoa. According to Josephus, in our own words, the royal stoa ran along the south of the enclosure: four rows of columns, the last built into the wall; each shaft twenty-seven feet long, and so thick that three men with their arms out could just reach round it; the capitals Corinthian, the ceilings of carved wood. He counts a hundred and sixty-two columns; here there are a hundred and sixty, so that the four rows come out equal.",
  },
  {
    id: "outer-porticoes", at: [141, 110], radius: 14, facts: ["josephus-bj-5-190-porticoes"],
    he: "הסטווים של החצר החיצונה. לפי יוספוס, בניסוח שלנו, כל הסטווים של החצר החיצונה היו כפולים; עמודיהם עשרים וחמש אמה, כל אחד אבן אחת של שיש לבן; תקרותיהם ארז מגולף ורוחבם שלושים אמה.",
    en: "The porticoes of the outer court. According to Josephus, in our own words, all the porticoes of the outer court were double; their columns stood twenty-five cubits high, each a single stone of white marble; their ceilings were of carved cedar, and they were thirty cubits broad.",
  },
  {
    id: "herod-towers", at: [-912.9, 169.4], radius: 58, facts: ["josephus-bj-5-156-towers"],
    he: "שלושת המגדלים של הורדוס. לפי יוספוס, בניסוח שלנו, הורדוס בנה בחומה הישנה שלושה מגדלים: היפיקוס, עשרים וחמש אמה על עשרים וחמש, אטום עד שלושים אמה ומעליו בור מים ובית של שתי קומות, שמונים אמה בסך הכול; פצאל, ארבעים על ארבעים, אטום עד ארבעים, מעליו סטיו ומעליו מגדל של חדרים ומרחץ, כתשעים אמה; ומרים, עשרים על עשרים, אטום עד עשרים, ובנייניו העליונים עשירים יותר, חמישים אמה. המגדלים כאן בנויים לפי האמות שלו; מקומם המדויק של היפיקוס ומרים הוא שלנו.",
    en: "Herod's three towers. According to Josephus, in our own words, Herod built three towers into the old wall: Hippicus, twenty-five cubits square, solid to thirty, with a cistern and a house of two storeys above, eighty cubits in all; Phasael, forty square, solid to forty, a cloister over that and a tower of rooms and a bath over the cloister, about ninety; and Mariamne, twenty square, solid to twenty, its upper buildings the richest, fifty. The towers here are built to his cubits; just where Hippicus and Mariamne stand is ours.",
  },
  {
    id: "herod-palace", at: [-886, 359], radius: 60, facts: ["josephus-bj-5-172-palace"],
    he: "ארמון הורדוס. לפי יוספוס, בניסוח שלנו, מדרום למגדלים, בצד הפנימי של החומה, עמד ארמון המלך: מוקף חומה של שלושים אמה ובה מגדלים במרחקים שווים, אולמות גדולים וחדרים רבים, סטווים זה אחר זה, חצרות פתוחות וירוקות, חורשות ושבילים בהן, ותעלות ובורות מים עמוקים. התוכנית כאן, שני אגפים וחצר ירוקה ביניהם, היא שלנו.",
    en: "Herod's palace. According to Josephus, in our own words, south of the towers, on the wall's inner side, stood the king's palace: walled round to thirty cubits with towers at equal distances, great halls and many rooms, porticoes one beyond another, courts open and green, groves with walks through them, and deep canals and cisterns. The plan here, two wings with a green court between, is ours.",
  },
  {
    id: "xystus", at: [-327, 100], radius: 34, facts: ["josephus-bj-2-344-xystus", "josephus-bj-6-325-xystus-gates"],
    he: "הקסיסטוס. לפי יוספוס, בניסוח שלנו, בקסיסטוס כינס המלך אגריפס את העם, והעמיד את אחותו ברניקי בבית החשמונאים שמעליו, במעבר אל העיר העליונה, במקום שהגשר חיבר את המקדש אל הקסיסטוס. במערב החצר החיצונה היו שערים מעל הקסיסטוס. הכינוס ההוא מאוחר מן הרגע המוצג כאן; צורת הרחבה והבית, ומידותיהם, הן שלנו.",
    en: "The Xystus. According to Josephus, in our own words, King Agrippa gathered the people in the Xystus and set his sister Bernice in the house of the Hasmoneans above it, at the passage to the upper city, where the bridge joined the Temple to the Xystus. On the west of the outer court there were gates above the Xystus. That gathering is later than the moment shown here; the form of the court and of the house, and their sizes, are ours.",
  },
  {
    id: "bridge", at: [-235, 62], radius: 30, facts: ["josephus-aj-15-410-valleys", "josephus-bj-6-325-xystus-gates"],
    he: "הגשר. לפי יוספוס, בניסוח שלנו, אחד משערי המערב הוביל אל ארמון המלך במעבר מעל הגיא שבין המקדש לעיר, וגשר חיבר את העיר העליונה אל המקדש. הקשת הראשונה של הגשר שרדה בכותל המערבי; מקומה ומִפתחה מן השריד, ורוחב הגשר, עמודיו ומעקותיו הם שלנו.",
    en: "The bridge. According to Josephus, in our own words, one of the western gates led toward the king's palace by a passage over the valley between the Temple and the city, and a bridge joined the upper city to the Temple. The bridge's first arch survives at the western wall; its place and span are the remains', and the bridge's width, piers and parapets are ours.",
  },
  {
    id: "bezetha", at: [-150, -600], radius: 58, facts: ["josephus-bj-5-146-second-wall"],
    he: "ביזתא, העיר החדשה. לפי יוספוס, בניסוח שלנו, מצפון למקדש התפשטה העיר מעבר לחומותיה אל גבעה רביעית, ביזתא, העיר החדשה, והיא עמדה בלי חומה עד שאגריפס החל בחומה השלישית. כאן היא מוצגת לפני החומה ההיא: בתים דלילים וגינות, בלי חומה. הבתים ומקומם הם שלנו.",
    en: "Bezetha, the new city. According to Josephus, in our own words, north of the Temple the city had spread past its walls onto a fourth hill, Bezetha, the new city, which stood without a wall until Agrippa began the third. Here it is shown before that wall: scattered houses and gardens, unwalled. The houses and where they stand are ours.",
  },
  {
    id: "southern-stairs", at: [-93, 262], radius: 14, facts: ["middot-1-3-mount-gates"],
    he: "המדרגות הדרומיות. לפי משנה מידות א, ג, שני שערי חולדה שבדרום שימשו לכניסה וליציאה. לפני השער הכפול נחשף גרם מדרגות רחב, כשישים מטר, ומדרגותיו ארוכות וקצרות לסירוגין; לפני השער המשולש נהרסו רובן. כאן הקרקע שמדרום לרחוב נמוכה, והמדרגות עולות אל הרחוב מרחבה מרוצפת. מספר המדרגות, מידותיהן המדויקות, רוחב הגרם שלפני השער המשולש, הקירות שבצדדים והרחבה — שלנו.",
    en: "The southern stairs. According to Mishnah Middot 1:3 the two gates of Huldah on the south were for going in and coming out. Before the Double Gate a broad flight has been dug up, some sixty metres wide, its treads long and short in turn; before the Triple Gate most of the steps are gone. Here the ground south of the street lies lower, and the stairs come up to the street from a paved plaza. The number of steps, their exact sizes, the width of the flight before the Triple Gate, the walls at their sides and the plaza are ours.",
  },
  {
    id: "mount-gates", at: [138, -58.5], radius: 10, facts: ["middot-1-3-mount-gates", "middot-2-3-gates", "middot-2-3-lintels"],
    he: "שערי הר הבית. לפי משנה מידות א, ג, חמשה שערים היו להר הבית: שני שערי חולדה בדרום, לכניסה וליציאה; קיפונוס במערב, לכניסה וליציאה; טדי בצפון, שלא שימש כלום; ושער המזרח, שעליו הייתה צורת שושן הבירה, ובו יצאו הכהן הגדול של הפרה, הפרה וכל מסעדיה אל הר המשחה. כאן שער המזרח עומד על ציר ההיכל, בגובה הרחבה, עשר אמות על עשרים כשאר השערים במידות ב, ג; צורת שושן אינה מצוירת, כי אין מקור שאומר מה הראתה. קיפונוס עומד במקום שבו שרד שער ברקלי בחומה המערבית, נמוך בחומה. על טדי, לפי מידות ב, ג, לא היה משקוף אלא שתי אבנים מוטות זו על גב זו. מקומם של טדי ושל שער המזרח לאורך החומה, הרחבות, המדרגות והמשקופים — שלנו, והמעברים שמאחורי השערים אינם בנויים.",
    en: "The gates of the Mount. According to Mishnah Middot 1:3 the Temple Mount had five gates: the two gates of Huldah on the south, for going in and out; Kiponus on the west, for going in and out; Taddi on the north, which served for nothing; and the east gate, on which the city of Shushan was portrayed, through which the High Priest of the red heifer, the heifer and all who helped him went out to the Mount of Olives. Here the east gate stands on the Sanctuary's axis, at the platform's level, ten cubits by twenty as Middot 2:3 gives the gates there; the picture of Shushan is not drawn, since no source says what it showed. Kiponus stands where Barclay's Gate survives in the west wall, low in the wall. Taddi, according to Middot 2:3, had no lintel but two stones leaning on each other. Where Taddi and the east gate stand along their walls, the landings, the stairs and the frames are ours, and the passages behind the gates are not built.",
  },
  {
    id: "east", at: [140, -2.25], radius: 27.5, facts: ["tamid-3-8-sounds", "tamid-3-8-goats", "yoma-20b-call"],
    he: "מבט מזרחה, אל יריחו. לפי משנה תמיד ג, ח, מיריחו שמעו את קול השער הגדול, המגרפה, גביני הכרוז, החליל, הצלצל, השיר והשופר; ורבי אליעזר בן דגלאי מספר שעיזי בית אביו בהר מכוור התעטשו מריח הקטורת. בתלמוד (יומא כ ע״ב) מסופר שגביני קרא לכהנים, ללוויים ולישראל לעמוד במקומם.",
    en: "Looking east, toward Jericho. According to Mishnah Tamid 3:8, in Jericho they heard the great gate, the magrefa, Gevini the herald, the flute, the cymbal, the song and the shofar; and Rabbi Eliezer ben Diglai tells that his father's goats on Har Mikhvar sneezed from the smell of the incense. The Talmud (Yoma 20b) tells that Gevini called priests, Levites and Israel to their places.",
  },
  {
    id: "pilgrims", imagined: true, at: [0, 75], radius: 156.25,
    he: "צליינים בהר הבית. מי הם, מאין באו ומה הם עושים כאן — דמיון שלנו, כדי שהמקום יחיה.",
    en: "Pilgrims on the Mount. Who they are, where they come from and what they do here is our imagination, to keep the place alive.",
  },
  {
    id: "afternoon", during: "afternoon-service", at: [-13.75, -58.5], radius: 56.25, facts: ["pesachim-5-1-tamid"],
    he: "תמיד של בין הערביים. לפי משנה פסחים ה, א, הוא נשחט בשמונה שעות ומחצה וקרב בתשע ומחצה. השעות כאן הן שעות זמניות, מהנץ החמה עד השקיעה.",
    en: "The afternoon daily offering. According to Mishnah Pesachim 5:1, it was slaughtered at eight and a half hours and offered at nine and a half. The hours here are seasonal hours, from sunrise to sunset.",
  },
  ...["afternoon-pesach-eve", "afternoon-pesach-eve-friday"].map((during) => ({
    id: during, during, at: [-13.75, -58.5], radius: 56.25, facts: ["pesachim-5-1-eve"],
    he: "ערב פסח. לפי משנה פסחים ה, א, היום התמיד מוקדם בשעה: נשחט בשבע ומחצה וקרב בשמונה ומחצה, ואם חל ערב פסח בערב שבת, בשש ומחצה ובשבע ומחצה. והפסח אחריו.",
    en: "The eve of Pesach. According to Mishnah Pesachim 5:1, today the daily offering comes an hour early: slaughtered at seven and a half hours and offered at eight and a half, and when the eve falls on a Friday, at six and a half and seven and a half. The Pesach offering follows it.",
  })),
  {
    id: "day", imagined: true, during: ["day-duty", "courtyard-festival"], at: [-25, -58.5], radius: 50,
    he: "שעות היום. מה עושים הכהנים בין עבודת הבוקר לעבודת הערב מסופר מעט; כאן הם עסוקים בעזרה לפי דמיוננו.",
    en: "The hours of the day. Little is told of what the priests did between the morning and afternoon service; here they are busy about the court as we imagine it.",
  },
];

const inside = (x, z) => zoneOf(x, z) === "heichal";


export function notesAt(x, z, routines = []) {
  const running = new Set(routines.map((r) => r.id));

  const sameSide = (n) => n.radius > 60 || inside(...n.at) === inside(x, z);

  const score = (n) => Math.hypot(n.at[0] - x, n.at[1] - z) / n.radius + (n.radius > 60 ? 0.8 : 0) - (n.during ? 0.25 : 0);
  return NOTES.filter((n) => sameSide(n) && (!n.during || [].concat(n.during).some((d) => running.has(d))) && Math.hypot(n.at[0] - x, n.at[1] - z) <= n.radius)
    .sort((a, b) => score(a) - score(b));
}
