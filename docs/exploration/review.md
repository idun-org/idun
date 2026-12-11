# Source review and follow-up

A fresh reviewer inspected the public implementation against the supplied brief, product record, direction contract, local implementation notes, route evidence and a clean design-detector result. Its scope was source and content; no saved screenshot packet was available to the reviewer.

Initial disposition: **fix**.

1. The interactive demonstration removed focused controls on some transitions. All transitions now explicitly focus the persistent step heading before replacing the controls.
2. The article component inserted figures by matching exact rendered heading text. Markdown now carries explicit component insertion markers, parsed on the server into typed content blocks. The repository introduction appears before the repository list. Editorial heading changes no longer control component insertion.

The reviewer rescored both findings as **resolved** and returned **ship at the source-fix scope**. This is not a visual certification, accessibility audit, production security assessment or deployment approval.

Parent follow-up in native Safari confirmed that entering and returning from the first demo step places focus on the step heading. Safari's all-controls keyboard navigation (Option-Tab) then reaches the Continue button; Space advances and focus returns to the new heading. The corrected technology page was also inspected directly. Type checking and the production build passed after the fix batch, and route/anchor checks passed with one architecture component per intended document.
