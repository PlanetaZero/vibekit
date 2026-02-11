import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { isAuthenticated } from "../auth";
import {
  affiliateQuerySchema,
  affiliateStatsQuerySchema,
  affiliateConversionSchema,
} from "@shared/schema";
import { affiliateRateLimiter, affiliateClickRateLimiter } from "../middleware/rateLimit";

export function registerAffiliateRoutes(app: Express) {
  // GET /api/affiliates - Listar enlaces de afiliados
  app.get(
    "/api/affiliates",
    affiliateRateLimiter,
    async (req: Request, res: Response) => {
      try {
        // Validar query parameters
        const queryResult = affiliateQuerySchema.safeParse(req.query);
        if (!queryResult.success) {
          return res.status(400).json({
            message: "Invalid query parameters",
            errors: queryResult.error.errors,
          });
        }

        const { category, limit, offset } = queryResult.data;
        const links = await storage.getAffiliateLinks(category);

        // Paginación manual (mejorar con query optimizada después)
        const paginatedLinks = links.slice(offset, offset + limit);

        res.json({
          data: paginatedLinks,
          pagination: {
            total: links.length,
            limit,
            offset,
            hasMore: offset + limit < links.length,
          },
        });
      } catch (error) {
        console.error("Error fetching affiliate links:", error);
        res.status(500).json({ message: "Failed to fetch affiliate links" });
      }
    }
  );

  // GET /api/affiliates/:id/click - Registrar click y redirigir
  app.get(
    "/api/affiliates/:id/click",
    affiliateClickRateLimiter,
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { redirect } = req.query;
        const shouldRedirect = redirect !== "false";

        // Validar UUID
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
          return res.status(400).json({ message: "Invalid affiliate link ID" });
        }

        const link = await storage.getAffiliateLink(id);
        if (!link) {
          return res.status(404).json({ message: "Affiliate link not found" });
        }

        // Obtener IP del request (mejorado)
        const ipAddress =
          (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
          req.socket.remoteAddress ||
          "unknown";

        // Generar fingerprint único para tracking de usuarios únicos
        const fingerprint = generateFingerprint(req);

        // Registrar click
        const click = await storage.trackAffiliateClick({
          linkId: id,
          userId: (req.session as any).userId,
          ipAddress,
          userAgent: req.get("user-agent") || undefined,
          referer: req.get("referer") || undefined,
          fingerprint, // Nuevo campo para tracking único
        });

        // Guardar clickId en cookie para tracking de conversiones
        if (shouldRedirect) {
          res.cookie(`aff_click_${id}`, click.id, {
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 días
            httpOnly: true,
            sameSite: "lax",
          });
          return res.redirect(302, link.affiliateUrl);
        }

        res.json({ url: link.affiliateUrl, clickId: click.id });
      } catch (error) {
        console.error("Error tracking affiliate click:", error);
        res.status(500).json({ message: "Failed to track click" });
      }
    }
  );

  // GET /api/affiliates/stats - Estadísticas de clicks (requiere auth)
  app.get(
    "/api/affiliates/stats",
    isAuthenticated,
    affiliateRateLimiter,
    async (req: any, res: Response) => {
      try {
        // Validar query parameters
        const queryResult = affiliateStatsQuerySchema.safeParse(req.query);
        if (!queryResult.success) {
          return res.status(400).json({
            message: "Invalid query parameters",
            errors: queryResult.error.errors,
          });
        }

        const { linkId, startDate, endDate } = queryResult.data;

        // Convertir strings de fecha a Date objects
        const start = startDate ? new Date(startDate) : undefined;
        const end = endDate ? new Date(endDate) : undefined;

        // Validar fechas
        if (start && isNaN(start.getTime())) {
          return res.status(400).json({ message: "Invalid startDate" });
        }
        if (end && isNaN(end.getTime())) {
          return res.status(400).json({ message: "Invalid endDate" });
        }
        if (start && end && start > end) {
          return res.status(400).json({ message: "startDate must be before endDate" });
        }

        const stats = await storage.getAffiliateStats({
          linkId,
          startDate: start,
          endDate: end,
        });

        res.json(stats);
      } catch (error) {
        console.error("Error fetching affiliate stats:", error);
        res.status(500).json({ message: "Failed to fetch stats" });
      }
    }
  );

  // POST /api/affiliates/conversions - Registrar conversión (venta/comisión)
  app.post(
    "/api/affiliates/conversions",
    isAuthenticated,
    async (req: any, res: Response) => {
      try {
        // Validar body
        const bodyResult = affiliateConversionSchema.safeParse(req.body);
        if (!bodyResult.success) {
          return res.status(400).json({
            message: "Invalid request body",
            errors: bodyResult.error.errors,
          });
        }

        const data = bodyResult.data;
        const userId = (req.session as any).userId;

        // Calcular comisión
        const commission = (data.amount * data.commissionRate) / 100;

        // Crear conversión
        const conversion = await storage.createAffiliateConversion({
          clickId: data.clickId,
          linkId: data.linkId,
          userId,
          amount: data.amount.toString(),
          commission: commission.toString(),
          commissionRate: data.commissionRate.toString(),
          orderId: data.orderId,
          metadata: data.metadata,
        });

        res.status(201).json(conversion);
      } catch (error) {
        console.error("Error creating affiliate conversion:", error);
        res.status(500).json({ message: "Failed to create conversion" });
      }
    }
  );

  // GET /api/affiliates/conversions - Listar conversiones del usuario
  app.get(
    "/api/affiliates/conversions",
    isAuthenticated,
    async (req: any, res: Response) => {
      try {
        const userId = (req.session as any).userId;
        const conversions = await storage.getUserConversions(userId);

        res.json(conversions);
      } catch (error) {
        console.error("Error fetching conversions:", error);
        res.status(500).json({ message: "Failed to fetch conversions" });
      }
    }
  );
}

// Generar fingerprint único para tracking (básico)
function generateFingerprint(req: Request): string {
  const userAgent = req.get("user-agent") || "";
  const acceptLanguage = req.get("accept-language") || "";
  const ip = req.socket.remoteAddress || "";

  // Hash simple (en producción usar crypto más robusto)
  const str = `${ip}-${userAgent}-${acceptLanguage}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}
