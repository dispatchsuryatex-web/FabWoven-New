/**
 * All homepage content and image paths live here.
 * Phase 2: replace the placeholder text and the image paths below.
 * Anything wrapped in [square brackets] is a placeholder, not real copy.
 */

export const brand = {
  name: "Fabwoven",
  tagline: "Thoughtful accessories, mindfully upcycled.",
  description:
    "Fabwoven upcycled accessories: ladies handbags, tote bags, gifting bags, wine bottle carriers, breathable organizers, mobile phone slings and pouches. Made in India, direct from the manufacturer.",
  url: "https://fabwoven.vercel.app",
  // [Phase 2] real email and Instagram
  email: "[your email]",
  whatsapp: "+91 90351 40865",
  instagram: "[your Instagram handle]",
};

/** WhatsApp chat with Fabwoven, with the order message already typed. */
export const whatsappHref = `https://wa.me/919035140865?text=${encodeURIComponent(
  "I saw your Fabwoven accessories brochure, I would like to place an order.",
)}`;

/** True for copy still waiting on real details, written as [placeholder]. */
export const isPlaceholder = (v: string) => v.startsWith("[");

export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Collections", href: "/collections" },
  { label: "Innovation", href: "/innovation" },
  { label: "Sustainability", href: "/sustainability" },
  { label: "Contact", href: "/contact" },
];

/** The enquiry form, on the contact page. */
export const enquiryHref = "/contact#enquiry";

/** Fabwoven's WhatsApp number in international form, digits only. */
export const whatsappNumber = "919035140865";

export const enquiryTypes = [
  { value: "individual", label: "Individual" },
  { value: "corporate-gifting", label: "Corporate gifting" },
  { value: "bulk-b2b", label: "Bulk / B2B" },
  { value: "private-label", label: "Private label" },
];

const IMG = "/images/placeholders";
const P = "/images/products";

/** A product photograph. `cutout` photos have a transparent background. */
export type Photo = { src: string; alt: string; w: number; h: number; cutout?: boolean };

const ph = (file: string, alt: string, w: number, h: number, cutout = false): Photo => ({
  src: `${P}/${file}`,
  alt,
  w,
  h,
  cutout,
});

export type Product = {
  slug: string;
  name: string;
  category: string;
  /** Slug of the category it belongs to. */
  categorySlug: string;
  image: string;
  /** Show the whole photo (a cut-out) rather than filling the frame. */
  cutout?: boolean;
  photos: Photo[];
  /** Hex colours, read from the photographs. */
  colors: string[];
  sizes: string[];
  specs: string[];
  description: string;
};

const product = (p: Omit<Product, "image" | "cutout">): Product => ({
  ...p,
  image: p.photos[0].src,
  cutout: p.photos[0].cutout,
});

// Every product and detail below comes from the approved Fabwoven brochure site.
export const products: Product[] = [
  product({
    slug: "ladies-handbag",
    name: "Ladies handbag",
    category: "Ladies handbag",
    categorySlug: "ladies-handbags",
    photos: [
      ph("hb1.webp", "Ladies handbag in red striped upcycled weave with black trim", 720, 960, true),
      ph("hb2.webp", "Ladies handbag, front view, red striped weave with black top", 750, 1000, true),
    ],
    colors: ["#C9534A", "#1B1B1B"],
    sizes: [],
    specs: [],
    description: "Flaunt sustainability, flaunt upcycled. Fabulous, fashionable, future-friendly.",
  }),
  product({
    slug: "tote-black-beige",
    name: "Zip-top tote, black and beige",
    category: "Tote bags",
    categorySlug: "tote-bags",
    photos: [
      ph("tb1.webp", "Zip-top tote bag in black woven fabric with beige trim and handles", 825, 1100),
      ph("tb2.webp", "Black and beige zip-top tote hanging, side view", 825, 1100),
    ],
    colors: ["#1B1B1B", "#D8C3A0"],
    sizes: [],
    specs: [],
    description: "Zip-top tote in durable woven fabric.",
  }),
  product({
    slug: "tote-red-stripe",
    name: "Zip-top tote, red stripe",
    category: "Tote bags",
    categorySlug: "tote-bags",
    photos: [
      ph("tr1.webp", "Zip-top tote bag in black with a red striped upcycled panel", 825, 1100),
      ph("tr2.webp", "Red striped zip-top tote, side view", 825, 1100),
    ],
    colors: ["#1B1B1B", "#C9534A"],
    sizes: [],
    specs: [],
    description: "Zip-top tote in durable woven fabric.",
  }),
  product({
    slug: "gifting-bag-upcycled",
    name: "Upcycled gifting bag",
    category: "Gifting bags",
    categorySlug: "gifting-bags",
    photos: [
      ph("g1.webp", "Upcycled gifting bag with red striped weave and black handles", 480, 640, true),
      ph("g2.webp", "Upcycled gifting bag with red striped weave and navy trim", 360, 480, true),
    ],
    colors: ["#C9534A", "#1F2A4A"],
    sizes: [],
    specs: [],
    description: "Upcycled gifting bags.",
  }),
  product({
    slug: "gifting-bag-black-border",
    name: "Black gifting bag, theme border",
    category: "Gifting bags",
    categorySlug: "gifting-bags",
    photos: [
      ph("g3.webp", "Black gifting bags with yellow and green theme borders", 480, 640, true),
      ph("g4.webp", "Black gifting bag with beige theme border and handles", 360, 480, true),
    ],
    colors: ["#1B1B1B", "#E0A526", "#7DB03E", "#D8C3A0"],
    sizes: [],
    specs: [],
    description: "Black gifting bags with custom theme borders.",
  }),
  product({
    slug: "gifting-bag-khadi",
    name: "Khadi theme gifting bag",
    category: "Gifting bags",
    categorySlug: "gifting-bags",
    photos: [
      ph("g5.webp", "Khadi theme gifting bag in grey jute-like texture with black handles", 480, 640, true),
      ph("g6.webp", "Two Khadi theme gifting bags", 480, 640, true),
    ],
    colors: ["#A9A9AE", "#1B1B1B"],
    sizes: [],
    specs: [],
    description: "Khadi theme bags. Jute-like texture.",
  }),
  product({
    slug: "bottle-carrier",
    name: "Wine bottle and flask carrier",
    category: "Bottle carriers",
    categorySlug: "bottle-carriers",
    photos: [
      ph("w1.webp", "Wine bottle carrier in grey weave with patterned border", 750, 1000, true),
      ph("wt.webp", "Close-up of the rugged woven texture of the bottle carrier", 980, 735),
      ph("w3.webp", "Navy bottle carrier with beige trim and handles", 480, 640, true),
      ph("w4.webp", "Light blue bottle carrier with navy patterned trim", 480, 640, true),
      ph("w5.webp", "Black bottle carrier", 480, 640, true),
      ph("w2.webp", "Two navy bottle carriers with patterned trim", 480, 640, true),
    ],
    colors: ["#9A9CA3", "#1F2A4A", "#8FB1D4", "#1B1B1B"],
    sizes: [],
    specs: ["Rugged texture", "Tear-proof durability"],
    description: "Rugged texture, tear-proof durability.",
  }),
  product({
    slug: "organizer-small",
    name: "Breathable organizer, small",
    category: "Organizers",
    categorySlug: "organizers",
    photos: [
      ph("o1.webp", "Small breathable organizer with a clear window, holding folded sarees", 731, 548, true),
      ph("d1.webp", "Small organizer measurements: 9 by 12 by 10 inches", 900, 612),
    ],
    colors: ["#E7A3A8", "#EFE7D8"],
    sizes: ["9 × 12 × 10 in"],
    specs: ["Breathable", "Micro air vents", "Lightweight", "Woven polyester"],
    description: "Mesh woven technology with micro air vents.",
  }),
  product({
    slug: "organizer-medium",
    name: "Breathable organizer, medium",
    category: "Organizers",
    categorySlug: "organizers",
    photos: [
      ph("o2.webp", "Medium breathable organizer in grey mesh weave with a window", 731, 548, true),
      ph("d2.webp", "Medium organizer measurements: 9 by 12 by 18 inches", 900, 627),
    ],
    colors: ["#6F6A62", "#D8C3A0"],
    sizes: ["9 × 12 × 18 in"],
    specs: ["Breathable", "Micro air vents", "Lightweight", "Woven polyester"],
    description: "Mesh woven technology with micro air vents.",
  }),
  product({
    slug: "organizer-large",
    name: "Breathable organizer, large",
    category: "Organizers",
    categorySlug: "organizers",
    photos: [
      ph("o3.webp", "Large breathable organizer in beige mesh weave with a window", 731, 548, true),
      ph("d3.webp", "Large organizer measurements: 12 by 12 by 18 inches", 900, 701),
    ],
    colors: ["#B9A98A", "#EFE7D8"],
    sizes: ["12 × 12 × 18 in"],
    specs: ["Breathable", "Micro air vents", "Lightweight", "Woven polyester"],
    description: "Mesh woven technology with micro air vents.",
  }),
  product({
    slug: "phone-sling",
    name: "Mobile phone sling",
    category: "Phone slings",
    categorySlug: "phone-slings",
    photos: [
      ph("s1.webp", "Mobile phone slings in red and blue woven fabric", 750, 1000, true),
      ph("s4.webp", "Brown mobile phone sling with zip pockets", 384, 512, true),
      ph("s2.webp", "Blue mobile phone sling with zip pockets", 384, 512, true),
      ph("s3.webp", "Beige striped mobile phone sling with zip pockets", 384, 512, true),
    ],
    colors: ["#2D4E9B", "#5B4A42", "#C8B49A", "#C9534A"],
    sizes: [],
    specs: [],
    description: "Hands-free sling with zip pockets.",
  }),
  product({
    slug: "charging-pouch",
    name: "Charging pouch",
    category: "Charging pouch",
    categorySlug: "charging-pouch",
    photos: [ph("chg.webp", "Charging pouch hanging from a wall socket with a phone charging inside", 825, 1100)],
    colors: ["#6B5238"],
    sizes: [],
    specs: [],
    description: "Hang your phone safely while it charges.",
  }),
  product({
    slug: "zip-pouch",
    name: "Zip pouch",
    category: "Pouches",
    categorySlug: "pouches",
    photos: [
      ph("p1.webp", "Black flat zip pouch", 731, 548, true),
      ph("p3.webp", "Black zip pouch open, showing mesh compartments", 731, 548, true),
      ph("p2.webp", "Red flat zip pouch", 731, 548, true),
      ph("p4.webp", "Red zip pouch open, showing compartments", 731, 548, true),
    ],
    colors: ["#1B1B1B", "#D9262A"],
    sizes: [],
    specs: [],
    description: "Flat zip pouch with inner compartments.",
  }),
  product({
    slug: "toiletry-pouch-red",
    name: "Toiletry pouch, red",
    category: "Pouches",
    categorySlug: "pouches",
    photos: [
      ph("red1.webp", "Red woven toiletry pouch with side pockets", 1100, 825),
      ph("red2.webp", "Red woven toiletry pouch, front view", 1100, 825),
    ],
    colors: ["#D9262A"],
    sizes: [],
    specs: [],
    description: "Zip-top pouch in woven fabric.",
  }),
  product({
    slug: "toiletry-pouch-black",
    name: "Toiletry pouch, black",
    category: "Pouches",
    categorySlug: "pouches",
    photos: [
      ph("blk1.webp", "Black woven toiletry pouch", 1100, 825),
      ph("blk2.webp", "Black woven toiletry pouch with a side handle", 1100, 825),
    ],
    colors: ["#1B1B1B"],
    sizes: [],
    specs: [],
    description: "Zip-top pouch in woven fabric.",
  }),
  product({
    slug: "pencil-pouch",
    name: "Patterned pouches",
    category: "Pouches",
    categorySlug: "pouches",
    photos: [ph("pat.webp", "Three patterned woven pouches with zips", 1100, 825)],
    colors: ["#D8C3A0", "#1F2A4A"],
    sizes: [],
    specs: [],
    description: "Zip pouches in patterned weave.",
  }),
  product({
    slug: "navy-pouch",
    name: "Navy pouch",
    category: "Pouches",
    categorySlug: "pouches",
    photos: [ph("navy.webp", "Two navy woven pouches with patterned trim and reflective band", 1100, 825)],
    colors: ["#1F2A4A"],
    sizes: [],
    specs: [],
    description: "Boxy zip pouch in navy weave.",
  }),
  product({
    slug: "iron-box-pouch",
    name: "Iron box storage pouch",
    category: "Iron box pouch",
    categorySlug: "iron-box-pouch",
    photos: [
      ph("iron1.webp", "Iron box storage pouch in beige weave with navy lining, zipped", 1100, 825),
      ph("iron2.webp", "Iron box storage pouch open, with an iron inside", 1100, 825),
    ],
    colors: ["#C9AE84", "#1F2A4A"],
    sizes: [],
    specs: [],
    description: "Zip pouch to store and carry an iron box.",
  }),
];

export type Category = {
  slug: string;
  name: string;
  /** Section title on the collections page. */
  title: string;
  blurb: string;
  image: string;
  /** Show the whole tile photo rather than filling the frame. */
  cutout?: boolean;
  /** Headline and lines shown above the products. */
  lead?: string;
  notes?: string[];
};

export const categories: Category[] = [
  {
    slug: "ladies-handbags",
    name: "Ladies handbag",
    title: "Ladies handbag",
    blurb: "Fabulous, fashionable, future-friendly.",
    image: `${P}/hb2.webp`,
    cutout: true,
    lead: "The new you",
    notes: ["Flaunt sustainability, flaunt upcycled.", "Fabulous · Fashionable · Future-friendly"],
  },
  {
    slug: "tote-bags",
    name: "Tote bags",
    title: "Tote bags",
    blurb: "Zip-top totes in durable woven fabric.",
    image: `${P}/tb1.webp`,
    notes: ["Zip-top totes in durable woven fabric."],
  },
  {
    slug: "gifting-bags",
    name: "Gifting bags",
    title: "Gifting bags",
    blurb: "Custom theme borders and Khadi-theme bags.",
    image: `${P}/g1.webp`,
    cutout: true,
    notes: ["Upcycled gifting bags.", "Black gifting bags with custom theme borders.", "Khadi theme bags. Jute-like texture."],
  },
  {
    slug: "bottle-carriers",
    name: "Bottle carriers",
    title: "Wine bottle / flask carriers",
    blurb: "Rugged texture, tear-proof durability.",
    image: `${P}/w1.webp`,
    cutout: true,
    notes: ["Rugged texture. Tear-proof durability."],
  },
  {
    slug: "organizers",
    name: "Organizers",
    title: "Breathable organizers",
    blurb: "Mesh woven, with micro air vents. Three sizes.",
    image: `${P}/o2.webp`,
    cutout: true,
  },
  {
    slug: "phone-slings",
    name: "Phone slings",
    title: "Mobile phone slings",
    blurb: "Hands-free slings with zip pockets.",
    image: `${P}/s1.webp`,
    cutout: true,
  },
  {
    slug: "charging-pouch",
    name: "Charging pouch",
    title: "Charging pouch",
    blurb: "Hang your phone safely while it charges.",
    image: `${P}/chg.webp`,
    notes: ["Hang your phone safely while it charges."],
  },
  {
    slug: "pouches",
    name: "Pouches",
    title: "Pouches",
    blurb: "Zip pouches in woven fabric, plain and patterned.",
    image: `${P}/red1.webp`,
  },
  {
    slug: "iron-box-pouch",
    name: "Iron box pouch",
    title: "Iron box storage pouch",
    blurb: "Zip pouch to store and carry an iron box.",
    image: `${P}/iron2.webp`,
    notes: ["Zip pouch to store and carry an iron box."],
  },
];

/** Products shown in the home page's featured row. */
export const featured: Product[] = [
  "ladies-handbag",
  "tote-black-beige",
  "gifting-bag-black-border",
  "bottle-carrier",
  "organizer-medium",
  "phone-sling",
  "iron-box-pouch",
].map((slug) => products.find((p) => p.slug === slug)!);

export const organizer = {
  features: [
    { icon: `${P}/ic1.webp`, label: "Breathable" },
    { icon: `${P}/ic2.webp`, label: "Micro air vents" },
    { icon: `${P}/ic3.webp`, label: "Lightweight" },
    { icon: `${P}/ic4.webp`, label: "Woven polyester" },
  ],
  story: ["Our grandmother wrapped silk sarees in white cloth.", "She said it’s for breathability."],
  storyEnd: "The idea was born",
  technology: "Mesh woven technology",
  vent: ph("vent.webp", "Mesh woven fabric with micro air vents", 736, 700),
  sizes: [
    { name: "Small", size: "9 × 12 × 10 in" },
    { name: "Medium", size: "9 × 12 × 18 in" },
    { name: "Large", size: "12 × 12 × 18 in" },
  ],
};

export const company = {
  strap: "Made in India · Direct from the manufacturer · Custom & private-label orders",
  intro:
    "Fabwoven designs and makes upcycled woven accessories for retailers, gifting brands, corporates and exporters. Share your idea, colours and quantity and we will take it from there.",
};

export const whyFabwoven = [
  { title: "Direct manufacturer", text: "Factory-direct, no middlemen." },
  { title: "Upcycled fabric", text: "Thoughtful, planet-friendly materials." },
  { title: "Custom colours & sizes", text: "Made to your brief." },
  { title: "Private label", text: "Your brand on our bags." },
  { title: "Quality checked", text: "Every piece inspected." },
  { title: "Bulk & gifting", text: "Corporate and festive orders." },
];

export const privateLabelSteps = [
  { title: "Share your idea", text: "Photo, logo, size and quantity on WhatsApp." },
  { title: "Pick fabric & colours", text: "Choose from our woven fabrics and trims." },
  { title: "Approve a sample", text: "See it before we start production." },
  { title: "Production & dispatch", text: "Quality checked and shipped to you." },
];

export const faqs = [
  {
    q: "Can I get custom colours or sizes?",
    a: "Yes. Send your colour, size and quantity on WhatsApp and we will confirm what is possible.",
  },
  {
    q: "Do you do private label or logo work?",
    a: "Yes. Share your logo and the product you want and we will guide you on the options.",
  },
  {
    q: "Can I order for corporate gifting?",
    a: "Yes. Our gifting bags and totes suit corporate and festive orders. Tell us your quantity and timeline.",
  },
  {
    q: "How do I place an order?",
    a: "Tap Connect Now to message us on WhatsApp with the products you like.",
  },
];

export const images = {
  intro: `${P}/fabric.webp`,
  innovation: [
    { src: `${P}/vent.webp`, alt: "Mesh woven fabric with micro air vents" },
    { src: `${P}/wt.webp`, alt: "Rugged, tear-proof woven texture of a bottle carrier" },
    { src: `${P}/o2.webp`, alt: "Lightweight breathable organizer in woven polyester" },
  ],
  sustainability: `${P}/pat.webp`,
};

export const heroChapters = [
  { word: "collections.", href: "/collections", cta: "View more" },
  { word: "innovation.", href: "/innovation", cta: "View more" },
  { word: "sustainability.", href: "/sustainability", cta: "View more" },
];

// Facts below come from the approved Fabwoven site. Everything else is a placeholder.
export const materialStories = [
  { title: "Breathable", text: "Micro air vents let what is inside the organizer breathe." },
  { title: "Tear-proof", text: "A rugged texture built for durability, as used on the bottle carriers." },
  { title: "Lightweight", text: "Woven polyester that stays light without feeling thin." },
];

// Only claims the approved Fabwoven site already makes.
export const pillars = [
  {
    title: "Upcycled fabric",
    text: "Every piece starts as upcycled woven fabric: material given a second life instead of being thrown away, turned into thoughtful accessories.",
  },
  {
    title: "Made to last",
    text: "Durable woven fabric with a rugged, tear-proof texture, and every piece is quality checked before it is dispatched.",
  },
  {
    title: "Made in India, made to order",
    text: "Designed and made in India, direct from the manufacturer with no middlemen, in the colours, sizes and quantities you ask for.",
  },
];

export const audiences = [
  { label: "Individuals", href: "/contact?type=individual#enquiry" },
  { label: "Corporate gifting", href: "/contact?type=corporate-gifting#enquiry" },
  { label: "Bulk and B2B", href: "/contact?type=bulk-b2b#enquiry" },
  { label: "Private label", href: "/contact?type=private-label#enquiry" },
];
