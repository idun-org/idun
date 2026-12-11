export const editorialPages = {
  project: { title: 'The Idun project', description: 'Why we’re building Idun, how it could help independent services and what we’re working on next.', intro: 'Sign-in, verification and portable social identities for independent services.', label: 'The project' },
  principles: { title: 'Our principles', description: 'The six principles guiding how we build Idun, from privacy and independence to accessibility.', intro: 'How we make decisions about identity, privacy and running the service.', label: 'Principles' },
  individuals: { title: 'Idun for you', description: 'Find out how Continue with Idun could help you sign in to independent communities, publications and other services.', intro: 'What you could use Idun for, and what you can try today.', label: 'For individuals' },
  organisations: { title: 'Idun for your organisation', description: 'How Idun could help your organisation with sign-in and identity verification, and how to try a small pilot.', intro: 'Shared sign-in for publications, associations and communities.', label: 'For organisations' },
  technology: { title: 'How Idun works', description: 'The foundations of Idun: identity verification, identity separation, identity association, AT Protocol identity and ActivityPub identity.', intro: 'Accounts, wallet verification and social identity hosting.', label: 'Technology' },
  privacy: { title: 'Privacy and identity verification', description: 'What Idun receives, keeps and shares when you sign in or verify your identity.', intro: 'What Idun receives, stores and shares.', label: 'Privacy & verification' },
  governance: { title: 'Who runs Idun?', description: 'Who is behind Idun, how it could be funded and the decisions still ahead for running the service.', intro: 'Workshop Europa, funding and the decisions still open.', label: 'Governance' },
  supporters: { title: 'Take part in Idun', description: 'Support the idea, try a pilot or help with the code, research and running of Idun.', intro: 'Support the project, test an integration or contribute.', label: 'Supporters & participation' },
  roadmap: { title: 'What we’re working on', description: 'Where Idun stands today, what you can try and what we hope to build next.', intro: 'Implemented code, unfinished features and the next tests.', label: 'Roadmap' },
  faq: { title: 'Questions and answers', description: 'Answers about Idun accounts, privacy, identity verification, connected services and the people behind the project.', intro: 'Accounts, verification, privacy and recovery.', label: 'Questions & answers' },
  contact: { title: 'Get in touch', description: 'Find out how to contact Idun about a pilot, a contribution, research or a question about the project.', intro: 'Pilots, contributions and questions about the project.', label: 'Contact' }
} as const

export type EditorialPage = keyof typeof editorialPages
