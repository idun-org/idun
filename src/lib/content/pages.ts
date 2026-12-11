export const editorialPages = {
  project: { title: 'The Idun project', description: 'Why we’re building Idun, how it could help independent services and what we’re working on next.', intro: 'Keep identities separate. Connect them by choice. Take them with you.', label: 'The project' },
  principles: { title: 'Our principles', description: 'The six principles guiding how we build Idun, from privacy and independence to accessibility.', intro: 'Your digital identity should belong to you.', label: 'Principles' },
  individuals: { title: 'Idun for you', description: 'Find out how Continue with Idun could help you sign in to independent communities, publications and other services.', intro: 'Sign in to the services you choose, and understand what you share.', label: 'For individuals' },
  organisations: { title: 'Idun for your organisation', description: 'How Idun could help your organisation with sign-in and identity verification, and how to try a small pilot.', intro: 'A shared sign-in, with your service still in your hands.', label: 'For organisations' },
  technology: { title: 'How Idun works', description: 'The foundations of Idun: identity verification, identity separation, identity association, AT Protocol identity and ActivityPub identity.', intro: 'How the parts of Idun fit together', label: 'Technology' },
  privacy: { title: 'Trust without surveillance', description: 'What Idun receives, keeps and shares when you sign in or verify your identity.', intro: 'You decide which identities stay separate and which belong together.', label: 'Privacy & verification' },
  governance: { title: 'Who runs Idun?', description: 'Who is behind Idun, how it could be funded and the decisions still ahead for running the service.', intro: 'You should know who you’re relying on.', label: 'Governance' },
  supporters: { title: 'Help shape Idun', description: 'Support the idea, try a pilot or help with the code, research and running of Idun.', intro: 'There’s more than one way to take part.', label: 'Supporters & participation' },
  roadmap: { title: 'What we’re working on', description: 'Where Idun stands today, what you can try and what we hope to build next.', intro: 'What’s taking shape, and what comes next.', label: 'Roadmap' },
  faq: { title: 'Questions and answers', description: 'Answers about Idun accounts, privacy, identity verification, connected services and the people behind the project.', intro: 'A few things you might want to know before using Idun.', label: 'Questions & answers' },
  contact: { title: 'Get in touch', description: 'Find out how to contact Idun about a pilot, a contribution, research or a question about the project.', intro: 'Tell us what you’re thinking about.', label: 'Contact' }
} as const

export type EditorialPage = keyof typeof editorialPages
