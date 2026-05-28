import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  email: text().notNull(),
  emailVerified: timestamp({ mode: "date" }),
  hashPassword: text().notNull(),
});

export const sessions = pgTable("sessions", {
  id: text().primaryKey(),
  secretHash: text().notNull(),
});
