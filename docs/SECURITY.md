# Security: what to do when

This repository is readable by anyone while it is public. Never write a key, a password or a member's information here. Blocked words and sites that must stay private are added at the Trust and Safety page, not in `screen.mjs`.

## Someone may know the passphrase
1. Netlify, Environment variables: change `MAN_ADMIN_KEY` and `MAN_SETUP_CODE`, redeploy. Every session ends, moderators included, and the phone is set up again with both words. Moderators need a new invitation.
2. Trust and Safety, History: read what was done.
3. Desk, Safety copies: bring back what is missing (nothing that exists is overwritten).

## The phone is lost
Use a recovery code. Without one, do step 1 above.

## A wave of spam or fraud
1. Trust and Safety, Stop all new posts. The site stays readable, corrections still arrive.
2. Remove as fraud: the text and the phone numbers are then recognised.
3. Suspend the person: everything they published leaves at once.

## One part of the site is abused
Trust and Safety, Switches: stop that part alone (jobs, pictures, reports, emails, imports...). What is published stays readable.

## A page is attacked by many reports
Reports that look organised are said so. Nothing wrong here: the page can no longer be hidden by reports, and those who sent them weigh less.

## A moderator must leave
Trust and Safety, Moderators, Remove. The session ends at once. The history shows what was done with that name.

## The hosting account itself is lost or taken
1. Netlify support and your registrar: recover or move the account. Change every key.
2. Publish this repository in a new Netlify site, set the variables again.
3. Desk, Safety copies, Bring back from a file I kept: the copy you download once a month. Undo works for two days.

## Before every publication
Netlify runs `node prototype/tests/gate.mjs`: a failure keeps the site online as it is. Before a push, run `sh prototype/tests/all.sh` (browser tests included). Never remove a failing test to publish; repair the cause.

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
