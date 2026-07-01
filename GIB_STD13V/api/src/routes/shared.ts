import { Router } from "express";
import type { PermissionService } from "../services/permission-service";
import type { NotificationService } from "../services/notification-service";

export function sharedRoutes(perm: PermissionService, notif: NotificationService) {
  const router = Router();

  // ── Permission ──
  router.get("/permission/block/:userId", async (req, res) => {
    const privs = await perm.getUserBlockPrivileges(req.params.userId);
    res.json(privs);
  });

  router.get("/permission/func/:userId", async (req, res) => {
    const privs = await perm.getUserFunctionPrivileges(req.params.userId);
    res.json(privs);
  });

  router.get("/permission/check/:userId/:block/:operation", async (req, res) => {
    const allowed = await perm.checkBlockAccess(
      req.params.userId,
      req.params.block,
      req.params.operation as "insert" | "update" | "delete" | "query"
    );
    res.json({ allowed });
  });

  // ── Notification ──
  router.post("/notify/alert", async (req, res) => {
    const result = await notif.alert(req.body);
    res.json(result);
  });

  router.post("/notify/note/:userId", async (req, res) => {
    await notif.note(req.params.userId, req.body.message);
    res.json({ success: true });
  });

  router.get("/notify/:userId", async (req, res) => {
    const notes = await notif.getNotifications(req.params.userId);
    res.json(notes);
  });

  router.patch("/notify/read/:id", async (req, res) => {
    await notif.markAsRead(req.params.id);
    res.json({ success: true });
  });

  return router;
}
