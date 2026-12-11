import { Section } from '../../../components/layout/Section';
import { profile, type Project } from '../data/profile';

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <div className="project-card__media" aria-hidden={!project.screenshot}>
        {project.screenshot ? (
          <img src={project.screenshot} alt="" loading="lazy" decoding="async" />
        ) : (
          <span className="project-card__media-empty">Screenshot pending</span>
        )}
      </div>
      <div className="project-card__body">
        <h3 className="project-card__title">{project.name}</h3>
        <p className="project-card__summary">{project.summary}</p>
        <p className="project-card__description">{project.description}</p>
        <ul className="tag-list" aria-label="Technologies">
          {project.technologies.map((technology, index) => (
            <li key={`${technology}-${index}`}>{technology}</li>
          ))}
        </ul>
        <div className="project-card__links">
          {project.repositoryUrl ? (
            <a href={project.repositoryUrl} target="_blank" rel="noreferrer noopener">
              Repository
            </a>
          ) : (
            <span className="muted">Repository link pending</span>
          )}
          {project.liveUrl ? (
            <a href={project.liveUrl} target="_blank" rel="noreferrer noopener">
              Live demo
            </a>
          ) : (
            <span className="muted">Live demo pending</span>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProjectsSection() {
  return (
    <Section
      id="projects"
      eyebrow="Projects"
      title="Selected work"
      intro="Placeholder cards. Each one carries a description, stack, repository and demo link; delete or add cards freely."
    >
      <div className="project-grid">
        {profile.projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </Section>
  );
}
