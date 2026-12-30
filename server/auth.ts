import type { Express, Request, Response } from "express";
import { db } from "./db";
import { profiles } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface AuthUser {
  id: string; numericId: number; user_id: number; username: string; email: string;
  role: string; firstName?: string; avatarUrl?: string | null; avatar_url?: string | null;
}
export function isMockAuthEnabled() { return false; }
export function getCurrentUser(req: Request): AuthUser {
  if (!req.user) throw Object.assign(new Error("Connexion requise"), { status: 401 });
  return req.user as unknown as AuthUser;
}
export function getUserNumericId(req: Request) { return getCurrentUser(req).numericId; }
export function getUserIdAsString(req: Request) { return getCurrentUser(req).id; }
export function requireAuth(req: Request, res: Response): boolean {
  if (req.user) return true;
  res.status(401).json({ error: "Connexion requise" }); return false;
}

export function setupAuth(app: Express) {
  app.use("/api", async (req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    const token = req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
    if (!token) return res.status(401).json({ error: "Connexion requise" });
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
    if (!url || !key) return res.status(503).json({ error: "Service de connexion non configuré" });
    try {
      // Supabase validates the token; no role or user identifier is trusted from the browser.
      const verified = await fetch(`${url}/auth/v1/user`, {
        headers: { apikey: key, Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10000),
      });
      if (!verified.ok) return res.status(verified.status >= 500 ? 503 : 401).json({ error: "Session expirée ou service de connexion indisponible" });
      const identity = await verified.json();
      const [profile] = await db.select().from(profiles).where(eq(profiles.id, identity.id));
      if (!profile || !profile.userId || !["admin", "model", "staff"].includes(profile.role)) {
        return res.status(403).json({ error: "Votre compte doit être associé à un profil par l’administrateur." });
      }
      req.user = { id: identity.id, numericId: profile.userId, user_id: profile.userId,
        username: profile.username, firstName: profile.username, email: identity.email,
        role: profile.role, avatarUrl: profile.avatarUrl, avatar_url: profile.avatarUrl };
      const adminOnly = /^(\/dev\/|\/gamification\/reset|\/auth-logs|\/model-stats)/.test(req.path)
        || (req.method === "PATCH" && /\/leads\/[^/]+\/validate$/.test(req.path));
      if (adminOnly && profile.role !== "admin") return res.status(403).json({ error: "Accès administrateur requis" });
      if (req.method !== "GET" && req.body?.userId != null && Number(req.body.userId) !== profile.userId && profile.role !== "admin") {
        return res.status(403).json({ error: "Vous ne pouvez modifier que votre propre activité." });
      }
      next();
    } catch (error) {
      console.error("Authentication unavailable", error instanceof Error ? error.name : "unknown");
      res.status(503).json({ error: "Connexion temporairement indisponible. Réessayez dans quelques instants." });
    }
  });
  app.get("/api/user", (req, res) => res.json(req.user));
  app.post("/api/logout", (_req, res) => {
    res.clearCookie("sb-user-id", { path: "/" }); res.json({ success: true });
  });
}
