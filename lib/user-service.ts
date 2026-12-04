import { eq, sql } from "drizzle-orm";
import { creditTransactions, db, SIGNUP_BONUS_CREDITS, users, type User } from "@/db";
import {
  cloudHikeGetSession,
  getSessionCookie,
  type CloudHikeAuthUser,
} from "@/lib/cloudhike-auth";

export type PublicUser = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  credits: number;
};

function toPublicUser(row: User): PublicUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    image: row.image,
    credits: row.credits,
  };
}

/**
 * Ensures the authenticated CloudHike user exists in our Postgres database.
 * When `grantSignupBonus` is true, atomically grants 100 free credits ONCE per
 * user — enforced by the `credit_transactions_signup_bonus_once` partial unique
 * index so repeated sign-ins or concurrent requests can never double-grant.
 */
export async function syncUserInDb(
  authUser: CloudHikeAuthUser,
  options: { grantSignupBonus: boolean }
): Promise<PublicUser> {
  const email = authUser.email.trim().toLowerCase();
  const name = authUser.name?.trim() || null;
  const image = authUser.image ?? null;

  const row = await db.transaction(async (tx) => {
    const insertedUsers = await tx
      .insert(users)
      .values({
        id: authUser.id,
        email,
        name,
        image,
        credits: 0,
      })
      .onConflictDoNothing()
      .returning();

    const isNewUser = insertedUsers.length > 0;
    let current: User | undefined = insertedUsers[0];

    if (!current) {
      [current] = await tx
        .select()
        .from(users)
        .where(eq(users.id, authUser.id))
        .limit(1);
    }

    if (!current) {
      [current] = await tx
        .select()
        .from(users)
        .where(sql`lower(${users.email}) = ${email}`)
        .limit(1);
    }

    if (!current) {
      throw new Error("Failed to load user record after sync.");
    }

    // Backfill missing name/image (e.g., when a user later signs in with Google/GitHub).
    const nextName = current.name || name;
    const nextImage = current.image || image;
    if (nextName !== current.name || nextImage !== current.image) {
      [current] = await tx
        .update(users)
        .set({ name: nextName, image: nextImage })
        .where(eq(users.id, current.id))
        .returning();
    }

    if (options.grantSignupBonus && isNewUser) {
      const inserted = await tx
        .insert(creditTransactions)
        .values({
          userId: current.id,
          amount: SIGNUP_BONUS_CREDITS,
          type: "signup_bonus",
          description: "Welcome bonus — 100 free credits",
        })
        .onConflictDoNothing()
        .returning({ id: creditTransactions.id });

      if (inserted.length > 0) {
        [current] = await tx
          .update(users)
          .set({ credits: sql`${users.credits} + ${SIGNUP_BONUS_CREDITS}` })
          .where(eq(users.id, current.id))
          .returning();
      }
    }

    return current;
  });

  return toPublicUser(row);
}

/**
 * Resolves the currently signed-in user from the HttpOnly session cookie.
 * Returns null if unauthenticated or if the upstream session is invalid.
 */
export async function getAuthenticatedUser(): Promise<PublicUser | null> {
  const token = await getSessionCookie();
  if (!token) return null;

  const authUser = await cloudHikeGetSession(token);
  if (!authUser) return null;

  return syncUserInDb(authUser, { grantSignupBonus: false });
}
