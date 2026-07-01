import { Router } from "express";
import type { AuthService } from "../services/auth-service";

export function authRoutes(auth: AuthService) {
  const router = Router();

  router.post("/login", async (req, res) => {
    try {
      const result = await auth.login(req.body);
      res.json(result);
    } catch (err) {
      res.status(401).json({ error: (err as Error).message });
    }
  });

  router.post("/change-password", async (req, res) => {
    try {
      await auth.changePassword(req.body);
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  router.post("/verify", async (req, res) => {
    const valid = await auth.verifyToken(req.headers.authorization ?? "");
    res.json({ valid });
  });

  return router;
}
