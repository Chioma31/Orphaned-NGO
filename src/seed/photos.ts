import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/*
 * Real photos for the seed. Put the files in /photos (git-ignored; partner
 * logos in /photos/logo). Each image slot in the seed is looked up here by
 * its key; a slot with no entry, or whose file is missing, gets the plain
 * placeholder instead.
 */

export const PHOTOS_DIR = path.resolve(process.cwd(), "photos");

interface Photo {
  file: string;
  alt: string;
}

const photo = (file: string, alt: string): Photo => ({ file, alt });

// One entry per distinct photo, reused below by name.
const P = {
  standBack: photo("ansis-kancs-n4imQF13Oys-unsplash.jpg", "A woman raises her hand to say stop"),
  hoodedChildren: photo("aoun-abbas-ongY_O7YwWE-unsplash.jpg", "A group of children in hooded jackets"),
  mealTime: photo("bailey-torres-JBoY-wEkpOs-unsplash.jpg", "Children receiving snacks and balloons"),
  childAtHome: photo("bill-wegener--F9NSTwlnjo-unsplash.jpg", "A small child standing by an old armchair at home"),
  carryingLoad: photo("dulana-kodithuwakku-0R-rPOSUyxw-unsplash.jpg", "Three boys carrying a heavy sack together"),
  boundHands: photo("engin-akyurt-l1clu1ZKjSw-unsplash.jpg", "Hands bound with rope"),
  classroom: photo("hossein-azarbad-1IQJ1sB1T00-unsplash.jpg", "Children in winter coats sitting in a classroom"),
  sharedMeal: photo("imdadul-hussain-YiA4wqVpLQQ-unsplash.jpg", "Children sharing a meal at a long table"),
  underBridge: photo("khalil-radi-UP2aW5IBwes-unsplash.jpg", "People sheltering under a city flyover"),
  wordsAbuse: photo(
    "kogulanath-ayappan-UG5MEcH7qpA-unsplash.jpg",
    "A woman holding a sign that says words are abusive",
  ),
  queue: photo("lei-hwang-DfGXvP4jl8Q-unsplash.jpg", "Children queueing with bowls for food"),
  camp: photo("lothar-boris-piltz-Wyh_NAMDqHo-unsplash.jpg", "A makeshift camp of tents and belongings"),
  tentCamp: photo("mohammed-ibrahim-0cc3OC2ourE-unsplash.jpg", "Children playing between tents in a camp"),
  ruins: photo("mohammed-ibrahim-z2DYcTwYG3c-unsplash.jpg", "Families living in a bomb-damaged building"),
  childAlone: photo("muhammad-muzamil-7S9x9US26Ow-unsplash.jpg", "A young child sitting alone with cooking pots"),
  silenced: photo("sander-sammy-lSQ1JVzj7bM-unsplash.jpg", "A man covering a frightened woman's mouth"),
  crowd: photo("sanjoy-sadhukhan-3QNEf_oN-WI-unsplash.jpg", "A crowd of children sitting close together"),
  smile: photo("sanjoy-sadhukhan-WhE7KK-HPmY-unsplash.jpg", "A smiling boy holding a snack"),
  running: photo("seth-doyle-zf9_yiAekJs-unsplash.jpg", "Children running happily down a village path"),
  openHands: photo("severina-seidl-onS48FS5lZY-unsplash.jpg", "One open hand reaching towards another"),
  friends: photo("siddhant-soni-CvqCzwVOhCM-unsplash.jpg", "Five children hugging and smiling"),
  hopeful: photo("simon-reza-jQhgDnovqhw-unsplash.jpg", "A smiling boy sitting on the ground"),
  survivor: photo("sinitta-leunen-rRAT2lIQyIk-unsplash.jpg", "A young woman looking straight ahead"),
  strength: photo("sneha-sivarajan-AhfrQsQkceU-unsplash.jpg", "A young woman in a headscarf"),
  studying: photo("stijn-kleerebezem-bsk8f6BVSHc-unsplash.jpg", "A boy writing in a notebook outdoors"),
  hiding: photo("tarun-savvy-sjSrYns52jI-unsplash.jpg", "A child covering her face with her hands"),
  supplies: photo("wanman-uthmaniyyah-9T1OlfmYicY-unsplash.jpg", "Two children sitting with relief supplies"),
  gathering: photo("yannis-h-uaPaEM7MiQQ-unsplash.jpg", "Children gathered on the floor for a session"),
  helpingHand: photo("zulfugar-karimov-ESDWkTLhgn4-unsplash.jpg", "One hand holding another"),
};

const logo = (file: string, name: string): Photo => ({ file: `logo/${file}`, alt: `${name} logo` });

/** Seed image key → photo. Keys are the first argument the seed passes to `createImage`. */
const MAP: Record<string, Photo> = {
  // Site
  "Hero photo": P.friends,
  "Foundation team with community members": P.gathering,

  // Home gallery (also the pool for project and blog galleries)
  "Children at Safe Haven home": P.classroom,
  "Back-to-school day": P.studying,
  "Relief distribution in camp": P.supplies,
  "Counselling session": P.helpingHand,
  "Foster family visit": P.smile,
  "Learning space in camp": P.tentCamp,
  "Health check day": P.mealTime,
  "Skills training class": P.hoodedChildren,
  "Community protection meeting": P.queue,
  "Early learning centre": P.crowd,
  "Volunteers day": P.running,
  "Family reunion": P.hopeful,

  // Projects
  "Safe Haven Children's Home": P.childAtHome,
  "Survivor Shelter and Healing": P.strength,
  "Displaced Families Relief": P.camp,
  "Back to School for Orphans": P.studying,
  "Trauma Counselling Network": P.helpingHand,
  "Foster Family Programme": P.friends,
  "Skills for Young Survivors": P.survivor,
  "Child Protection Helpline": P.wordsAbuse,
  "Camp Learning Spaces": P.tentCamp,
  "Nutrition for Orphans": P.sharedMeal,
  "Reuniting Displaced Families": P.supplies,
  "Legal Aid for Abuse Survivors": P.standBack,
  "Orphan Health Clinic Days": P.mealTime,
  "Livelihoods for Displaced Parents": P.carryingLoad,
  "Community Child Protection": P.queue,
  "Early Learning for Orphans": P.crowd,
  "Psychosocial Support in Camps": P.openHands,
  "Shelter Repairs for Displaced Families": P.ruins,
  "Founding Outreach": P.hoodedChildren,

  // Blog
  "Ten Years of Love Without Bias": P.running,
  "How Musa Found a Home Again": P.hopeful,
  "Opening Our New Survivor Shelter": P.childAlone,

  // Advocacy posters
  "Every Child Deserves a Family campaign poster": P.smile,
  "End Child Abuse campaign poster": P.hiding,
  "Protect Displaced Children campaign poster": P.underBridge,
  "Justice for Survivors campaign poster": P.silenced,
  "Education Is a Right campaign poster": P.gathering,
  "Healing After Trauma campaign poster": P.openHands,
  "Care Without Bias campaign poster": P.classroom,
  "Stop Child Trafficking campaign poster": P.boundHands,
  "Safe Shelter for All campaign poster": P.ruins,

  // Partner logos
  "Elrha logo": logo("Elrha logo.svg", "Elrha"),
  "GBV AoR logo": logo("GBV-AOR_logo.png", "GBV Area of Responsibility"),
  "Malteser International logo": logo("malteser_logo.svg", "Malteser International"),
  "UNFPA logo": logo("UNFPA logo.svg", "UNFPA"),
  "WRAPA logo": logo("wrapa-logo.png", "WRAPA"),
};

/** Case-insensitive, so "End child abuse" and "End Child Abuse" match. */
const LOOKUP = new Map(Object.entries(MAP).map(([key, value]) => [key.toLowerCase(), value]));

/**
 * The photo for a seed image key, resized for the web (photos to 2400px
 * JPEG, logos to 600px PNG), or null when there is none.
 */
export async function loadPhoto(key: string) {
  const entry = LOOKUP.get(key.toLowerCase());
  if (!entry) return null;
  const source = path.join(PHOTOS_DIR, entry.file);
  const exists = await fs.stat(source).then(
    () => true,
    () => false,
  );
  if (!exists) return null;

  const isLogo = entry.file.startsWith("logo/");
  const image = sharp(source, { density: 300 }).rotate();
  const data = isLogo
    ? await image.resize({ width: 600, withoutEnlargement: false }).png().toBuffer()
    : await image
        .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 82, mozjpeg: true })
        .toBuffer();
  const name = `${path
    .parse(entry.file)
    .name.replace(/[^\w-]+/g, "-")
    .toLowerCase()}.${isLogo ? "png" : "jpg"}`;
  return { file: entry.file, alt: entry.alt, data, name, mimetype: isLogo ? "image/png" : "image/jpeg" };
}
