Answers about the early version of Idun. Availability depends on how the service is configured.

## What are the five parts of Idun?

Identity verification, identity separation, identity association, AT Protocol identity and ActivityPub identity. They cover checking identity evidence, keeping accounts separate, connecting them by choice and using portable or federated social identities. [See the five foundations and their status](/technology#the-foundations-of-idun).

## Does verifying my identity connect my other accounts?

No. Verification checks identity evidence. Association is a separate choice to disclose that selected accounts belong together. The association controls are planned and will require proof of control of each account. Shared ownership, verification or hosting must not publish a relationship.

## How is a DID different from a pairwise identifier?

A pairwise identifier lets a service recognise your account while keeping unrelated service sectors separate. An AT Protocol DID is a lasting public social identifier, preserved through a supported move to another PDS. Reusing the same DID makes that identity recognisable. It mustn't replace a private pairwise sign-in identifier.

## Can I move my social identity to another host?

AT Protocol supports moving an account and data to another PDS while keeping its DID, with the required control and migration steps. Idun has early hosting tools; self-service management and migration are planned. Recovery and migration mustn't depend solely on a private Idun account.

## How is signing in different from verification?

Signing in proves control of an Idun account. Verification checks evidence from a supported wallet. A service can offer sign-in without requiring verification.

## Does Idun need to know my legal name?

The current AltID process briefly requests a full name to check a presentation, then discards it before saving the result. This is separate from your account profile name. Choosing individual attributes to verify isn't generally supported yet.

## Can I use a pseudonym?

Each service sets its own profile rules. Identity verification doesn't require a public legal name, but a pseudonym doesn't make you anonymous to everyone handling the exchange.

## What information does Idun receive and store?

Account details, sessions and application permissions. Wallet verification processes a presentation and saves a limited check record. The current process doesn't save raw presentations or CPR numbers. [Read what Idun receives, stores and shares](/privacy).

## What does a connected service receive?

Ordinary sign-in shares a pairwise identifier, without your private account ID, name, email or social identities. Unrelated service sectors get different identifiers; services in the same sector can share one.

Approved first-party applications can separately request a minimal verification result with consent, when claim sharing is enabled. They don't receive your wallet contents or a list of other identities.

## Can services track me across websites?

Pairwise identifiers prevent matching through one common sign-in ID. They don't prevent browser fingerprinting, network timing or recognition through information you publish. Idun knows which application is involved when you sign in.

## Can I disconnect a service?

Yes, from your Idun account. This revokes its permissions and stored tokens at Idun. It doesn't delete records the service already holds or necessarily end its local session. Ask the service about deleting its records.

## What happens if I lose access to my account?

With access to your email and working email delivery, you can use an email sign-in link or reset your password. Without email access, there's no general automated recovery process yet. Your identity wallet can't currently restore the account.

## Can I use Idun without a national electronic identity?

Yes, you can create an email-based account. A service requiring verification would also need a supported credential. The first wallet integration uses AltID; other systems and alternative verification methods still need work.

## Does Idun replace AltID, MitID, BankID or EUDI Wallets?

No. Idun checks evidence from supported wallets. AltID is experimental; direct MitID, BankID and other national-provider integrations aren't available.

## Who runs Idun and pays for it?

Idun is a project from Workshop Europa. A separate governance body and long-term funding model haven't been confirmed. [Read about governance and funding](/governance).

## Can organisations host their own implementation?

The code is available to read, but the three core repositories need clear licences before unrestricted reuse can be offered. Hosting also needs credentials, trust settings, policies and operational support. The separate PDS toolkit uses AGPL-3.0-only for its original code.

## What happens if Idun closes?

The source and standards could help others continue the work. They won't automatically move accounts or keep sign-in working. Closure, data export and continuity plans are needed before wider use.

## Is the homepage demo a real sign-in?

No. It uses fixed examples without personal information, a wallet or access permissions. Use the [account sign-in page](/sign-in) for the actual account interface.
