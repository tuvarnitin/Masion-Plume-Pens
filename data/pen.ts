import type { Spec } from '@/types/pen';

export const BRAND = {
  name: 'Maison Plume',
  suffix: 'Atelier',
  fullName: 'Maison Plume Atelier',
  tagline: 'The Art of Every Stroke.',
  lede: 'A writing instrument shaped by patience, precision, and the beauty of ink.',
  disclaimer:
    'Maison Plume Atelier is a fictional brand. This site is a design and engineering study built around a supplied 3D model — there is no shop, no pricing and no stock.',
};

export const NAV = [
  { href: '#journey', label: 'The Pen' },
  { href: '#craft', label: 'Craft' },
  { href: '#materials', label: 'Materials' },
  { href: '#writing', label: 'Writing' },
  { href: '#details', label: 'Details' },
];

/**
 * Specifications. Only values that can be measured from the supplied GLB are shown as real values.
 * Everything else is an explicit placeholder — nothing is invented.
 */
export const SPECS: Spec[] = [
  { label: 'Length, capped', value: '137.3 mm', status: 'model', note: 'Stated in the model file’s metadata' },
  { label: 'Cap length', value: '62.9 mm', status: 'model', note: 'Measured from the model' },
  { label: 'Barrel length', value: '73.0 mm', status: 'model', note: 'Measured from the model' },
  { label: 'Barrel diameter', value: '13.2 mm', status: 'model', note: 'Measured from the model' },
  { label: 'Grip diameter', value: '12.7 mm', status: 'model', note: 'Widest point, measured from the model' },
  { label: 'Visible nib length', value: '28 mm', status: 'model', note: 'Measured from the model' },
  { label: 'Filling system', value: 'Piston-style converter', status: 'model', note: 'A converter is present in the model' },
  { label: 'Finish', value: 'Burgundy lacquer, polished and satin warm-metal trim', status: 'model', note: 'As modelled' },
  { label: 'Nib size', value: 'To be confirmed', status: 'placeholder' },
  { label: 'Nib material', value: 'To be confirmed', status: 'placeholder', note: 'The model shows a gold-coloured nib; no alloy is specified' },
  { label: 'Body material', value: 'To be confirmed', status: 'placeholder', note: 'Lacquer is a rendering material here' },
  { label: 'Weight', value: 'To be confirmed', status: 'placeholder' },
];

export interface Colorway {
  id: string;
  name: string;
  finish: string;
  trim: string;
  image: string;
  swatch: string;
  trimSwatch: string;
  /** Soft background tone for the showcase stage. */
  tone: string;
  note: string;
}

/** Six studio renders supplied with the project. Only the burgundy edition exists as the interactive 3D model. */
export const COLORWAYS: Colorway[] = [
  { id: 'burgundy', name: 'Burgundy', finish: 'Gloss lacquer', trim: 'Gold-toned trim', image: '/images/colorway-burgundy.webp', swatch: '#541A2B', trimSwatch: '#C9A55C', tone: '#2a0c16', note: 'The signature edition and the model explored above.' },
  { id: 'black', name: 'Ink Black', finish: 'Gloss lacquer', trim: 'Gold-toned trim', image: '/images/colorway-black.webp', swatch: '#1D1B1A', trimSwatch: '#C9A55C', tone: '#121110', note: 'Studio render — a quieter, more formal reading of the same form.' },
  { id: 'blue', name: 'Royal Blue', finish: 'Gloss lacquer', trim: 'Gold-toned trim', image: '/images/colorway-blue.webp', swatch: '#14307A', trimSwatch: '#C9A55C', tone: '#0b1a42', note: 'Studio render — deep blue against warm metal.' },
  { id: 'green', name: 'Forest Green', finish: 'Gloss lacquer', trim: 'Gold-toned trim', image: '/images/colorway-green.webp', swatch: '#14513F', trimSwatch: '#C9A55C', tone: '#08302a', note: 'Studio render — library green with brass-toned detail.' },
  { id: 'ivory', name: 'Ivory', finish: 'Pearl lacquer', trim: 'Rose-gold-toned trim', image: '/images/colorway-ivory.webp', swatch: '#EDE3CF', trimSwatch: '#C98F77', tone: '#e9dfcb', note: 'Studio render — light, with a warm rose-metal trim.' },
  { id: 'mocha', name: 'Mocha Matte', finish: 'Matte', trim: 'Rose-gold-toned trim', image: '/images/colorway-mocha.webp', swatch: '#8E6A58', trimSwatch: '#C98F77', tone: '#6b4b3d', note: 'Studio render — a soft, sand-blasted matte finish.' },
];

/** Material notes for the burgundy model — taken from the GLB's own material names and parameters. */
export const MATERIALS = [
  { name: 'Burgundy lacquer', detail: 'Glossy, with a clear-coat layer in the material definition — deep colour, sharp reflections.', swatch: '#541A2B', src: 'Burgundy_Lacquer' },
  { name: 'Polished warm-metal trim', detail: 'Low-roughness metal for the clip, cap band edges, finial and joint ring.', swatch: '#C9A55C', src: 'Gold_Polished' },
  { name: 'Satin warm-metal trim', detail: 'The same colour at higher roughness — used in the centre of the cap band for contrast.', swatch: '#A88848', src: 'Gold_Satin' },
  { name: 'Gold-coloured nib, engraved', detail: 'A normal-mapped engraving (sun, crescent and diamond motif) over a gold-toned metal surface, with a separate grey tipping.', swatch: '#D6A64C', src: 'Nib_Gold_Engraved · Nib_Tipping' },
  { name: 'Dark feed', detail: 'Matte black, deliberately unlike the metals around it so the fins read clearly.', swatch: '#141416', src: 'Ebonite_Feed' },
  { name: 'Transparent reservoir', detail: 'A near-clear glass-like converter body with a steel piston rod and a dark rubber seal.', swatch: '#BFD6E6', src: 'Converter_Glass · Piston_Steel' },
];

export interface CraftDetail {
  id: string;
  title: string;
  kicker: string;
  body: string;
  image: string;
  alt: string;
}

/** Close-up crops rendered from the supplied model itself (see scripts/capture-craft.py). */
export const CRAFT: CraftDetail[] = [
  {
    id: 'lacquer',
    kicker: 'Surface',
    title: 'Burgundy, with depth.',
    body: 'Lacquer is judged by what it reflects. A clear-coat over a deep burgundy base lets the studio light stretch into long, soft highlights along the barrel.',
    image: '/images/craft-lacquer.webp',
    alt: 'Close-up of the burgundy lacquered barrel with long soft highlights',
  },
  {
    id: 'band',
    kicker: 'Trim',
    title: 'A band that frames the cap.',
    body: 'Polished edges bracket a satin centre — a restrained contrast of finishes that catches light differently from every angle.',
    image: '/images/craft-band.webp',
    alt: 'Close-up of the polished and satin cap band',
  },
  {
    id: 'clip',
    kicker: 'Hardware',
    title: 'The clip, drawn in one line.',
    body: 'A long, narrow clip with a soft taper keeps the silhouette calm. It is modelled as its own part, so it can lift away from the cap.',
    image: '/images/craft-clip.webp',
    alt: 'Close-up of the pocket clip against the cap',
  },
  {
    id: 'nib',
    title: 'An engraved nib.',
    kicker: 'Point',
    body: 'A gold-coloured nib carries a sun, crescent and diamond engraving, with a separate tipping material at the point where ink meets paper.',
    image: '/images/craft-nib.webp',
    alt: 'Close-up of the engraved gold-coloured nib',
  },
  {
    id: 'feed',
    title: 'Fins and channels.',
    kicker: 'Mechanism',
    body: 'Beneath the nib, a dark feed carries the fins that pace the ink. Hidden in use, it is the quiet engine of a steady line.',
    image: '/images/craft-feed.webp',
    alt: 'Close-up of the dark feed with its fins, separated from the nib',
  },
  {
    id: 'converter',
    title: 'Ink you can see.',
    kicker: 'Filling',
    body: 'A transparent converter with a steel piston rod stores the ink. Modelled with a visible reservoir, it turns the invisible part of writing into something you can read.',
    image: '/images/craft-converter.webp',
    alt: 'Close-up of the transparent ink converter and piston',
  },
];

export const WRITING = {
  quote: 'Some thoughts deserve more than a screen.',
  attribution: 'Sample copy — edit freely',
  paragraphs: [
    'Handwriting is slower than typing, and that is its gift. The pace of the pen is the pace of a thought being decided.',
    'A fountain pen asks very little: a steady hand, a little ink, a moment of attention. In return, the line has weight and a mark of your own.',
  ],
};
