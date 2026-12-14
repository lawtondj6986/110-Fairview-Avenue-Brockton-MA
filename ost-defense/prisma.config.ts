import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Fallback keeps `prisma generate` working at install time before .env exists.
    // The STORAGE_ names cover a Vercel database connected with the default "STORAGE" connection name.
    // Migrations prefer a direct (unpooled) connection when the host provides one, e.g. Neon on Vercel.
    url:
      process.env.DATABASE_URL_UNPOOLED ??
      process.env.STORAGE_DATABASE_URL_UNPOOLED ??
      process.env.DATABASE_URL ??
      process.env.STORAGE_DATABASE_URL ??
      process.env.STORAGE_URL ??
      "postgresql://placeholder:placeholder@localhost:5432/placeholder",
  },
});
