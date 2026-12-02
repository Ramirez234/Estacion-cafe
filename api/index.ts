import { handle } from "hono/vercel";
import app from "../netlify/server/index.js";

export default handle(app);
