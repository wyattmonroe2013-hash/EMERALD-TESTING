const { onSchedule } = require("firebase-functions/v2/scheduler");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

if (!getApps().length) initializeApp();
const db = getFirestore();

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Auto-approves account requests that have remained pending for seven days.
 * The created account receives the normal "user" role and is not signed in.
 * Existing users and existing account request documents are preserved.
 */
exports.autoApproveAccountRequests = onSchedule(
  { schedule: "every 60 minutes", timeZone: "Etc/UTC" },
  async () => {
    const now = Date.now();
    const cutoff = now - SEVEN_DAYS_MS;
    const pending = await db.collection("accountRequests")
      .where("status", "==", "pending")
      .get();

    let approved = 0;
    let skipped = 0;

    for (const candidate of pending.docs) {
      try {
        const didApprove = await db.runTransaction(async (transaction) => {
          const requestRef = db.collection("accountRequests").doc(candidate.id);
          const fresh = await transaction.get(requestRef);
          if (!fresh.exists) return false;

          const request = fresh.data();
          if (request.status !== "pending" || request.autoApprovalBlocked === true) return false;

          const submittedAt = Number(request.requestSubmittedAt || request.created || 0);
          if (!submittedAt || submittedAt > cutoff) return false;

          const username = String(request.username || "").trim();
          const usernameLower = String(request.usernameLower || username.toLowerCase());
          if (!username || !request.passwordHash) {
            transaction.update(requestRef, {
              autoApprovalBlocked: true,
              autoApprovalNote: "Request is missing a username or password hash.",
              lastUpdated: now
            });
            return false;
          }

          const [matches, exactMatches] = await Promise.all([
            transaction.get(db.collection("users").where("usernameLower", "==", usernameLower)),
            transaction.get(db.collection("users").where("username", "==", username))
          ]);
          if (!matches.empty || !exactMatches.empty) {
            transaction.update(requestRef, {
              autoApprovalBlocked: true,
              autoApprovalNote: "A user with this username already exists. Administrator review is required.",
              lastUpdated: now
            });
            return false;
          }

          const userRef = db.collection("users").doc();
          transaction.create(userRef, {
            username,
            usernameLower,
            passwordHash: request.passwordHash,
            role: "user",
            locked: false,
            accountStatus: "active",
            reputation: 0,
            created: Number(request.created || submittedAt),
            lastUpdated: now,
            approvedAt: now,
            approvedBy: "System (7-day auto-approval)"
          });
          transaction.update(requestRef, {
            status: "approved",
            passwordHash: null,
            approvedAt: now,
            approvedBy: "System (7-day auto-approval)",
            autoApproved: true,
            lastUpdated: now
          });
          return true;
        });

        if (didApprove) approved++;
        else skipped++;
      } catch (error) {
        skipped++;
        console.error("Auto-approval failed for request", candidate.id, error);
      }
    }

    console.log(`7-day account auto-approval complete. Approved: ${approved}; skipped: ${skipped}.`);
  }
);


// Load the push notification trigger alongside the existing scheduled account function.
Object.assign(exports, require("./pushNotifications"));
