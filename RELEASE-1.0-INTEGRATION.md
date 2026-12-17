# Emerald Games Release 1.0 — Community Integration

This change adds a real Firestore-backed community area alongside the existing Emerald Games login, game catalog, profile, account-request, and chat pages. It does not replace the existing account system or rewrite existing user documents.

## Added files

- `community.html` — community hub, discussions, event suggestions, member activity.
- `community.css` — responsive Emerald dark/green styling.
- `js/community.js` — Firestore-backed posts, likes, replies, reports, event suggestions/RSVPs, and a directory derived only from community-post usernames.
- `community-admin.html` and `js/community-admin.js` — moderator queue for reports and pending event suggestions.
- `home.html` — adds a Community navigation link.

## Existing data preserved

The feature continues to use the current local sign-in convention (`loggedIn`, `username`, `role`) and the existing Firebase project configuration in `js/firebase.js`. It does not change the `users` collection, passwords/password hashes, account requests, existing `chats` records, `GLOBAL_CHAT`, playtime, or game files.

The member panel on the community page intentionally derives names from public community posts. It does **not** read every user document, because those documents can contain private account fields.

## New Firestore collections

| Collection | Purpose | Fields written by this feature |
|---|---|---|
| `communityPosts` | Discussion posts | `username`, `title`, `body`, `category`, `likes[]`, `createdAt`, `updatedAt` |
| `communityPosts/{postId}/comments` | Replies | `username`, `body`, `createdAt` |
| `communityReports` | Member reports | `type`, `targetId`, `reportedBy`, `reason`, `status`, `createdAt` |
| `communityEvents` | Suggested/approved events | `title`, `date`, `description`, `createdBy`, `status`, `attendees[]`, `createdAt` |

Event suggestions start with `status: "pending"` and only approved events are shown to members.

## Required security work before public production use

The existing Emerald Games sign-in stores its session and role in browser localStorage; that is not a server-verifiable identity. A visitor can edit localStorage in developer tools. Therefore the role check in `community-admin.html` is a UI gate only, not an authorization boundary.

Before enabling writes on a public deployment, enforce permissions in Firestore Security Rules backed by a trusted identity, or route writes/moderation through a trusted Cloud Function that validates the existing Emerald Games account and role server-side. In particular:

- Public/member reads must expose only community content, never account password hashes or private user fields.
- Post creation and replies must validate the submitting account server-side.
- Only trusted moderators/admins may resolve reports, delete posts, or approve/decline events.
- Members must not be able to set their own role or approve their own events.
- Add the composite indexes requested by Firestore if it reports missing indexes for the report/event queries.

Do not replace the existing Firestore rules with permissive test rules. The new collection names can be added to the current policy without changing existing account/chat data.

## Deploy

The new pages are static-hosting compatible. Open `community.html` after signing in, or use the Community link on `home.html`. The existing `chat.html` remains the chat destination; this change does not replace or migrate chat history.
