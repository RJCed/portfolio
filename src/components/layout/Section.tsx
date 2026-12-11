import type { ReactNode } from 'react';
import { profile } from '../../features/portfolio/data/profile';

interface SectionProps {
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
  children: ReactNode;
}

export function Section({ id, eyebrow, title, intro, children }: SectionProps) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-heading`}>
      <div className="section__inner">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={`${id}-heading`} className="section__title">
          {title}
        </h2>
        {intro ? <p className="section__intro">{intro}</p> : null}
        {children}
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p>
          Built and designed by {profile.name}. Sky rendered with{' '}
          <a
            href="https://aladin.cds.unistra.fr/AladinLite/"
            target="_blank"
            rel="noreferrer noopener"
          >
            Aladin Lite
          </a>{' '}
          (LGPL-3.0), imagery from CDS HiPS surveys, catalogue data from SIMBAD, photographs from
          NASA.
        </p>
        <p className="site-footer__meta">
          <a href="#home">Back to the sky</a> ·{' '}
          <span className="mono">J2000 · alt-az computed locally</span>
        </p>
      </div>
    </footer>
  );
}
