# Emerald Games — Release 1.0 feature preview

Open `index.html` in a modern browser. No build tools are needed.

## Included preview screens
- Community dashboard and activity feed
- Discover page
- Searchable, categorized game-library layout
- Demo community posts with create, like, and save interactions
- Chat interface with browser-local demo messages
- Community events
- Member profile and achievements
- Administration overview for account requests and moderation

## Important integration notes
This is a standalone UI prototype. It is **not** connected to production Firebase, live authentication, or existing chat services. It does not read or write Firebase records. Sample metrics, posts, member names, and game cards are demo content. Demo posts, saved items, and chat messages are stored locally in the browser.

No game binaries or game files are included. This folder does not replace existing root pages, login, admin, profile, chat, or game-launch routes.

Before production integration:
1. Preserve existing username/password accounts and user documents. Do not force resets or re-registration.
2. Preserve profiles, roles, playtime, private/group conversations, and global chat history using the existing Firestore schema.
3. Keep registration request-only. Emerald Games Admin accounts review applications; approved users get the standard User role. Preserve pending requests and the seven-day auto-approval rule.
4. Connect posts, replies, reactions, saved items, events, and chat to the existing backend and secure them with Firestore rules and server-side authorization.
5. Keep existing game launch URLs and the current games.json catalog.
6. Enforce admin permissions in backend rules/functions; hiding the admin interface is not access control.

This folder is intentionally isolated so it can be reviewed without affecting the live site.
