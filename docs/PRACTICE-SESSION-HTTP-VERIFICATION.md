# Private practice HTTP verification — December 10, 2026

The production HTTP smoke exercises signed receipt isolation across reviewer sessions, signature tampering, unauthorized and cross-origin reset rejection, no-store grade/history responses, and the reset cookie's exact scope and security attributes. These are synthetic private-preview tests; the new assertions require successful CI before being counted as passed.

## Trust boundary

The current two-attempt limit applies to the signed receipt presented by the browser. It is a noncredit demonstration convenience, not a durable or adversarially enforced exam limit. Cookie removal, explicit reset, replay of an older valid receipt, or a fresh reviewer session can bypass a lifetime attempt count. Logout clears browser cookies but does not revoke copied stateless credentials. Do not use this implementation for official assessment or attendance. A future authorized learner system would need server-side durable, atomic attempt accounting, revocation and independent security verification.

No public learner feature, official credit, TABC approval, payment, certificate, or regulatory release gate is changed.
