import { useCallback, useMemo, useState } from 'react';
import { SiteHeader } from './components/layout/SiteHeader';
import { SiteFooter } from './components/layout/Section';
import { equatorialToHorizontal } from './features/astronomy/services/coordinates';
import { DEFAULT_OBSERVER } from './features/astronomy/services/observer';
import { formatZonedDateTime } from './features/astronomy/services/time';
import { FEATURED_OBJECTS, getCelestialObject } from './features/astronomy/data/catalogue';
import type { ObserverLocation } from './features/astronomy/types';
import { AboutSection } from './features/portfolio/components/AboutSection';
import { ContactSection } from './features/portfolio/components/ContactSection';
import { ExperienceSection } from './features/portfolio/components/ExperienceSection';
import { ProjectsSection } from './features/portfolio/components/ProjectsSection';
import { SkillsSection } from './features/portfolio/components/SkillsSection';
import { profile } from './features/portfolio/data/profile';
import { FeaturedObjectList } from './features/sky/components/FeaturedObjectList';
import { ObjectPanel } from './features/sky/components/ObjectPanel';
import { ObserverDialog } from './features/sky/components/ObserverDialog';
import { SkyViewport } from './features/sky/components/SkyViewport';
import { useAstronomicalClock } from './features/sky/hooks/useAstronomicalClock';
import { useSkyRenderer } from './features/sky/hooks/useSkyRenderer';

export function App() {
  const [observer, setObserver] = useState<ObserverLocation>(DEFAULT_OBSERVER);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [observerDialogOpen, setObserverDialogOpen] = useState(false);
  const [skyContainer, setSkyContainer] = useState<HTMLDivElement | null>(null);
  const now = useAstronomicalClock();

  const sky = useSkyRenderer({
    container: skyContainer,
    observer,
    time: now,
    objects: FEATURED_OBJECTS,
    onObjectSelected: setSelectedId,
  });

  const selectedObject = getCelestialObject(selectedId);
  const position = useMemo(
    () => (selectedObject ? equatorialToHorizontal(selectedObject, observer, now) : null),
    [selectedObject, observer, now],
  );
  const local = formatZonedDateTime(now, observer.timeZone);
  const closePanel = useCallback(() => {
    setSelectedId(null);
    sky.clearSelection();
  }, [sky]);

  const selectFromList = (id: string) => {
    setSelectedId(id);
    sky.focusObject(id);
  };

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <div className="sky-layer">
        <SkyViewport
          containerRef={(element) => setSkyContainer(element)}
          status={sky.status}
          support={sky.support}
          error={sky.error}
        />
      </div>

      <SiteHeader
        observer={observer}
        now={now}
        onOpenObserver={() => setObserverDialogOpen(true)}
      />

      <main id="main">
        <section id="home" className="hero" aria-labelledby="hero-heading">
          <div className="hero__inner">
            <div className="hero__content">
              <p className="eyebrow">
                Interactive sky · {local.weekday} {local.date} · {observer.label}
              </p>
              <h1 id="hero-heading" className="hero__title">
                {profile.name}
              </h1>
              <p className="hero__role">{profile.role}</p>
              <p className="hero__tagline">{profile.tagline}</p>
              <p className="hero__summary">{profile.summary}</p>
              <div className="hero__actions">
                <a className="button button--primary" href="#projects">
                  View projects
                </a>
                <button
                  type="button"
                  className="button button--ghost"
                  onClick={() => setObserverDialogOpen(true)}
                >
                  Change location
                </button>
              </div>
              <p className="hero__note">
                The sky is drawn for {observer.label} at the current instant: a real survey image
                centred on your zenith, with a horizon ring that appears when you zoom out. Drag and
                scroll it directly, or pick an object from the list.
              </p>
            </div>
            <FeaturedObjectList
              objects={FEATURED_OBJECTS}
              selectedId={selectedId}
              onSelect={selectFromList}
            />
          </div>
          <div className="hero__scroll" aria-hidden="true">
            <span>Scroll</span>
          </div>
        </section>

        <AboutSection />
        <ProjectsSection />
        <SkillsSection />
        <ExperienceSection />
        <ContactSection />
      </main>

      <SiteFooter />

      {selectedObject ? (
        <ObjectPanel object={selectedObject} position={position} onClose={closePanel} />
      ) : null}

      <ObserverDialog
        open={observerDialogOpen}
        observer={observer}
        onSelect={setObserver}
        onClose={() => setObserverDialogOpen(false)}
      />
    </>
  );
}
