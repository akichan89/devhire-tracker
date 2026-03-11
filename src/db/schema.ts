import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const applications = pgTable("applications", {
    id: uuid("id").defaultRandom().primaryKey(),
    company: text("company").notNull(),
    role: text("role").notNull(),
    status: text("status").notNull(),
    appliedAt: timestamp("applied_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    applicationLink: text("application_link"),
    source: text("source"),
    description: text("description"),
    notes: text("notes"),
    userId: uuid("user_id").references(() => users.id),
})