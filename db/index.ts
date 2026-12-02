import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema.js";

const url = (process.env.DATABASE_URL || "").trim() || "postgresql://neondb_owner:npg_p5vDTGkHYL4n@ep-bitter-butterfly-be2h19gx-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";
const sql = neon(url);
export const db = drizzle(sql, { schema });
