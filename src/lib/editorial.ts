/**
 * Editorial copy for the fictional studio. Deliberately free of invented
 * history, people, clients, addresses, prices or statistics.
 */
import type { L10n, PresetId } from "./catalog";

export const SERVICE = {
  steps: [
    {
      t: { en: "Brief", ar: "الموجز" },
      d: {
        en: "We start with the room and the people in it: its size, the light, what has to stay, and how the room is used on an ordinary evening and when guests arrive.",
        ar: "نبدأ بالغرفة ومن يعيش فيها: مقاسها وضوؤها وما يجب أن يبقى، وكيف تُستخدم في مساء عادي وحين يصل الضيوف.",
      },
    },
    {
      t: { en: "Measured plan", ar: "المسقط المقيس" },
      d: {
        en: "The room is drawn to the centimetre and the pieces are placed in plan, checking walkways, clearances and where the light falls, before anything is chosen for colour.",
        ar: "تُرسم الغرفة بدقة السنتيمتر وتوضع القطع على المسقط، مع التحقق من الممرات والمسافات ومواضع سقوط الضوء، قبل اختيار أي لون.",
      },
    },
    {
      t: { en: "Material board", ar: "لوحة الخامات" },
      d: {
        en: "Upholstery, timber and rug are chosen together, against the room's own floor and walls, and gathered as a short list of samples to hold in daylight.",
        ar: "يُختار التنجيد والخشب والسجادة معًا، على خلفية أرضية الغرفة وجدرانها، وتُجمع في قائمة قصيرة من العيّنات لتُرى في ضوء النهار.",
      },
    },
    {
      t: { en: "Proposal", ar: "المقترح" },
      d: {
        en: "A composed arrangement: the plan, a placement schedule, the chosen finishes and a link to the same room in the planner, so it can be revisited and adjusted together.",
        ar: "ترتيب متقن: المسقط، وجدول المواضع، والتشطيبات المختارة، ورابط إلى الغرفة نفسها في المخطِّط لمراجعتها وتعديلها معًا.",
      },
    },
  ],
  receive: [
    { en: "A measured plan with clearances and a placement schedule", ar: "مسقط مقيس مع المسافات وجدول المواضع" },
    { en: "A material board: upholstery, timber and rug chosen together", ar: "لوحة خامات: التنجيد والخشب والسجادة مختارة معًا" },
    { en: "A shareable planner link that reopens the exact room", ar: "رابط مخطِّط قابل للمشاركة يعيد فتح الغرفة نفسها" },
    { en: "A shortlist of pieces in their chosen finishes", ar: "قائمة مختارة بالقطع بتشطيباتها المحددة" },
  ],
  rooms: [
    {
      t: { en: "Family living rooms", ar: "غرف المعيشة العائلية" },
      d: { en: "Deep seating around a low table, sized for everyday use.", ar: "جلسات عميقة حول طاولة منخفضة، بمقاس يناسب الاستخدام اليومي." },
    },
    {
      t: { en: "Majlis and guest rooms", ar: "المجالس وغرف الضيوف" },
      d: { en: "Corner seating and generous rugs for gathering.", ar: "جلسات زاوية وسجاد واسع للتجمّع." },
    },
    {
      t: { en: "Apartments", ar: "الشقق" },
      d: { en: "Compact arrangements that keep full seat depth.", ar: "ترتيبات مدمجة تحافظ على عمق الجلوس الكامل." },
    },
    {
      t: { en: "Lounges and lobbies", ar: "الصالات والردهات" },
      d: { en: "Room presets as a starting brief for hospitality spaces.", ar: "غرف جاهزة كنقطة انطلاق لموجز مساحات الضيافة." },
    },
  ],
  faq: [
    {
      q: { en: "Is this a real service?", ar: "هل هذه خدمة حقيقية؟" },
      a: {
        en: "No. Sahn Atelier is a fictional studio created for an IYC concept demo. This page describes how such a service could work; questions about the concept go to IYC.",
        ar: "لا. «أتيليه صحن» استوديو خيالي أُنشئ لعرض مفاهيمي من IYC. تصف هذه الصفحة كيف يمكن أن تعمل خدمة كهذه، وتُوجَّه الأسئلة حول المفهوم إلى IYC.",
      },
    },
    {
      q: { en: "Why are there no prices?", ar: "لماذا لا توجد أسعار؟" },
      a: {
        en: "Because nothing here is for sale. Showing invented prices would suggest a real offer, so the site leaves them out.",
        ar: "لأن لا شيء هنا معروض للبيع. وعرض أسعار مختلَقة قد يوحي بعرض حقيقي، لذلك لا يذكرها الموقع.",
      },
    },
    {
      q: { en: "Are the dimensions accurate?", ar: "هل المقاسات دقيقة؟" },
      a: {
        en: "They are the dimensions of the 3D models used on this site, rounded to the centimetre. They are illustrative, not product specifications.",
        ar: "هي مقاسات النماذج ثلاثية الأبعاد المستخدمة في هذا الموقع مقرّبة إلى أقرب سنتيمتر. وهي توضيحية وليست مواصفات منتج.",
      },
    },
    {
      q: { en: "Can I see the pieces in person?", ar: "هل يمكنني رؤية القطع شخصيًا؟" },
      a: {
        en: "No physical pieces or showroom exist. Product and room-planner images are CGI rendered from the models in this repository; a few editorial images are AI-generated concepts and are labelled as such.",
        ar: "لا توجد قطع فعلية ولا صالة عرض. صور المنتجات ومخطِّط الغرف مولَّدة حاسوبيًا من النماذج الموجودة في هذا المستودع، وبعض الصور التحريرية تصوّرات مولَّدة بالذكاء الاصطناعي وموسومة بذلك.",
      },
    },
  ],
};

export const STUDIO: { h: L10n; p: L10n[] }[] = [
  {
    h: { en: "The name", ar: "الاسم" },
    p: [
      {
        en: "Sahn (صحن) is the open courtyard at the centre of a traditional house: the place every room looks onto, where the light arrives and where people gather. It is a good model for a living room. A few generous things, arranged around a calm centre, with space left to move.",
        ar: "الصحن هو الفناء المفتوح في قلب البيت التقليدي: المكان الذي تطلّ عليه كل الغرف، ومنه يدخل الضوء، وفيه يجتمع الناس. وهو نموذج جيد لغرفة المعيشة: أشياء قليلة سخيّة، مرتّبة حول مركز هادئ، مع مساحة تُترك للحركة.",
      },
    ],
  },
  {
    h: { en: "How we draw", ar: "كيف نرسم" },
    p: [
      {
        en: "Every piece starts as a plan and an elevation, not a sketch. Seats are low and deep, timber edges are radiused so they meet the hand softly, and plinths are set back so pieces appear to rest lightly on the floor.",
        ar: "تبدأ كل قطعة بمسقط وواجهة لا برسم سريع. المقاعد منخفضة وعميقة، وحواف الخشب مستديرة لتلاقي اليد بنعومة، والقواعد غائرة إلى الداخل فتبدو القطع كأنها تستقر بخفة على الأرض.",
      },
      {
        en: "The five pieces share one vocabulary, so the collection can be small. A sofa that grows from two seats into a corner, a chair, a table, a rug and a lamp are enough to compose most living rooms.",
        ar: "تتشارك القطع الخمس لغة واحدة، ولهذا يمكن أن تبقى المجموعة صغيرة. فكنبة تنمو من مقعدين إلى زاوية، وكرسي وطاولة وسجادة ومصباح، تكفي لتأليف معظم غرف المعيشة.",
      },
    ],
  },
  {
    h: { en: "Materials", ar: "الخامات" },
    p: [
      {
        en: "We keep to a short list: woven upholstery with real texture, four timbers from pale oak to ebonised ash, and flat-woven rugs. Fewer materials make better rooms, and every combination in the planner is one we would draw.",
        ar: "نلتزم بقائمة قصيرة: تنجيد منسوج بملمس حقيقي، وأربعة أنواع من الخشب من السنديان الفاتح إلى الدردار المسوَّد، وسجاد منسوج مسطّح. فالخامات الأقل تصنع غرفًا أفضل، وكل تركيبة في المخطِّط هي تركيبة قد نرسمها.",
      },
    ],
  },
  {
    h: { en: "What this site is", ar: "ما هذا الموقع" },
    p: [
      {
        en: "Sahn Atelier is a fictional studio created by IYC to show how a furniture and interiors business could present a collection, a material library and a room planner online. There is no team, history, workshop or client list to report, so none is invented here. Product, material and room-planner images are CGI rendered from this site's own 3D models. A few editorial images (the home page opening image, two lookbook mood images and two journal illustrations) are AI-generated concepts, labelled where they appear: they are not photographs, not exact renders of these pieces and not real projects.",
        ar: "«أتيليه صحن» استوديو خيالي أنشأته IYC لإظهار كيف يمكن لعلامة أثاث وتصميم داخلي أن تعرض مجموعتها ومكتبة خاماتها ومخطِّط غرفها على الإنترنت. لا يوجد فريق أو تاريخ أو ورشة أو قائمة عملاء لنرويها، لذلك لم نختلق شيئًا منها. صور المنتجات والخامات ومخطِّط الغرف مولَّدة حاسوبيًا من نماذج الموقع ثلاثية الأبعاد. أما بعض الصور التحريرية (صورة افتتاح الصفحة الرئيسية، وصورتا أجواء في «معرض الغرف»، وصورتان توضيحيتان في «المدوّنة») فهي تصوّرات مولَّدة بالذكاء الاصطناعي وموسومة حيث تظهر: ليست صورًا فوتوغرافية، ولا تمثيلًا دقيقًا لهذه القطع، ولا مشاريع حقيقية.",
      },
    ],
  },
];

export interface LookbookEntry {
  image: string;
  preset: PresetId;
  title: L10n;
  body: L10n;
  query: string;
  pieces: string[];
  alt: L10n;
  /** optional AI-generated mood image; shown separately and labelled, never in place of the CGI room */
  concept?: { image: string; alt: L10n; caption: L10n };
}

export const LOOKBOOK: LookbookEntry[] = [
  {
    image: "hero-living",
    preset: "courtyard",
    title: { en: "Courtyard House, golden hour", ar: "بيت الفناء، الساعة الذهبية" },
    body: {
      en: "Lime plaster and wide oak boards under an arched opening. Bouclé Chalk on Natural Oak keeps the room light; the Oat & Ink rug draws a quiet frame around the group.",
      ar: "جصّ جيري وألواح سنديان عريضة تحت فتحة مقوّسة. يُبقي البوكليه الطباشيري على السنديان الطبيعي الغرفةَ مضيئة، وترسم سجادة «شوفان وحبر» إطارًا هادئًا حول المجموعة.",
    },
    query: "room=courtyard",
    pieces: ["riwaq-three-seat", "sidra-lounge-chair", "falaj-low-table", "wadi-flatweave-rug", "qamar-floor-lamp"],
    alt: {
      en: "Courtyard House: chalk bouclé three-seat sofa, oak lounge chair and low table on an oat rug, in warm afternoon light from an arched opening.",
      ar: "بيت الفناء: كنبة بثلاثة مقاعد بالبوكليه الطباشيري وكرسي استرخاء وطاولة منخفضة من السنديان على سجادة بلون الشوفان، في ضوء العصر الدافئ من فتحة مقوّسة.",
    },
  },
  {
    image: "room-courtyard-alt",
    preset: "courtyard",
    title: { en: "Courtyard House, re-dressed", ar: "بيت الفناء بحلّة جديدة" },
    body: {
      en: "The same room and the same pieces in Linen Sand, Walnut and the Rust Field rug: warmer, darker and more grounded, with nothing moved.",
      ar: "الغرفة نفسها والقطع نفسها بالكتان الرملي والجوز وسجادة الحقل الصدئي: أدفأ وأعمق وأكثر رسوخًا، دون أن تتحرك قطعة واحدة.",
    },
    query: "room=courtyard&fabric=sand&wood=walnut&rug=rust&light=morning",
    pieces: ["riwaq-three-seat", "sidra-lounge-chair", "falaj-low-table", "wadi-flatweave-rug"],
    alt: {
      en: "Courtyard House re-dressed in sand linen and walnut with a rust rug, looking towards the arched opening.",
      ar: "بيت الفناء بالكتان الرملي والجوز مع سجادة صدئية، باتجاه الفتحة المقوّسة.",
    },
  },
  {
    image: "room-gallery",
    preset: "gallery",
    title: { en: "Gallery Apartment, morning", ar: "شقة المعرض، صباحًا" },
    body: {
      en: "Pale terrazzo and a tall window. The two-seat Riwaq in Herringbone Charcoal and a walnut Falaj give a compact flat a deliberate, graphic centre.",
      ar: "تيرازو فاتح ونافذة طويلة. تمنح «رواق» بمقعدين بنقشة عظم السمكة الفحمية و«فلج» من الجوز الشقةَ المدمجة مركزًا واضحًا ومدروسًا.",
    },
    query: "room=gallery",
    pieces: ["riwaq-two-seat", "falaj-low-table", "sidra-lounge-chair", "wadi-flatweave-rug", "qamar-floor-lamp"],
    alt: {
      en: "Gallery Apartment in morning light: charcoal two-seat sofa, walnut low table and a sage striped rug on pale terrazzo.",
      ar: "شقة المعرض في ضوء الصباح: كنبة بمقعدين بلون الفحم وطاولة منخفضة من الجوز وسجادة مخططة بلون المريمية على تيرازو فاتح.",
    },
    concept: {
      image: "editorial-room-gallery",
      alt: {
        en: "A warm, sunlit apartment: a charcoal corner sofa with a cream throw, a walnut low table, a walnut-framed lounge chair, a woven rug, an arc floor lamp, two framed abstract prints and a tall window over a hillside town.",
        ar: "شقة دافئة مشمسة: كنبة زاوية بلون الفحم عليها غطاء كريمي، وطاولة منخفضة من الجوز، وكرسي استرخاء بإطار من الجوز، وسجادة منسوجة، ومصباح أرضي مقوّس، ولوحتان تجريديتان مؤطّرتان، ونافذة طويلة تطلّ على بلدة على تلّة.",
      },
      caption: {
        en: "A mood reference for the Gallery Apartment, not the planner room: the corner sofa is not drawn to the Riwaq model, the rug, lamp and light differ from the planner scene, and the chair and table only resemble Sidra and Falaj",
        ar: "مرجع لأجواء شقة المعرض، وليس غرفة المخطِّط: كنبة الزاوية ليست مرسومة وفق نموذج «رواق»، والسجادة والمصباح والإضاءة تختلف عن مشهد المخطِّط، والكرسي والطاولة يشبهان «سدرة» و«فلج» فقط",
      },
    },
  },
  {
    image: "room-majlis",
    preset: "majlis",
    title: { en: "Majlis Salon, evening", ar: "مجلس الضيافة، مساءً" },
    body: {
      en: "Clay plaster, limestone and two arched niches. The corner Riwaq in Wool Olive gathers the room around the Rust Field rug, with Qamar lit low beside it.",
      ar: "جصّ طيني وحجر جيري ومشكاتان مقوّستان. تجمع «رواق» الزاوية بالصوف الزيتوني الغرفةَ حول سجادة الحقل الصدئي، و«قمر» مضاء بخفوت إلى جانبها.",
    },
    query: "room=majlis",
    pieces: ["riwaq-corner", "sidra-lounge-chair", "falaj-low-table", "wadi-flatweave-rug", "qamar-floor-lamp"],
    alt: {
      en: "Majlis Salon at evening: olive corner sofa beside a lit floor lamp, arched niches and a rust rug.",
      ar: "مجلس الضيافة مساءً: كنبة زاوية زيتونية بجانب مصباح أرضي مضاء ومشكاوات مقوّسة وسجادة صدئية.",
    },
    concept: {
      image: "editorial-room-majlis",
      alt: {
        en: "A sunlit majlis: long, low cream seating on timber bases around a square oak table with a coffee pot and cups, olive and rust cushions, lanterns, an arched niche and tall arched windows onto a garden.",
        ar: "مجلس مشمس: جلسات كريمية طويلة ومنخفضة على قواعد خشبية حول طاولة مربعة من السنديان عليها دلّة وفناجين، ووسائد زيتونية وصدئية، وفوانيس، ومشكاة مقوّسة ونوافذ مقوّسة طويلة تطلّ على حديقة.",
      },
      caption: {
        en: "A mood reference for the Majlis Salon, not the planner room: the low built-in seating, cushions, lanterns and finishes shown are not pieces or finishes in this collection",
        ar: "مرجع لأجواء مجلس الضيافة، وليس غرفة المخطِّط: الجلسات المنخفضة المبنية والوسائد والفوانيس والتشطيبات الظاهرة ليست قطعًا أو تشطيبات من هذه المجموعة",
      },
    },
  },
];

export type Block = { type: "p"; text: L10n } | { type: "h2"; text: L10n } | { type: "list"; items: L10n[] } | { type: "figure"; image: string; alt: L10n; caption: L10n; /** AI-generated concept image, labelled as such */ ai?: boolean } | { type: "aside"; text: L10n };

export interface Article {
  slug: string;
  title: L10n;
  dek: L10n;
  image: string;
  imageAlt: L10n;
  minutes: number;
  blocks: Block[];
  links: { href: string; label: L10n }[];
}

export const ARTICLES: Article[] = [
  {
    slug: "sizing-a-rug",
    title: { en: "How to size a rug for a seating group", ar: "كيف تختار مقاس السجادة لمجموعة الجلوس" },
    dek: {
      en: "A rug decides whether a sofa, a chair and a table read as one group or as three objects. A few simple rules of thumb, worked through with the Wadi rug.",
      ar: "السجادة هي ما يقرّر إن كانت الكنبة والكرسي والطاولة تبدو مجموعة واحدة أم ثلاث قطع متفرقة. بضع قواعد عملية بسيطة، مطبَّقة على سجادة «وادي».",
    },
    image: "room-courtyard-alt",
    imageAlt: {
      en: "A seating group on a rust flat-woven rug: the front edge of the sofa and the chair rest on the rug.",
      ar: "مجموعة جلوس على سجادة منسوجة صدئية: تستقر الحافة الأمامية للكنبة والكرسي على السجادة.",
    },
    minutes: 4,
    blocks: [
      {
        type: "p",
        text: {
          en: "The most common mistake with a living-room rug is choosing one that is too small. A small rug floating in the middle of the floor makes the furniture around it look as if it is backing away. The fix is rarely a different rug design; it is a different size.",
          ar: "أكثر الأخطاء شيوعًا مع سجادة غرفة المعيشة هو اختيار سجادة صغيرة جدًا. فالسجادة الصغيرة الطافية وسط الأرضية تجعل الأثاث من حولها يبدو كأنه يبتعد عنها. والحل نادرًا ما يكون تصميمًا مختلفًا للسجادة، بل مقاسًا مختلفًا.",
        },
      },
      {
        type: "figure",
        ai: true,
        image: "editorial-riwaq-lifestyle",
        alt: {
          en: "A cream textured three-seat sofa on an oak plinth, with rust and cream cushions, standing on a flat-woven rug with a dark striped border in low sunlight.",
          ar: "كنبة بثلاثة مقاعد بقماش كريمي ذي ملمس منقوش على قاعدة من السنديان، مع وسائد صدئية وكريمية، فوق سجادة منسوجة مسطّحة بإطار مخطّط داكن في ضوء شمس منخفض.",
        },
        caption: {
          en: "An illustration in the spirit of Riwaq: a three-seat sofa on a timber plinth over a bordered flat-woven rug. Fabric, proportions and rug are not exact to the Riwaq model or the Wadi rug",
          ar: "صورة توضيحية بروح «رواق»: كنبة بثلاثة مقاعد على قاعدة خشبية فوق سجادة منسوجة مسطّحة بإطار. القماش والنِّسب والسجادة ليست مطابقة لنموذج «رواق» ولا لسجادة «وادي»",
        },
      },
      { type: "h2", text: { en: "Front feet on, back feet off", ar: "الأرجل الأمامية عليها والخلفية خارجها" } },
      {
        type: "p",
        text: {
          en: "A reliable rule of thumb is that the front feet, or the front edge, of every seat in the group rests on the rug. The sofa can stay against the wall; the rug only needs to reach under its front. That one overlap ties the pieces together.",
          ar: "من القواعد العملية الموثوقة أن تستقر الأرجل الأمامية، أو الحافة الأمامية، لكل مقعد في المجموعة على السجادة. يمكن أن تبقى الكنبة ملاصقة للجدار، فلا تحتاج السجادة إلا إلى الامتداد تحت مقدّمتها. وهذا التداخل الواحد يربط القطع ببعضها.",
        },
      },
      { type: "h2", text: { en: "Leave a border of floor", ar: "اترك إطارًا من الأرضية" } },
      {
        type: "p",
        text: {
          en: "In most rooms the rug looks best with a visible band of floor around it, rather than running wall to wall. Designers often suggest somewhere between a hand's width and the length of a forearm; treat it as a starting point and judge it in the room.",
          ar: "في معظم الغرف تبدو السجادة أجمل حين يظهر حولها شريط من الأرضية، بدل أن تمتد من جدار إلى جدار. وكثيرًا ما يقترح المصممون مسافة بين عرض الكف وطول الساعد؛ اعتبرها نقطة انطلاق واحكم عليها داخل الغرفة.",
        },
      },
      { type: "h2", text: { en: "A worked example", ar: "مثال تطبيقي" } },
      {
        type: "p",
        text: {
          en: "The Wadi rug is modelled at 280 × 190 cm. The three-seat Riwaq is 284 cm wide, so in the Courtyard House the rug runs almost the full length of the sofa, with the table centred on it and the Sidra chair angled across one corner. Open the room planner, choose the Arrange tab and move the rug: the plan shows the distance from each wall as you go.",
          ar: "نموذج سجادة «وادي» بمقاس 280 × 190 سم، وعرض «رواق» بثلاثة مقاعد 284 سم، لذا تمتد السجادة في «بيت الفناء» على طول الكنبة تقريبًا، والطاولة في وسطها، وكرسي «سدرة» مائل عبر أحد أركانها. افتح مخطِّط الغرفة، واختر تبويب «الترتيب» وحرّك السجادة: يُظهر المسقط المسافة عن كل جدار أثناء الحركة.",
        },
      },
      {
        type: "list",
        items: [
          { en: "Measure the seating group first, then the rug.", ar: "قِس مجموعة الجلوس أولًا، ثم السجادة." },
          { en: "Aim for the front of every seat to reach the rug.", ar: "احرص على أن تصل مقدّمة كل مقعد إلى السجادة." },
          { en: "Keep a band of floor visible around the edge.", ar: "أبقِ شريطًا من الأرضية ظاهرًا حول الحافة." },
          { en: "Centre the rug on the group, not on the room.", ar: "اجعل السجادة في وسط المجموعة، لا في وسط الغرفة." },
        ],
      },
      {
        type: "aside",
        text: {
          en: "These are general rules of thumb, not measurements for your room. Dimensions on this site are illustrative model dimensions.",
          ar: "هذه قواعد عملية عامة وليست قياسات لغرفتك. والمقاسات في هذا الموقع مقاسات توضيحية للنماذج.",
        },
      },
    ],
    links: [
      { href: "planner/?room=courtyard&fabric=sand&wood=walnut&rug=rust&light=morning&view=top", label: { en: "Try it in the planner (overhead view)", ar: "جرّبها في المخطِّط (منظور علوي)" } },
      { href: "collection/wadi-flatweave-rug", label: { en: "Wadi flat-woven rug", ar: "سجادة «وادي» المنسوجة المسطّحة" } },
    ],
  },
  {
    slug: "living-with-natural-materials",
    title: { en: "Living with oiled timber and woven upholstery", ar: "العيش مع الخشب المزيّت والتنجيد المنسوج" },
    dek: {
      en: "Natural materials change with use. That is most of their appeal, as long as you know what to expect and how to look after them.",
      ar: "تتغيّر الخامات الطبيعية مع الاستعمال، وهذا جزء كبير من جاذبيتها، بشرط أن تعرف ما تتوقعه وكيف تعتني بها.",
    },
    image: "macro-wood-walnut",
    imageAlt: { en: "Close-up of a walnut table edge in raking light.", ar: "لقطة مقرّبة لحافة طاولة من الجوز في ضوء جانبي مائل." },
    minutes: 5,
    blocks: [
      {
        type: "p",
        text: {
          en: "A room furnished in solid-looking timber and dense weaves will not look exactly the same in five years, and it should not. Timber deepens in colour with light, and upholstery softens where it is used most. Knowing that in advance is what makes those changes feel like character rather than wear.",
          ar: "الغرفة المؤثثة بالخشب والأنسجة الكثيفة لن تبدو بعد خمس سنوات كما هي اليوم تمامًا، ولا ينبغي لها ذلك. فالخشب يزداد عمقًا في لونه مع الضوء، والتنجيد يلين حيث يُستعمل أكثر. ومعرفة ذلك مسبقًا هي ما يجعل هذه التغيّرات طابعًا لا تلفًا.",
        },
      },
      { type: "h2", text: { en: "Oiled timber", ar: "الخشب المزيّت" } },
      {
        type: "p",
        text: {
          en: "An oiled finish soaks into the wood rather than sitting on top of it, so it looks and feels closer to the timber itself. The trade-off is that it is less of a barrier than a lacquer: wipe spills promptly, use coasters under hot or wet things, and keep pieces out of the path of a heater. Many oiled finishes can be refreshed with a fresh coat rather than refinished; follow the instructions for the specific oil.",
          ar: "يتغلغل التشطيب الزيتي في الخشب بدل أن يستقر فوقه، فيبدو ويُلمَس أقرب إلى الخشب نفسه. والمقابل أنه حاجز أضعف من الورنيش: امسح الانسكابات فورًا، واستخدم القواعد تحت الأشياء الساخنة أو المبللة، وأبعد القطع عن مسار المدفأة. ويمكن تجديد كثير من التشطيبات الزيتية بطبقة جديدة بدل إعادة التشطيب كاملًا؛ اتبع تعليمات الزيت المستخدم تحديدًا.",
        },
      },
      {
        type: "p",
        text: {
          en: "Paler timbers such as natural oak tend to warm and yellow with sunlight, while darker ones can soften. Moving objects around on a table from time to time avoids sharp outlines where something has stood in the sun.",
          ar: "تميل الأخشاب الفاتحة كالسنديان الطبيعي إلى الدفء والاصفرار مع ضوء الشمس، بينما قد تخفت الأخشاب الداكنة. وتحريك الأشياء على الطاولة من حين لآخر يجنّبك ظهور حدود واضحة حيث بقي شيء في الشمس.",
        },
      },
      { type: "h2", text: { en: "Woven upholstery", ar: "التنجيد المنسوج" } },
      {
        type: "p",
        text: {
          en: "Textured weaves such as bouclé, twill and herringbone hide everyday marks better than smooth fabrics, but loops and raised yarns can catch on jewellery, buckles and claws. Vacuum regularly with a soft brush, blot spills rather than rubbing them, and turn loose cushions so they wear evenly.",
          ar: "تُخفي الأنسجة ذات الملمس، كالبوكليه والتويل وعظم السمكة، علامات الاستعمال اليومي أفضل من الأقمشة الملساء، لكن الحلقات والخيوط البارزة قد تعلق بالحلي والأبازيم والمخالب. نظّفها بالمكنسة بانتظام بفرشاة ناعمة، وجفّف الانسكابات بالتربيت دون فرك، وقلّب الوسائد المنفصلة ليتوزّع الاستعمال بالتساوي.",
        },
      },
      {
        type: "figure",
        ai: true,
        image: "editorial-sidra-lifestyle",
        alt: {
          en: "An oak lounge chair with rounded, looped side frames and cream textured seat and back cushions, on a woven rug beside an olive tree in a clay pot.",
          ar: "كرسي استرخاء من السنديان بإطارين جانبيين مستديرين على شكل حلقة ووسادتَي جلوس وظهر بقماش كريمي ذي ملمس، على سجادة منسوجة بجانب شجرة زيتون في جرّة فخارية.",
        },
        caption: {
          en: "An illustration in the spirit of Sidra: looped oak sides and loose cushions in a looped weave. Timber tone and fabric are not matched to a catalogue finish",
          ar: "صورة توضيحية بروح «سدرة»: جانبان من السنديان على شكل حلقة ووسائد منفصلة بنسيج حلقي. لون الخشب والقماش غير مطابقين لأي تشطيب في الكتالوج",
        },
      },
      {
        type: "list",
        items: [
          { en: "Wipe spills on timber straight away.", ar: "امسح الانسكابات عن الخشب فورًا." },
          { en: "Keep timber away from direct heat.", ar: "أبعد الخشب عن الحرارة المباشرة." },
          { en: "Turn and plump loose cushions.", ar: "قلّب الوسائد المنفصلة وانفشها." },
          { en: "Hold a sample in your own daylight before choosing.", ar: "انظر إلى العيّنة في ضوء غرفتك قبل الاختيار." },
        ],
      },
      {
        type: "aside",
        text: {
          en: "General care guidance only. Always follow the care label and the instructions for the specific product and finish.",
          ar: "إرشادات عناية عامة فقط. اتبع دائمًا ملصق العناية وتعليمات المنتج والتشطيب المحددين.",
        },
      },
    ],
    links: [
      { href: "materials", label: { en: "Browse the material library", ar: "تصفّح مكتبة الخامات" } },
      { href: "collection/falaj-low-table", label: { en: "Falaj low table", ar: "الطاولة المنخفضة «فلج»" } },
    ],
  },
];

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug);
