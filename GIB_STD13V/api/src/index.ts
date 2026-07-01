import express from "express";
import cors from "cors";
import { PgSchemaProvider } from "./providers/pg-schema.js";
import { AuthService } from "./services/auth-service.js";
import { PermissionService } from "./services/permission-service.js";
import { NotificationService } from "./services/notification-service.js";
import { authRoutes } from "./routes/auth.js";
import { sharedRoutes } from "./routes/shared.js";
import { formRoutes } from "./routes/form.js";
import { FormService } from "./services/form-service.js";
import { BomAiService } from "./services/bom-ai-service.js";
import { bomAiRoutes } from "./routes/bom-ai.js";

const app = express();
const PORT = Number(process.env.API_PORT ?? 7778);

app.use(cors());
app.use(express.json());

async function main() {
  // ── SchemaProvider ──
  // 改為 PostgreSQL 連線模式
  const schema = new PgSchemaProvider();

  // ── Services ──
  const auth = new AuthService(schema);
  const perm = new PermissionService(schema);
  const notif = new NotificationService();
  const formSvc = new FormService(schema);
  const bomAi = new BomAiService(schema);

  // ── Routes ──
  app.use("/api/shared/auth", authRoutes(auth));
  app.use("/api/shared", sharedRoutes(perm, notif));
  app.use("/api/gib", formRoutes(formSvc));
  app.use("/api/gib/bom-ai", bomAiRoutes(bomAi));

  // ── Health ──
  app.get("/api/health", async (_req, res) => {
    const tables = await schema.getTables();
    res.json({ status: "ok", tables: tables.length, provider: "PostgreSQL" });
  });

  // ── Start ──
  app.listen(PORT, () => {
    console.log(`GIB API running at http://localhost:${PORT}`);
    console.log(`  Schema provider: ${schema.constructor.name}`);
    console.log(`  Routes:`);
    console.log(`    POST /api/shared/auth/login`);
    console.log(`    POST /api/shared/auth/change-password`);
    console.log(`    POST /api/shared/auth/verify`);
    console.log(`    GET  /api/shared/permission/block/:userId`);
    console.log(`    GET  /api/shared/permission/func/:userId`);
    console.log(`    GET  /api/shared/permission/check/:userId/:block/:op`);
    console.log(`    POST /api/shared/notify/alert`);
    console.log(`    POST /api/shared/notify/note/:userId`);
    console.log(`    GET  /api/shared/notify/:userId`);
    console.log(`    PATCH /api/shared/notify/read/:id`);
    console.log(`    GET  /api/gib/:table`);
    console.log(`    GET  /api/gib/:table/schema`);
    console.log(`    GET  /api/gib/:table/:keyColumn/:keyValue`);
    console.log(`    POST /api/gib/:table`);
    console.log(`    PATCH /api/gib/:table/:keyColumn/:keyValue`);
    console.log(`    DELETE /api/gib/:table/:keyColumn/:keyValue`);
    console.log(`    POST /api/gib/bom-ai/tree`);
    console.log(`    POST /api/gib/bom-ai/customs-deduction`);
    console.log(`    GET  /api/gib/bom-ai/where-used`);
    console.log(`    POST /api/gib/bom-ai/ai-scrap-predict`);
    console.log(`    GET  /api/gib/bom-ai/version`);
  });
}

main().catch(console.error);
