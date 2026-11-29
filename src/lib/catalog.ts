/**
 * Synthetic catalogue for the fictional studio "Sahn Atelier".
 * Every product, material and dimension here is invented for an IYC concept demo.
 * Dimensions are ILLUSTRATIVE MODEL DIMENSIONS used to build the 3D scene —
 * they are not product specifications.
 */

export type Locale = "en" | "ar";
export type L10n = Record<Locale, string>;

export const ITEM_IDS = ["sofa", "table", "chair", "rug", "lamp"] as const;
export type ItemId = (typeof ITEM_IDS)[number];

export const FABRIC_IDS = ["chalk", "sand", "olive", "clay", "charcoal"] as const;
export type FabricId = (typeof FABRIC_IDS)[number];

export const WOOD_IDS = ["oak", "smoked", "walnut", "ash"] as const;
export type WoodId = (typeof WOOD_IDS)[number];

export const RUG_IDS = ["oat", "rust", "sage"] as const;
export type RugId = (typeof RUG_IDS)[number];

export const LIGHT_IDS = ["morning", "golden", "evening"] as const;
export type LightId = (typeof LIGHT_IDS)[number];

export const LAYOUT_IDS = ["2", "3", "corner"] as const;
export type LayoutId = (typeof LAYOUT_IDS)[number];

export const VIEW_IDS = ["three", "lounge", "window", "top"] as const;
export type ViewId = (typeof VIEW_IDS)[number];

export const PRESET_IDS = ["courtyard", "gallery", "majlis"] as const;
export type PresetId = (typeof PRESET_IDS)[number];

export type Weave = "boucle" | "linen" | "twill" | "basket" | "herringbone";

export interface Fabric {
  id: FabricId;
  name: L10n;
  note: L10n;
  color: string;
  weave: Weave;
  code: string;
}

export interface Wood {
  id: WoodId;
  name: L10n;
  note: L10n;
  color: string;
  grain: string;
  code: string;
}

export interface RugPalette {
  id: RugId;
  name: L10n;
  note: L10n;
  field: string;
  border: string;
  accent: string;
  code: string;
}

export interface LightMood {
  id: LightId;
  name: L10n;
  note: L10n;
}

export const FABRICS: Fabric[] = [
  {
    id: "chalk",
    name: { en: "Bouclé Chalk", ar: "بوكليه طباشيري" },
    note: { en: "Looped wool-look bouclé, soft matte highlight.", ar: "نسيج بوكليه بحلقات صغيرة بمظهر صوفي ولمعة مطفأة ناعمة." },
    color: "#e6dfd2",
    weave: "boucle",
    code: "BC-01",
  },
  {
    id: "sand",
    name: { en: "Linen Sand", ar: "كتان رملي" },
    note: { en: "Plain-weave linen-look with natural slub.", ar: "نسج سادة بمظهر الكتان مع عُقد طبيعية في الخيط." },
    color: "#c9b497",
    weave: "linen",
    code: "LN-04",
  },
  {
    id: "olive",
    name: { en: "Wool Olive", ar: "صوف زيتوني" },
    note: { en: "Dense twill with a diagonal rib.", ar: "نسج تويل كثيف بخطوط مائلة بارزة." },
    color: "#6d6a49",
    weave: "twill",
    code: "WT-12",
  },
  {
    id: "clay",
    name: { en: "Woven Clay", ar: "نسيج طيني" },
    note: { en: "Basket weave in fired terracotta tones.", ar: "نسج سلّي بدرجات الطين المحروق." },
    color: "#a45c40",
    weave: "basket",
    code: "BW-07",
  },
  {
    id: "charcoal",
    name: { en: "Herringbone Charcoal", ar: "فحمي بنقشة عظم السمكة" },
    note: { en: "Tight herringbone, deep graphite.", ar: "نقشة عظم السمكة المتقاربة بلون الغرافيت العميق." },
    color: "#3c3936",
    weave: "herringbone",
    code: "HB-09",
  },
];

export const WOODS: Wood[] = [
  {
    id: "oak",
    name: { en: "Natural Oak", ar: "سنديان طبيعي" },
    note: { en: "Pale, straight grain, oiled finish look.", ar: "لون فاتح وعروق مستقيمة بمظهر التشطيب الزيتي." },
    color: "#c39a6b",
    grain: "#9c7348",
    code: "OK-N",
  },
  {
    id: "smoked",
    name: { en: "Smoked Oak", ar: "سنديان مُدخَّن" },
    note: { en: "Warm mid-brown, softened figure.", ar: "بني متوسط دافئ بعروق هادئة." },
    color: "#7d5c40",
    grain: "#5a3f2a",
    code: "OK-S",
  },
  {
    id: "walnut",
    name: { en: "Walnut", ar: "جوز" },
    note: { en: "Rich chocolate tone with lively figure.", ar: "لون شوكولاتي غني بعروق حيوية." },
    color: "#5d3c29",
    grain: "#3e2517",
    code: "WN-A",
  },
  {
    id: "ash",
    name: { en: "Ebonised Ash", ar: "دردار مُسوَّد" },
    note: { en: "Near-black stain, open grain still visible.", ar: "صبغة قريبة من الأسود مع بقاء العروق المفتوحة ظاهرة." },
    color: "#2e2824",
    grain: "#171310",
    code: "AS-E",
  },
];

export const RUGS: RugPalette[] = [
  {
    id: "oat",
    name: { en: "Oat & Ink", ar: "شوفان وحبر" },
    note: { en: "Undyed field, thin ink border.", ar: "أرضية بلون طبيعي وإطار رفيع بلون الحبر." },
    field: "#cfc1a7",
    border: "#3a332d",
    accent: "#b7a98f",
    code: "RG-OI",
  },
  {
    id: "rust",
    name: { en: "Rust Field", ar: "حقل صدئي" },
    note: { en: "Terracotta field with chalk lines.", ar: "أرضية تراكوتا بخطوط طباشيرية." },
    field: "#9c5236",
    border: "#e3d6c2",
    accent: "#7f3f28",
    code: "RG-RF",
  },
  {
    id: "sage",
    name: { en: "Sage Stripe", ar: "خطوط المريمية" },
    note: { en: "Muted green with a tonal stripe.", ar: "أخضر هادئ بخطوط من نفس الدرجة." },
    field: "#8a8c6c",
    border: "#5e604a",
    accent: "#a2a483",
    code: "RG-SS",
  },
];

export const LIGHTS: LightMood[] = [
  { id: "morning", name: { en: "Morning light", ar: "ضوء الصباح" }, note: { en: "Cool daylight, lamp off.", ar: "ضوء نهار بارد والمصباح مطفأ." } },
  { id: "golden", name: { en: "Golden hour", ar: "الساعة الذهبية" }, note: { en: "Low warm sun, lamp low.", ar: "شمس منخفضة دافئة ومصباح خافت." } },
  { id: "evening", name: { en: "Evening lamp", ar: "مصباح المساء" }, note: { en: "Dim room, warm lamp.", ar: "غرفة خافتة ومصباح دافئ." } },
];

export const LAYOUTS: { id: LayoutId; name: L10n; code: string }[] = [
  { id: "2", name: { en: "Two-seat", ar: "مقعدان" }, code: "R2" },
  { id: "3", name: { en: "Three-seat", ar: "ثلاثة مقاعد" }, code: "R3" },
  { id: "corner", name: { en: "Corner chaise", ar: "زاوية بمقعد ممتد" }, code: "RL" },
];

export const VIEWS: { id: ViewId; name: L10n }[] = [
  { id: "three", name: { en: "Three-quarter", ar: "منظور جانبي" } },
  { id: "lounge", name: { en: "Eye level", ar: "بمستوى النظر" } },
  { id: "window", name: { en: "Window corner", ar: "زاوية النافذة" } },
  { id: "top", name: { en: "Overhead", ar: "من الأعلى" } },
];

/* ---------- Illustrative model geometry (centimetres) ---------- */

export const SOFA_SEAT_W = 84;
export const SOFA_ARM_W = 16;
export const SOFA_DEPTH = 96;
export const CHAISE_DEPTH = 160;

/** Footprint at rotation 0. w along room x, d along room z. */
export function footprint(item: ItemId, layout: LayoutId): { w: number; d: number; h: number } {
  switch (item) {
    case "sofa": {
      if (layout === "corner") return { w: SOFA_SEAT_W * 3 + SOFA_ARM_W * 2, d: CHAISE_DEPTH, h: 78 };
      const seats = layout === "2" ? 2 : 3;
      return { w: SOFA_SEAT_W * seats + SOFA_ARM_W * 2, d: SOFA_DEPTH, h: 78 };
    }
    case "table":
      return { w: 120, d: 70, h: 34 };
    case "chair":
      return { w: 76, d: 82, h: 72 };
    case "rug":
      return { w: 280, d: 190, h: 1.2 };
    case "lamp":
      return { w: 44, d: 44, h: 158 };
  }
}

export interface Placement {
  x: number; // cm from left wall to item centre
  z: number; // cm from back wall to item centre
  r: number; // degrees, multiple of 15
}

export type WindowSpec = { wall: "left" | "back" | "right"; offset: number; width: number; height: number; sill: number; arch: boolean };

export interface Preset {
  id: PresetId;
  name: L10n;
  blurb: L10n;
  room: { w: number; d: number; h: number };
  wall: string;
  floor: "oak-plank" | "terrazzo" | "limestone";
  floorName: L10n;
  wallName: L10n;
  windows: WindowSpec[];
  niches: { wall: "back"; offset: number; width: number; height: number }[];
  defaults: {
    fabric: FabricId;
    wood: WoodId;
    rug: RugId;
    light: LightId;
    layout: LayoutId;
    view: ViewId;
    items: Record<ItemId, Placement>;
  };
}

export const PRESETS: Preset[] = [
  {
    id: "courtyard",
    name: { en: "Courtyard House", ar: "بيت الفناء" },
    blurb: {
      en: "Lime plaster, wide oak boards and an arched opening to an imagined courtyard.",
      ar: "جصّ جيري وألواح سنديان عريضة وفتحة مقوّسة تطل على فناء متخيَّل.",
    },
    room: { w: 620, d: 480, h: 300 },
    wall: "#e9dfd0",
    floor: "oak-plank",
    floorName: { en: "Wide oak boards", ar: "ألواح سنديان عريضة" },
    wallName: { en: "Warm lime plaster", ar: "جصّ جيري دافئ" },
    windows: [{ wall: "left", offset: 250, width: 150, height: 230, sill: 0, arch: true }],
    niches: [],
    defaults: {
      fabric: "chalk",
      wood: "oak",
      rug: "oat",
      light: "golden",
      layout: "3",
      view: "three",
      items: {
        sofa: { x: 330, z: 78, r: 0 },
        table: { x: 330, z: 220, r: 0 },
        chair: { x: 150, z: 300, r: 60 },
        rug: { x: 330, z: 210, r: 0 },
        lamp: { x: 525, z: 70, r: 0 },
      },
    },
  },
  {
    id: "gallery",
    name: { en: "Gallery Apartment", ar: "شقة المعرض" },
    blurb: {
      en: "A pale terrazzo floor, tall window and a compact two-seat arrangement for an urban flat.",
      ar: "أرضية تيرازو فاتحة ونافذة طويلة وترتيب مدمج بمقعدين لشقة في المدينة.",
    },
    room: { w: 540, d: 420, h: 290 },
    wall: "#ece9e2",
    floor: "terrazzo",
    floorName: { en: "Pale terrazzo", ar: "تيرازو فاتح" },
    wallName: { en: "Chalk-white plaster", ar: "جصّ أبيض طباشيري" },
    windows: [{ wall: "back", offset: 120, width: 120, height: 220, sill: 30, arch: false }],
    niches: [],
    defaults: {
      fabric: "charcoal",
      wood: "walnut",
      rug: "sage",
      light: "morning",
      layout: "2",
      view: "three",
      items: {
        sofa: { x: 370, z: 66, r: 0 },
        table: { x: 360, z: 200, r: 0 },
        chair: { x: 160, z: 250, r: 75 },
        rug: { x: 330, z: 205, r: 0 },
        lamp: { x: 500, z: 50, r: 0 },
      },
    },
  },
  {
    id: "majlis",
    name: { en: "Majlis Salon", ar: "مجلس الضيافة" },
    blurb: {
      en: "Sun-baked clay plaster, limestone flags and a generous corner seat for gathering.",
      ar: "جصّ بلون الطين المشمس وبلاط حجر جيري ومقعد زاوية واسع للتجمّع.",
    },
    room: { w: 680, d: 520, h: 320 },
    wall: "#d9b9a0",
    floor: "limestone",
    floorName: { en: "Honed limestone", ar: "حجر جيري مصقول" },
    wallName: { en: "Clay plaster", ar: "جصّ طيني" },
    windows: [{ wall: "right", offset: 300, width: 140, height: 240, sill: 0, arch: true }],
    niches: [
      { wall: "back", offset: 150, width: 90, height: 200 },
      { wall: "back", offset: 530, width: 90, height: 200 },
    ],
    defaults: {
      fabric: "olive",
      wood: "smoked",
      rug: "rust",
      light: "evening",
      layout: "corner",
      view: "three",
      items: {
        sofa: { x: 330, z: 100, r: 0 },
        table: { x: 300, z: 280, r: 0 },
        chair: { x: 540, z: 360, r: 300 },
        rug: { x: 320, z: 270, r: 0 },
        lamp: { x: 140, z: 60, r: 0 },
      },
    },
  },
];

export const PRODUCTS: {
  id: ItemId;
  name: L10n;
  kind: L10n;
  body: L10n;
  details: L10n[];
  code: string;
}[] = [
  {
    id: "sofa",
    name: { en: "Riwaq", ar: "رِواق" },
    kind: { en: "Modular sofa", ar: "كنبة معيارية" },
    body: {
      en: "Low, deep seat modules on a recessed timber plinth. Arms and a chaise clip to the same seat module, so a two-seat can grow into a corner.",
      ar: "وحدات جلوس منخفضة وعميقة فوق قاعدة خشبية غائرة. تتصل الأذرع والمقعد الممتد بالوحدة نفسها، فيتحوّل المقعد المزدوج إلى زاوية.",
    },
    details: [
      { en: "Piped seat cushions with a contrast welt", ar: "وسائد جلوس بحواف مُطوَّقة وشريط متباين" },
      { en: "Back cushions set at a relaxed tilt", ar: "وسائد ظهر بميلان مريح" },
      { en: "Recessed plinth in the selected timber", ar: "قاعدة غائرة من الخشب المختار" },
    ],
    code: "RWQ",
  },
  {
    id: "table",
    name: { en: "Falaj", ar: "فَلَج" },
    kind: { en: "Low table", ar: "طاولة منخفضة" },
    body: {
      en: "A softly radiused top on two slab legs joined by a low stretcher, named after the channels that carry water through an oasis.",
      ar: "سطح بحواف مستديرة ناعمة فوق ساقين لوحيتين يربطهما عارض منخفض، وسُمّيت على اسم القنوات التي تحمل الماء عبر الواحة.",
    },
    details: [
      { en: "Bevelled edge profile", ar: "حافة مشطوفة" },
      { en: "Book-matched top look", ar: "سطح بمظهر العروق المتناظرة" },
      { en: "Shown with ceramic vessel and books (styling only)", ar: "معروضة مع إناء خزفي وكتب (للتنسيق فقط)" },
    ],
    code: "FLJ",
  },
  {
    id: "chair",
    name: { en: "Sidra", ar: "سِدرة" },
    kind: { en: "Lounge chair", ar: "كرسي استرخاء" },
    body: {
      en: "Sled-shaped timber sides cradle a loose seat and reclined back, upholstered in the same fabric as the sofa.",
      ar: "جانبان خشبيان على شكل زلّاجة يحتضنان مقعدًا منفصلًا وظهرًا مائلًا، مكسوَّين بقماش الكنبة نفسه.",
    },
    details: [
      { en: "Rounded, bevelled side frames", ar: "إطارات جانبية مستديرة ومشطوفة" },
      { en: "Reclined back cushion", ar: "وسادة ظهر مائلة" },
      { en: "Rotates in 15° steps in the configurator", ar: "يدور بخطوات من 15° في أداة التهيئة" },
    ],
    code: "SDR",
  },
  {
    id: "rug",
    name: { en: "Wadi", ar: "وادي" },
    kind: { en: "Flat-woven rug", ar: "سجادة منسوجة مسطّحة" },
    body: {
      en: "A low flat-weave with a framed border that anchors the seating group without visual weight.",
      ar: "نسيج مسطّح منخفض بإطار محدد يثبّت مجموعة الجلوس دون ثقل بصري.",
    },
    details: [
      { en: "Three colourways", ar: "ثلاث تشكيلات لونية" },
      { en: "Woven texture with border lines", ar: "ملمس منسوج مع خطوط إطار" },
      { en: "Movable independently of the table", ar: "تتحرك بشكل مستقل عن الطاولة" },
    ],
    code: "WDI",
  },
  {
    id: "lamp",
    name: { en: "Qamar", ar: "قمر" },
    kind: { en: "Floor lamp", ar: "مصباح أرضي" },
    body: {
      en: "A slender stem and linen-look drum shade that glows warm in the evening mood.",
      ar: "ساق نحيلة وغطاء أسطواني بمظهر الكتان يتوهّج بدفء في أجواء المساء.",
    },
    details: [
      { en: "Weighted round base", ar: "قاعدة دائرية مثقّلة" },
      { en: "Glow follows the lighting mood", ar: "يتبع التوهج أجواء الإضاءة" },
      { en: "Timber base follows the wood finish", ar: "تتبع القاعدة الخشبية تشطيب الخشب المختار" },
    ],
    code: "QMR",
  },
];

export const byId = <T extends { id: string }>(list: readonly T[], id: string): T => list.find((x) => x.id === id) ?? list[0];
