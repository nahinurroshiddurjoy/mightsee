import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/** Free credits granted once to every new account. */
export const SIGNUP_BONUS_CREDITS = 100;

/**
 * App-level user profile. `id` is the user id issued by CloudHike Auth, so
 * identities live in CloudHike Auth and app data (credits, projects…) lives here.
 */
export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    name: text("name"),
    image: text("image"),
    credits: integer("credits").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    uniqueIndex("users_email_unique").on(sql`lower(${t.email})`),
    check("users_credits_non_negative", sql`${t.credits} >= 0`),
  ]
);

/**
 * Ledger of every credit change. The partial unique index guarantees the
 * signup bonus can only ever be recorded (and therefore granted) once per user.
 */
export const creditTransactions = pgTable(
  "credit_transactions",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    type: text("type", { enum: ["signup_bonus", "usage", "purchase", "adjustment"] }).notNull(),
    description: text("description"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("credit_transactions_user_idx").on(t.userId),
    uniqueIndex("credit_transactions_signup_bonus_once")
      .on(t.userId)
      .where(sql`${t.type} = 'signup_bonus'`),
  ]
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type CreditTransaction = typeof creditTransactions.$inferSelect;
