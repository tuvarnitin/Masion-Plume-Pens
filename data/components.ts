import type { Chapter } from '@/types/pen';

/**
 * One content state per chapter. `function` is general fountain-pen education;
 * `model` lists statements that were verified against the supplied GLB. Nothing here
 * names an alloy, lacquer formula, supplier or production method.
 */
export const CHAPTERS: Chapter[] = [
  {
    id: 'cap',
    number: '01',
    name: 'The Cap',
    headline: 'Protection, then ceremony.',
    function:
      'The cap shields the nib from knocks and, when it fits well, slows the ink at the tip from drying out. Lifting it away is the small ritual that begins every page.',
    model: [
      { label: 'Body', value: 'Burgundy lacquer with a clear-coat layer' },
      { label: 'Length', value: '62.9 mm, measured from the model' },
      { label: 'Parts', value: 'Cap, clip, band and finial are separate meshes' },
    ],
    why: 'A cap that releases cleanly keeps the pen ready between thoughts.',
    annotations: [
      { node: 'Cap', at: [30, 7, 0], label: 'Lacquered cap body' },
      { node: 'Cap', at: [1, 4.5, 4.5], label: 'Open end' },
    ],
  },
  {
    id: 'clipBand',
    number: '02',
    name: 'Clip & Band',
    headline: 'The quiet hardware.',
    function:
      'A clip stops a capped pen from rolling away and lets it ride in a pocket or notebook. The band is decorative — a ring that frames the cap and gives it character.',
    model: [
      { label: 'Clip', value: 'Polished warm-metal, 31 mm long' },
      { label: 'Band', value: 'Polished edges around a satin centre' },
      { label: 'Finial', value: 'Domed top with a metal cap' },
    ],
    why: 'Small metal details decide whether a pen feels considered or merely made.',
    annotations: [
      { node: 'PocketClip', at: [-14, 9, 0], label: 'Pocket clip' },
      { node: 'CapBand', at: [1.9, 6.8, 0], label: 'Cap band' },
      { node: 'CapFinial', at: [2.2, 4.9, 0], label: 'Finial' },
    ],
  },
  {
    id: 'grip',
    number: '03',
    name: 'The Grip Section',
    headline: 'Where hand meets pen.',
    function:
      'The grip section carries the nib and feed and is where the fingers rest. In many pens it threads or presses into the barrel, so the pen can be filled and cleaned.',
    model: [
      { label: 'Diameter', value: '12.7 mm at its widest' },
      { label: 'Joint', value: 'A metal ring where the grip meets the barrel' },
      { label: 'Mounts', value: 'Nib, feed and converter attach to this section' },
    ],
    why: 'Diameter, taper and balance start here — they decide how the pen sits in the hand.',
    annotations: [
      { node: 'GripSection', at: [22, 6.3, 0], label: 'Grip section' },
      { node: 'GripJointRing', at: [0.7, 6.3, 0], label: 'Joint ring' },
    ],
  },
  {
    id: 'nib',
    number: '04',
    name: 'The Nib',
    headline: 'One small point, every line.',
    function:
      'The nib is the part that touches the paper. Its shape, the slit down its centre and the tipping at its point decide how wide, smooth and expressive the line will be.',
    model: [
      { label: 'Surface', value: 'Gold-coloured, with a sun, crescent and diamond engraving' },
      { label: 'Tipping', value: 'A separate grey material at the point' },
      { label: 'Not specified', value: 'Alloy and nib size' },
    ],
    why: 'The nib is the voice of the pen — everything else exists to support it.',
    annotations: [
      { node: 'Nib', at: [13, 3.2, 0], label: 'Engraved nib' },
      { node: 'Nib', at: [27.6, 2.1, 0], label: 'Tipping at the point' },
    ],
  },
  {
    id: 'feed',
    number: '05',
    name: 'The Feed',
    headline: 'Ink, paced.',
    function:
      'Underneath the nib, the feed meters ink from the reservoir to the point through fine channels and fins, balancing ink and air so the flow stays steady.',
    model: [
      { label: 'Material', value: 'Dark, matte — distinct from the metals around it' },
      { label: 'Form', value: 'Finned, 40 mm long' },
      { label: 'Fit', value: 'Sits beneath the nib, partly inside the grip' },
    ],
    why: 'A feed that regulates flow is what keeps a line from skipping or flooding.',
    annotations: [
      { node: 'Feed', at: [10, 2.9, 0], label: 'Fins' },
      { node: 'Feed', at: [35, 0, 2.9], label: 'Ink channel' },
    ],
  },
  {
    id: 'barrel',
    number: '06',
    name: 'The Barrel',
    headline: 'The body of the pen.',
    function:
      'The barrel forms the main body. It gives the pen its length and weight and, depending on the design, houses the ink-filling system.',
    model: [
      { label: 'Finish', value: 'Burgundy lacquer, matching the cap' },
      { label: 'Size', value: '73 mm long, 13.2 mm in diameter' },
      { label: 'Holds', value: 'The ink converter, in this model' },
    ],
    why: 'Proportion and balance are set here, long before the first word is written.',
    annotations: [
      { node: 'Barrel', at: [-36, 6.6, 0], label: 'Lacquered barrel' },
      { node: 'Barrel', at: [-0.5, 5.6, 2.8], label: 'Joint end' },
    ],
  },
  {
    id: 'converter',
    number: '07',
    name: 'The Ink Converter',
    headline: 'The reservoir, made visible.',
    function:
      'The converter stores the ink and supplies it to the feed. Turning its piston knob draws ink in from a bottle; as you write, the reservoir quietly gives it back.',
    model: [
      { label: 'Body', value: 'Transparent, glass-like reservoir' },
      { label: 'Piston', value: 'Steel rod, rubber seal and a metal knob' },
      { label: 'Not specified', value: 'Ink capacity' },
    ],
    why: 'It is the difference between a pen that writes once and one that can be filled for years.',
    annotations: [
      { node: 'InkConverter', at: [-26, 3.6, 0], label: 'Ink reservoir' },
      { node: 'ConverterPiston', at: [-26, 1.4, 0], label: 'Piston rod' },
      { node: 'InkConverter', at: [-3.5, 3.6, 0], label: 'Metal collar' },
    ],
  },
  {
    id: 'whole',
    number: '08',
    name: 'The Whole Instrument',
    headline: 'Eleven parts, one gesture.',
    function:
      'Cap, clip, band, finial, grip, joint ring, nib, feed, barrel, converter and piston — each a separate piece, each doing one quiet job, all of them disappearing into the act of writing.',
    model: [
      { label: 'Capped length', value: '137.3 mm' },
      { label: 'Parts', value: '11 separate meshes, all preserved' },
    ],
    why: 'Put the pen back together, and you are ready to write.',
    annotations: [],
  },
];
