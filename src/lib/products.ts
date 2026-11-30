/**
 * Website catalogue for the fictional studio "Sahn Atelier".
 * Built only from the five pieces that are actually modelled in src/three
 * (Riwaq sofa in three layouts, Falaj table, Sidra chair, Wadi rug, Qamar lamp)
 * plus three sets composed from them. No prices, stock or lead times exist.
 * Dimensions are the illustrative model dimensions from catalog.ts.
 */
import { FABRICS, RUGS, WOODS, footprint, type FabricId, type ItemId, type L10n, type LayoutId, type Locale, type PresetId, type RugId, type WoodId } from "./catalog";

export const CATEGORIES = ["seating", "tables", "rugs", "lighting", "sets"] as const;
export type Category = (typeof CATEGORIES)[number];

export const MATERIALS = ["upholstery", "timber", "woven"] as const;
export type MaterialTag = (typeof MATERIALS)[number];

export const SORTS = ["featured", "name", "width-asc", "width-desc"] as const;
export type SortId = (typeof SORTS)[number];

export type FinishKind = "fabric" | "wood" | "rug";

export interface Finish {
  fabric?: FabricId;
  wood?: WoodId;
  rug?: RugId;
}

export interface Product {
  slug: string;
  category: Category;
  /** the modelled piece this product is built from (sets: undefined) */
  piece?: ItemId;
  layout?: LayoutId;
  name: L10n;
  family: L10n;
  short: L10n;
  body: L10n[];
  details: L10n[];
  materials: MaterialTag[];
  finishes: FinishKind[];
  defaults: Finish;
  /** media manifest key for the main image */
  image: string;
  /** a room composition the product appears in */
  room: string;
  preset: PresetId;
  /** sets: component product slugs */
  parts?: string[];
  rank: number;
}

const RIWAQ_BODY: L10n = {
  en: "Low, deep seat modules sit on a recessed timber plinth, so the sofa appears to float a few centimetres above the floor. Arms and the chaise clip to the same seat module, which is why one sofa can be drawn as a two-seat, a three-seat or a corner.",
  ar: "وحدات جلوس منخفضة وعميقة ترتكز على قاعدة خشبية غائرة، فتبدو الكنبة كأنها تطفو فوق الأرض ببضعة سنتيمترات. تتصل الأذرع والمقعد الممتد بوحدة الجلوس نفسها، ولهذا يمكن رسم الكنبة الواحدة بمقعدين أو بثلاثة مقاعد أو على شكل زاوية.",
};
const RIWAQ_DETAILS: L10n[] = [
  { en: "Seat cushions finished with a slim self-piped welt", ar: "وسائد جلوس بحافة مطوّقة رفيعة من القماش نفسه" },
  { en: "Back cushions set at a relaxed tilt", ar: "وسائد ظهر مائلة بزاوية مريحة" },
  { en: "Recessed plinth in the chosen timber", ar: "قاعدة غائرة من الخشب المختار" },
];

export const PRODUCTS: Product[] = [
  {
    slug: "riwaq-three-seat",
    category: "seating",
    piece: "sofa",
    layout: "3",
    name: { en: "Riwaq three-seat sofa", ar: "كنبة «رواق» بثلاثة مقاعد" },
    family: { en: "Riwaq", ar: "رواق" },
    short: { en: "The anchor of a living room: three deep seats on a timber plinth.", ar: "محور غرفة المعيشة: ثلاثة مقاعد عميقة فوق قاعدة خشبية." },
    body: [
      RIWAQ_BODY,
      {
        en: "The three-seat is the proportion we draw most often for a family living room: long enough to lie down on, short enough to face a lounge chair across a low table.",
        ar: "النسخة ذات المقاعد الثلاثة هي النسبة التي نرسمها أكثر من غيرها لغرفة معيشة عائلية: طويلة بما يكفي للاستلقاء، وقصيرة بما يكفي لتقابل كرسي استرخاء عبر طاولة منخفضة.",
      },
    ],
    details: RIWAQ_DETAILS,
    materials: ["upholstery", "timber"],
    finishes: ["fabric", "wood"],
    defaults: { fabric: "chalk", wood: "oak" },
    image: "pack-sofa-3",
    room: "hero-living",
    preset: "courtyard",
    rank: 1,
  },
  {
    slug: "riwaq-two-seat",
    category: "seating",
    piece: "sofa",
    layout: "2",
    name: { en: "Riwaq two-seat sofa", ar: "كنبة «رواق» بمقعدين" },
    family: { en: "Riwaq", ar: "رواق" },
    short: { en: "The same low silhouette, sized for apartments and reading corners.", ar: "الخط المنخفض نفسه، بمقاس يناسب الشقق وزوايا القراءة." },
    body: [
      RIWAQ_BODY,
      {
        en: "Two seats keep the footprint compact enough for an urban flat, while the full seat depth is kept, so it still sits like the larger sofa.",
        ar: "يحافظ المقعدان على مساحة مدمجة تناسب شقق المدينة، مع الإبقاء على عمق الجلوس الكامل، فيبقى الجلوس عليها كالجلوس على الكنبة الأكبر.",
      },
    ],
    details: RIWAQ_DETAILS,
    materials: ["upholstery", "timber"],
    finishes: ["fabric", "wood"],
    defaults: { fabric: "chalk", wood: "oak" },
    image: "pack-sofa-2",
    room: "room-gallery",
    preset: "gallery",
    rank: 4,
  },
  {
    slug: "riwaq-corner",
    category: "seating",
    piece: "sofa",
    layout: "corner",
    name: { en: "Riwaq corner chaise", ar: "كنبة «رواق» الزاوية بمقعد ممتد" },
    family: { en: "Riwaq", ar: "رواق" },
    short: { en: "Three seats and a chaise for gathering, drawn for a majlis.", ar: "ثلاثة مقاعد ومقعد ممتد للتجمّع، مرسومة لمجلس الضيافة." },
    body: [
      RIWAQ_BODY,
      {
        en: "The chaise extends the seat to 160 cm deep at one end, turning the sofa into a place to gather rather than a line of seats. It works best with a rug that reaches under its front edge.",
        ar: "يمدّ المقعد الممتد عمق الجلوس إلى 160 سم عند أحد الطرفين، فتصبح الكنبة مكانًا للتجمّع لا صفًّا من المقاعد. وتبدو في أفضل حالاتها مع سجادة تمتد تحت حافتها الأمامية.",
      },
    ],
    details: RIWAQ_DETAILS,
    materials: ["upholstery", "timber"],
    finishes: ["fabric", "wood"],
    defaults: { fabric: "chalk", wood: "oak" },
    image: "pack-sofa-corner",
    room: "room-majlis",
    preset: "majlis",
    rank: 3,
  },
  {
    slug: "sidra-lounge-chair",
    category: "seating",
    piece: "chair",
    name: { en: "Sidra lounge chair", ar: "كرسي الاسترخاء «سدرة»" },
    family: { en: "Sidra", ar: "سدرة" },
    short: { en: "Sled-shaped timber sides cradle a loose seat and a reclined back.", ar: "جانبان خشبيان على شكل زلّاجة يحتضنان مقعدًا منفصلًا وظهرًا مائلًا." },
    body: [
      {
        en: "Two continuous timber sides, each drawn as a single rounded loop, carry a loose seat cushion and a reclined back. The chair is upholstered in the same fabric family as Riwaq, so the two read as a pair without matching exactly.",
        ar: "جانبان خشبيان متصلان، رُسم كلٌّ منهما كحلقة مستديرة واحدة، يحملان وسادة جلوس منفصلة وظهرًا مائلًا. ويُكسى الكرسي من عائلة أقمشة «رواق» نفسها، فيبدوان ثنائيًا متناسقًا دون تطابق تام.",
      },
      {
        en: "Angled towards the sofa across a low table, it closes a conversation group without blocking the walkway.",
        ar: "حين يُدار نحو الكنبة عبر طاولة منخفضة، يُكمل حلقة الحديث دون أن يسدّ الممر.",
      },
    ],
    details: [
      { en: "Rounded, bevelled side frames", ar: "إطارات جانبية مستديرة ومشطوفة الحواف" },
      { en: "Reclined back cushion", ar: "وسادة ظهر مائلة" },
      { en: "Rotates in 15° steps in the room planner", ar: "يدور بخطوات من 15° في مخطِّط الغرفة" },
    ],
    materials: ["upholstery", "timber"],
    finishes: ["fabric", "wood"],
    defaults: { fabric: "chalk", wood: "oak" },
    image: "pack-chair",
    room: "hero-living",
    preset: "courtyard",
    rank: 2,
  },
  {
    slug: "falaj-low-table",
    category: "tables",
    piece: "table",
    name: { en: "Falaj low table", ar: "الطاولة المنخفضة «فلج»" },
    family: { en: "Falaj", ar: "فلج" },
    short: { en: "A softly radiused top on two slab legs and a low stretcher.", ar: "سطح بحواف مستديرة ناعمة فوق ساقين لوحيتين وعارض منخفض." },
    body: [
      {
        en: "Named after the channels that carry water through an oasis, Falaj is a long, low table with a softly radiused top resting on two slab legs. A low stretcher between the legs holds books and keeps the top clear.",
        ar: "سُمّيت «فلج» على اسم القنوات التي تحمل الماء عبر الواحة، وهي طاولة طويلة منخفضة بسطح ذي حواف مستديرة ناعمة يرتكز على ساقين لوحيتين. ويحمل عارضٌ منخفض بين الساقين الكتب ويُبقي السطح خاليًا.",
      },
      {
        en: "At 34 cm high it sits just below the Riwaq seat, so it can be reached from the sofa without leaning forward.",
        ar: "بارتفاع 34 سم تأتي أدنى قليلًا من مقعد «رواق»، فيمكن الوصول إليها من الكنبة دون الانحناء إلى الأمام.",
      },
    ],
    details: [
      { en: "Bevelled edge profile", ar: "حافة مشطوفة" },
      { en: "Book-matched top look", ar: "سطح بمظهر العروق المتناظرة" },
      { en: "Styled with a ceramic vessel and books (styling only)", ar: "معروضة مع إناء خزفي وكتب (للتنسيق فقط)" },
    ],
    materials: ["timber"],
    finishes: ["wood"],
    defaults: { wood: "walnut" },
    image: "pack-table",
    room: "room-gallery",
    preset: "gallery",
    rank: 5,
  },
  {
    slug: "wadi-flatweave-rug",
    category: "rugs",
    piece: "rug",
    name: { en: "Wadi flat-woven rug", ar: "سجادة «وادي» المنسوجة المسطّحة" },
    family: { en: "Wadi", ar: "وادي" },
    short: { en: "A low flat-weave with a framed border, in three colourways.", ar: "نسيج مسطّح منخفض بإطار محدَّد، بثلاث تشكيلات لونية." },
    body: [
      {
        en: "A low flat-weave with a framed border that anchors a seating group without adding visual weight. The border is set in from the edge so the field reads as a calm plane, like the floor of a dry valley after which it is named.",
        ar: "نسيج مسطّح منخفض بإطار محدّد يثبّت مجموعة الجلوس دون أن يضيف ثقلًا بصريًا. يبتعد الإطار قليلًا عن الحافة فتبدو الأرضية مساحة هادئة، كقاع الوادي الجاف الذي سُمّيت باسمه.",
      },
      {
        en: "At 280 × 190 cm it is sized so the front feet of a three-seat sofa and a lounge chair can rest on it together.",
        ar: "بمقاس 280 × 190 سم صُمّمت لتستقر عليها معًا الأرجل الأمامية لكنبة بثلاثة مقاعد وكرسي استرخاء.",
      },
    ],
    details: [
      { en: "Three colourways", ar: "ثلاث تشكيلات لونية" },
      { en: "Woven texture with inset border lines", ar: "ملمس منسوج مع خطوط إطار داخلية" },
      { en: "Moves independently of the table in the planner", ar: "تتحرك بشكل مستقل عن الطاولة في المخطِّط" },
    ],
    materials: ["woven"],
    finishes: ["rug"],
    defaults: { rug: "oat" },
    image: "pack-rug",
    room: "room-courtyard-alt",
    preset: "courtyard",
    rank: 6,
  },
  {
    slug: "qamar-floor-lamp",
    category: "lighting",
    piece: "lamp",
    name: { en: "Qamar floor lamp", ar: "المصباح الأرضي «قمر»" },
    family: { en: "Qamar", ar: "قمر" },
    short: { en: "A slender stem and a linen-look drum shade on a turned timber base.", ar: "ساق نحيلة وغطاء أسطواني بمظهر الكتان فوق قاعدة خشبية مخروطة." },
    body: [
      {
        en: "A slender stem rises from a weighted, turned timber base to a linen-look drum shade. In the evening the shade glows warm and low, which is why we place it at the end of a sofa rather than in the middle of a room.",
        ar: "ترتفع ساق نحيلة من قاعدة خشبية مخروطة مثقّلة إلى غطاء أسطواني بمظهر الكتان. في المساء يتوهّج الغطاء بدفء وانخفاض، ولهذا نضعه عند طرف الكنبة لا في وسط الغرفة.",
      },
    ],
    details: [
      { en: "Weighted round base", ar: "قاعدة دائرية مثقّلة" },
      { en: "Linen-look drum shade", ar: "غطاء أسطواني بمظهر الكتان" },
      { en: "Base follows the chosen timber", ar: "تتبع القاعدة الخشب المختار" },
    ],
    materials: ["timber"],
    finishes: ["wood"],
    defaults: { wood: "oak" },
    image: "pack-lamp",
    room: "room-majlis",
    preset: "majlis",
    rank: 7,
  },
  {
    slug: "courtyard-living-set",
    category: "sets",
    name: { en: "Courtyard living set", ar: "طقم معيشة «الفناء»" },
    family: { en: "Set", ar: "طقم" },
    short: { en: "Three-seat Riwaq, Sidra chair, Falaj table, Wadi rug and Qamar lamp.", ar: "كنبة «رواق» بثلاثة مقاعد وكرسي «سدرة» وطاولة «فلج» وسجادة «وادي» ومصباح «قمر»." },
    body: [
      {
        en: "The complete living-room group as we drew it for the Courtyard House: a three-seat sofa facing a lounge chair across a low table, all held together by one rug, with the lamp at the sofa's end.",
        ar: "مجموعة غرفة المعيشة الكاملة كما رسمناها لـ«بيت الفناء»: كنبة بثلاثة مقاعد تقابل كرسي استرخاء عبر طاولة منخفضة، تجمعها سجادة واحدة، والمصباح عند طرف الكنبة.",
      },
    ],
    details: [
      { en: "Bouclé Chalk with Natural Oak and the Oat & Ink rug", ar: "بوكليه طباشيري مع سنديان طبيعي وسجادة «شوفان وحبر»" },
      { en: "Opens in the planner exactly as composed", ar: "تُفتح في المخطِّط كما رُتّبت تمامًا" },
    ],
    materials: ["upholstery", "timber", "woven"],
    finishes: ["fabric", "wood", "rug"],
    defaults: { fabric: "chalk", wood: "oak", rug: "oat" },
    image: "hero-living",
    room: "hero-living",
    preset: "courtyard",
    parts: ["riwaq-three-seat", "sidra-lounge-chair", "falaj-low-table", "wadi-flatweave-rug", "qamar-floor-lamp"],
    rank: 0,
  },
  {
    slug: "gallery-apartment-set",
    category: "sets",
    name: { en: "Gallery apartment set", ar: "طقم «شقة المعرض»" },
    family: { en: "Set", ar: "طقم" },
    short: { en: "Two-seat Riwaq, Sidra, Falaj, Wadi and Qamar, sized for a compact flat.", ar: "«رواق» بمقعدين مع «سدرة» و«فلج» و«وادي» و«قمر» بمقاس يناسب شقة مدمجة." },
    body: [
      {
        en: "A compact arrangement for a city apartment: the two-seat Riwaq in charcoal herringbone against pale terrazzo, with walnut and the sage rug.",
        ar: "ترتيب مدمج لشقة في المدينة: «رواق» بمقعدين بنقشة عظم السمكة الفحمية على أرضية تيرازو فاتحة، مع خشب الجوز وسجادة المريمية.",
      },
    ],
    details: [
      { en: "Herringbone Charcoal, Walnut, Sage Stripe rug", ar: "فحمي بنقشة عظم السمكة، جوز، سجادة خطوط المريمية" },
      { en: "Opens in the planner exactly as composed", ar: "تُفتح في المخطِّط كما رُتّبت تمامًا" },
    ],
    materials: ["upholstery", "timber", "woven"],
    finishes: ["fabric", "wood", "rug"],
    defaults: { fabric: "charcoal", wood: "walnut", rug: "sage" },
    image: "room-gallery",
    room: "room-gallery",
    preset: "gallery",
    parts: ["riwaq-two-seat", "sidra-lounge-chair", "falaj-low-table", "wadi-flatweave-rug", "qamar-floor-lamp"],
    rank: 8,
  },
  {
    slug: "majlis-corner-set",
    category: "sets",
    name: { en: "Majlis corner set", ar: "طقم «زاوية المجلس»" },
    family: { en: "Set", ar: "طقم" },
    short: { en: "Corner Riwaq with Sidra, Falaj, Wadi and Qamar for gathering.", ar: "«رواق» الزاوية مع «سدرة» و«فلج» و«وادي» و«قمر» للتجمّع." },
    body: [
      {
        en: "A generous corner arrangement for a majlis: the Riwaq corner chaise in olive wool-look twill, smoked oak, the rust rug and Qamar glowing at evening.",
        ar: "ترتيب زاوية واسع لمجلس الضيافة: «رواق» الزاوية بنسيج تويل زيتوني بمظهر الصوف، وسنديان مدخّن، والسجادة الصدئية، و«قمر» يتوهّج في المساء.",
      },
    ],
    details: [
      { en: "Wool Olive, Smoked Oak, Rust Field rug", ar: "صوف زيتوني، سنديان مُدخَّن، سجادة الحقل الصدئي" },
      { en: "Opens in the planner exactly as composed", ar: "تُفتح في المخطِّط كما رُتّبت تمامًا" },
    ],
    materials: ["upholstery", "timber", "woven"],
    finishes: ["fabric", "wood", "rug"],
    defaults: { fabric: "olive", wood: "smoked", rug: "rust" },
    image: "room-majlis",
    room: "room-majlis",
    preset: "majlis",
    parts: ["riwaq-corner", "sidra-lounge-chair", "falaj-low-table", "wadi-flatweave-rug", "qamar-floor-lamp"],
    rank: 9,
  },
];

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

/** Illustrative model dimensions (cm). Sets have none. */
export function dimsOf(p: Product) {
  if (!p.piece) return null;
  return footprint(p.piece, p.layout ?? "3");
}

/** Width used for sorting (sets: widest part). */
export function sortWidth(p: Product): number {
  const d = dimsOf(p);
  if (d) return d.w;
  return Math.max(...(p.parts ?? []).map((s) => sortWidth(productBySlug(s)!)));
}

export function normaliseFinish(p: Product, f: Finish): Finish {
  const out: Finish = {};
  if (p.finishes.includes("fabric")) out.fabric = f.fabric && FABRICS.some((x) => x.id === f.fabric) ? f.fabric : p.defaults.fabric;
  if (p.finishes.includes("wood")) out.wood = f.wood && WOODS.some((x) => x.id === f.wood) ? f.wood : p.defaults.wood;
  if (p.finishes.includes("rug")) out.rug = f.rug && RUGS.some((x) => x.id === f.rug) ? f.rug : p.defaults.rug;
  return out;
}

/** Query string that opens the room planner with this product's preset and finish. */
export function plannerQuery(p: Product, f: Finish = {}): string {
  const q = new URLSearchParams();
  q.set("room", p.preset);
  const nf = normaliseFinish(p, f);
  if (nf.fabric) q.set("fabric", nf.fabric);
  if (nf.wood) q.set("wood", nf.wood);
  if (nf.rug) q.set("rug", nf.rug);
  if (p.layout) q.set("sofa", p.layout);
  return q.toString();
}

export function finishLabel(p: Product, f: Finish, locale: Locale): string {
  const nf = normaliseFinish(p, f);
  const parts: string[] = [];
  if (nf.fabric) parts.push(FABRICS.find((x) => x.id === nf.fabric)!.name[locale]);
  if (nf.wood) parts.push(WOODS.find((x) => x.id === nf.wood)!.name[locale]);
  if (nf.rug) parts.push(RUGS.find((x) => x.id === nf.rug)!.name[locale]);
  return parts.join(" · ");
}

/** Products that share a modelled piece or appear in the same set. */
export function related(p: Product): Product[] {
  const sets = PRODUCTS.filter((s) => s.parts?.includes(p.slug));
  const siblings = p.parts ? p.parts.map((s) => productBySlug(s)!) : PRODUCTS.filter((x) => x.slug !== p.slug && x.piece && x.piece === p.piece);
  const seen = new Set<string>([p.slug]);
  return [...siblings, ...sets].filter((x) => (seen.has(x.slug) ? false : (seen.add(x.slug), true))).slice(0, 4);
}
