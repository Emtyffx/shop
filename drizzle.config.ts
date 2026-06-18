import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  out: "./drizzle",
  casing: "snake_case",
  schema: "./lib/db/schema.ts",
  dbCredentials: {
    url: process.env.DB_URL!,
  },
});
