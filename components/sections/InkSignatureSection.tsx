'use client';

import { useEffect, useId, useRef } from 'react';
import { SIGNATURE } from '@/data/signature';
import { useStageFrame } from '@/lib/pen/stageBus';
import { SignatureDriver } from '@/lib/pen/signatureDriver';
import { inkHead } from '@/lib/pen/inkHead';
import { clamp } from '@/lib/pen/transformUtils';

const [, , VBW, VBH] = SIGNATURE.viewBox;

interface Geo {
  w: number; // stage width
  h: number;
  sigW: number; // signature width in px
  cx: number;
  cy: number; // centre while writing
  tx: number;
  ty: number; // centre in the final composition
}

function layout(w: number, h: number): Geo {
  const mobile = w < 768;
  const sigW = mobile ? w * 0.92 : Math.min(w * 0.6, 1040);
  const sigH = (sigW * VBH) / VBW;
  const cx = w / 2;
  const cy = mobile ? h * 0.4 : h * 0.47;
  // final: a small sign-off beneath the closing copy
  const fs = 0.3;
  const tx = mobile ? w * 0.06 + (sigW * fs) / 2 : w * 0.06 + (sigW * fs) / 2;
  const ty = mobile ? h * 0.13 : h * 0.82 - (sigH * fs) / 2 + sigH * 0.0;
  return { w, h, sigW, cx, cy, tx, ty };
}

/**
 * The signature. The visible ink is the filled `outline`; it is revealed through a mask made of the centre-line
 * `strokes`, whose dash offsets follow `stage.ink` (scroll-synced, fully reversible). A second, lighter copy is
 * shown only in a short window behind the nib — the wet-ink highlight. Replace data/signature.ts to use your own.
 */
export default function InkSignatureSection() {
  const uid = useId().replace(/:/g, '');
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const rules = useRef<SVGSVGElement>(null);
  const driver = useRef<SignatureDriver | null>(null);
  const geo = useRef<Geo>(layout(1280, 800));

  useEffect(() => {
    const el = root.current!;
    const measure = () => {
      const r = el.parentElement!.getBoundingClientRect();
      geo.current = layout(r.width, r.height);
      const g = geo.current;
      const s = svg.current!;
      s.style.width = `${g.sigW}px`;
      s.style.height = `${(g.sigW * VBH) / VBW}px`;
      s.style.left = `${g.cx - g.sigW / 2}px`;
      s.style.top = `${g.cy - (g.sigW * VBH) / VBW / 2}px`;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el.parentElement!);

    const q = (sel: string) => Array.from(svg.current!.querySelectorAll<SVGPathElement>(sel));
    driver.current = new SignatureDriver(SIGNATURE.strokes, q('[data-reveal]'), q('[data-wet]'), 46);
    return () => {
      ro.disconnect();
      driver.current = null;
      inkHead.valid = false;
    };
  }, []);

  useStageFrame((s) => {
    const el = root.current;
    const d = driver.current;
    if (!el || !d) return;
    el.style.opacity = String(s.sigO);
    el.style.visibility = s.sigO < 0.01 ? 'hidden' : 'visible';

    const g = geo.current;
    const scale = s.sigS;
    const dx = (g.tx - g.cx) * s.sigX;
    const dy = (g.ty - g.cy) * s.sigY;
    svg.current!.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;

    const head = d.set(s.ink);
    // nib position on screen: viewBox → px, around the signature centre, then scale + translate
    const k = g.sigW / VBW;
    const px = g.cx + (head.x - VBW / 2) * k * scale + dx;
    const py = g.cy + (head.y - VBH / 2) * k * scale + dy;
    inkHead.x = px;
    inkHead.y = py;
    inkHead.valid = s.sigO > 0.02;

    // the ruled sheet belongs to the writing scene only; it is gone by the time the signature shrinks
    if (rules.current) rules.current.style.opacity = String(0.16 * clamp((s.sigS - 0.3) / 0.7, 0, 1));
    if (caption.current) caption.current.style.opacity = String(clamp(s.capO, 0, 1));
  });

  return (
    <div ref={root} className="pointer-events-none absolute inset-0 z-10" style={{ visibility: 'hidden' }}>
      {/* a faint ruled sheet, so the ink has a surface to land on */}
      <svg ref={rules} aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <defs>
          <pattern id={`rule-${uid}`} width="8" height="56" patternUnits="userSpaceOnUse">
            <line x1="0" y1="55.5" x2="8" y2="55.5" stroke="var(--stage-muted)" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#rule-${uid})`} />
      </svg>

      <svg
        ref={svg}
        role="img"
        aria-label="A handwritten signature reading Nitin Tuvar"
        viewBox={SIGNATURE.viewBox.join(' ')}
        className="absolute"
        style={{ transformOrigin: '50% 50%', willChange: 'transform', overflow: 'visible' }}
      >
        <defs>
          <mask id={`dry-${uid}`} maskUnits="userSpaceOnUse" x="-40" y="-40" width={VBW + 80} height={VBH + 80}>
            <g fill="none" stroke="#fff" strokeWidth={SIGNATURE.maskWidth} strokeLinecap="round" strokeLinejoin="round">
              {SIGNATURE.strokes.map((d, i) => (
                <path key={i} data-reveal d={d} />
              ))}
            </g>
          </mask>
          <mask id={`wet-${uid}`} maskUnits="userSpaceOnUse" x="-40" y="-40" width={VBW + 80} height={VBH + 80}>
            <g fill="none" stroke="#fff" strokeWidth={SIGNATURE.maskWidth} strokeLinecap="round" strokeLinejoin="round">
              {SIGNATURE.strokes.map((d, i) => (
                <path key={i} data-wet d={d} />
              ))}
            </g>
          </mask>
        </defs>
        <path d={SIGNATURE.outline} fill="var(--stage-line)" mask={`url(#dry-${uid})`} />
        {/* wet ink: lighter and glossier, only just behind the nib */}
        <path
          d={SIGNATURE.outline}
          fill="color-mix(in srgb, var(--stage-line) 55%, #ff9aa8)"
          opacity="0.55"
          mask={`url(#wet-${uid})`}
        />
      </svg>

      <p
        ref={caption}
        className="serif-italic absolute bottom-[clamp(88px,12vh,120px)] left-1/2 -translate-x-1/2 whitespace-nowrap text-[clamp(1rem,1.5vw,1.3rem)]"
        style={{ opacity: 0, color: 'var(--stage-muted)' }}
      >
        The cap is set aside. The nib meets the paper.
      </p>
    </div>
  );
}
