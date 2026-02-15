export const layers = [
	{
		num: '5',
		name: 'Application layer',
		color: 'var(--app)',
		desc: 'End-user social platforms — Inlägg, Indlæg, Innlegg, Bluesky apps, third-party clients',
		detail:
			'Each app has its own UX, moderation policies, and community. Consumes Idun credentials and participates in federation via either protocol. Apps never hold identity keys — they request presentations from the user\'s wallet.',
		examples: 'Inlägg, Innlegg, Bluesky clients, community forums, comment systems'
	},
	{
		num: '4b',
		name: 'AT Protocol federation',
		color: 'var(--atproto)',
		desc: 'Personal data servers, relay, app views — Bluesky ecosystem',
		detail:
			'AT Protocol uses personal data repositories (signed Merkle trees) for content-addressable, portable data. Content is genuinely portable — you can prove authorship independent of any server. Custom feeds and algorithmic discovery are pluggable layers.',
		examples: 'Personal Data Server (PDS), Relay/Firehose, App Views, custom feeds'
	},
	{
		num: '4a',
		name: 'ActivityPub federation',
		color: 'var(--activitypub)',
		desc: 'Actors, inboxes, outboxes, object delivery — Mastodon/fediverse ecosystem',
		detail:
			'Standard ActivityPub with Idun extensions. Follow relationships are bilateral — both servers hold copies. When a server goes down, the surviving side retains the relationship and can reconnect when you resurface on a new node.',
		examples: 'ActivityPub actors, WebFinger discovery, JSON-LD objects'
	},
	{
		num: '3',
		name: 'Idun protocol layer',
		color: 'var(--idun)',
		desc: 'Social trust vocabulary, reputation attestations, portable social identity',
		detail:
			'The core protocol. Defines credential types for social trust (verified human, reputation score, platform membership), how they attach to DIDs, and how the social graph replicates across federated nodes. Protocol-agnostic — works with both ActivityPub and AT Protocol. All specs are open, all implementations are forkable.',
		examples: 'IdunVerifiedHuman credential, IdunReputation attestation, IdunSocialGraph replication'
	},
	{
		num: '2',
		name: 'DID identity layer',
		color: 'var(--did)',
		desc: 'Decentralised identifiers — protocol-agnostic portable identity',
		detail:
			'Your canonical identity is a DID (Decentralised Identifier) that works with both ActivityPub and AT Protocol. It resolves to your ActivityPub actor URI, your AT Protocol PDS, and your Idun credentials simultaneously. Your keys are self-generated and self-held — no server owns them.',
		examples: 'did:web, did:plc, did:key — resolves to both AP actor and AT Proto repo'
	},
	{
		num: '1',
		name: 'EUDI Wallet & verification',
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
			{ actor: 'User', action: 'Generates a DID (did:web or did:key) — keys created and held locally. This becomes the canonical identity across all platforms and protocols.' },
			{ actor: 'User', action: 'Joins Inlägg, presents EUDI credential via OpenID4VP → selective disclosure: only "verified human, age ≥ 18"' },
			{ actor: 'Inlägg', action: 'Creates ActivityPub actor linked to user\'s DID, requests Idun node to issue IdunVerifiedHuman credential' },
			{ actor: 'Idun node', action: 'Issues signed credential anchored to DID → stored in user\'s EUDI Wallet + discoverable via DID document' }
		]
	},
	{
		title: 'Server shutdown recovery',
		steps: [
			{ actor: 'Inlägg', action: 'Goes offline unexpectedly' },
			{ actor: 'Network', action: 'Federated peers (both AP and AT Proto) still hold follow relationships, replicated social graph data, and cached profiles' },
			{ actor: 'User', action: 'Joins Innlegg, presents EUDI Wallet credential + proves ownership of DID via key signature' },
			{ actor: 'Innlegg', action: 'Verifies DID ownership via Idun protocol, creates new actor linked to same DID' },
			{ actor: 'Network', action: 'Federated peers recognise the DID, automatically redirect follows to new actor URI. All credentials still valid in wallet.' }
		]
	},
	{
		title: 'Cross-platform reputation',
		steps: [
			{ actor: 'User', action: 'Active on Inlägg for 2 years, good standing, no abuse flags' },
			{ actor: 'Inlägg', action: 'Issues IdunReputation attestation signed by Inlägg\'s Idun node → stored in user\'s wallet, anchored to DID' },
			{ actor: 'User', action: 'Joins new photography community running on Idun protocol' },
			{ actor: 'Community', action: 'Reads reputation credential from wallet — user gets trusted status immediately instead of starting from zero' }
		]
	},
	{
		title: 'Cross-protocol interaction',
		steps: [
			{ actor: 'User A', action: 'On Inlägg (ActivityPub), verified via Idun with DID did:web:idun.org:alfred' },
			{ actor: 'User B', action: 'On Bluesky (AT Protocol), verified via Idun with DID did:plc:xyz789' },
			{ actor: 'Bridge', action: 'Bridgyfed or similar bridge translates AP ↔ AT Proto interactions. Both users\' Idun verification status is visible across the bridge.' },
			{ actor: 'User A', action: 'Sees User B as a verified human with 18 months of reputation — trust signal works regardless of which protocol each user is on' }
		]
	}
];

export const resilience = [
	{
		scenario: 'A social platform shuts down',
		survives:
			'Identity/DID (self-held keys), verification credentials (in your wallet), follow relationships (held by federated peers on both protocols), reputation (in your wallet). Content on AT Protocol survives in your signed personal data repository.',
		atRisk: 'Your actor URI on that platform (AP) or your PDS hosting (AT Proto). But your DID lets you claim a new home elsewhere. Content on ActivityPub platforms may be lost unless mirrored.'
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
		atRisk: 'The idun.org website and any flagship services. The protocol lives on like RSS lives on without Netscape.'
	},
	{
		scenario: 'Your device is lost',
		survives:
			'Your EUDI Wallet credentials (recoverable via national eID re-issuance). Your social graph (held by federated peers). Your content (in AT Proto\'s signed repos, or AP mirrors). Your reputation credentials (re-issuable by platforms).',
		atRisk: 'Local private keys — but EUDI Wallet recovery + identity re-verification lets you generate new keys and reclaim your DID.'
	},
	{
		scenario: 'The AP ↔ AT Proto bridge goes down',
		survives:
			'Both networks continue independently. Your Idun identity and credentials work on both sides. Only cross-protocol interactions are interrupted.',
		atRisk: 'Follows and interactions that span the bridge. When a new bridge comes online, DID-based identity means reconnection is automatic.'
	}
];

export const credentials = [
	{
		name: 'IdunVerifiedHuman',
		issuer: 'Idun node (after EUDI/eID verification)',
		claims: 'Subject is a verified natural person. Verification method (BankID, MitID, eIDAS). Verification date. Age bracket (optional, selective disclosure).',
		stored: 'EUDI Wallet + DID document',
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
		ttl: '90 days, re-issued. Platforms only trust fresh credentials — stale ones are ignored.'
	},
	{
		name: 'IdunHandleClaim',
		issuer: 'Idun network (consensus via DID registry)',
		claims: 'Subject controls handle [@name]. Linked to DID. History of previous actor URIs and PDS locations.',
		stored: 'EUDI Wallet + distributed Idun registry',
		ttl: 'Persistent, renewable. Conflict resolution: first-claim-first-served, tied to verified DID.'
	},
	{
		name: 'IdunSocialGraph',
		issuer: 'Federated peers (bilateral)',
		claims: 'Follow relationships across both ActivityPub and AT Protocol. Not a single credential but a distributed dataset replicated across federation.',
		stored: 'Federated across all peer servers on both protocols',
		ttl: 'Persistent, eventually consistent'
	},
	{
		name: 'IdunContentAttestation',
		issuer: 'User (self-signed) or platform',
		claims: 'Content hash and authorship proof. Enables verification that content was authored by a specific DID, even after the originating platform is gone.',
		stored: 'AT Proto personal data repo (signed Merkle tree) or AP content mirrors',
		ttl: 'Persistent'
	}
];

export const standards = [
	{
		name: 'W3C ActivityPub',
		role: 'Federation protocol for social interactions — fediverse/Mastodon ecosystem',
		tags: [{ color: 'var(--activitypub)', label: 'Federation' }],
		spec: 'W3C Recommendation',
		url: 'https://www.w3.org/TR/activitypub/'
	},
	{
		name: 'AT Protocol',
		role: 'Federation protocol with portable data repositories — Bluesky ecosystem',
		tags: [{ color: 'var(--atproto)', label: 'Federation' }],
		spec: 'Bluesky PBC',
		url: 'https://atproto.com/'
	},
	{
		name: 'W3C Decentralised Identifiers (DIDs)',
		role: 'Protocol-agnostic identity anchoring — resolves to both AP actors and AT Proto repos',
		tags: [
			{ color: 'var(--did)', label: 'Identity' },
			{ color: 'var(--idun)', label: 'Idun' }
		],
		spec: 'W3C Recommendation',
		url: 'https://www.w3.org/TR/did-core/'
	},
	{
		name: 'W3C Verifiable Credentials v2.0',
		role: 'Data model for all Idun credentials',
		tags: [{ color: 'var(--idun)', label: 'Idun' }],
		spec: 'W3C Recommendation',
		url: 'https://www.w3.org/TR/vc-data-model-2.0/'
	},
	{
		name: 'OpenID4VCI / OpenID4VP',
		role: 'Credential issuance and presentation between wallets and services',
		tags: [
			{ color: 'var(--eudi)', label: 'EUDI' },
			{ color: 'var(--idun)', label: 'Idun' }
		],
		spec: 'OpenID Foundation',
		url: 'https://openid.net/sg/openid4vc/'
	},
	{
		name: 'SD-JWT (Selective Disclosure JWT)',
		role: 'Selective disclosure — reveal only needed claims from a credential',
		tags: [
			{ color: 'var(--eudi)', label: 'EUDI' },
			{ color: 'var(--idun)', label: 'Idun' }
		],
		spec: 'IETF Draft',
		url: 'https://datatracker.ietf.org/doc/draft-ietf-oauth-selective-disclosure-jwt/'
	},
	{
		name: 'WebFinger (RFC 7033)',
		role: 'Discovery — resolve @handle to DID, actor URI, and Idun credentials',
		tags: [{ color: 'var(--activitypub)', label: 'Discovery' }],
		spec: 'IETF RFC',
		url: 'https://datatracker.ietf.org/doc/html/rfc7033'
	},
	{
		name: 'EUDI ARF (Architecture Reference Framework)',
		role: 'EU specification for wallet interoperability and credential exchange',
		tags: [{ color: 'var(--eudi)', label: 'EUDI' }],
		spec: 'EU Commission',
		url: 'https://github.com/eu-digital-identity-wallet/eudi-doc-architecture-and-reference-framework'
	}
];

export const openQuestions = [
	{
		question: 'Handle registry and conflict resolution',
		status: 'Open',
		detail: 'IdunHandleClaim needs a concrete mechanism for resolving handle conflicts. Current proposal: first-claim-first-served tied to a verified DID. But what about name squatting? Trademark disputes? The DNS model (registrars + dispute resolution) may be the pragmatic answer, but adds centralisation.',
		approaches: 'First-claim with DID binding, namespaced handles (@alfred@inlagg.se), or delegated to platforms with Idun as the portability layer.'
	},
	{
		question: 'Content portability on ActivityPub',
		status: 'Partially solved',
		detail: 'AT Protocol solves this with signed personal data repos — content is portable by design. ActivityPub does not. Posts delivered via AP can be discarded by receiving servers. Idun should define a content backup standard or recommend AP platforms implement content mirroring.',
		approaches: 'IdunContentAttestation credential for authorship proofs, recommended content export format, or AP platforms adopting AT Proto-style signed repos.'
	},
	{
		question: 'Reputation credential revocation',
		status: 'Partially solved',
		detail: 'Credentials are self-contained and user-held. What stops a banned user from hiding a bad reputation credential? Current mitigation: short TTLs (90 days) so platforms only trust fresh credentials. But this means reputation doesn\'t survive platform shutdowns well.',
		approaches: 'Short TTL + mandatory refresh, platform-published revocation lists, or a model where platforms query rather than trust presented credentials.'
	},
	{
		question: 'Governance model',
		status: 'Open',
		detail: 'Who decides what credential types exist? Who approves spec changes? "Open source" is a licensing model, not a governance model. Idun needs a formal process for protocol evolution.',
		approaches: 'W3C-style working groups, OpenID Foundation model, or Rust/IETF-style RFC process with community consensus.'
	},
	{
		question: 'DID method selection',
		status: 'Under consideration',
		detail: 'did:web is simple (your DID is a URL you control) but depends on DNS/hosting. did:plc (AT Proto) is portable but currently centralised at Bluesky. did:key is fully self-sovereign but harder to rotate. Idun may need to support multiple DID methods.',
		approaches: 'Support did:web as default with did:plc bridge for AT Proto interop. Allow users to bring any DID method that meets minimum requirements.'
	},
	{
		question: 'Swedish BankID ID-switching constraints',
		status: 'Workaround needed',
		detail: 'BankID prohibits using BankID authentication to issue alternative credentials. This means a "verify once, use forever" wallet model may violate BankID terms. EUDI Wallet (launching late 2026) is expected to resolve this at the EU level through standardised credential exchange.',
		approaches: 'Use BankID as pass-through auth until EUDI Wallets launch. Use MitID (Denmark) or Freja+ (Sweden) where wallet models are permitted. Design for EUDI Wallet as the primary path from 2027.'
	}
];

export const roadmap = [
	{
		phase: 'Now → Q4 2026',
		title: 'Foundation',
		color: 'var(--eudi)',
		items: [
			'Publish Idun protocol spec v0.1 (credential types, DID binding, dual-protocol support)',
			'Build reference implementation in Svelte/Node',
			'Inlägg launches with direct BankID/MitID integration as interim identity layer',
			'Architecture designed for EUDI Wallet drop-in replacement',
			'Apply for EU/Nordic grants (NGI, Interreg, Nordic Innovation)',
			'Evaluate DID methods and select primary approach'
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
			'Publish open-source Idun node implementation',
			'AT Protocol bridge proof of concept — Idun credentials visible on Bluesky'
		]
	},
	{
		phase: 'Q2 2027 → 2028',
		title: 'Network effects',
		color: 'var(--activitypub)',
		items: [
			'Third-party platforms adopt Idun protocol on both AP and AT Proto',
			'Cross-platform reputation credentials in production',
			'Handle portability demonstrated (server migration without identity loss)',
			'Cross-protocol following with verified identity via Bridgyfed integration',
			'Idun accepted as ActivityPub extension proposal and AT Proto lexicon'
		]
	},
	{
		phase: '2028+',
		title: 'Infrastructure',
		color: 'var(--app)',
		items: [
			'Idun becomes standard trust layer for the federated web',
			'Integration with EU Digital Services Act compliance tooling',
			'Idun Foundation established as protocol governance body',
			'Content portability standard finalised across both protocols'
		]
	}
];

export type Section = {
	id: string;
	title: string;
	path: string;
};

export const sections: Section[] = [
	{ id: 'overview', title: 'Protocol overview', path: '/' },
	{ id: 'stack', title: 'The six layers', path: '/stack' },
	{ id: 'flow', title: 'User flows', path: '/flow' },
	{ id: 'resilience', title: 'Resilience model', path: '/resilience' },
	{ id: 'credentials', title: 'Credential types', path: '/credentials' },
	{ id: 'standards', title: 'Standards & specs', path: '/standards' },
	{ id: 'open', title: 'Open questions', path: '/open' },
	{ id: 'roadmap', title: 'Phased roadmap', path: '/roadmap' }
];
