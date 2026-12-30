import type { Express } from "express";
import { randomInt } from "node:crypto";
import { pool } from "./db";
import { getCurrentUser } from "./auth";
import { WHEEL_THRESHOLD, TOTAL_WEIGHT, selectPrize, wheelSeason } from "../shared/wheel";
export function registerWheelRoutes(app: Express) {
  app.get("/api/wheel", async (req, res) => {
    try {
      const user = getCurrentUser(req), season = wheelSeason();
      const [score, draws] = await Promise.all([
        pool.query("SELECT xp_total FROM gamification_profiles WHERE user_id = $1", [user.numericId]),
        pool.query("SELECT id, season, prize_id, prize_label, status, created_at FROM sb_wheel_draws WHERE user_id = $1 ORDER BY created_at DESC LIMIT 12", [user.id]),
      ]);
      res.json({ points: Number(score.rows[0]?.xp_total || 0), threshold: WHEEL_THRESHOLD, season,
        draw: draws.rows.find(d => d.season === season) || null, history: draws.rows });
    } catch { res.status(503).json({ error: "Les récompenses sont temporairement indisponibles. Aucun tirage n’a été effectué." }); }
  });
  app.post("/api/wheel/spin", async (req, res) => {
    let client;
    try {
      const user = getCurrentUser(req), season = wheelSeason();
      client = await pool.connect();
      await client.query("BEGIN");
      // Serialize all attempts for this account, including simultaneous tabs and retries.
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`wheel:${user.id}:${season}`]);
      const previous = await client.query("SELECT * FROM sb_wheel_draws WHERE user_id=$1 AND season=$2", [user.id, season]);
      if (previous.rows[0]) { await client.query("COMMIT"); return res.json(previous.rows[0]); }
      const score = await client.query("SELECT xp_total FROM gamification_profiles WHERE user_id=$1 FOR UPDATE", [user.numericId]);
      if (Number(score.rows[0]?.xp_total || 0) < WHEEL_THRESHOLD) {
        await client.query("ROLLBACK"); return res.status(409).json({ error: "20 000 points sont nécessaires pour ce tirage." });
      }
      const prize = selectPrize(randomInt(TOTAL_WEIGHT));
      const saved = await client.query("INSERT INTO sb_wheel_draws (user_id, season, prize_id, prize_label, points_at_draw) VALUES ($1,$2,$3,$4,$5) RETURNING *", [user.id, season, prize.id, prize.label, score.rows[0].xp_total]);
      await client.query("COMMIT"); res.json(saved.rows[0]);
    } catch {
      if (client) await client.query("ROLLBACK").catch(() => {});
      res.status(503).json({ error: "Impossible de confirmer le tirage. Réessayez : un résultat déjà enregistré sera conservé." });
    } finally { client?.release(); }
  });
  app.get("/api/wheel/requests", async (req, res) => {
    if (getCurrentUser(req).role !== "admin") return res.status(403).json({ error: "Accès administrateur requis" });
    try {
      const result = await pool.query("SELECT w.*, p.username FROM sb_wheel_draws w LEFT JOIN profiles p ON p.id::text = w.user_id WHERE w.status='pending' ORDER BY w.created_at");
      res.json(result.rows);
    } catch { res.status(503).json({ error: "Récompenses indisponibles" }); }
  });
  app.patch("/api/wheel/requests/:id", async (req, res) => {
    const user = getCurrentUser(req);
    if (user.role !== "admin") return res.status(403).json({ error: "Accès administrateur requis" });
    if (!["approved", "rejected"].includes(req.body.status)) return res.status(400).json({ error: "Décision invalide" });
    try {
      const result = await pool.query("UPDATE sb_wheel_draws SET status=$1, reviewed_by=$2, reviewed_at=NOW() WHERE id=$3 AND status='pending' RETURNING *", [req.body.status, user.id, req.params.id]);
      if (!result.rows[0]) return res.status(409).json({ error: "Cette récompense a déjà été traitée." });
      res.json(result.rows[0]);
    } catch { res.status(503).json({ error: "Décision non enregistrée" }); }
  });
}
