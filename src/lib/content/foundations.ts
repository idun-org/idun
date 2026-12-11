export const identityFoundations = [
  {
    name: 'Identity verification',
    purpose: 'Prove that you\'re a real person without revealing who you are.',
    explanation: 'Checks identity evidence from a supported wallet. Sharing a verification result is a separate permission; it does not connect your other identities, publish your legal name or prove that you have only one account.',
    status: 'Experimental AltID integration. A real wallet exchange still needs to be completed and tested.'
  },
  {
    name: 'Identity separation',
    purpose: 'Keep your identities on different platforms separate and private.',
    explanation: 'These are pairwise identifiers: unrelated service sectors receive different identifiers. This lets you return to a service without giving it a common ID it can match with other services. Services in the same sector can share an identifier.',
    status: 'Implemented in the account provider. Persona separation is tested; choosing personas in the browser is still planned.'
  },
  {
    name: 'Identity association',
    purpose: 'Show that your accounts on different platforms belong to you, when you choose to.',
    explanation: 'Lets you choose which digital identities to connect, after proving control of each one. A relationship can stay unshared, be shared with one authorised service or be deliberately made public.',
    status: 'Planned. Association controls and signed statements are not yet implemented.'
  },
  {
    name: 'AT Protocol identity',
    purpose: 'Own a portable social identity and take your data with you between platforms.',
    explanation: 'A DID gives a social identity a lasting identifier. A Personal Data Server hosts its account, signed repository and files. Through a supported migration, the identity and data can move to another PDS while the DID stays the same.',
    status: 'Early hosting tools are available in idun-pds. Self-service management and migration through Idun are still planned.'
  },
  {
    name: 'ActivityPub identity',
    purpose: 'Connect and verify your identities across the Fediverse, regardless of where they are hosted.',
    explanation: 'The planned association work includes proving control of ActivityPub accounts on independently hosted services. You choose which accounts to connect and who can see that relationship.',
    status: 'Planned. ActivityPub account control checks and signed associations are not yet implemented.'
  }
] as const
