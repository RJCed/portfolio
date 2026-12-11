import { Section } from '../../../components/layout/Section';
import { profile } from '../data/profile';

export function AboutSection() {
  return (
    <Section
      id="about"
      eyebrow="About"
      title="A developer who likes looking up"
      intro="Placeholder section — replace the copy, education entries and interests with your own."
    >
      <div className="about">
        <div className="about__prose">
          {profile.about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <aside className="about__aside" aria-label="Background">
          <h3 className="mini-heading">Education</h3>
          <ul className="timeline">
            {profile.about.education.map((entry) => (
              <li key={entry.id} className="timeline__item">
                <p className="timeline__period">{entry.period}</p>
                <p className="timeline__title">{entry.title}</p>
                <p className="timeline__org">{entry.organisation}</p>
                <p className="timeline__body">{entry.summary}</p>
              </li>
            ))}
          </ul>
          <h3 className="mini-heading">Interests</h3>
          <ul className="tag-list">
            {profile.about.interests.map((interest, index) => (
              // Placeholder strings repeat, so the index is the stable key.
              <li key={`${interest}-${index}`}>{interest}</li>
            ))}
          </ul>
        </aside>
      </div>
    </Section>
  );
}
