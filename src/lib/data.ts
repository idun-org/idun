export const layers = [
	{
		num: '4',
		name: 'Application layer',
		color: 'var(--app)',
		desc: 'End-user social platforms — Inlägg, Indlæg, Innlegg, third-party apps',
		detail:
			'Each app has its own UX, moderation policies, and community. Consumes Idun credentials and participates in ActivityPub federation. Apps never hold identity keys — they request presentations from the user\'s wallet.',
		examples: 'Inlägg, Innlegg, community forums, comment systems'
	},
	{
		num: '3',
		name: 'Idun protocol layer',
		color: 'var(--idun)',
		desc: 'Social trust vocabulary, reputation attestations, portable social identity',
		detail:
			'The core protocol. Defines credential types for social trust (verified human, reputation score, platform membership), how they attach to ActivityPub actors, and how the social graph replicates across federated nodes. All specs are open, all implementations are forkable.',
		examples: 'IdunVerifiedHuman credential, IdunReputation attestation, IdunSocialGraph replication'
	},
	{
		num: '2',
		name: 'Federation layer',
		color: 'var(--activitypub)',
		desc: 'ActivityPub protocol — actors, inboxes, outboxes, object delivery',
		detail:
			'Standard ActivityPub with Idun extensions. Your actor URI is yours. Follow relationships are bilateral — both servers hold copies. When a server goes down, the surviving side retains the relationship and can reconnect when you resurface on a new node.',
		examples: 'ActivityPub actors, WebFinger discovery, JSON-LD objects'
	},
	{
		num: '1',
		name: 'Identity & verification layer',
		color: 'var(--eudi)',
		desc: 'EUDI Wallet, national eIDs (BankID, MitID), OpenID4VC, SD-JWT',
		detail:
			'You verify once with your national eID. Credentials live in your EUDI Wallet on your device. Idun never holds your private keys. Selective disclosure means platforms only see what they need — "verified human, over 18" — never your name or personnummer.',
		examples: 'EUDI Wallet, BankID, MitID, Freja+, eIDAS credentials'
	}
];

export const flows = [
	{
		title: 'First-time setup',
		steps: [
			{ actor: 'User', action: 'Verifies identity with national eID (BankID/MitID) → credentials stored in EUDI Wallet on device' },
			{ actor: 'User', action: 'Joins Inlägg, presents EUDI credential via OpenID4VP → selective disclosure: only "verified human, age ≥ 18"' },
			{ actor: 'Inlägg', action: 'Creates ActivityPub actor for user, requests Idun node to issue IdunVerifiedHuman credential' },
			{ actor: 'Idun node', action: 'Issues signed credential → stored in user\'s EUDI Wallet + attached to ActivityPub actor profile' },
			{ actor: 'User', action: 'Generates keypair locally. Public key published to actor profile. Private key stays on device, backed up to wallet.' }
		]
	},
	{
		title: 'Server shutdown recovery',
		steps: [
			{ actor: 'Inlägg', action: 'Goes offline unexpectedly' },
			{ actor: 'Network', action: 'Federated peers still hold follow relationships, replicated social graph data, and cached actor profiles' },
			{ actor: 'User', action: 'Joins Innlegg, presents EUDI Wallet credential + proves ownership of original keypair' },
			{ actor: 'Innlegg', action: 'Verifies identity match via Idun protocol, creates new actor with same cryptographic identity' },
			{ actor: 'Network', action: 'Federated peers recognise the key, automatically redirect follows to new actor URI. Reputation credentials still valid in wallet.' }
		]
	},
	{
		title: 'Cross-platform reputation',
		steps: [
			{ actor: 'User', action: 'Active on Inlägg for 2 years, good standing, no abuse flags' },
			{ actor: 'Inlägg', action: 'Issues IdunReputation attestation signed by Inlägg\'s Idun node → stored in user\'s wallet' },
			{ actor: 'User', action: 'Joins new photography community running on Idun protocol' },
			{ actor: 'Community', action: 'Reads reputation credential from wallet — user gets trusted status immediately instead of starting from zero' }
		]
	}
];

export const resilience = [
	{
		scenario: 'A social platform shuts down',
		survives:
			'Identity (in your wallet), verification credentials (in your wallet), follow relationships (held by federated peers), reputation (in your wallet). Only your posts on that specific platform are at risk — and even those can be mirrored via ActivityPub replication.',
		atRisk: 'Your actor URI on that platform. But your cryptographic identity lets you claim a new URI elsewhere.'
	},
	{
		scenario: 'An Idun node goes offline',
		survives:
			'Already-issued credentials remain valid (they\'re signed and self-contained — no phone-home required). Other Idun nodes continue operating. The protocol spec is open and anyone can run a new node.',
		atRisk: 'That node\'s ability to issue new credentials. Users can switch to another Idun node or self-host one.'
	},
	{
		scenario: 'The Idun organisation ceases to exist',
		survives:
			'The open protocol spec. The open-source reference implementation. All existing credentials (self-contained, cryptographically verifiable). The federated network of nodes run by others.',
		atRisk: 'The idun.so website and any flagship services. The protocol lives on like RSS lives on without Netscape.'
	},
	{
		scenario: 'Your device is lost',
		survives:
			'Your EUDI Wallet credentials (recoverable via national eID re-issuance). Your social graph (held by federated peers). Your reputation credentials (re-issuable by platforms you were active on).',
		atRisk: 'Local private keys — but EUDI Wallet recovery + identity re-verification lets you generate new keys and reclaim your social identity.'
	}
];

export const credentials = [
	{
		name: 'IdunVerifiedHuman',
		issuer: 'Idun node (after EUDI/eID verification)',
		claims: 'Subject is a verified natural person. Verification method (BankID, MitID, eIDAS). Verification date. Age bracket (optional, selective disclosure).',
		stored: 'EUDI Wallet + ActivityPub actor profile',
		ttl: '1 year, renewable'
	},
	{
		name: 'IdunPlatformMembership',
		issuer: 'Social platform\'s Idun node',
		claims: 'Subject is an active member of [platform]. Member since [date]. Account standing (good/flagged/suspended).',
		stored: 'EUDI Wallet',
		ttl: 'Rolling, updated by platform'
	},
	{
		name: 'IdunReputation',
		issuer: 'Social platform\'s Idun node',
		claims: 'Subject\'s trust score on [platform]. Activity duration. Community contributions. Abuse flags (zero/count).',
		stored: 'EUDI Wallet',
		ttl: '90 days, re-issued'
	},
	{
		name: 'IdunHandleClaim',
		issuer: 'Idun network (consensus)',
		claims: 'Subject controls handle [@name]. Linked to cryptographic public key. History of previous actor URIs.',
		stored: 'EUDI Wallet + distributed Idun registry',
		ttl: 'Persistent, renewable'
	},
	{
		name: 'IdunSocialGraph',
		issuer: 'Federated peers (bilateral)',
		claims: 'Follow relationships. Not a single credential but a distributed dataset replicated across ActivityPub federation.',
		stored: 'Federated across all peer servers',
		ttl: 'Persistent, eventually consistent'
	}
];

export const standards = [
	{
		name: 'W3C ActivityPub',
		role: 'Federation protocol for social interactions',
		tags: [{ color: 'var(--activitypub)', label: 'Federation' }],
		spec: 'W3C Recommendation'
	},
	{
		name: 'W3C Verifiable Credentials v2.0',
		role: 'Data model for all Idun credentials',
		tags: [{ color: 'var(--idun)', label: 'Idun' }],
		spec: 'W3C Recommendation'
	},
	{
		name: 'OpenID4VCI / OpenID4VP',
		role: 'Credential issuance and presentation between wallets and services',
		tags: [
			{ color: 'var(--eudi)', label: 'EUDI' },
			{ color: 'var(--idun)', label: 'Idun' }
		],
		spec: 'OpenID Foundation'
	},
	{
		name: 'SD-JWT (Selective Disclosure JWT)',
		role: 'Selective disclosure — reveal only needed claims from a credential',
		tags: [
			{ color: 'var(--eudi)', label: 'EUDI' },
			{ color: 'var(--idun)', label: 'Idun' }
		],
		spec: 'IETF Draft'
	},
	{
		name: 'WebFinger (RFC 7033)',
		role: 'Discovery — resolve @handle to actor URI and Idun credentials',
		tags: [{ color: 'var(--activitypub)', label: 'Federation' }],
		spec: 'IETF RFC'
	},
	{
		name: 'DID:web / DID:key',
		role: 'Decentralised identifiers anchoring user identity to self-controlled keys',
		tags: [
			{ color: 'var(--eudi)', label: 'Identity' },
			{ color: 'var(--idun)', label: 'Idun' }
		],
		spec: 'W3C Recommendation'
	},
	{
		name: 'EUDI ARF (Architecture Reference Framework)',
		role: 'EU specification for wallet interoperability and credential exchange',
		tags: [{ color: 'var(--eudi)', label: 'EUDI' }],
		spec: 'EU Commission'
	}
];

export const roadmap = [
	{
		phase: 'Now → Q4 2026',
		title: 'Foundation',
		color: 'var(--eudi)',
		items: [
			'Publish Idun protocol spec v0.1 (credential types, ActivityPub extensions)',
			'Build reference implementation in Svelte/Node',
			'Inlägg launches with direct BankID/MitID integration as interim identity layer',
			'Architecture designed for EUDI Wallet drop-in replacement',
			'Apply for EU/Nordic grants (NGI, Interreg, Nordic Innovation)'
		]
	},
	{
		phase: 'Q4 2026 → Q2 2027',
		title: 'EUDI integration',
		color: 'var(--idun)',
		items: [
			'EUDI Wallets go live across EU member states',
			'Inlägg adds "Present from wallet" flow alongside BankID',
			'First IdunVerifiedHuman credentials issued via EUDI',
			'Innlegg / Indlæg launch as second and third consumers of the protocol',
			'Publish open-source Idun node implementation'
		]
	},
	{
		phase: 'Q2 2027 → 2028',
		title: 'Network effects',
		color: 'var(--activitypub)',
		items: [
			'Third-party platforms adopt Idun protocol',
			'Cross-platform reputation credentials in production',
			'Handle portability demonstrated (server migration without identity loss)',
			'Idun accepted as ActivityPub extension proposal'
		]
	},
	{
		phase: '2028+',
		title: 'Infrastructure',
		color: 'var(--app)',
		items: [
			'Idun becomes standard trust layer for ActivityPub platforms',
			'Integration with EU Digital Services Act compliance tooling',
			'Idun Foundation established as protocol governance body'
		]
	}
];

export type Section = {
	id: string;
	title: string;
};

export const sections: Section[] = [
	{ id: 'overview', title: 'Protocol overview' },
	{ id: 'stack', title: 'The four layers' },
	{ id: 'flow', title: 'User flows' },
	{ id: 'resilience', title: 'Resilience model' },
	{ id: 'credentials', title: 'Credential types' },
	{ id: 'standards', title: 'Standards & specs' },
	{ id: 'roadmap', title: 'Phased roadmap' }
];
