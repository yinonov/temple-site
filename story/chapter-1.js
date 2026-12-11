// Chapter 1, the slice: beats 4 to 7 of "Morning in the Temple" as plain data.
// Positions are metres in the declared frame (x east, y up, z south; 0.60 m the cubit): the chapter was written
// at the old 0.48 m/cubit and lifted here — horizontal metres ×1.25, heights ×1.25 + 3.00. Times are seconds.
// Every narration line is either `imagined` or carries `facts` (ids in app/content/facts.json).
// Timing, routes, poses, camera work and the guide are imagination; the title screen says so.
import { groundY, JERICHO, GOATS } from "./ground.js";
import { F as FLOOR, ALTAR, floorY, LAVER } from "../world/places.js";
import { israelWest } from "../world/court-levels.js";
import { cubits } from "../world/units.js";

const F = FLOOR; // court floor
const TOP = ALTAR.top; // altar top
const AX = ALTAR.x, AZ = ALTAR.z; // the altar's centre, and the axis of the gates
const E = Math.PI / 2, W = -Math.PI / 2, S = 0; // headings: east, west, south
const JY = groundY(...JERICHO), GY = groundY(...GOATS);
const [JX, JZ] = JERICHO, [GX, GZ] = GOATS;

export const places = { F, TOP, ALTAR: [AX, TOP, AZ], LAVER };
const LIFT = cubits(2.5);
const lift = ([x, y, z]) => (y < 30 && x < israelWest() ? [x, y + LIFT, z] : [x, y, z]);

// Camera shots: [from, to, position at start, position at end, look at start, look at end]. A new shot is a cut.
const shots = [
  [0, 8, [1.5, 13.062, -57.375], [2.375, 12.938, -57.25], [7, 12.75, -56.875], [7, 12.75, -56.875]], // Yonatan at the gate
  [8, 17, [-30, 13.625, -90.625], [-33.125, 13.375, -80], [-16.375, 14.5, -72.875], [-21.25, 15, -59.875]], // alone, by firelight
  [17, 24.5, [-2, 14.125, -82.5], [-3.25, 13.875, -83.5], [-10.75, 13.25, -93], [-10.75, 13.25, -93]], // the others wait
  [24.5, 33, [-20.25, 13.875, -47], [-21, 13.5, -46.5], [-27.875, 13.625, -46.125], [-27.875, 13.625, -46.125]], // the laver wheel
  [33, 47, [-3, 12.875, -26.25], [-5.5, 13.875, -29.5], [-13.75, 15.5, -41.25], [-13.75, 17.75, -52.5]], // up the ramp
  [47, 54, [-5.5, 20.25, -49], [-6.75, 19.75, -50.25], [-13.75, 18.25, -57], [-13.75, 18.25, -57]], // the embers
  [54, 61.5, [-7, 19.125, -53], [-5.75, 18.875, -54], [6.875, 14.125, -59], [6.875, 14.125, -59]], // "go out and see"
  [61.5, 70.5, [-0.5, 14, AZ], [2, 14.25, AZ], [75, 17.375, AZ], [75, 17.375, AZ]], // Barkai, through the gate
  [70.5, 82, [-25, 53, -92.5], [-20, 50.5, -87.5], [150, 3, 75], [150, 3, 75]], // the whole east
  [82, 102, [47.5, 43, -25], [41.25, 45.5, -31.25], [-36.25, 36.75, AZ], [-36.25, 36.75, AZ]], // the stones turn gold
  [102, 112, [-24.5, 14.5, -64.375], [-26.875, 14.75, -62.25], [-46.25, 18.625, AZ], [-46.25, 18.625, AZ]], // to the great gate
  [112, 121, [-28.125, 14.25, AZ], [-31.875, 15, AZ], [-47.5, 18.5, AZ], [-47.5, 18.5, AZ]], // it opens
  [121, 130, [-10, 23, -42.5], [12.5, 53, -37.5], [-46.25, 20.5, AZ], [-42.5, 28, AZ]], // pull back
];
const camera = { pos: [], look: [] };
for (const [from, to, p0, p1, l0, l1] of shots) {
  camera.pos.push([from, lift(p0)], [to - 0.01, lift(p1)]);
  camera.look.push([from, lift(l0)], [to - 0.01, lift(l1)]);
}
// Beat 7 is one long flight ("flow" keys are joined by a smooth curve), with two places to rest.
const jerichoCam = [JX - 72, JY + 2.8, JZ + 55], goatsCam = [GX - 6.6, GY + 2, GZ + 6.4];
// Since 2026-12-11 the ridge stands at its distance (story/ground.js), so the flight crosses 600 m more of it.
camera.pos.push([130, [25, 58, AZ]], [133, [330, 60, -40], "flow"], [136, [960, 128, -18], "flow"], [139, [1290, 40, 25], "flow"], [142, jerichoCam, "flow"],
  [168.5, [JX - 68, JY + 3, JZ + 57]], [172, [1680, -40, -40], "flow"], [175.5, [1850, -20, -190], "flow"], [178.5, goatsCam, "flow"], [196, [GX - 6, GY + 1.8, GZ + 5.8]]);
camera.look.push([130, [600, 60, -40]], [133, [1000, 80, -30], "flow"], [136, [1400, -30, 10], "flow"], [139, [1580, -80, 40], "flow"], [142, [JX, JY + 6, JZ], "flow"],
  [168.5, [JX, JY + 6, JZ]], [172, [1900, -30, -230], "flow"], [175.5, [GX, GY + 1, GZ], "flow"], [178.5, [GX + 0.3, GY + 0.85, GZ + 0.4], "flow"], [196, [GX + 0.3, GY + 0.85, GZ + 0.4]]);

// The sounds the Mishnah lists as heard from Jericho, in its order. `t` is when each one arrives over the town.
const ripples = [
  { id: "gate", t: 138.5, he: "קול השער הגדול", en: "The great gate" },
  { id: "magrefa", t: 143, he: "המגרפה", en: "The magrefa" },
  { id: "wheel", t: 147, he: "גלגל העץ של בן קטין", en: "Ben Katin's wooden wheel" },
  { id: "herald", t: 151.5, he: "גביני הכרוז", en: "Gevini the herald" },
  { id: "flute", t: 159.5, he: "החליל", en: "The flute" },
  { id: "cymbal", t: 162, he: "הצלצל", en: "The cymbal" },
  { id: "song", t: 164.5, he: "השיר", en: "The song" },
  { id: "shofar", t: 167, he: "השופר", en: "The shofar" },
].map((r) => ({ ...r, facts: ["tamid-3-8-sounds"] }));

const waiting = [[-7.75, -92.75], [-10.125, -94.125], [-13, -93.25], [-15.375, -94.125], [-9.25, -90.875]];
const villagers = [[JX - 60, JZ + 41], [JX - 58, JZ + 39.4], [JX - 61.6, JZ + 38.4]];

export const chapter = {
  id: "chapter-1",
  duration: 196,
  wheelAt: 24,
  boltAt: 108.8,
  scentAt: 168.5,
  beats: [
    { id: "alone", number: 4, start: 0, end: 54, title: { he: "לבד לאור האש", en: "Alone by firelight" } },
    { id: "barkai", number: 5, start: 54, end: 102, title: { he: "ברקאי!", en: "Barkai!" } },
    { id: "gate", number: 6, start: 102, end: 130, title: { he: "השער הגדול", en: "The great gate" } },
    { id: "jericho", number: 7, start: 130, end: 196, title: { he: "נשמע ביריחו", en: "Heard in Jericho" } },
  ],
  tracks: {
    dawn: [[0, 0], [56, 0], [62, 0.14], [72, 0.36], [82, 0.52], [98, 0.8], [130, 0.92], [150, 1]], // the sky's colour
    sun: [[0, -12], [56, -10], [82, 0.6], [99, 7.6], [130, 14], [160, 22]], // degrees above the horizon
    hush: [[0, 1], [23.6, 1], [26, 0.8], [54, 0.6], [102, 0.35], [112, 0.1], [130, 0]], // 1 = near silence
    embers: [[0, 0.15], [48, 0.15], [49.5, 1], [66, 0.75]],
    gate: [[0, 0], [111.5, 0], [119, 1]],
    reach: [[0, 0], [128, 0], [136, 1]], // 0 = inside the court, 1 = the open land
    smell: [[0, 0], [168.5, 0], [179.6, 1]],
    zoom: [[0, 1.25], [7.99, 1.25], [8, 1], [178.4, 1], [178.5, 1.7], [196, 1.85]], // a longer lens on wide screens
  },
  camera,
  // What each figure looks like is the scene's business; `ground` snaps a figure to the land outside the Mount.
  cast: {
    yonatan: { look: "boy" }, father: { look: "levite", prop: "torch" },
    ashPriest: { look: "priest", prop: "pan" }, officer: { look: "officer" }, lookout: { look: "priest" }, gatePriest: { look: "priest" },
    ...Object.fromEntries(waiting.map((_, i) => [`waiting${i}`, { look: "priest" }])),
    ...Object.fromEntries(villagers.map((_, i) => [`villager${i}`, { look: "villager", ground: true }])),
  },
  // Keys: [time, position, pose once arrived, heading while standing]. Between keys a figure walks.
  actors: {
    yonatan: [[0, [6.25, F, -56.25], "peek", -1.45], [58, [6.25, F, -56.25], "peek", 1.2]],
    father: [[0, [6.75, F, -61.125], "hold", W], [58, [6.75, F, -61.125], "hold", 1.9]],
    // The priest who won the clearing of the altar. The jump at 33 happens on a cut.
    ashPriest: [[0, [-11.25, F, -91.25], "stand", S], [4, [-11.25, F, -91.25], "stand", S], [12.7, [-26.25, F, -72.5]], [21.4, [-28.125, F, -48.625], "crank", S],
      [27, [-28.125, F, -48.625], "wash", S], [31.5, [-28.125, F, -48.625], "carry", S], [32.99, [-24.25, F, -47.625], "carry"],
      [33, [-24.375, F, -25], "carry", E], [36.9, [-13.75, F, -28.75], "carry"], [45.3, [-13.75, TOP, -50.125], "carry"], [47.2, [-13.75, TOP, -55.75], "rake", -0.1],
      [104, [-13.75, TOP, -55.75], "stand", -0.1]],
    officer: [[0, [-6.25, F, -90.25], "stand", -0.5], [43, [-6.25, F, -90.25], "stand", -0.5], [53.6, [-1.875, F, -61.875], "stand", E], [55.4, [-1.875, F, -61.875], "point", E],
      [61, [-1.875, F, -61.875], "stand", E], [71.5, [-1.875, F, -61.875], "ask", E], [79, [-1.875, F, -61.875], "stand", E]],
    lookout: [[0, [-4.25, F, -92], "listen", -0.5], [24.2, [-4.25, F, -92], "stand", -0.5], [43.4, [-4.25, F, -92], "stand", -0.5], [54.9, [-0.75, F, -59.25], "stand", E],
      [57, [-0.75, F, -59.25], "stand", E], [60.2, [7.5, F, AZ], "stand", E], [62.4, [7.5, F, AZ], "raise", E], [70, [7.5, F, AZ], "stand", E], [72.3, [7.5, F, AZ], "raise", E], [80, [7.5, F, AZ], "stand", E]],
    // He goes in by the small wicket on the north and opens the great gate from inside.
    gatePriest: [[0, [-17, F, -92.5], "listen", -0.5], [24.2, [-17, F, -92.5], "stand", -0.5], [93.5, [-17, F, -92.5], "stand", -0.5], [101.6, [-30, F, -72.5]], [108, [-47.375, F, -63.125]],
      [108.3, [-47.375, F, -63.125], "stand", W], [108.31, [-50.75, F, AZ], "stand", E], [119.5, [-50.75, F, AZ], "raise", E], [123, [-50.75, F, AZ], "stand", E], [125.4, [-44, F, AZ], "stand", E]],
    ...Object.fromEntries(waiting.map(([x, z], i) => [`waiting${i}`, [[0, [x, F, z], "listen", -0.5 + (i % 3) * 0.12], [24.2 + i * 0.15, [x, F, z], i % 2 ? "point" : "raise", -0.5 + (i % 3) * 0.12], [28, [x, F, z], "stand", -0.5 + (i % 3) * 0.12]]])),
    ...Object.fromEntries(villagers.map(([x, z], i) => [`villager${i}`, [[0, [x, 0, z], "stand", W + (i - 1) * 0.3], [138.6 + i * 0.5, [x, 0, z], "listen", W + (i - 1) * 0.3], [152 + i * 0.4, [x, 0, z], i === 2 ? "raise" : "listen", W + (i - 1) * 0.3]]])),
  },
  cues: [
    { t: 24, id: "wheel" }, { t: 48.6, id: "embers" }, { t: 62.6, id: "call" }, { t: 72.4, id: "answer" },
    { t: 108.8, id: "bolt" }, { t: 110.3, id: "latch" }, { t: 111.5, id: "gate" },
    ...ripples.map((r, index) => ({ t: r.t, id: "ripple", sound: r.id, index })),
    { t: 181.2, id: "sneeze", goat: 0 }, { t: 183.4, id: "sneeze", goat: 1 }, { t: 185.2, id: "sneeze", goat: 3 }, { t: 187.6, id: "sneeze", goat: 2 }, { t: 190.4, id: "sneeze", goat: 0 }, { t: 192.6, id: "sneeze", goat: 3 },
  ],
  lines: [
    { t: 0.8, d: 6.9, imagined: true, he: "ששש… עוד לילה בהר הבית. אני יונתן, ואבא שלי שומר השער. בואו, אראה לכם איך הבוקר מתחיל.", en: "Shh… it's still night on the Temple Mount. I'm Yonatan, and my father keeps this gate. Come, I'll show you how the morning begins." },
    { t: 8.4, d: 8.2, facts: ["tamid-1-4-firelight"], he: "המשנה מספרת: מי שזכה לנקות את המזבח נכנס לבדו, בלי נר ביד. הוא הולך רק לאור האש שעל המזבח.", en: "The Mishnah tells: the priest who won the clearing of the altar goes in alone, no lamp in his hand. He walks by the altar's firelight." },
    { t: 17.3, d: 6.2, facts: ["tamid-1-4-wheel"], he: "עכשיו לא רואים אותו ולא שומעים אותו. כולם מחכים בשקט, כך כתוב במשנה…", en: "Now nobody sees him and nobody hears him. Everyone waits in silence, the Mishnah says…" },
    { t: 24.8, d: 8.6, facts: ["tamid-1-4-wheel"], he: "שמעתם? המשנה אומרת שזה גלגל העץ שעשה בן קטין לכיור. עכשיו כולם יודעים: הגיע הזמן!", en: "Hear that? The Mishnah says it is the wooden wheel Ben Katin made for the laver. Now they all know: it's time!" },
    { t: 36.2, d: 9.4, facts: ["tamid-1-4-climb"], he: "לפי המשנה הוא רוחץ ידיים ורגליים מן הכיור, לוקח את מחתת הכסף ועולה לראש המזבח.", en: "As the Mishnah has it, he washes hands and feet at the laver, takes the silver pan and climbs to the top of the altar." },
    { t: 47.4, d: 6.2, imagined: true, he: "תראו איך הגחלים מתעוררות! עוד רגע גם השמיים יתעוררו.", en: "Look at the embers waking up! In a moment the sky will wake up too." },
    { t: 54.8, d: 6.5, facts: ["tamid-3-2-go"], he: "במשנה, הממונה אומר: צאו וראו אם הגיע הזמן.", en: "In the Mishnah the officer says: go out and see whether the time has come." },
    { t: 62.5, d: 7.6, facts: ["tamid-3-2-barkai"], shout: { he: "בַּרְקַאי!", en: "Barkai!" }, he: "ומי שרואה עונה, כך במשנה: ״ברקאי!״ האור מבריק!", en: "And the one who sees answers, says the Mishnah: “Barkai!” The light is flashing!" },
    { t: 71, d: 10.4, facts: ["tamid-3-2-hebron"], shout: { he: "עד חברון? הֵן!", en: "As far as Hebron? Yes!" }, he: "המשנה מביאה גם את מתיא בן שמואל: האיר כל המזרח, עד חברון? והתשובה: הן!", en: "The Mishnah also gives Matya ben Shmuel: is the whole east lit, as far as Hebron? And the answer: yes!" },
    { t: 83.5, d: 10.5, imagined: true, he: "תראו את האבנים: קודם כחולות, ועכשיו זהב. הכוכבים הולכים לישון.", en: "Look at the stones: blue a moment ago, and now gold. The stars are going to bed." },
    { t: 102.8, d: 8.8, facts: ["tamid-3-7-bolt"], he: "עכשיו השער הגדול של ההיכל. המשנה מספרת: הכהן נכנס מן הפשפש, מגיע לשער הגדול מבפנים, מסיר את הנגר ואת הפותחות, ופותח.", en: "Now the great gate of the Sanctuary. The Mishnah tells: the priest goes in by the small wicket, reaches the great gate from inside, draws the bolt and the latches, and opens." },
    { t: 112.6, d: 8, facts: ["tamid-3-7-sound"], he: "איזה רעש! לפי המשנה, עבודת הבוקר מחכה עד ששומעים את קול השער הגדול נפתח.", en: "What a noise! By the Mishnah, the morning's work waits until the great gate is heard opening." },
    { t: 121.8, d: 6.6, imagined: true, he: "והקול מתגלגל רחוק רחוק… בואו נעוף אחריו!", en: "And the sound rolls far, far away… come, let's fly after it!" },
    { t: 131, d: 9, facts: ["tamid-3-8-sounds"], he: "המשנה אומרת: מיריחו היו שומעים את קול השער הגדול שנפתח. הנה יריחו, למטה בין הדקלים!", en: "The Mishnah says: from Jericho they could hear the great gate opening. There is Jericho, down among the palms!" },
    { t: 141.4, d: 8.2, facts: ["tamid-3-8-sounds"], he: "ועוד קולות מונה המשנה: המגרפה… וגלגל העץ של בן קטין…", en: "The Mishnah counts more sounds: the magrefa… and Ben Katin's wooden wheel…" },
    { t: 150.4, d: 8, facts: ["tamid-3-8-sounds", "yoma-20b-call"], he: "וגביני הכרוז! בתלמוד מסופר שקרא לכהנים, ללוויים ולישראל לעמוד כל אחד במקומו.", en: "And Gevini the herald! The Talmud tells that he called priests, Levites and Israel each to their place." },
    { t: 159, d: 9.2, facts: ["tamid-3-8-sounds"], he: "ועוד במשנה: החליל, הצלצל, השיר והשופר. הכול נשמע עד יריחו.", en: "And more in the Mishnah: the flute, the cymbal, the song and the shofar. All heard as far as Jericho." },
    { t: 169, d: 9.8, facts: ["tamid-3-8-goats"], he: "אפילו ריח הקטורת הגיע רחוק. במשנה, רבי אליעזר בן דגלאי מספר: לבית אבא היו עיזים בהר מכוור…", en: "Even the smell of the incense travelled. In the Mishnah, Rabbi Eliezer ben Diglai tells: my father's house kept goats at Har Mikhvar…" },
    { t: 179.6, d: 8.6, facts: ["tamid-3-8-goats"], he: "…והמשנה ממשיכה: הן היו מתעטשות מריח הקטורת! לבריאות, עיזים!", en: "…and, the Mishnah goes on, they would sneeze from the smell of the incense! Bless you, goats!" },
    { t: 189.4, d: 6.2, imagined: true, he: "זה היה הבוקר שלי. בפעם הבאה אראה לכם עוד.", en: "That was my morning. Next time I'll show you more." },
  ],
  // Glowing things to tap. `spans` are the shots in which each one is in view.
  hotspots: [
    { id: "fire", spans: [[8.6, 16.8], [47.3, 54], [82.4, 102]], pos: [AX, TOP + 3, AZ], sound: "crackle", facts: ["tamid-1-4-firelight"], he: "המערכה, האש שעל המזבח. המשנה אומרת שרק לאורה הוא הולך.", en: "The altar's fire. The Mishnah says its light is all he walks by." },
    { id: "laver", spans: [[24.8, 32.8]], pos: [LAVER[0], LAVER[1] + 3, LAVER[2]], sound: "wheel", facts: ["tamid-1-4-wheel"], he: "הכיור, והגלגל שעשה לו בן קטין. כך במשנה. הקשיבו לחריקה!", en: "The laver, and the wheel Ben Katin made for it, as the Mishnah says. Listen to it creak!" },
    { id: "doors", spans: [[102.4, 130]], pos: [-46.25, F + 8, AZ], sound: "gate", facts: ["tamid-3-7-bolt"], he: "השער הגדול. במשנה: נגר ופותחות, ואז הוא נפתח.", en: "The great gate. In the Mishnah: a bolt and latches, and then it opens." },
    { id: "goats", spans: [[178.8, 196]], pos: [GX + 0.4, GY + 2.3, GZ + 0.3], sound: "sneeze", facts: ["tamid-3-8-goats"], he: "העיזים של הר מכוור, מן המשנה. אפצ'י!", en: "The Mishnah's goats of Har Mikhvar. Achoo!" },
  ],
  ripples,
};
for (const keys of Object.values(chapter.actors)) for (const k of keys) {
  if (Math.abs(k[1][1] - F) < 1e-6) k[1][1] = floorY(k[1][0], k[1][2]);
}
chapter.hotspots.find((h) => h.id === "doors").pos[1] = floorY(-46.25, AZ) + 8;
