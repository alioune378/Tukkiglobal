# Security: what to do when

This repository is readable by anyone while it is public. Never write a key, a password or a member's information here. Blocked words and sites that must stay private are added at the Trust and Safety page, not in `screen.mjs`.

## Someone may know the passphrase
1. Netlify, Environment variables: change `MAN_ADMIN_KEY`, redeploy. Every session ends and the phone is set up again.
2. Trust and Safety, History: read what was done.
3. Desk, Safety copies: bring back what is missing (nothing that exists is overwritten).

## The phone is lost
Use a recovery code. Without one, do step 1 above.

## A wave of spam or fraud
1. Trust and Safety, Stop all new posts. The site stays readable, corrections still arrive.
2. Remove as fraud: the text and the phone numbers are then recognised.
3. Suspend the person: everything they published leaves at once.

## An official source looks wrong
Desk, sources: pause it. Its items leave the site and the alerts.

## A key leaked (Resend or another service)
Delete it in that service first, create a new one, put it in Netlify, redeploy.

## Personal information was exposed
Stop the leak, write down what, who and when, and ask a lawyer the same day: many laws give 72 hours or less to notify.

## Design
- No SQL database and no visitor accounts: records are separate objects reached by an unguessable id and a private key, of which only a hash is kept.
- Nothing a visitor sends is public before approval, except clean events, notices, offers and replies of people the founder trusted by hand, and only when that switch is on.
- Checked against the OWASP Top 10 categories: access control, cryptography, injection, insecure design, configuration, dependencies (one: `@netlify/blobs`), authentication, integrity, logging, server-side requests (fixed hosts only).
