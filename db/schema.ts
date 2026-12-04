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

export const PROJECT_STATUSES = ["created", "generating", "ready", "failed"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

/**
 * Mobile app projects created by users from a prompt and optional reference assets.
 */
export const projects = pgTable(
  "projects",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    prompt: text("prompt").notNull(),
    status: text("status", { enum: PROJECT_STATUSES }).notNull().default("created"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("projects_user_created_idx").on(t.userId, t.createdAt)]
);

/**
 * Reference files uploaded to CloudHike S3 Storage when a project is created.
 */
export const projectAssets = pgTable(
  "project_assets",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    fileName: text("file_name").notNull(),
    contentType: text("content_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    storageKey: text("storage_key").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("project_assets_project_idx").on(t.projectId)]
);

export type DbProject = typeof projects.$inferSelect;
export type NewDbProject = typeof projects.$inferInsert;
export type DbProjectAsset = typeof projectAssets.$inferSelect;
export type NewDbProjectAsset = typeof projectAssets.$inferInsert;
