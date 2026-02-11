import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./auth";
import { insertFavoriteSchema } from "@shared/schema";
import { registerAffiliateRoutes } from "./routes/affiliate.routes";
import { registerMarketplaceRoutes } from "./routes/marketplace.routes";
import { registerAuthRoutes } from "./routes/auth.routes";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);
  
  // Affiliate routes
  registerAffiliateRoutes(app);
  
  // Marketplace routes
  registerMarketplaceRoutes(app);

  // Note: /api/auth/user is now handled in auth.routes.ts

  // Favorites routes
  app.get('/api/favorites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const favorites = await storage.getFavorites(userId);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  app.post('/api/favorites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const result = insertFavoriteSchema.safeParse({
        ...req.body,
        userId,
      });

      if (!result.success) {
        return res.status(400).json({ message: "Invalid request", errors: result.error });
      }

      const favorite = await storage.addFavorite(result.data);
      res.json(favorite);
    } catch (error) {
      console.error("Error adding favorite:", error);
      res.status(500).json({ message: "Failed to add favorite" });
    }
  });

  app.delete('/api/favorites/:itemId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const { itemId } = req.params;
      
      await storage.removeFavorite(userId, itemId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing favorite:", error);
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  });

  return httpServer;
}
