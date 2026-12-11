import { Section } from '../../../components/layout/Section';
import { profile } from '../data/profile';

export function ContactSection() {
  return (
    <Section
      id="contact"
      eyebrow="Contact"
      title={profile.contact.heading}
      intro={profile.contact.body}
    >
      <ul className="contact-links">
        {profile.links.map((link) => (
          <li key={link.label}>
            {link.placeholder ? (
              <span className="contact-links__placeholder">
                <span>{link.label}</span>
                <span className="muted">link pending</span>
              </span>
            ) : (
              <a href={link.href} target="_blank" rel="noreferrer noopener">
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
      <p className="contact__note">
        The email address above is a placeholder. Replace it in{' '}
        <code>src/features/portfolio/data/profile.ts</code> before publishing.
      </p>
    </Section>
  );
}
