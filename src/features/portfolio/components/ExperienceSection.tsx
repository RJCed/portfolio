import { Section } from '../../../components/layout/Section';
import { profile } from '../data/profile';

export function ExperienceSection() {
  return (
    <Section
      id="experience"
      eyebrow="Experience"
      title="Where I have worked"
      intro="Placeholder entries. Replace them with real roles, achievements and certifications, or remove the section."
    >
      <ol className="timeline timeline--large">
        {profile.experience.map((entry) => (
          <li key={entry.id} className="timeline__item">
            <p className="timeline__period">{entry.period}</p>
            <p className="timeline__title">{entry.title}</p>
            <p className="timeline__org">{entry.organisation}</p>
            <p className="timeline__body">{entry.summary}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
