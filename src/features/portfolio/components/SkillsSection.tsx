import { Section } from '../../../components/layout/Section';
import { profile } from '../data/profile';

export function SkillsSection() {
  return (
    <Section
      id="skills"
      eyebrow="Skills"
      title="Tools of the trade"
      intro="Placeholder groups — list the languages, frameworks and areas you actually want to be hired for."
    >
      <div className="skills">
        {profile.skills.map((group) => (
          <div key={group.title} className="skills__group">
            <h3 className="mini-heading">{group.title}</h3>
            <ul className="tag-list">
              {group.items.map((item, index) => (
                // Placeholder strings repeat, so the index is the stable key.
                <li key={`${item}-${index}`}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
