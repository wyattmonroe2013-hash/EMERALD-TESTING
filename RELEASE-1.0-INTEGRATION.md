# Emerald Games Release 1.0 — Community Integration

This change adds a real Firestore-backed community area alongside the existing Emerald Games login, game catalog, profile, account-request, and chat pages. It does not replace the existing account system or rewrite existing user documents.

## Added files

- `community.html` — community hub, discussions, event suggestions, member activity.
- `community.css` — responsive Emerald dark/green styling.
- `js/community.js` — Firestore-backed posts, likes, replies, reports, event suggestions/RSVPs, and a directory derived only from community-post usernames.
- `community-admin.html` and `js/community-admin.js` — moderator queue for reports and pending event suggestions.
- `firestore.indexes.json` — the two composite indexes used by the community moderation queries.
- `firebase.json` — points the Firebase CLI at the index configuration.

## Existing data preserved

The feature continues to use the current local sign-in convention (`loggedIn`, `username`, `role`) and the existing Firebase project configuration in `js/firebase.js`. It does not change the `users` collection, passwords/password hashes, account requests, existing `chats` records, `GLOBAL_CHAT`, playtime, or game files.

The member panel on the community page intentionally derives names from public community posts. It does **not** read every user document, because those documents can contain private account fields.

## New Firestore collections

| Collection | Purpose |
|---|---|
| `communityPosts` | Discussion posts |
| `communityPosts/{postId}/comments` | Replies |
| `communityReports` | Member reports |
| `communityEvents` | Suggested/approved events |

Event suggestions start with `status: "pending"` and only approved events are shown to members.

## Composite indexes

The index file defines exactly the compound queries used by the current community moderation page:

- `communityReports`: `status ASCENDING`, `createdAt DESCENDING`.
- `communityEvents`: `status ASCENDING`, `createdAt DESCENDING`.

Deploy only the Firestore indexes from the repository root:

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:indexes --project securly-plans-main
```

This command deploys index definitions only. It does not deploy or change Firestore Security Rules, Cloud Functions, account data, or chat data. Indexes can take several minutes to build.

## Security rules — intentionally not overwritten

There is no existing `firestore.rules` file in this repository, so a complete replacement ruleset cannot be safely authored here. Replacing the rules without seeing the currently deployed policy could break Emerald Games login/account workflows, account requests, chat, or playtime.

There is also an important limitation in the current Emerald Games browser sign-in: its session and role are stored in localStorage. Firestore Security Rules cannot trust localStorage, so the current `admin`/`mod` check in the community admin page is only a UI gate, not real authorization.

Before public production use, provide the currently deployed Firestore rules and implement a server-verifiable identity/role mechanism. Then merge narrowly scoped rules for the four community collections. Do not deploy permissive test rules. In particular, members must not be able to assign roles, approve events, resolve reports, or delete other members' content.

## Scheduled account-request approval

The scheduled `autoApproveAccountRequests` function remains source code only until it is merged into the existing Firebase Functions workspace and deployed. This repository does not contain the existing root Functions entry point/configuration, so this index-only Firebase configuration deliberately does not attempt to deploy Functions.

## Unchanged

- Existing Emerald Games accounts and user documents.
- Passwords and password hashes.
- Account requests and approval workflow.
- Existing chat pages and chat history.
- Existing playtime records.
- Game files.
