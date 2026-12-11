import { useState } from 'react';
import type { ObserverLocation } from '../../features/astronomy/types';
import { formatUtcTime, formatZonedDateTime } from '../../features/astronomy/services/time';
import { portfolioSections } from '../../features/portfolio/data/profile';

interface SiteHeaderProps {
  observer: ObserverLocation;
  now: Date;
  onOpenObserver: () => void;
}

export function SiteHeader({ observer, now, onOpenObserver }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const local = formatZonedDateTime(now, observer.timeZone);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="site-header__brand" href="#home">
          <span className="site-header__mark" aria-hidden="true">
            ✦
          </span>
          <span>Portfolio</span>
        </a>

        <nav className="site-nav" aria-label="Sections">
          <button
            type="button"
            className="site-nav__toggle"
            aria-expanded={menuOpen}
            aria-controls="site-nav-list"
            onClick={() => setMenuOpen((open) => !open)}
          >
            Menu
          </button>
          <ul id="site-nav-list" className="site-nav__list" data-open={menuOpen}>
            {portfolioSections.slice(1).map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} onClick={() => setMenuOpen(false)}>
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="observer-chip"
          onClick={onOpenObserver}
          aria-label={`Observing from ${observer.label}. Change location.`}
        >
          <span className="observer-chip__label">{observer.label}</span>
          <span className="observer-chip__meta">
            {local.time} {local.timeZoneLabel} · {formatUtcTime(now)}
          </span>
        </button>
      </div>
    </header>
  );
}
