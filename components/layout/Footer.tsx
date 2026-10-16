import { BRAND, NAV } from '@/data/pen';
import { DrawLine, Reveal } from '@/components/ui/Reveal';
import BackToTop from './BackToTop';

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-wine text-ivory" aria-labelledby="footer-title">
      <div className="mx-auto max-w-[1400px] px-[clamp(20px,5vw,72px)] pb-10 pt-[clamp(80px,12vw,160px)]">
        <Reveal>
          <p className="eyebrow text-brass">Maison Plume Atelier</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 id="footer-title" className="display mt-6 max-w-[14ch] text-[clamp(2.8rem,8vw,7rem)] font-light">
            Write <em className="serif-italic text-brass">slowly.</em>
            <br />
            Mean it.
          </h2>
        </Reveal>

        <div className="mt-[clamp(48px,8vw,100px)] text-ivory/25">
          <DrawLine />
        </div>

        <div className="mt-10 grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <p className="max-w-md text-[13px] leading-[1.8] text-ivory/65">{BRAND.disclaimer}</p>

          <nav aria-label="Footer">
            <p className="eyebrow mb-4 text-ivory/45">Explore</p>
            <ul className="space-y-3">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="link-draw text-[15px] text-ivory/85">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="eyebrow mb-4 text-ivory/45">Built with</p>
            <p className="text-[13px] leading-[1.8] text-ivory/65">
              Next.js, React Three Fiber, GSAP ScrollTrigger and Framer Motion — around a supplied GLB pen model.
            </p>
            <BackToTop />
          </div>
        </div>

        <p className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-ivory/15 pt-6 text-[11px] uppercase tracking-[0.18em] text-ivory/45">
          <span>© 2026 {BRAND.fullName} — a fictional brand</span>
          <span>No shop · no prices · no stock</span>
        </p>
      </div>
    </footer>
  );
}
