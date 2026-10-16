export interface AnnoSlot {
  root: SVGGElement;
  leader: SVGPathElement;
  tick: SVGPathElement;
  ring: SVGCircleElement;
  dot: SVGCircleElement;
  label: SVGTextElement;
}

/** DOM handles registered by <ComponentAnnotations/>; the frame loop writes positions straight into them (no React renders). */
export const annotationDom: { slots: (AnnoSlot | null)[] } = { slots: [null, null, null] };
