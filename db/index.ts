import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema.js";

const envUrl = process.env.DATABASE_URL?.startsWith("postgresql://") ? process.env.DATABASE_URL : "";
const url = envUrl || "postgresql://neondb_owner:npg_raNfe4G9mHnK@ep-bitter-butterfly-be2h19gx-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require";
export const db = drizzle(neon(url), { schema });
