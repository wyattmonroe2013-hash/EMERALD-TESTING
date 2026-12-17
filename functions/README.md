# Emerald Games scheduled account approval

This folder adds the scheduled Firebase Cloud Function `autoApproveAccountRequests`.

It runs hourly and approves an `accountRequests` record only when:
- its status is still `pending`;
- its `requestSubmittedAt` (or legacy `created`) timestamp is at least seven days old;
- it has a username and password hash; and
- no existing `users` record already owns that normalized username.

Approved accounts use the same core fields as the existing manual approval flow and receive the standard `user` role. The request is marked approved and its stored password hash is cleared. No browser session is created, so the new member must sign in normally. Existing user records are not modified.

## Deployment

Deploy from the Firebase Functions workspace already associated with project `securly-plans-main`. Copy this function source and dependency manifest into that workspace's configured functions source directory, install dependencies, and deploy only this function:

```bash
npm install
firebase deploy --only functions:autoApproveAccountRequests --project securly-plans-main
```

This repository does not currently contain the Firebase project's root `firebase.json` or its existing Functions workspace. Do not create a new Firebase project or replace existing function configuration just to deploy this file. Merge this function into the existing Functions source and keep the current account-approval functions intact.

The scheduled function requires the project's scheduler/Cloud Scheduler and billing prerequisites to be enabled. Review the first execution in Firebase/Google Cloud function logs.
