import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema.js";

// La cadena de conexión NUNCA va en el código: se configura en Vercel
// (Settings → Environment Variables → DATABASE_URL). La integración de Neon
// para Vercel también la crea como DATABASE_URL o POSTGRES_URL.
function connectionString(): string {
  const url = (process.env.DATABASE_URL || process.env.POSTGRES_URL || "").trim().replace(/^["']|["']$/g, "");
  if (!/^postgres(ql)?:\/\//.test(url)) {
    throw new Error(
      "Falta la variable DATABASE_URL en Vercel (Settings → Environment Variables). Pega ahí la connection string de Neon y vuelve a desplegar.",
    );
  }
  return url;
}

type Db = ReturnType<typeof drizzle<typeof schema>>;
let instance: Db | null = null;
let ready: Promise<void> | null = null;

// Se crea la conexión la primera vez que se usa (no al cargar el módulo),
// así un error de configuración devuelve un mensaje claro en vez de tumbar la función.
export async function getDb(): Promise<Db> {
  if (!instance) {
    const sql = neon(connectionString());
    instance = drizzle({ client: sql, schema });
    // La tabla se creó con migraciones de Netlify; en Neon puede no existir todavía.
    ready = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS "orders" (
        "id" serial PRIMARY KEY,
        "customer_name" text NOT NULL,
        "items" jsonb NOT NULL,
        "total_cents" integer NOT NULL,
        "payment_method" text DEFAULT 'yape' NOT NULL,
        "status" text DEFAULT 'pendiente' NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "completed_at" timestamp with time zone
      )`;
      await sql`CREATE INDEX IF NOT EXISTS "orders_created_at_idx" ON "orders" ("created_at")`;
    })().catch((err) => {
      instance = null;
      ready = null;
      throw err;
    });
  }
  await ready;
  return instance!;
}
