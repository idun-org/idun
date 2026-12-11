Here are answers about the current early version of Idun. Some features depend on how the service is configured. The homepage demo is separate: it doesn't create an account or check your identity.

## What are the five parts of Idun?

Pairwise identifiers keep unrelated services from being given a common account ID. Identity verification establishes that an account belongs to a real person. Association lets you choose which digital identities to connect. An AT Protocol DID gives a social identity a lasting identifier, and a PDS hosts its account and data. [See how the five mechanisms fit together](/technology#the-foundations-of-idun).

## Does verifying my identity connect my other accounts?

No. Verification and association have separate purposes. Verification checks identity evidence; association is a deliberate choice to disclose that selected identities belong together. The association controls are still planned and will require proof of control of each selected identity. Sharing an owner, a verification result or a host must not publish a relationship.

## How is a DID different from a pairwise identifier?

A pairwise identifier supports continuity within a service sector while keeping unrelated sectors separate. An AT Protocol DID identifies a social identity over time, including through a supported move to another PDS. Using the same public DID in several places makes that identity recognisable there. Idun must not replace a private pairwise sign-in identifier with that public DID.

## Can I move my social identity to another host?

AT Protocol supports moving an account and data to another PDS while keeping its DID, with the right control and migration steps. Idun has early PDS hosting tools; self-service management and migration through Idun are still planned. A private Idun account must not become the only way to recover or move a social identity.

## What is the difference between signing in and verifying my identity?

Signing in shows that you control your Idun account. Verification checks identity evidence from a supported wallet. A service can offer Idun sign-in without asking for verification; if it does need verification, that's an extra step.

## Does Idun need to know my legal name?

The current AltID process briefly requests a full name to check an identity presentation, then discards it before saving the result. That's separate from your account profile name. We'd like to offer more targeted checks in future, but the current version doesn't support choosing individual attributes for every use case.

## Can I participate using a pseudonym?

That depends on the service you join. Checking identity doesn't have to mean publishing a legal name, but each service sets its own profile rules. A pseudonym also doesn't make you anonymous to everyone handling the sign-in or verification.

## What information does Idun receive and store?

Idun handles account details, sessions and application permissions. Wallet verification also processes a presentation and saves a limited verification record. The current process doesn't save raw presentations or CPR numbers. The [privacy page](/privacy) explains what is received, kept and shared.

## What information does a connected service receive?

Ordinary sign-in shares a pairwise identifier, without your private account ID, name, email or social identities. Unrelated service sectors get different identifiers; services sharing a sector can receive the same one. Approved first-party applications can separately request a minimal verification result with consent, when claim sharing is enabled. A service doesn't get your wallet's contents or a list of your other identities.

## Can services track me across different websites?

Different account identifiers make it harder to link accounts through one shared ID. They don't prevent tracking through browser fingerprints, network timing or information you choose to publish. Ordinary Idun sign-in doesn't send your private email or profile details. Idun also knows which application is involved when you sign in.

## Can I disconnect a service?

Yes, from your Idun account. This revokes its permissions and stored tokens at Idun. It doesn't delete information the service already has or necessarily sign you out of its own session straight away. You'll need to ask the service about deleting its records.

## What happens if I lose access to my account?

If you still have access to your email, you can use an email sign-in link or reset your password, provided email delivery is working. If you've lost access to that email too, there's no general automated recovery process yet. Your identity wallet can't currently restore the account for you.

## Can I use Idun without a national electronic identity?

You can create an email-based account. A connected service may ask for identity verification as well, which would require a supported credential. The first wallet integration uses AltID. Support for other systems and alternative ways to verify still need work.

## Does Idun replace AltID, MitID, BankID or EUDI Wallets?

No. Idun aims to help independent services use relevant identity evidence from these systems. The current AltID connection is experimental; direct integrations with MitID, BankID and other national systems aren't available.

## Who operates Idun and how is it funded?

Idun is a project from Workshop Europa. A separate governance body and long-term funding model haven't been confirmed yet. [Read about governance and funding](/governance).

## Can organisations host their own implementation?

The code is available to read, but the three core repositories still need clear licences before we can offer unrestricted reuse. Hosting also takes the right credentials, trust settings, policies and operational support. The separate PDS toolkit uses AGPL-3.0-only for its original code.

## What happens if Idun ceases to operate?

The source and standards could help others carry on the work. They won't automatically move your account or keep sign-in working at connected services. We need a clear plan for closure, data export and continuity before wider use.

## Is the homepage demonstration a real sign-in?

No. It uses fixed examples to show the steps. You don't enter personal information, connect a wallet or grant access. To use the actual account interface, go to the [sign-in page](/sign-in).
