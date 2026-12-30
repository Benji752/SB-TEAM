import { createHash, timingSafeEqual } from "node:crypto";
import type { Express, Request, Response } from "express";
import { desc, sql } from "drizzle-orm";
import { z } from "zod";
import { financeEntries } from "@shared/schema";
import { db } from "./db";

const limitSchema = z.coerce.number().int().min(1).max(50).default(20);
const daysSchema = z.coerce.number().int().min(1).max(30).default(7);

function fingerprint(value: string) {
  return createHash("sha256").update(value).digest();
}

export function isValidCrmReadKey(provided: string, expected: string) {
  if (!provided || !expected || expected.length < 32) return false;
  return timingSafeEqual(fingerprint(provided), fingerprint(expected));
}

function bearer(req: Request) {
  const value = req.header("authorization") || "";
  return value.toLowerCase().startsWith("bearer ") ? value.slice(7).trim() : "";
}

function secureJson(res: Response) {
  res.set({
    "Cache-Control": "private, no-store",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff",
    Vary: "Authorization",
  });
  return res;
}

function authorize(req: Request, res: Response) {
  const expected = process.env.CRM_READ_API_KEY || "";
  if (expected.length < 32) {
    secureJson(res).status(503).json({ error: "CRM read integration is not configured." });
    return false;
  }
  if (!isValidCrmReadKey(bearer(req), expected)) {
    secureJson(res).status(401).set("WWW-Authenticate", "Bearer").json({ error: "Unauthorized." });
    return false;
  }
  return true;
}

const envelope = <T>(resource: string, data: T) => ({
  source: "SB-TEAM CRM",
  resource,
  readOnly: true,
  generatedAt: new Date().toISOString(),
  data,
});

const numberValue = (value: unknown) => Number(value || 0);

async function commercialSummary() {
  const [financeTotals, latestFinanceEntries, orderTotals, requestTotals] = await Promise.all([
    db.execute(sql`
      SELECT count(*)::integer AS "entryCount",
        coalesce(sum(ca::numeric), 0) AS "totalRevenue",
        coalesce(sum(factures::numeric), 0) AS "totalInvoices",
        coalesce(sum(retards::numeric), 0)::integer AS "totalDelays"
      FROM finance_entries
    `),
    db.select({
      month: financeEntries.month,
      label: financeEntries.label,
      revenue: financeEntries.ca,
      invoices: financeEntries.factures,
      delays: financeEntries.retards,
      createdAt: financeEntries.createdAt,
    }).from(financeEntries).orderBy(desc(financeEntries.createdAt)).limit(6),
    db.execute(sql`
      SELECT count(*)::integer AS "orderCount",
        count(*) FILTER (WHERE status = 'paid')::integer AS "paidOrderCount",
        count(*) FILTER (WHERE status = 'pending')::integer AS "pendingOrderCount",
        coalesce(sum(amount::numeric), 0) AS "totalOrderAmount",
        coalesce(sum(amount::numeric) FILTER (WHERE status = 'paid'), 0) AS "paidOrderAmount",
        coalesce(sum(amount::numeric) FILTER (WHERE status = 'pending'), 0) AS "pendingOrderAmount"
      FROM orders
    `),
    db.execute(sql`
      SELECT coalesce(sum(status_count), 0)::integer AS "requestCount",
        coalesce(sum(status_amount), 0) AS "totalRequestedAmount",
        coalesce(jsonb_object_agg(status, status_count), '{}'::jsonb) AS "countByStatus"
      FROM (
        SELECT status, count(*)::integer AS status_count, coalesce(sum(price::numeric), 0) AS status_amount
        FROM client_requests
        GROUP BY status
      ) grouped_requests
    `),
  ]);

  const finance = (financeTotals.rows[0] || {}) as Record<string, unknown>;
  const orders = (orderTotals.rows[0] || {}) as Record<string, unknown>;
  const requests = (requestTotals.rows[0] || {}) as Record<string, unknown>;
  return {
    finance: {
      entryCount: numberValue(finance.entryCount),
      totalRevenue: numberValue(finance.totalRevenue),
      totalInvoices: numberValue(finance.totalInvoices),
      totalDelays: numberValue(finance.totalDelays),
      latestEntries: latestFinanceEntries,
    },
    orders: {
      orderCount: numberValue(orders.orderCount),
      paidOrderCount: numberValue(orders.paidOrderCount),
      pendingOrderCount: numberValue(orders.pendingOrderCount),
      totalOrderAmount: numberValue(orders.totalOrderAmount),
      paidOrderAmount: numberValue(orders.paidOrderAmount),
      pendingOrderAmount: numberValue(orders.pendingOrderAmount),
    },
    requests: {
      requestCount: numberValue(requests.requestCount),
      totalRequestedAmount: numberValue(requests.totalRequestedAmount),
      countByStatus: requests.countByStatus || {},
    },
  };
}

function safeMessageContent(content: unknown) {
  const text = String(content || "").trim();
  if (/^\[IMG\][\s\S]*\[\/IMG\]$/.test(text)) return "[Image jointe — ouvrir le CRM pour la consulter]";
  const file = text.match(/^\[FILE:(.+?)\][\s\S]*\[\/FILE\]$/);
  if (file) return `[Fichier joint : ${file[1]} — ouvrir le CRM pour le consulter]`;
  return text.slice(0, 1200);
}

async function modelMessages(days: number, limit: number) {
  const since = new Date(Date.now() - days * 86_400_000);
  const result = await db.execute(sql`
    WITH model_messages AS (
      SELECT m.id::text AS id, 'direct'::text AS channel,
        coalesce(p.username, 'Modèle') AS "senderName", m.content,
        coalesce(m.is_read, false) AS "isRead", m.created_at AS "createdAt"
      FROM messages m
      JOIN profiles p ON p.id::text = m.sender_id::text
      WHERE lower(coalesce(p.role, '')) = 'model' AND m.created_at >= ${since}

      UNION ALL

      SELECT gm.id::text AS id, 'group'::text AS channel,
        coalesce(p.username, gm.sender_username, 'Modèle') AS "senderName", gm.content,
        true AS "isRead", gm.created_at AS "createdAt"
      FROM group_messages gm
      JOIN profiles p ON p.id::text = gm.sender_id::text OR p.user_id::text = gm.sender_id::text
      WHERE lower(coalesce(p.role, '')) = 'model' AND gm.created_at >= ${since}
    )
    SELECT * FROM model_messages
    ORDER BY "isRead" ASC, "createdAt" DESC
    LIMIT ${limit}
  `);

  const messages = result.rows.map((row: any) => ({
    id: row.id,
    channel: row.channel,
    senderName: row.senderName,
    content: safeMessageContent(row.content),
    isRead: Boolean(row.isRead),
    important: row.channel === "direct" && !row.isRead,
    createdAt: row.createdAt,
  }));
  return {
    since: since.toISOString(),
    unreadCount: messages.filter((message) => !message.isRead).length,
    count: messages.length,
    messages,
  };
}

async function previousDayModelOrders() {
  const result = await db.execute(sql`
    WITH report_day AS (
      SELECT ((current_timestamp AT TIME ZONE 'Europe/Paris')::date - 1) AS day
    )
    SELECT p.username AS "modelName", report_day.day::text AS date,
      count(o.id)::integer AS "orderCount",
      coalesce(sum(o.amount::numeric), 0) AS "totalAmount",
      count(o.id) FILTER (WHERE o.status = 'paid')::integer AS "paidCount",
      count(o.id) FILTER (WHERE o.status = 'pending')::integer AS "pendingCount",
      count(o.id) FILTER (WHERE o.status = 'cancelled')::integer AS "cancelledCount",
      coalesce(
        jsonb_agg(
          jsonb_build_object(
            'clientName', o.client_name,
            'serviceType', o.service_type,
            'amount', o.amount,
            'status', o.status,
            'createdAt', o.created_at
          ) ORDER BY o.created_at
        ) FILTER (WHERE o.id IS NOT NULL),
        '[]'::jsonb
      ) AS orders
    FROM profiles p
    CROSS JOIN report_day
    LEFT JOIN orders o ON o.created_by = p.user_id
      AND (o.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Europe/Paris')::date = report_day.day
    WHERE lower(coalesce(p.role, '')) = 'model'
    GROUP BY p.username, report_day.day
    ORDER BY p.username
  `);

  return result.rows.map((row: any) => ({
    modelName: row.modelName,
    date: row.date,
    orderCount: numberValue(row.orderCount),
    totalAmount: numberValue(row.totalAmount),
    paidCount: numberValue(row.paidCount),
    pendingCount: numberValue(row.pendingCount),
    cancelledCount: numberValue(row.cancelledCount),
    orders: row.orders || [],
  }));
}

function parseOr400<TSchema extends z.ZodTypeAny>(res: Response, schema: TSchema, input: unknown): z.output<TSchema> | null {
  const result = schema.safeParse(input);
  if (!result.success) {
    secureJson(res).status(400).json({ error: "Invalid query parameters.", details: result.error.flatten().fieldErrors });
    return null;
  }
  return result.data;
}

export function registerChatgptReadRoutes(app: Express) {
  app.use("/api/integrations/chatgpt", (req, res, next) => {
    if (!authorize(req, res)) return;
    next();
  });

  app.get("/api/integrations/chatgpt/commercial", async (_req, res) => {
    secureJson(res).json(envelope("commercial", await commercialSummary()));
  });

  app.get("/api/integrations/chatgpt/model-messages", async (req, res) => {
    const query = parseOr400(res, z.object({ days: daysSchema, limit: limitSchema }), req.query);
    if (!query) return;
    secureJson(res).json(envelope("model-messages", await modelMessages(query.days, query.limit)));
  });

  app.get("/api/integrations/chatgpt/daily-brief", async (req, res) => {
    const query = parseOr400(res, z.object({ days: daysSchema, limit: limitSchema }), req.query);
    if (!query) return;
    const [commercial, messages, modelOrdersYesterday] = await Promise.all([
      commercialSummary(),
      modelMessages(query.days, query.limit),
      previousDayModelOrders(),
    ]);
    secureJson(res).json(envelope("daily-brief", { commercial, modelOrdersYesterday, modelMessages: messages }));
  });
}
