# Emerald Games Release 1.0 — Feature Integration

This update adds a Social Hub while preserving the existing login flow, user documents, password hashes, roles, account requests, chat history, playtime records, and game files.

## Included
- **Friend requests:** requests remain pending until the recipient accepts; recipients can decline; senders can cancel; either member can remove an accepted friendship.
- Notifications for friend requests, acceptances, and daily challenge completion.
- Member directory search using the existing `users.username` field.
- Achievement milestones, player statistics, activity leaderboard, community groups, game reviews, daily challenge, and personalization preferences.
- Staff-facing community report/event queues and home-page announcement editor.
- Social Hub navigation from Home and Community.
- Firestore composite indexes for friend request and notification queries.

## New collections
`friendRequests`, `friendships`, `notifications`, `userAchievements`, `groups`, `gameReviews`, `challengeCompletions`, and `emeraldSettings`.

The friendship record is created only after the recipient accepts the pending request. The sender cannot create an accepted friendship through the normal interface.

## Deployment
From the repository root:
```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:indexes --project securly-plans-main
```
This deploys index definitions only. It does not change Firestore rules or Cloud Functions.

## Required security work before production
The current Emerald Games session is represented by localStorage values. Firestore Security Rules cannot verify those values. Consequently, UI checks in the Social Hub and its staff tools are not server-side authorization. Do not treat the staff panel as secure, and do not publish this as a secure friend system until the current deployed Firestore rules and an authenticated identity/role mechanism are reviewed. A safe rules update must validate who can create a request, who can accept/decline it, and who can create/remove a friendship; members must not be able to impersonate another username.

The directory and leaderboard read from the existing `users` collection. If current rules do not permit these reads, those panels will report unavailable rather than bypassing permissions.

## Not changed
No game files, .gam files, existing accounts, password hashes, account requests, existing chat records, roles, or playtime records are migrated or rewritten.
