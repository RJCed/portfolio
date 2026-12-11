/**
 * Portfolio content.
 *
 * Everything in this file is a placeholder except the structural fields. Replace
 * the values with your own material before publishing; nothing here is a claim
 * about the site owner. See docs/PROJECT_OVERVIEW.md ("Content that must be
 * supplied") for the checklist.
 */

export interface ProfileLink {
  label: string;
  href: string;
  kind: 'email' | 'code' | 'social' | 'document';
  /** Placeholder links are rendered as disabled with an explanation. */
  placeholder?: boolean;
}

export interface Project {
  id: string;
  name: string;
  summary: string;
  description: string;
  technologies: string[];
  repositoryUrl: string | null;
  liveUrl: string | null;
  screenshot: string | null;
  placeholder: boolean;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface TimelineEntry {
  id: string;
  period: string;
  title: string;
  organisation: string;
  summary: string;
  placeholder: boolean;
}

export const profile = {
  name: 'Your Name',
  role: 'Software developer',
  tagline: 'Interactive systems, data-heavy interfaces, astronomy-flavoured side projects.',
  summary:
    'This is placeholder copy. Replace it with a short introduction: what you build, the problems you like, and what a visitor should look at first.',
  locationNote: 'Placeholder — add your city and time zone.',
  availability: 'Placeholder — for example: open to freelance work.',
  avatar: null as string | null,
  links: [
    { label: 'Email', href: 'mailto:you@example.com', kind: 'email', placeholder: true },
    { label: 'GitHub', href: 'https://github.com/', kind: 'code', placeholder: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/', kind: 'social', placeholder: true },
    { label: 'CV', href: '/cv.pdf', kind: 'document', placeholder: true },
  ] satisfies ProfileLink[],
  about: {
    paragraphs: [
      'Placeholder paragraph. Write two or three short paragraphs about your background, how you work, and what you are looking for.',
      'A second placeholder paragraph. Keep it concrete: the domains you have worked in, the kind of teams you enjoy, and what you are learning now.',
    ],
    education: [
      {
        id: 'education-1',
        period: 'Year – Year',
        title: 'Degree or programme',
        organisation: 'Institution',
        summary: 'Placeholder — add your education, or delete this entry.',
        placeholder: true,
      },
    ] satisfies TimelineEntry[],
    interests: ['Placeholder interest', 'Placeholder interest', 'Placeholder interest'],
  },
  projects: [
    {
      id: 'project-1',
      name: 'Project name',
      summary: 'One line on the problem this project solves.',
      description:
        'Placeholder project description: the problem, your approach, the interesting constraint, and the outcome. Two or three sentences is enough.',
      technologies: ['TypeScript', 'React', 'Vite'],
      repositoryUrl: null,
      liveUrl: null,
      screenshot: null,
      placeholder: true,
    },
    {
      id: 'project-2',
      name: 'Project name',
      summary: 'One line on the problem this project solves.',
      description:
        'Placeholder project description. Replace this card or remove it; the grid adapts to any number of projects.',
      technologies: ['Python', 'Data visualisation'],
      repositoryUrl: null,
      liveUrl: null,
      screenshot: null,
      placeholder: true,
    },
  ] satisfies Project[],
  skills: [
    { title: 'Languages', items: ['Placeholder', 'Placeholder'] },
    { title: 'Frameworks and tools', items: ['Placeholder', 'Placeholder'] },
    { title: 'Areas of interest', items: ['Placeholder', 'Placeholder'] },
  ] satisfies SkillGroup[],
  experience: [
    {
      id: 'experience-1',
      period: 'Year – present',
      title: 'Role',
      organisation: 'Company',
      summary: 'Placeholder — add relevant experience, achievements or certifications.',
      placeholder: true,
    },
    {
      id: 'experience-2',
      period: 'Year – Year',
      title: 'Role',
      organisation: 'Company',
      summary: 'Placeholder — add another entry, or delete this one.',
      placeholder: true,
    },
  ] satisfies TimelineEntry[],
  contact: {
    heading: 'Let’s talk',
    body: 'Placeholder contact copy. Say how you prefer to be contacted and what response time people should expect.',
    email: 'you@example.com',
  },
} as const;

export const portfolioSections = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof portfolioSections)[number]['id'];
