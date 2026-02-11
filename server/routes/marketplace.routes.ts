import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { isAuthenticated } from "../auth";
import {
  productQuerySchema,
  purchaseQuerySchema,
} from "@shared/schema";
import Stripe from "stripe";

// Inicializar Stripe (usar variables de entorno)
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-12-18.acacia",
    })
  : null;

export function registerMarketplaceRoutes(app: Express) {
  // GET /api/marketplace/products - Listar productos
  app.get("/api/marketplace/products", async (req: Request, res: Response) => {
    try {
      const queryResult = productQuerySchema.safeParse(req.query);
      if (!queryResult.success) {
        return res.status(400).json({
          message: "Invalid query parameters",
          errors: queryResult.error.errors,
        });
      }

      const result = await storage.getProducts(queryResult.data);
      
      // Si el usuario está autenticado, verificar qué productos ha comprado
      const userId = (req.session as any).userId;
      if (userId) {
        const purchases = await storage.getPurchases(userId, "completed");
        const purchasedProductIds = new Set(purchases.map((p) => p.productId));
        
        const productsWithPurchaseStatus = result.products.map((product) => ({
          ...product,
          isPurchased: purchasedProductIds.has(product.id),
        }));
        
        return res.json({
          data: productsWithPurchaseStatus,
          pagination: {
            total: result.total,
            limit: queryResult.data.limit,
            offset: queryResult.data.offset,
            hasMore: queryResult.data.offset + queryResult.data.limit < result.total,
          },
        });
      }

      res.json({
        data: result.products,
        pagination: {
          total: result.total,
          limit: queryResult.data.limit,
          offset: queryResult.data.offset,
          hasMore: queryResult.data.offset + queryResult.data.limit < result.total,
        },
      });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  // GET /api/marketplace/products/:id - Detalle de producto
  app.get("/api/marketplace/products/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
        return res.status(400).json({ message: "Invalid product ID" });
      }

      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Si el usuario está autenticado, verificar si ha comprado el producto
      const userId = (req.session as any).userId;
      let isPurchased = false;
      let downloadUrl: string | undefined;

      if (userId) {
        isPurchased = await storage.hasUserPurchasedProduct(userId, id);
        if (isPurchased && product.downloadUrl) {
          downloadUrl = product.downloadUrl;
        }
      }

      res.json({
        ...product,
        isPurchased,
        downloadUrl,
      });
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // POST /api/marketplace/products/:id/purchase - Crear purchase y PaymentIntent
  app.post(
    "/api/marketplace/products/:id/purchase",
    isAuthenticated,
    async (req: any, res: Response) => {
      try {
        if (!stripe) {
          return res.status(500).json({ 
            message: "Stripe is not configured. Please set STRIPE_SECRET_KEY environment variable." 
          });
        }

        const { id } = req.params;
        const userId = (req.session as any).userId;

        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
          return res.status(400).json({ message: "Invalid product ID" });
        }

        // Verificar si el usuario ya compró el producto
        const hasPurchased = await storage.hasUserPurchasedProduct(userId, id);
        if (hasPurchased) {
          return res.status(400).json({ message: "Product already purchased" });
        }

        // Obtener producto
        const product = await storage.getProduct(id);
        if (!product) {
          return res.status(404).json({ message: "Product not found" });
        }

        // Crear purchase en estado "pending"
        const purchase = await storage.createPurchase({
          userId,
          productId: id,
          amount: product.price,
        });

        // Crear PaymentIntent en Stripe
        const paymentIntent = await stripe.paymentIntents.create({
          amount: product.price,
          currency: "usd",
          metadata: {
            purchaseId: purchase.id,
            userId,
            productId: id,
          },
          description: `Purchase: ${product.title}`,
        });

        // Actualizar purchase con PaymentIntent ID
        await storage.updatePurchaseStatus(
          purchase.id,
          "pending",
          paymentIntent.id
        );

        res.json({
          clientSecret: paymentIntent.client_secret,
          purchaseId: purchase.id,
          amount: product.price,
          productId: id,
        });
      } catch (error) {
        console.error("Error creating purchase:", error);
        res.status(500).json({ message: "Failed to create purchase" });
      }
    }
  );

  // GET /api/marketplace/purchases - Listar compras del usuario
  app.get(
    "/api/marketplace/purchases",
    isAuthenticated,
    async (req: any, res: Response) => {
      try {
        const userId = (req.session as any).userId;
        const queryResult = purchaseQuerySchema.safeParse(req.query);
        
        let purchases = await storage.getPurchases(
          userId,
          queryResult.success ? queryResult.data.status : undefined
        );

        // Obtener detalles de productos para cada compra
        const purchasesWithProducts = await Promise.all(
          purchases.map(async (purchase) => {
            const product = await storage.getProduct(purchase.productId);
            return {
              ...purchase,
              product: product || null,
            };
          })
        );

        res.json(purchasesWithProducts);
      } catch (error) {
        console.error("Error fetching purchases:", error);
        res.status(500).json({ message: "Failed to fetch purchases" });
      }
    }
  );

  // GET /api/marketplace/purchases/:id/download - Obtener URL de descarga
  app.get(
    "/api/marketplace/purchases/:id/download",
    isAuthenticated,
    async (req: any, res: Response) => {
      try {
        const { id } = req.params;
        const userId = (req.session as any).userId;

        const purchase = await storage.getPurchase(id);
        if (!purchase) {
          return res.status(404).json({ message: "Purchase not found" });
        }

        // Verificar ownership
        if (purchase.userId !== userId) {
          return res.status(403).json({ message: "Unauthorized" });
        }

        // Verificar que la compra esté completada
        if (purchase.status !== "completed") {
          return res.status(400).json({ 
            message: "Purchase not completed",
            status: purchase.status 
          });
        }

        // Obtener producto
        const product = await storage.getProduct(purchase.productId);
        if (!product || !product.downloadUrl) {
          return res.status(404).json({ message: "Download URL not available" });
        }

        // En producción, aquí podrías generar URLs firmadas con expiración
        res.json({
          downloadUrl: product.downloadUrl,
          expiresIn: 3600, // segundos (1 hora)
        });
      } catch (error) {
        console.error("Error getting download URL:", error);
        res.status(500).json({ message: "Failed to get download URL" });
      }
    }
  );

  // POST /api/marketplace/webhooks/stripe - Webhook de Stripe
  app.post(
    "/api/marketplace/webhooks/stripe",
    async (req: Request, res: Response) => {
      if (!stripe) {
        return res.status(500).json({ message: "Stripe not configured" });
      }

      const sig = req.headers["stripe-signature"];
      if (!sig) {
        return res.status(400).json({ message: "Missing stripe-signature header" });
      }

      let event: Stripe.Event;

      try {
        // Verificar webhook signature
        event = stripe.webhooks.constructEvent(
          req.rawBody as Buffer,
          sig,
          process.env.STRIPE_WEBHOOK_SECRET || ""
        );
      } catch (err: any) {
        console.error("Webhook signature verification failed:", err.message);
        return res.status(400).json({ message: `Webhook Error: ${err.message}` });
      }

      // Manejar eventos
      switch (event.type) {
        case "payment_intent.succeeded": {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          const purchaseId = paymentIntent.metadata?.purchaseId;

          if (purchaseId) {
            try {
              await storage.updatePurchaseStatus(
                purchaseId,
                "completed",
                paymentIntent.id
              );
              console.log(`Purchase ${purchaseId} marked as completed`);
            } catch (error) {
              console.error("Error updating purchase status:", error);
            }
          }
          break;
        }

        case "payment_intent.payment_failed": {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          const purchaseId = paymentIntent.metadata?.purchaseId;

          if (purchaseId) {
            try {
              await storage.updatePurchaseStatus(
                purchaseId,
                "failed",
                paymentIntent.id
              );
              console.log(`Purchase ${purchaseId} marked as failed`);
            } catch (error) {
              console.error("Error updating purchase status:", error);
            }
          }
          break;
        }

        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      res.json({ received: true });
    }
  );
}

